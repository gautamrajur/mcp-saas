"use client";

import { useState, useCallback, useMemo } from "react";
import { Node, Edge } from "reactflow";
import { BuilderCanvas } from "@/components/builder/canvas";
import { BuilderSidebar } from "@/components/builder/sidebar";
import { trpc } from "@/components/providers";
import { v4 as uuidv4 } from "uuid";

interface VisualBuilderProps {
  serverId: string;
  server: any;
}

export function VisualBuilder({ serverId, server }: VisualBuilderProps) {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  const updateServer = trpc.servers.update.useMutation();

  const addTool = useCallback((tool: any) => {
    const newNode: Node = {
      id: uuidv4(),
      type: "tool",
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: tool,
    };
    setNodes((nds) => [...nds, newNode]);
  }, []);

  const addResource = useCallback((resource: any) => {
    const newNode: Node = {
      id: uuidv4(),
      type: "resource",
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: resource,
    };
    setNodes((nds) => [...nds, newNode]);
  }, []);

  const addPrompt = useCallback((prompt: any) => {
    const newNode: Node = {
      id: uuidv4(),
      type: "prompt",
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: prompt,
    };
    setNodes((nds) => [...nds, newNode]);
  }, []);

  const addConnector = useCallback((connector: any) => {
    const newNode: Node = {
      id: uuidv4(),
      type: "connector",
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: connector,
    };
    setNodes((nds) => [...nds, newNode]);
  }, []);

  const handleSave = useCallback(() => {
    const tools = nodes.filter((n) => n.type === "tool").map((n) => n.data);
    const resources = nodes.filter((n) => n.type === "resource").map((n) => n.data);
    const prompts = nodes.filter((n) => n.type === "prompt").map((n) => n.data);

    updateServer.mutate({
      serverId,
      config: {
        tools,
        resources,
        prompts,
        nodes: nodes.map((n) => ({
          id: n.id,
          type: n.type,
          position: n.position,
          data: n.data,
        })),
        edges,
      },
    });
  }, [nodes, edges, serverId, updateServer]);

  return (
    <div className="flex h-full">
      <BuilderSidebar
        onAddTool={addTool}
        onAddResource={addResource}
        onAddPrompt={addPrompt}
        onAddConnector={addConnector}
      />
      <div className="flex-1 relative">
        <BuilderCanvas
          initialNodes={nodes}
          initialEdges={edges}
          onNodesChange={setNodes}
          onEdgesChange={setEdges}
        />
      </div>
    </div>
  );
}

