"use client";

import { use } from "react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { trpc } from "@/components/providers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BuilderCanvas } from "@/components/builder/canvas";
import { BuilderSidebar } from "@/components/builder/sidebar";
import { ToolConfigurator } from "@/components/builder/tool-configurator";
import { ResourceConfigurator } from "@/components/builder/resource-configurator";
import { PromptConfigurator } from "@/components/builder/prompt-configurator";
import { Save, Play } from "lucide-react";

export default function BuilderPage() {
  const params = useParams();
  const serverId = params.id as string;
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<"tool" | "resource" | "prompt" | null>(null);

  const { data: server } = trpc.servers.getById.useQuery({ serverId });
  const updateServer = trpc.servers.update.useMutation();

  const handleSave = () => {
    // Save current builder state
    updateServer.mutate({
      serverId,
      config: {
        nodes: [],
        edges: [],
      },
    });
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col">
      <div className="flex items-center justify-between border-b p-4">
        <div>
          <h1 className="text-2xl font-bold">{server?.name}</h1>
          <p className="text-sm text-muted-foreground">Visual Builder</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save
          </Button>
          <Button>
            <Play className="mr-2 h-4 w-4" />
            Deploy
          </Button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-64 border-r">
          <BuilderSidebar
            onSelectComponent={(type, id) => {
              setSelectedType(type);
              setSelectedNode(id);
            }}
          />
        </div>

        <div className="flex-1 relative">
          <BuilderCanvas
            serverId={serverId}
            onNodeSelect={(nodeId, type) => {
              setSelectedNode(nodeId);
              setSelectedType(type);
            }}
          />
        </div>

        {selectedNode && selectedType && (
          <div className="w-96 border-l overflow-y-auto">
            <Tabs defaultValue={selectedType} className="h-full">
              <TabsList className="w-full">
                <TabsTrigger value="tool">Tool</TabsTrigger>
                <TabsTrigger value="resource">Resource</TabsTrigger>
                <TabsTrigger value="prompt">Prompt</TabsTrigger>
              </TabsList>
              <TabsContent value="tool" className="mt-0">
                <ToolConfigurator
                  serverId={serverId}
                  toolId={selectedType === "tool" ? selectedNode : undefined}
                />
              </TabsContent>
              <TabsContent value="resource" className="mt-0">
                <ResourceConfigurator
                  serverId={serverId}
                  resourceId={selectedType === "resource" ? selectedNode : undefined}
                />
              </TabsContent>
              <TabsContent value="prompt" className="mt-0">
                <PromptConfigurator
                  serverId={serverId}
                  promptId={selectedType === "prompt" ? selectedNode : undefined}
                />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
}

