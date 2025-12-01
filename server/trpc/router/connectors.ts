import { z } from "zod";
import { router, protectedProcedure, publicProcedure } from "../trpc";
import { connectors, connectorCredentials } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export const connectorsRouter = router({
  list: publicProcedure.query(async ({ ctx }) => {
    return await ctx.db.query.connectors.findMany({
      orderBy: (connectors, { desc }) => [desc(connectors.installCount)],
    });
  }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ ctx, input }) => {
      return await ctx.db.query.connectors.findFirst({
        where: eq(connectors.slug, input.slug),
      });
    }),

  saveCredentials: protectedProcedure
    .input(
      z.object({
        orgId: z.string().uuid(),
        connectorId: z.string().uuid(),
        name: z.string(),
        credentials: z.record(z.any()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // TODO: Encrypt credentials
      const [credential] = await ctx.db
        .insert(connectorCredentials)
        .values({
          id: uuidv4(),
          orgId: input.orgId,
          connectorId: input.connectorId,
          name: input.name,
          credentials: input.credentials,
        })
        .returning();

      return credential;
    }),
});

