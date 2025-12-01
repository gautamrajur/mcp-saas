// Pre-built connector definitions
import { connectors } from "@/lib/db/schema";
import { v4 as uuidv4 } from "uuid";

export const defaultConnectors = [
  {
    id: uuidv4(),
    name: "PostgreSQL",
    slug: "postgresql",
    category: "database" as const,
    iconUrl: "/connectors/postgresql.svg",
    description: "Connect to PostgreSQL databases and query data",
    authType: "basic" as const,
    configSchema: {
      type: "object",
      properties: {
        host: { type: "string" },
        port: { type: "number", default: 5432 },
        database: { type: "string" },
        username: { type: "string" },
        password: { type: "string" },
      },
      required: ["host", "database", "username", "password"],
    },
    isOfficial: true,
    installCount: 0,
  },
  {
    id: uuidv4(),
    name: "REST API",
    slug: "rest-api",
    category: "custom" as const,
    iconUrl: "/connectors/rest.svg",
    description: "Connect to any REST API endpoint",
    authType: "api_key" as const,
    configSchema: {
      type: "object",
      properties: {
        baseUrl: { type: "string" },
        apiKey: { type: "string" },
        headers: { type: "object" },
      },
      required: ["baseUrl"],
    },
    isOfficial: true,
    installCount: 0,
  },
  {
    id: uuidv4(),
    name: "Google Drive",
    slug: "google-drive",
    category: "storage" as const,
    iconUrl: "/connectors/google-drive.svg",
    description: "Access and manage files in Google Drive",
    authType: "oauth" as const,
    configSchema: {
      type: "object",
      properties: {
        clientId: { type: "string" },
        clientSecret: { type: "string" },
      },
      required: ["clientId", "clientSecret"],
    },
    isOfficial: true,
    installCount: 0,
  },
  {
    id: uuidv4(),
    name: "Slack",
    slug: "slack",
    category: "communication" as const,
    iconUrl: "/connectors/slack.svg",
    description: "Send messages and read channels from Slack",
    authType: "oauth" as const,
    configSchema: {
      type: "object",
      properties: {
        botToken: { type: "string" },
      },
      required: ["botToken"],
    },
    isOfficial: true,
    installCount: 0,
  },
  {
    id: uuidv4(),
    name: "OpenAPI/Swagger",
    slug: "openapi",
    category: "custom" as const,
    iconUrl: "/connectors/openapi.svg",
    description: "Import APIs from OpenAPI/Swagger specifications",
    authType: "api_key" as const,
    configSchema: {
      type: "object",
      properties: {
        specUrl: { type: "string" },
        apiKey: { type: "string" },
      },
      required: ["specUrl"],
    },
    isOfficial: true,
    installCount: 0,
  },
];
