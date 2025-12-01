import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { mcpPrompts } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export const promptsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        serverId: z.string().uuid(),
        name: z.string().min(1),
        description: z.string().optional(),
        template: z.string().min(1),
        arguments: z.array(z.any()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [prompt] = await ctx.db
        .insert(mcpPrompts)
        .values({
          id: uuidv4(),
          serverId: input.serverId,
          name: input.name,
          description: input.description,
          template: input.template,
          arguments: input.arguments,
        })
        .returning();

      return prompt;
    }),

  update: protectedProcedure
    .input(
      z.object({
        promptId: z.string().uuid(),
        name: z.string().optional(),
        description: z.string().optional(),
        template: z.string().optional(),
        arguments: z.array(z.any()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { promptId, ...updates } = input;
      const [updated] = await ctx.db
        .update(mcpPrompts)
        .set(updates)
        .where(eq(mcpPrompts.id, promptId))
        .returning();

      return updated;
    }),

  delete: protectedProcedure
    .input(z.object({ promptId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(mcpPrompts).where(eq(mcpPrompts.id, input.promptId));
      return { success: true };
    }),
});

