import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

// Get current robot state
export const getRobotState = query({
  args: {},
  handler: async (ctx) => {
    const robotState = await ctx.db.query("robotState").first();
    return robotState;
  },
});

// Initialize/reset robot state
export const initializeRobot = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if robot state exists
    const existingState = await ctx.db.query("robotState").first();

    if (existingState) {
      // Reset existing state
      await ctx.db.patch(existingState._id, {
        x: 0,
        y: 0,
        rotation: 0,
        battery: 100,
        status: "idle",
        lastUpdated: Date.now(),
      });
      console.log("Reset robot state to initial position");
      return existingState._id;
    } else {
      // Create new state
      const id = await ctx.db.insert("robotState", {
        x: 0,
        y: 0,
        rotation: 0,
        battery: 100,
        status: "idle",
        lastUpdated: Date.now(),
      });
      console.log("Initialized new robot state");
      return id;
    }
  },
});

// Update robot status (for animations, etc.)
export const updateStatus = mutation({
  args: {
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const robotState = await ctx.db.query("robotState").first();

    if (robotState) {
      await ctx.db.patch(robotState._id, {
        status: args.status,
        lastUpdated: Date.now(),
      });
    }
  },
});

// Get robot movement history (last N positions)
export const getMovementHistory = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    // Get recent completed commands
    const commands = await ctx.db
      .query("commands")
      .withIndex("by_status", (q) => q.eq("status", "completed"))
      .order("desc")
      .take(args.limit || 20);

    return commands;
  },
});

