"use client";

import { Handle, Position, NodeProps } from "reactflow";
import { Card } from "@/components/ui/card";
import { Database } from "lucide-react";

export function ResourceNode({ data, selected }: NodeProps) {
  return (
    <Card className={`min-w-[200px] ${selected ? "ring-2 ring-primary" : ""}`}>
      <div className="flex items-center gap-2 p-3 border-b">
        <Database className="h-4 w-4 text-blue-500" />
        <div className="flex-1">
          <div className="font-semibold text-sm">{data.name || "Resource"}</div>
          <div className="text-xs text-muted-foreground">Resource</div>
        </div>
      </div>
      <div className="p-2">
        <p className="text-xs text-muted-foreground">{data.description || "No description"}</p>
        <p className="text-xs font-mono text-muted-foreground mt-1">{data.uri || ""}</p>
      </div>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </Card>
  );
}

