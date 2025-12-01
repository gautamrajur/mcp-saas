import { pgTable, uuid, varchar, text, timestamp, jsonb, integer, boolean, pgEnum, date, bigint } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// Enums
export const subscriptionTierEnum = pgEnum("subscription_tier", ["free", "team", "business", "enterprise"]);
export const orgRoleEnum = pgEnum("org_role", ["owner", "admin", "developer", "viewer"]);
export const serverStatusEnum = pgEnum("server_status", ["draft", "deploying", "active", "error", "paused"]);
export const environmentEnum = pgEnum("environment", ["development", "production"]);
export const deploymentStatusEnum = pgEnum("deployment_status", ["pending", "building", "deploying", "active", "failed", "rolled_back"]);
export const connectorCategoryEnum = pgEnum("connector_category", ["database", "crm", "storage", "communication", "custom"]);
export const authTypeEnum = pgEnum("auth_type", ["oauth", "api_key", "basic", "custom"]);
export const apiCallStatusEnum = pgEnum("api_call_status", ["success", "error"]);
export const subscriptionStatusEnum = pgEnum("subscription_status", ["active", "cancelled", "past_due"]);

// Users
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  avatarUrl: varchar("avatar_url", { length: 500 }),
  subscriptionTier: subscriptionTierEnum("subscription_tier").default("free"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Organizations
export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  ownerId: uuid("owner_id").references(() => users.id).notNull(),
  subscriptionTier: subscriptionTierEnum("subscription_tier").default("free"),
  stripeCustomerId: varchar("stripe_customer_id", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Organization Members
export const orgMembers = pgTable("org_members", {
  orgId: uuid("org_id").references(() => organizations.id).notNull(),
  userId: uuid("user_id").references(() => users.id).notNull(),
  role: orgRoleEnum("role").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// MCP Servers
export const mcpServers = pgTable("mcp_servers", {
  id: uuid("id").primaryKey().defaultRandom(),
  orgId: uuid("org_id").references(() => organizations.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull(),
  description: text("description"),
  status: serverStatusEnum("status").default("draft").notNull(),
  config: jsonb("config").notNull().default({}),
  environment: environmentEnum("environment").default("development").notNull(),
  createdBy: uuid("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// MCP Server Versions
export const mcpServerVersions = pgTable("mcp_server_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  serverId: uuid("server_id").references(() => mcpServers.id).notNull(),
  version: integer("version").notNull(),
  config: jsonb("config").notNull(),
  changelog: text("changelog"),
  deployedAt: timestamp("deployed_at"),
  deployedBy: uuid("deployed_by").references(() => users.id),
});

// MCP Tools
export const mcpTools = pgTable("mcp_tools", {
  id: uuid("id").primaryKey().defaultRandom(),
  serverId: uuid("server_id").references(() => mcpServers.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  inputSchema: jsonb("input_schema").notNull(),
  implementation: text("implementation").notNull(),
  order: integer("order").default(0),
});

// MCP Resources
export const mcpResources = pgTable("mcp_resources", {
  id: uuid("id").primaryKey().defaultRandom(),
  serverId: uuid("server_id").references(() => mcpServers.id).notNull(),
  uri: varchar("uri", { length: 500 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  mimeType: varchar("mime_type", { length: 100 }),
  sourceType: varchar("source_type", { length: 50 }).notNull(),
  sourceConfig: jsonb("source_config").notNull(),
});

// MCP Prompts
export const mcpPrompts = pgTable("mcp_prompts", {
  id: uuid("id").primaryKey().defaultRandom(),
  serverId: uuid("server_id").references(() => mcpServers.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  template: text("template").notNull(),
  arguments: jsonb("arguments").notNull().default([]),
});

// Deployments
export const deployments = pgTable("deployments", {
  id: uuid("id").primaryKey().defaultRandom(),
  serverId: uuid("server_id").references(() => mcpServers.id).notNull(),
  versionId: uuid("version_id").references(() => mcpServerVersions.id),
  status: deploymentStatusEnum("status").default("pending").notNull(),
  containerId: varchar("container_id", { length: 255 }),
  endpointUrl: varchar("endpoint_url", { length: 500 }),
  buildLogs: text("build_logs"),
  errorMessage: text("error_message"),
  deployedAt: timestamp("deployed_at"),
  deployedBy: uuid("deployed_by").references(() => users.id),
});

// Connectors
export const connectors = pgTable("connectors", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  category: connectorCategoryEnum("category").notNull(),
  iconUrl: varchar("icon_url", { length: 500 }),
  description: text("description"),
  authType: authTypeEnum("auth_type").notNull(),
  configSchema: jsonb("config_schema").notNull(),
  isOfficial: boolean("is_official").default(false),
  installCount: integer("install_count").default(0),
});

// Connector Credentials
export const connectorCredentials = pgTable("connector_credentials", {
  id: uuid("id").primaryKey().defaultRandom(),
  orgId: uuid("org_id").references(() => organizations.id).notNull(),
  connectorId: uuid("connector_id").references(() => connectors.id).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  credentials: jsonb("credentials").notNull(), // Encrypted
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// API Calls
export const apiCalls = pgTable("api_calls", {
  id: uuid("id").primaryKey().defaultRandom(),
  serverId: uuid("server_id").references(() => mcpServers.id).notNull(),
  toolName: varchar("tool_name", { length: 255 }),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  durationMs: integer("duration_ms"),
  status: apiCallStatusEnum("status").notNull(),
  errorMessage: text("error_message"),
  userAgent: varchar("user_agent", { length: 500 }),
});

// Usage Metrics
export const usageMetrics = pgTable("usage_metrics", {
  orgId: uuid("org_id").references(() => organizations.id).notNull(),
  serverId: uuid("server_id").references(() => mcpServers.id).notNull(),
  date: date("date").notNull(),
  totalCalls: integer("total_calls").default(0),
  successfulCalls: integer("successful_calls").default(0),
  failedCalls: integer("failed_calls").default(0),
  totalDurationMs: bigint("total_duration_ms", { mode: "number" }).default(0),
  uniqueUsers: integer("unique_users").default(0),
});

// Subscriptions
export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  orgId: uuid("org_id").references(() => organizations.id).notNull(),
  tier: subscriptionTierEnum("tier").notNull(),
  stripeSubscriptionId: varchar("stripe_subscription_id", { length: 255 }),
  status: subscriptionStatusEnum("status").notNull(),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
});

// Usage Limits
export const usageLimits = pgTable("usage_limits", {
  orgId: uuid("org_id").references(() => organizations.id).notNull(),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  serversLimit: integer("servers_limit").notNull(),
  serversUsed: integer("servers_used").default(0),
  apiCallsLimit: integer("api_calls_limit").notNull(),
  apiCallsUsed: integer("api_calls_used").default(0),
});

// NextAuth.js required tables
export const accounts = pgTable("accounts", {
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 255 }).notNull(),
  provider: varchar("provider", { length: 255 }).notNull(),
  providerAccountId: varchar("provider_account_id", { length: 255 }).notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: varchar("token_type", { length: 255 }),
  scope: varchar("scope", { length: 255 }),
  id_token: text("id_token"),
  session_state: varchar("session_state", { length: 255 }),
}, (table) => ({
  pk: { primaryKey: [table.provider, table.providerAccountId] },
}));

export const sessions = pgTable("sessions", {
  sessionToken: varchar("session_token", { length: 255 }).primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires").notNull(),
});

export const verificationTokens = pgTable("verification_tokens", {
  identifier: varchar("identifier", { length: 255 }).notNull(),
  token: varchar("token", { length: 255 }).notNull(),
  expires: timestamp("expires").notNull(),
}, (table) => ({
  pk: { primaryKey: [table.identifier, table.token] },
}));

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  organizations: many(organizations),
  createdServers: many(mcpServers),
  accounts: many(accounts),
  sessions: many(sessions),
}));

export const organizationsRelations = relations(organizations, ({ one, many }) => ({
  owner: one(users, {
    fields: [organizations.ownerId],
    references: [users.id],
  }),
  members: many(orgMembers),
  servers: many(mcpServers),
  credentials: many(connectorCredentials),
}));

export const mcpServersRelations = relations(mcpServers, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [mcpServers.orgId],
    references: [organizations.id],
  }),
  creator: one(users, {
    fields: [mcpServers.createdBy],
    references: [users.id],
  }),
  versions: many(mcpServerVersions),
  tools: many(mcpTools),
  resources: many(mcpResources),
  prompts: many(mcpPrompts),
  deployments: many(deployments),
}));

