import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { deployments, mcpServers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { deployToFly } from "@/lib/deployment/deployer";
import { v4 as uuidv4 } from "uuid";

export const deploymentsRouter = router({
  deploy: protectedProcedure
    .input(
      z.object({
        serverId: z.string().uuid(),
        platform: z.enum(["fly", "railway"]).default("fly"),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Get server config
      const server = await ctx.db.query.mcpServers.findFirst({
        where: eq(mcpServers.id, input.serverId),
      });

      if (!server || server.orgId !== ctx.orgId) {
        throw new Error("Unauthorized");
      }

      // Parse config
      const config = server.config as any;

      // Deploy
      const result = await deployToFly(input.serverId, {
        name: server.name,
        version: "1.0.0",
        tools: config.tools || [],
        resources: config.resources || [],
        prompts: config.prompts || [],
        connectors: config.connectors || [],
      });

      if (result.success && result.url) {
        // Create deployment record
        const [deployment] = await ctx.db
          .insert(deployments)
          .values({
            id: uuidv4(),
            serverId: input.serverId,
            status: "active",
            endpointUrl: result.url,
            deployedBy: ctx.userId,
            deployedAt: new Date(),
          })
          .returning();

        // Update server status
        await ctx.db
          .update(mcpServers)
          .set({ status: "active" })
          .where(eq(mcpServers.id, input.serverId));

        return { ...deployment, logs: result.logs };
      } else {
        throw new Error(result.error || "Deployment failed");
      }
    }),

  getStatus: protectedProcedure
    .input(z.object({ deploymentId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const deployment = await ctx.db.query.deployments.findFirst({
        where: eq(deployments.id, input.deploymentId),
      });

      if (!deployment) {
        throw new Error("Deployment not found");
      }

      // Verify access
      const server = await ctx.db.query.mcpServers.findFirst({
        where: eq(mcpServers.id, deployment.serverId),
      });

      if (!server || server.orgId !== ctx.orgId) {
        throw new Error("Unauthorized");
      }

      return deployment;
    }),
});

