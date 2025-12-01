export interface ServerConfig {
  name: string;
  version: string;
  tools: ToolConfig[];
  resources: ResourceConfig[];
  prompts: PromptConfig[];
  connectors: ConnectorConfig[];
}

export interface ToolConfig {
  name: string;
  description: string;
  inputSchema: any;
  implementation: {
    type: "api" | "database" | "custom";
    config: any;
  };
}

export interface ResourceConfig {
  uri: string;
  name: string;
  description: string;
  mimeType?: string;
  sourceType: string;
  sourceConfig: any;
}

export interface PromptConfig {
  name: string;
  description: string;
  template: string;
  arguments: Array<{
    name: string;
    description: string;
    required: boolean;
  }>;
}

export interface ConnectorConfig {
  id: string;
  name: string;
  config: any;
}

export interface DeploymentResult {
  success: boolean;
  url?: string;
  logs?: string;
  error?: string;
}

