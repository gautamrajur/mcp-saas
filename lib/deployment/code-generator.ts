// Generate MCP server code from configuration
import { mcpServers, mcpTools, mcpResources, mcpPrompts } from "@/lib/db/schema";

export interface ServerConfig {
  server: typeof mcpServers.$inferSelect;
  tools: (typeof mcpTools.$inferSelect)[];
  resources: (typeof mcpResources.$inferSelect)[];
  prompts: (typeof mcpPrompts.$inferSelect)[];
}

export function generateServerCode(config: ServerConfig): string {
  const { server, tools, resources, prompts } = config;

  return `import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

const server = new Server(
  {
    name: '${server.slug}',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  }
);

// Register tools
${tools
  .map(
    (tool) => `
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: '${tool.name}',
      description: '${tool.description || ""}',
      inputSchema: ${JSON.stringify(tool.inputSchema, null, 2)},
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === '${tool.name}') {
    // Implementation: ${tool.implementation}
    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify({ result: 'Tool executed' }),
        },
      ],
    };
  }
});
`
  )
  .join("\n")}

// Register resources
${resources
  .map(
    (resource) => `
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: [
    {
      uri: '${resource.uri}',
      name: '${resource.name}',
      description: '${resource.description || ""}',
      mimeType: '${resource.mimeType || "application/json"}',
    },
  ],
}));
`
  )
  .join("\n")}

// Register prompts
${prompts
  .map(
    (prompt) => `
server.setRequestHandler(ListPromptsRequestSchema, async () => ({
  prompts: [
    {
      name: '${prompt.name}',
      description: '${prompt.description || ""}',
      arguments: ${JSON.stringify(prompt.arguments, null, 2)},
    },
  ],
}));
`
  )
  .join("\n")}

// Start server
const transport = new StdioServerTransport();
await server.connect(transport);
console.error('MCP server started');
`;
}

export function generatePackageJson(serverName: string): string {
  return JSON.stringify(
    {
      name: serverName,
      version: "1.0.0",
      type: "module",
      main: "dist/index.js",
      scripts: {
        build: "tsc",
        start: "node dist/index.js",
      },
      dependencies: {
        "@modelcontextprotocol/sdk": "^0.5.0",
      },
      devDependencies: {
        typescript: "^5.0.0",
        "@types/node": "^20.0.0",
      },
    },
    null,
    2
  );
}

export function generateDockerfile(): string {
  return `FROM node:20-alpine AS base

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Build TypeScript
RUN npm run build

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \\
  CMD node -e "console.log('healthy')"

# Run server
CMD ["node", "dist/index.js"]
`;
}

export function generateTsConfig(): string {
  return JSON.stringify(
    {
      compilerOptions: {
        target: "ES2020",
        module: "ESNext",
        lib: ["ES2020"],
        outDir: "./dist",
        rootDir: "./src",
        strict: true,
        esModuleInterop: true,
        skipLibCheck: true,
        forceConsistentCasingInFileNames: true,
        moduleResolution: "node",
        resolveJsonModule: true,
      },
      include: ["src/**/*"],
      exclude: ["node_modules"],
    },
    null,
    2
  );
}
