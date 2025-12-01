import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { mcpServers, mcpServerVersions, deployments } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";

export const serversRouter = router({
  list: protectedProcedure
    .input(z.object({ orgId: z.string().uuid().optional() }))
    .query(async ({ ctx, input }) => {
      const orgId = input.orgId || ctx.orgId;
      if (!orgId) {
        throw new Error("Organization ID is required");
      }

      return await ctx.db.query.mcpServers.findMany({
        where: eq(mcpServers.orgId, orgId),
        orderBy: (servers, { desc }) => [desc(servers.createdAt)],
      });
    }),

  getById: protectedProcedure
    .input(z.object({ serverId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const server = await ctx.db.query.mcpServers.findFirst({
        where: eq(mcpServers.id, input.serverId),
        with: {
          tools: true,
          resources: true,
          prompts: true,
          deployments: {
            orderBy: (deployments, { desc }) => [desc(deployments.deployedAt)],
            limit: 1,
          },
        },
      });

      if (!server) {
        throw new Error("Server not found");
      }

      // Check access
      if (server.orgId !== ctx.orgId) {
        throw new Error("Unauthorized");
      }

      return server;
    }),

  create: protectedProcedure
    .input(
      z.object({
        orgId: z.string().uuid().optional(),
        name: z.string().min(1),
        description: z.string().optional(),
        slug: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const orgId = input.orgId || ctx.orgId;
      if (!orgId || !ctx.userId) {
        throw new Error("Organization ID and user ID are required");
      }

      const slug =
        input.slug ||
        input.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");

      const [server] = await ctx.db
        .insert(mcpServers)
        .values({
          id: uuidv4(),
          orgId,
          name: input.name,
          slug,
          description: input.description,
          status: "draft",
          config: {},
          createdBy: ctx.userId,
        })
        .returning();

      return server;
    }),

  update: protectedProcedure
    .input(
      z.object({
        serverId: z.string().uuid(),
        name: z.string().optional(),
        description: z.string().optional(),
        config: z.record(z.any()).optional(),
        status: z.enum(["draft", "deploying", "active", "error", "paused"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { serverId, ...updates } = input;

      // Verify ownership
      const server = await ctx.db.query.mcpServers.findFirst({
        where: eq(mcpServers.id, serverId),
      });

      if (!server || server.orgId !== ctx.orgId) {
        throw new Error("Unauthorized");
      }

      const [updated] = await ctx.db
        .update(mcpServers)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(eq(mcpServers.id, serverId))
        .returning();

      return updated;
    }),

  delete: protectedProcedure
    .input(z.object({ serverId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      // Verify ownership
      const server = await ctx.db.query.mcpServers.findFirst({
        where: eq(mcpServers.id, input.serverId),
      });

      if (!server || server.orgId !== ctx.orgId) {
        throw new Error("Unauthorized");
      }

      await ctx.db.delete(mcpServers).where(eq(mcpServers.id, input.serverId));

      return { success: true };
    }),

  deploy: protectedProcedure
    .input(
      z.object({
        serverId: z.string().uuid(),
        environment: z.enum(["development", "production"]).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify ownership
      const server = await ctx.db.query.mcpServers.findFirst({
        where: eq(mcpServers.id, input.serverId),
      });

      if (!server || server.orgId !== ctx.orgId) {
        throw new Error("Unauthorized");
      }

      // Create version
      const latestVersion = await ctx.db.query.mcpServerVersions.findFirst({
        where: eq(mcpServerVersions.serverId, input.serverId),
        orderBy: (versions, { desc }) => [desc(versions.version)],
      });

      const versionNumber = (latestVersion?.version || 0) + 1;

      const [version] = await ctx.db
        .insert(mcpServerVersions)
        .values({
          id: uuidv4(),
          serverId: input.serverId,
          version: versionNumber,
          config: server.config,
          deployedBy: ctx.userId,
        })
        .returning();

      // Create deployment record
      const [deployment] = await ctx.db
        .insert(deployments)
        .values({
          id: uuidv4(),
          serverId: input.serverId,
          versionId: version.id,
          status: "pending",
          deployedBy: ctx.userId,
        })
        .returning();

      // TODO: Trigger actual deployment job
      // await deploymentQueue.add('deploy', { serverId, deploymentId: deployment.id });

      return deployment;
    }),
});

