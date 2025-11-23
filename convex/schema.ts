import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Transcripts from Omi device
  transcripts: defineTable({
    sessionId: v.string(),
    text: v.string(),
    speaker: v.string(),
    speakerId: v.number(),
    timestamp: v.number(),
    processed: v.boolean(),
    segmentId: v.optional(v.string()),
  })
    .index("by_session", ["sessionId"])
    .index("by_timestamp", ["timestamp"]),

  // Robot commands extracted from transcripts or manual input
  commands: defineTable({
    type: v.string(), // "forward", "backward", "left", "right", "stop", "dance"
    parameters: v.optional(
      v.object({
        speed: v.optional(v.number()),
        duration: v.optional(v.number()),
        distance: v.optional(v.number()),
      })
    ),
    source: v.string(), // "transcript" or "manual"
    transcriptId: v.optional(v.id("transcripts")),
    status: v.string(), // "pending", "executing", "completed", "failed"
    executedAt: v.optional(v.number()),
    sessionId: v.optional(v.string()),
  })
    .index("by_status", ["status"])
    .index("by_timestamp", ["executedAt"]),

  // Robot state (single document, updated with each command)
  robotState: defineTable({
    x: v.number(),
    y: v.number(),
    rotation: v.number(), // 0, 90, 180, 270 degrees
    battery: v.number(),
    status: v.string(), // "idle", "moving", "error"
    lastCommand: v.optional(v.id("commands")),
    lastUpdated: v.number(),
  }),

  // OpenAI Assistant thread management per session
  assistantThreads: defineTable({
    sessionId: v.string(),
    threadId: v.string(),
    assistantId: v.string(),
    createdAt: v.number(),
    lastUsed: v.number(),
  })
    .index("by_session", ["sessionId"])
    .index("by_thread", ["threadId"]),
});

