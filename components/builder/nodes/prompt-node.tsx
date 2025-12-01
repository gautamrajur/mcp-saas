"use client";

import { Handle, Position, NodeProps } from "reactflow";
import { Card } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";

export function PromptNode({ data, selected }: NodeProps) {
  return (
    <Card className={`min-w-[200px] ${selected ? "ring-2 ring-primary" : ""}`}>
      <div className="flex items-center gap-2 p-3 border-b">
        <MessageSquare className="h-4 w-4 text-green-500" />
        <div className="flex-1">
          <div className="font-semibold text-sm">{data.name || "Prompt"}</div>
          <div className="text-xs text-muted-foreground">Prompt</div>
        </div>
      </div>
      <div className="p-2">
        <p className="text-xs text-muted-foreground">{data.description || "No description"}</p>
      </div>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </Card>
  );
}

