"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/components/providers";
import { Save } from "lucide-react";

interface ResourceConfiguratorProps {
  serverId: string;
  resourceId?: string;
}

export function ResourceConfigurator({
  serverId,
  resourceId,
}: ResourceConfiguratorProps) {
  const [uri, setUri] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sourceType, setSourceType] = useState("postgres");
  const [sourceConfig, setSourceConfig] = useState("{}");

  const { data: server } = trpc.servers.getById.useQuery({ serverId });

  useEffect(() => {
    if (resourceId && server?.resources) {
      const resource = server.resources.find((r) => r.id === resourceId);
      if (resource) {
        setUri(resource.uri);
        setName(resource.name);
        setDescription(resource.description || "");
        setSourceType(resource.sourceType);
        setSourceConfig(JSON.stringify(resource.sourceConfig, null, 2));
      }
    }
  }, [resourceId, server]);

  const handleSave = () => {
    try {
      const config = JSON.parse(sourceConfig);
      // TODO: Save resource via tRPC
      console.log("Saving resource:", {
        uri,
        name,
        description,
        sourceType,
        sourceConfig: config,
      });
    } catch (error) {
      alert("Invalid JSON configuration");
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Configure Resource</h2>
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
            <Label htmlFor="resource-uri">URI</Label>
            <Input
              id="resource-uri"
              value={uri}
              onChange={(e) => setUri(e.target.value)}
              placeholder="database://customers"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="resource-name">Name</Label>
            <Input
              id="resource-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Customer Database"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="resource-description">Description</Label>
            <Textarea
              id="resource-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Access to customer database"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Source Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Source Type</Label>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value)}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="postgres">PostgreSQL</option>
              <option value="mysql">MySQL</option>
              <option value="api">REST API</option>
              <option value="s3">S3 Storage</option>
              <option value="custom">Custom</option>
            </select>
          </div>
          <div className="space-y-2">
            <Label>Configuration (JSON)</Label>
            <Textarea
              value={sourceConfig}
              onChange={(e) => setSourceConfig(e.target.value)}
              className="font-mono text-sm"
              rows={8}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
