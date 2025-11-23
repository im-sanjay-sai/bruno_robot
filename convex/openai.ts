import { action } from "./_generated/server";
import { v } from "convex/values";
import { api, internal } from "./_generated/api";
import OpenAI from "openai";

const OPENAI_ENABLED =
  process.env.ENABLE_OPENAI === "true" || process.env.ENABLE_OPENAI === "1";

// Initialize OpenAI client
const getOpenAIClient = () => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY environment variable is not set");
  }
  return new OpenAI({ apiKey });
};

// Assistant configuration
const ASSISTANT_INSTRUCTIONS = `You are a robot control assistant. Your job is to extract robot commands from user speech.

Available commands:
- forward: Move the robot forward (parameters: distance in units, default 1)
- backward: Move the robot backward (parameters: distance in units, default 1)
- left: Turn the robot left 90 degrees
- right: Turn the robot right 90 degrees
- stop: Stop all robot movement
- dance: Make the robot perform a dance sequence

Extract the command and parameters from the user's speech. Be flexible with language:
- "move forward", "go ahead", "advance" → forward
- "turn left", "rotate left", "go left" → left
- "turn right", "rotate right", "go right" → right
- "move back", "go back", "reverse" → backward
- "stop", "halt", "freeze" → stop
- "dance", "perform", "show off" → dance

Return the command in structured format.`;

// Create or get assistant
export const ensureAssistant = action({
  args: {},
  handler: async () => {
    if (!OPENAI_ENABLED) {
      throw new Error(
        "OpenAI processing is disabled (ENABLE_OPENAI=false); cannot create assistant."
      );
    }

    const openai = getOpenAIClient();
    
    // Create assistant with function calling
    const assistant = await openai.beta.assistants.create({
      name: "Robot Control Assistant",
      instructions: ASSISTANT_INSTRUCTIONS,
      model: "gpt-4-turbo-preview",
      tools: [
        {
          type: "function",
          function: {
            name: "execute_robot_command",
            description: "Execute a robot control command",
            parameters: {
              type: "object",
              properties: {
                command: {
                  type: "string",
                  enum: ["forward", "backward", "left", "right", "stop", "dance"],
                  description: "The robot command to execute",
                },
                distance: {
                  type: "number",
                  description: "Distance to move (for forward/backward commands), default 1",
                },
              },
              required: ["command"],
            },
          },
        },
      ],
    });

    console.log("Created assistant:", assistant.id);
    return assistant.id;
  },
});

// Process transcript with OpenAI Assistants API
export const processTranscript = action({
  args: {
    sessionId: v.string(),
    text: v.string(),
    transcriptId: v.id("transcripts"),
  },
  handler: async (ctx, args) => {
    if (!OPENAI_ENABLED) {
      console.log(
        `⚙️  ENABLE_OPENAI is false - skipping remote processing for session ${args.sessionId}`
      );
      return { success: false, runStatus: "disabled" };
    }

    const openai = getOpenAIClient();
    
    console.log(`Processing transcript for session ${args.sessionId}: "${args.text}"`);

    // Get or create thread for this session
    let thread = await ctx.runQuery(internal.transcripts.getThreadForSession, {
      sessionId: args.sessionId,
    });

    let threadId: string;

    if (!thread) {
      // Create new thread
      const openaiThread = await openai.beta.threads.create();
      threadId = openaiThread.id;
      
      console.log(`Created new thread ${threadId} for session ${args.sessionId}`);

      // Get assistant ID from environment or create new one
      let assistantId = process.env.ASSISTANT_ID;
      if (!assistantId) {
        console.log("No ASSISTANT_ID found, creating new assistant");
        assistantId = await ctx.runAction(api.openai.ensureAssistant, {});
      }

      // Store thread in database
      await ctx.runMutation(internal.transcripts.createThread, {
        sessionId: args.sessionId,
        threadId: threadId,
        assistantId: assistantId,
      });
    } else {
      threadId = thread.threadId;
      console.log(`Using existing thread ${threadId} for session ${args.sessionId}`);
    }

    // Add message to thread
    await openai.beta.threads.messages.create(threadId, {
      role: "user",
      content: args.text,
    });

    // Get assistant ID
    const threadData = await ctx.runQuery(internal.transcripts.getThreadForSession, {
      sessionId: args.sessionId,
    });
    
    if (!threadData) {
      throw new Error("Thread not found after creation");
    }

    // Run the assistant
    const run = await openai.beta.threads.runs.create(threadId, {
      assistant_id: threadData.assistantId,
    });

    console.log(`Started run ${run.id} for thread ${threadId}`);

    // Poll for completion
    let runStatus = await openai.beta.threads.runs.retrieve(run.id, {
      thread_id: threadId,
    });
    let attempts = 0;
    const maxAttempts = 30;

    while (runStatus.status !== "completed" && attempts < maxAttempts) {
      if (runStatus.status === "requires_action") {
        // Handle function calls
        const toolCalls = runStatus.required_action?.submit_tool_outputs?.tool_calls;
        
        if (toolCalls) {
          console.log(`Processing ${toolCalls.length} tool calls`);
          
          const toolOutputs = [];
          
          for (const toolCall of toolCalls) {
            if (toolCall.function.name === "execute_robot_command") {
              const args = JSON.parse(toolCall.function.arguments);
              console.log(`Executing robot command:`, args);
              
              // Create command in database
              const commandId = await ctx.runMutation(internal.commands.createCommand, {
                type: args.command,
                parameters: {
                  distance: args.distance || 1,
                },
                source: "transcript",
                transcriptId: args.transcriptId,
                sessionId: args.sessionId,
              });

              toolOutputs.push({
                tool_call_id: toolCall.id,
                output: JSON.stringify({ success: true, commandId }),
              });
            }
          }

          // Submit tool outputs
          await openai.beta.threads.runs.submitToolOutputs(run.id, {
            thread_id: threadId,
            tool_outputs: toolOutputs,
          });
        }
      } else if (runStatus.status === "failed" || runStatus.status === "expired") {
        console.error(`Run ${run.id} ${runStatus.status}`);
        break;
      }

      // Wait before polling again
      await new Promise((resolve) => setTimeout(resolve, 1000));
      runStatus = await openai.beta.threads.runs.retrieve(run.id, {
        thread_id: threadId,
      });
      attempts++;
    }

    if (attempts >= maxAttempts) {
      console.error(`Run ${run.id} timed out after ${maxAttempts} attempts`);
    }

    console.log(`Run ${run.id} completed with status: ${runStatus.status}`);

    return { success: true, runStatus: runStatus.status };
  },
});
