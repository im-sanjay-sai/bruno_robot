import { mutation, query, internalMutation, internalQuery } from "./_generated/server";
import { v } from "convex/values";

// Store a new transcript from Omi webhook
export const createTranscript = mutation({
  args: {
    sessionId: v.string(),
    text: v.string(),
    speaker: v.string(),
    speakerId: v.number(),
    segmentId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const transcriptId = await ctx.db.insert("transcripts", {
      sessionId: args.sessionId,
      text: args.text,
      speaker: args.speaker,
      speakerId: args.speakerId,
      timestamp: Date.now(),
      processed: false,
      segmentId: args.segmentId,
    });

    console.log(`Created transcript ${transcriptId} for session ${args.sessionId}`);
    return transcriptId;
  },
});

// Mark transcript as processed
export const markProcessed = mutation({
  args: {
    transcriptId: v.id("transcripts"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.transcriptId, {
      processed: true,
    });
  },
});

// Get transcripts for a session
export const getSessionTranscripts = query({
  args: {
    sessionId: v.string(),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const transcripts = await ctx.db
      .query("transcripts")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .order("desc")
      .take(args.limit || 50);

    return transcripts;
  },
});

// Get recent transcripts across all sessions
export const getRecentTranscripts = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const transcripts = await ctx.db
      .query("transcripts")
      .withIndex("by_timestamp")
      .order("desc")
      .take(args.limit || 20);

    return transcripts;
  },
});

// Internal: Get thread for session
export const getThreadForSession = internalQuery({
  args: {
    sessionId: v.string(),
  },
  handler: async (ctx, args) => {
    const thread = await ctx.db
      .query("assistantThreads")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .first();

    return thread;
  },
});

// Internal: Create thread for session
export const createThread = internalMutation({
  args: {
    sessionId: v.string(),
    threadId: v.string(),
    assistantId: v.string(),
  },
  handler: async (ctx, args) => {
    const threadDocId = await ctx.db.insert("assistantThreads", {
      sessionId: args.sessionId,
      threadId: args.threadId,
      assistantId: args.assistantId,
      createdAt: Date.now(),
      lastUsed: Date.now(),
    });

    console.log(`Created thread ${args.threadId} for session ${args.sessionId}`);
    return threadDocId;
  },
});

// Update thread last used time
export const updateThreadLastUsed = mutation({
  args: {
    threadId: v.string(),
  },
  handler: async (ctx, args) => {
    const thread = await ctx.db
      .query("assistantThreads")
      .withIndex("by_thread", (q) => q.eq("threadId", args.threadId))
      .first();

    if (thread) {
      await ctx.db.patch(thread._id, {
        lastUsed: Date.now(),
      });
    }
  },
});

