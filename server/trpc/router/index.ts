import { router } from "../trpc";
import { serversRouter } from "./servers";
import { toolsRouter } from "./tools";
import { resourcesRouter } from "./resources";
import { promptsRouter } from "./prompts";
import { connectorsRouter } from "./connectors";
import { analyticsRouter } from "./analytics";

export const appRouter = router({
  servers: serversRouter,
  tools: toolsRouter,
  resources: resourcesRouter,
  prompts: promptsRouter,
  connectors: connectorsRouter,
  analytics: analyticsRouter,
});

export type AppRouter = typeof appRouter;

