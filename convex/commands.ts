import { mutation, query, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { Id } from "./_generated/dataModel";

// Create a new robot command
export const createCommand = internalMutation({
  args: {
    type: v.string(),
    parameters: v.optional(
      v.object({
        speed: v.optional(v.number()),
        duration: v.optional(v.number()),
        distance: v.optional(v.number()),
      })
    ),
    source: v.string(),
    transcriptId: v.optional(v.id("transcripts")),
    sessionId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const commandId = await ctx.db.insert("commands", {
      type: args.type,
      parameters: args.parameters,
      source: args.source,
      transcriptId: args.transcriptId,
      status: "pending",
      sessionId: args.sessionId,
    });

    console.log(`Created command ${commandId}: ${args.type}`);
    
    // Auto-execute the command
    await executeCommandInternal(ctx, commandId);
    
    return commandId;
  },
});

// Manual command creation (from UI)
export const createManualCommand = mutation({
  args: {
    type: v.string(),
    parameters: v.optional(
      v.object({
        speed: v.optional(v.number()),
        duration: v.optional(v.number()),
        distance: v.optional(v.number()),
      })
    ),
  },
  handler: async (ctx, args) => {
    const commandId = await ctx.db.insert("commands", {
      type: args.type,
      parameters: args.parameters,
      source: "manual",
      status: "pending",
    });

    console.log(`Created manual command ${commandId}: ${args.type}`);
    
    // Auto-execute the command
    await executeCommandInternal(ctx, commandId);
    
    return commandId;
  },
});

// Internal helper to execute a command
async function executeCommandInternal(
  ctx: any,
  commandId: Id<"commands">
) {
  const command = await ctx.db.get(commandId);
  if (!command) {
    console.error(`Command ${commandId} not found`);
    return;
  }

  // Update status to executing
  await ctx.db.patch(commandId, {
    status: "executing",
    executedAt: Date.now(),
  });

  // Get current robot state
  const robotState = await ctx.db.query("robotState").first();
  
  if (!robotState) {
    console.error("No robot state found, initializing...");
    // Initialize robot state if it doesn't exist
    await ctx.db.insert("robotState", {
      x: 0,
      y: 0,
      rotation: 0,
      battery: 100,
      status: "idle",
      lastUpdated: Date.now(),
    });
    return;
  }

  // Calculate new position based on command
  let newX = robotState.x;
  let newY = robotState.y;
  let newRotation = robotState.rotation;
  let newStatus = "idle";
  const distance = command.parameters?.distance || 1;

  switch (command.type) {
    case "forward":
      // Move forward based on current rotation
      if (robotState.rotation === 0) newY += distance; // North
      else if (robotState.rotation === 90) newX += distance; // East
      else if (robotState.rotation === 180) newY -= distance; // South
      else if (robotState.rotation === 270) newX -= distance; // West
      newStatus = "moving";
      break;

    case "backward":
      // Move backward (opposite of forward)
      if (robotState.rotation === 0) newY -= distance; // North
      else if (robotState.rotation === 90) newX -= distance; // East
      else if (robotState.rotation === 180) newY += distance; // South
      else if (robotState.rotation === 270) newX += distance; // West
      newStatus = "moving";
      break;

    case "left":
      // Rotate left (counter-clockwise)
      newRotation = (robotState.rotation - 90 + 360) % 360;
      newStatus = "idle";
      break;

    case "right":
      // Rotate right (clockwise)
      newRotation = (robotState.rotation + 90) % 360;
      newStatus = "idle";
      break;

    case "stop":
      newStatus = "idle";
      break;

    case "dance":
      newStatus = "dancing";
      break;

    default:
      console.warn(`Unknown command type: ${command.type}`);
      await ctx.db.patch(commandId, { status: "failed" });
      return;
  }

  // Update robot state
  await ctx.db.patch(robotState._id, {
    x: newX,
    y: newY,
    rotation: newRotation,
    status: newStatus,
    lastCommand: commandId,
    lastUpdated: Date.now(),
  });

  // Mark command as completed
  await ctx.db.patch(commandId, {
    status: "completed",
  });

  console.log(
    `Executed command ${commandId}: ${command.type} - Robot now at (${newX}, ${newY}) rotation ${newRotation}°`
  );
}

// Get command history
export const getCommandHistory = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const commands = await ctx.db
      .query("commands")
      .withIndex("by_timestamp")
      .order("desc")
      .take(args.limit || 50);

    return commands;
  },
});

// Get pending commands
export const getPendingCommands = query({
  args: {},
  handler: async (ctx) => {
    const commands = await ctx.db
      .query("commands")
      .withIndex("by_status", (q) => q.eq("status", "pending"))
      .collect();

    return commands;
  },
});

