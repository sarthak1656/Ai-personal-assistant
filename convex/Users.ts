import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const CreateUser = mutation({
  args: {
    email: v.string(),
    name: v.string(),
    picture: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.email))
      .collect();

    if (user?.length == 0) {
      const data = {
        name: args.name,
        email: args.email,
        picture: args.picture,
        credits: 10000, // Free plan starts with 10,000 tokens
      };
      const userId = await ctx.db.insert("users", data);
      return { ...data, _id: userId };
    }
    return { ...user[0], _id: user[0]._id };
  },
});

export const GetUser = query({
  args: {
    email: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), args.email))
      .collect();

    return user[0];
  },
});

export const UpdateUserTokens = mutation({
  args: {
    credits: v.number(),
    uid: v.id("users"),
    orderId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (!args.orderId) {
      const result = await ctx.db.patch(args.uid, {
        credits: args.credits,
      });
      return result;
    } else {
      const result = await ctx.db.patch(args.uid, {
        credits: args.credits,
        orderId: args.orderId,
      });
      return result;
    }
  },
});

export const CancelUserSubscription = mutation({
  args: {
    uid: v.id("users"),
  },
  handler: async (ctx, args) => {
    const result = await ctx.db.patch(args.uid, {
      orderId: undefined,
      credits: 10000, // Reset to free plan credits
    });
    return result;
  },
});
