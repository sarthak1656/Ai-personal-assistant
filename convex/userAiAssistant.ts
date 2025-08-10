import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const InsertSelectedAssistants = mutation({
  args: {
    record: v.any(),
    uid: v.id("users"),
  },
  handler: async (ctx, args) => {
    console.log("Mutation received args:", args);
    console.log("Record length:", args.record.length);

    const insertedIds = [];

    for (let i = 0; i < args.record.length; i++) {
      const record = args.record[i];
      console.log(`Processing record ${i}:`, record);
      console.log(`Record ${i} sampleQuestions:`, record.sampleQuestions);

      // Filter out undefined values and ensure all required fields
      const cleanRecord = {
        id: record.id,
        name: record.name || "",
        title: record.title || "",
        image: record.image || "",
        instruction: record.instruction || "",
        userInstruction: record.userInstruction || "",
        sampleQuestions: Array.isArray(record.sampleQuestions)
          ? record.sampleQuestions
              .filter((q: any) => q !== undefined && q !== null)
              .map((q: any) => String(q))
          : [],
      };

      console.log(`Clean record ${i}:`, cleanRecord);

      const insertedId = await ctx.db.insert("userAiAssistants", {
        ...cleanRecord,
        aiModelId: "Anthropic: Claude 3.5 Haiku",
        userId: args.uid,
      });

      insertedIds.push(insertedId);
    }

    return insertedIds;
  },
});

export const GetAllUserAssistants = query({
  args: {
    uid: v.id("users"),
  },
  handler: async (ctx, args) => {
    const result = await ctx.db
      .query("userAiAssistants")
      .filter((q) => q.eq(q.field("userId"), args.uid))
      .order("desc")
      .collect();

    return result;
  },
});

export const UpdateUserAssistants = mutation({
  args: {
    id: v.id("userAiAssistants"),
    userInstruction: v.string(),
    aiModelId: v.string(),
  },
  handler: async (ctx, args) => {
    const result = await ctx.db.patch(args.id, {
      aiModelId: args.aiModelId,
      userInstruction: args.userInstruction,
    });

    return result;
  },
});

export const DeleteUserAssistants = mutation({
  args: {
    id: v.id("userAiAssistants"),
  },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});
