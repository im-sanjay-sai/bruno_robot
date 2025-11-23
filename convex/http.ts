import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { api, internal } from "./_generated/api";

const OPENAI_ENABLED =
  process.env.ENABLE_OPENAI === "true" || process.env.ENABLE_OPENAI === "1";
const POSSIBLE_TEXT_FIELDS = [
  "transcript",
  "text",
  "message",
  "content",
  "transcription",
  "speech",
  "segments",
];
const RAW_BODY_PREVIEW_LIMIT = 500;

const http = httpRouter();

// Log webhook URL on startup
console.log("\n" + "🌐".repeat(40));
console.log("📡 WEBHOOK ENDPOINTS READY:");
console.log("   POST /receiveOmiWebhook - Omi device webhook");
console.log("   GET  /test - Test endpoint");
console.log("🌐".repeat(40) + "\n");

// Webhook endpoint for Omi device
http.route({
  path: "/receiveOmiWebhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    console.log("\n" + "🔥".repeat(80));
    console.log("🔔 WEBHOOK RECEIVED at", new Date().toISOString());
    console.log("🔥".repeat(80));

    // Log request method and headers
    console.log(`📋 REQUEST METHOD: ${request.method}`);
    console.log("📨 REQUEST HEADERS:");
    const headers: any = {};
    request.headers.forEach((value: string, key: string) => {
      headers[key] = value;
      console.log(`   ${key}: ${value}`);
    });
    const contentType = request.headers.get("content-type") || "unknown";
    console.log(`📦 CONTENT TYPE: ${contentType}`);

    // Parse the request body
    let data: any;
    try {
      const rawText = await request.text();
      console.log("📄 RAW REQUEST BODY:");
      const rawBytesLength = Buffer.byteLength(rawText, "utf8");
      console.log(`  Raw bytes length: ${rawBytesLength}`);
      const preview =
        rawText.length > RAW_BODY_PREVIEW_LIMIT
          ? rawText.slice(0, RAW_BODY_PREVIEW_LIMIT) + "..."
          : rawText;
      console.log(`  Raw text: ${preview}`);
      
      data = JSON.parse(rawText);
      console.log("\n✅ JSON PARSING: SUCCESS");
      console.log("📦 PARSED DATA:");
      console.log(JSON.stringify(data, null, 2));
    } catch (error) {
      console.error("❌ JSON PARSING FAILED:", error);
      return new Response(
        JSON.stringify({ error: "Invalid JSON" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    // Log any query parameters
    try {
      const parsedUrl = new URL(request.url);
      if ([...parsedUrl.searchParams].length > 0) {
        console.log("\n🔗 QUERY PARAMETERS:");
        parsedUrl.searchParams.forEach((value, key) => {
          console.log(`  ${key}: ${value}`);
        });
      }
    } catch (err) {
      console.log("⚠️  Unable to parse request URL for query params:", err);
    }

    // Inspect data structure
    if (data !== undefined) {
      console.log("\n🗂️  DATA STRUCTURE ANALYSIS:");
      if (Array.isArray(data)) {
        console.log("  Type: array");
        console.log(`  Length: ${data.length}`);
        if (data.length > 0) {
          console.log(
            `  First item type: ${typeof data[0]} - ${JSON.stringify(
              data[0]
            ).slice(0, 100)}`
          );
        }
      } else if (data !== null && typeof data === "object") {
        const keys = Object.keys(data);
        console.log("  Type: object");
        console.log(`  Keys: ${keys.join(", ")}`);
        keys.forEach((key) => {
          const value = (data as any)[key];
          console.log(
            `  - ${key}: ${typeof value} = ${JSON.stringify(value).slice(0, 100)}`
          );
        });
      } else {
        console.log(`  Primitive type: ${typeof data}`);
      }
    }

    // Look for text fields similar to Flask reference
    let detectedText: string | null = null;
    let detectedSource: string | null = null;
    if (data && typeof data === "object" && !Array.isArray(data)) {
      console.log("\n🔎 SEARCHING FOR TRANSCRIPT/TEXT...");
      for (const field of POSSIBLE_TEXT_FIELDS) {
        if ((data as Record<string, any>)[field] !== undefined) {
          const value = (data as Record<string, any>)[field];
          console.log(`  ✓ Found field '${field}':`, value);

          if (field === "segments") {
            if (Array.isArray(value)) {
              console.log(
                `  → Field 'segments' is a list with ${value.length} items`
              );
            }
            // Let the dedicated segments branch handle storage/extraction.
            continue;
          }

          if (typeof value === "string" && value.trim().length > 0) {
            console.log(`  → Using '${field}' as text source`);
            detectedText = value;
            detectedSource = field;
            break;
          } else if (Array.isArray(value) && value.length > 0) {
            if (typeof value[0] === "string") {
              const joined = value.join(" ").trim();
              if (joined.length > 0) {
                console.log(
                  `  → Extracted text from list field '${field}': ${joined}`
                );
                detectedText = joined;
                detectedSource = field;
                break;
              }
            } else if (
              typeof value[0] === "object" &&
              value[0] !== null &&
              "text" in value[0]
            ) {
              const joined = value
                .map((entry: any) => entry?.text ?? "")
                .join(" ")
                .trim();
              if (joined.length > 0) {
                console.log(
                  `  → Extracted text from objects in '${field}' field`
                );
                detectedText = joined;
                detectedSource = field;
                break;
              }
            }
          }
        }
      }
    }

    // Extract session ID
    const sessionId = data.session_id || "unknown";
    console.log(`📝 Session ID: ${sessionId}`);

    // Extract text from segments (same logic as Flask server)
    let text: string | null = null;
    
    if (data.segments && Array.isArray(data.segments) && data.segments.length > 0) {
      console.log(`📊 Found ${data.segments.length} segment(s)`);
      
      // Extract text from all segments
      const segments = data.segments;
      text = segments.map((seg: any) => seg.text).join(" ");
      
      console.log(`✅ EXTRACTED TEXT: "${text}"`);
      
      // Process each segment
      for (const segment of segments) {
        console.log(`  → Segment: "${segment.text}" (speaker: ${segment.speaker})`);
        
        // Store transcript in database
        const transcriptId = await ctx.runMutation(api.transcripts.createTranscript, {
          sessionId: sessionId,
          text: segment.text || "",
          speaker: segment.speaker || "UNKNOWN",
          speakerId: segment.speaker_id || 0,
          segmentId: segment.id,
        });

        console.log(`  ✓ Stored transcript ${transcriptId}`);

        // Process with OpenAI if text is not empty
        if (segment.text && segment.text.trim().length > 0) {
          if (OPENAI_ENABLED) {
            console.log(`  🤖 Processing with OpenAI...`);
            
            try {
              const result = await ctx.runAction(api.openai.processTranscript, {
                sessionId: sessionId,
                text: segment.text,
                transcriptId: transcriptId,
              });
              
              console.log(`  ✅ OpenAI processing complete:`, result);
            } catch (error) {
              console.error(`  ❌ OpenAI processing failed:`, error);
            }
          } else {
            console.log(
              "  ⏭️  ENABLE_OPENAI is false - skipping OpenAI processing for this segment"
            );
          }

          // Mark transcript as processed even if OpenAI is disabled
          await ctx.runMutation(api.transcripts.markProcessed, {
            transcriptId: transcriptId,
          });
        }
      }
    } else if (detectedText) {
      // Fallback: direct text field
      text = detectedText;
      console.log(
        `✅ EXTRACTED TEXT (via '${detectedSource || "unknown"}'): "${text}"`
      );
      
      const transcriptId = await ctx.runMutation(api.transcripts.createTranscript, {
        sessionId: sessionId,
        text: text || "",
        speaker: "UNKNOWN",
        speakerId: 0,
      });

      // Process with OpenAI
      if (text && text.trim().length > 0) {
        if (OPENAI_ENABLED) {
          try {
            await ctx.runAction(api.openai.processTranscript, {
              sessionId: sessionId,
              text: text,
              transcriptId: transcriptId,
            });
          } catch (error) {
            console.error(`  ❌ OpenAI processing failed:`, error);
          }
        } else {
          console.log(
            "  ⏭️  ENABLE_OPENAI is false - skipping OpenAI processing for direct text"
          );
        }

        await ctx.runMutation(api.transcripts.markProcessed, {
          transcriptId,
        });
      }
    } else {
      console.log("⚠️  NO TEXT EXTRACTED - Cannot process");
    }

    console.log("✅".repeat(80));
    console.log("✅ WEBHOOK PROCESSING COMPLETE");
    console.log("✅".repeat(80));

    // Return success response
    return new Response(
      JSON.stringify({
        status: "success",
        received: true,
        extracted_text: text,
        timestamp: new Date().toISOString(),
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  }),
});

// Test endpoint
http.route({
  path: "/test",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    console.log("🧪 TEST ENDPOINT CALLED");
    
    return new Response(
      JSON.stringify({
        status: "server is running",
        timestamp: new Date().toISOString(),
        message: "Convex Omi webhook integration is ready!",
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  }),
});

// Root endpoint
http.route({
  path: "/",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    return new Response(
      JSON.stringify({
        message: "Omi Webhook Server (Convex)",
        endpoints: {
          "/receiveOmiWebhook": "POST - Receive Omi device webhooks",
          "/test": "GET - Test server status",
        },
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  }),
});

export default http;
