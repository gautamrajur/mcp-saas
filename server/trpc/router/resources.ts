import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { mcpResources } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export const resourcesRouter = router({
  create: protectedProcedure
    .input(
      z.object({
        serverId: z.string().uuid(),
        uri: z.string().min(1),
        name: z.string().min(1),
        description: z.string().optional(),
        mimeType: z.string().optional(),
        sourceType: z.string(),
        sourceConfig: z.record(z.any()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const [resource] = await ctx.db
        .insert(mcpResources)
        .values({
          id: uuidv4(),
          serverId: input.serverId,
          uri: input.uri,
          name: input.name,
          description: input.description,
          mimeType: input.mimeType,
          sourceType: input.sourceType,
          sourceConfig: input.sourceConfig,
        })
        .returning();

      return resource;
    }),

  update: protectedProcedure
    .input(
      z.object({
        resourceId: z.string().uuid(),
        uri: z.string().optional(),
        name: z.string().optional(),
        description: z.string().optional(),
        sourceConfig: z.record(z.any()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { resourceId, ...updates } = input;
      const [updated] = await ctx.db
        .update(mcpResources)
        .set(updates)
        .where(eq(mcpResources.id, resourceId))
        .returning();

      return updated;
    }),

  delete: protectedProcedure
    .input(z.object({ resourceId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(mcpResources)
        .where(eq(mcpResources.id, input.resourceId));
      return { success: true };
    }),
});

