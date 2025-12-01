import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { mcpTools } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export const toolsRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        serverId: z.string().uuid(),
        name: z.string().min(1),
        description: z.string().optional(),
        inputSchema: z.record(z.any()),
        implementation: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [tool] = await ctx.db
        .insert(mcpTools)
        .values({
          id: uuidv4(),
          serverId: input.serverId,
          name: input.name,
          description: input.description,
          inputSchema: input.inputSchema,
          implementation: input.implementation,
        })
        .returning();

      return tool;
    }),

  update: protectedProcedure
    .input(
      z.object({
        toolId: z.string().uuid(),
        name: z.string().optional(),
        description: z.string().optional(),
        inputSchema: z.record(z.any()).optional(),
        implementation: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { toolId, ...updates } = input;
      const [updated] = await ctx.db
        .update(mcpTools)
        .set(updates)
        .where(eq(mcpTools.id, toolId))
        .returning();

      return updated;
    }),

  delete: protectedProcedure
    .input(z.object({ toolId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(mcpTools).where(eq(mcpTools.id, input.toolId));
      return { success: true };
    }),
});

