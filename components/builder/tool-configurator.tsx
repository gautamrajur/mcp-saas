"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/components/providers";
import { Save } from "lucide-react";

interface ToolConfiguratorProps {
  serverId: string;
  toolId?: string;
}

export function ToolConfigurator({ serverId, toolId }: ToolConfiguratorProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [inputSchema, setInputSchema] = useState("{}");

  const { data: server } = trpc.servers.getById.useQuery({ serverId });

  useEffect(() => {
    if (toolId && server?.tools) {
      const tool = server.tools.find((t) => t.id === toolId);
      if (tool) {
        setName(tool.name);
        setDescription(tool.description || "");
        setInputSchema(JSON.stringify(tool.inputSchema, null, 2));
      }
    }
  }, [toolId, server]);

  const handleSave = () => {
    try {
      const schema = JSON.parse(inputSchema);
      // TODO: Save tool via tRPC
      console.log("Saving tool:", { name, description, inputSchema: schema });
    } catch (error) {
      alert("Invalid JSON schema");
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Configure Tool</h2>
        <Button size="sm" onClick={handleSave}>
          <Save className="mr-2 h-4 w-4" />
          Save
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tool-name">Tool Name</Label>
            <Input
              id="tool-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="getUserById"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tool-description">Description</Label>
            <Textarea
              id="tool-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Get user information by ID"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Input Schema (JSON)</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={inputSchema}
            onChange={(e) => setInputSchema(e.target.value)}
            className="font-mono text-sm"
            rows={10}
          />
          <p className="text-xs text-muted-foreground mt-2">
            Define the input parameters for this tool using JSON Schema
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Implementation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Implementation Type</Label>
            <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option value="api">REST API</option>
              <option value="database">Database Query</option>
              <option value="custom">Custom Code</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Configuration</Label>
            <Textarea
              placeholder='{"endpoint": "https://api.example.com/users", "method": "GET"}'
              rows={4}
              className="font-mono text-sm"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
