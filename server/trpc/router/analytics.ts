import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { apiCalls, usageMetrics } from "@/lib/db/schema";
import { eq, and, gte, lte, sql } from "drizzle-orm";

export const analyticsRouter = router({
  getServerStats: protectedProcedure
    .input(
      z.object({
        serverId: z.string().uuid(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const startDate = input.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const endDate = input.endDate || new Date();

      const calls = await ctx.db.query.apiCalls.findMany({
        where: and(
          eq(apiCalls.serverId, input.serverId),
          gte(apiCalls.timestamp, startDate),
          lte(apiCalls.timestamp, endDate)
        ),
      });

      const totalCalls = calls.length;
      const successfulCalls = calls.filter((c) => c.status === "success").length;
      const failedCalls = totalCalls - successfulCalls;
      const avgDuration =
        calls.reduce((sum, c) => sum + (c.durationMs || 0), 0) / totalCalls || 0;

      return {
        totalCalls,
        successfulCalls,
        failedCalls,
        successRate: totalCalls > 0 ? (successfulCalls / totalCalls) * 100 : 0,
        avgDuration,
      };
    }),

  getTopTools: protectedProcedure
    .input(
      z.object({
        serverId: z.string().uuid(),
        limit: z.number().default(10),
      })
    )
    .query(async ({ ctx, input }) => {
      const calls = await ctx.db.query.apiCalls.findMany({
        where: eq(apiCalls.serverId, input.serverId),
      });

      const toolCounts = calls.reduce((acc, call) => {
        if (call.toolName) {
          acc[call.toolName] = (acc[call.toolName] || 0) + 1;
        }
        return acc;
      }, {} as Record<string, number>);

      return Object.entries(toolCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, input.limit)
        .map(([name, count]) => ({ name, count }));
    }),
});

