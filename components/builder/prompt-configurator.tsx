"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/components/providers";
import { Save } from "lucide-react";

interface PromptConfiguratorProps {
  serverId: string;
  promptId?: string;
}

export function PromptConfigurator({
  serverId,
  promptId,
}: PromptConfiguratorProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [template, setTemplate] = useState("");
  const [arguments_, setArguments] = useState("[]");

  const { data: server } = trpc.servers.getById.useQuery({ serverId });

  useEffect(() => {
    if (promptId && server?.prompts) {
      const prompt = server.prompts.find((p) => p.id === promptId);
      if (prompt) {
        setName(prompt.name);
        setDescription(prompt.description || "");
        setTemplate(prompt.template);
        setArguments(JSON.stringify(prompt.arguments, null, 2));
      }
    }
  }, [promptId, server]);

  const handleSave = () => {
    try {
      const args = JSON.parse(arguments_);
      // TODO: Save prompt via tRPC
      console.log("Saving prompt:", { name, description, template, arguments: args });
    } catch (error) {
      alert("Invalid JSON for arguments");
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Configure Prompt</h2>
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
            <Label htmlFor="prompt-name">Prompt Name</Label>
            <Input
              id="prompt-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="generateReport"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="prompt-description">Description</Label>
            <Textarea
              id="prompt-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Generate a report based on user input"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Prompt Template</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={template}
            onChange={(e) => setTemplate(e.target.value)}
            placeholder="Generate a report for {{user}} about {{topic}}"
            rows={8}
            className="font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground mt-2">
            Use {"{{variable}}"} syntax for template variables
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Arguments (JSON)</CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={arguments_}
            onChange={(e) => setArguments(e.target.value)}
            className="font-mono text-sm"
            rows={6}
            placeholder='[{"name": "user", "description": "User name", "required": true}]'
          />
        </CardContent>
      </Card>
    </div>
  );
}
