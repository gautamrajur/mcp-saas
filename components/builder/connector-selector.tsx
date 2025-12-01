"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Database, Globe, Cloud, MessageCircle, FileText } from "lucide-react";

interface ConnectorSelectorProps {
  onSelect: (data: any) => void;
  onCancel: () => void;
}

const connectors = [
  { id: "postgres", name: "PostgreSQL", icon: Database, category: "database" },
  { id: "rest-api", name: "REST API", icon: Globe, category: "api" },
  { id: "google-drive", name: "Google Drive", icon: Cloud, category: "storage" },
  { id: "slack", name: "Slack", icon: MessageCircle, category: "communication" },
  { id: "openapi", name: "OpenAPI/Swagger", icon: FileText, category: "api" },
];

export function ConnectorSelector({ onSelect, onCancel }: ConnectorSelectorProps) {
  return (
    <div className="p-4 space-y-4">
      <div>
        <h3 className="font-semibold mb-2">Select Connector</h3>
        <p className="text-sm text-muted-foreground">
          Choose a pre-built connector to add to your server
        </p>
      </div>
      <div className="space-y-2">
        {connectors.map((connector) => {
          const Icon = connector.icon;
          return (
            <Card
              key={connector.id}
              className="cursor-pointer hover:bg-accent transition-colors"
              onClick={() => onSelect(connector)}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-primary" />
                  <div className="flex-1">
                    <div className="font-medium">{connector.name}</div>
                    <div className="text-xs text-muted-foreground capitalize">
                      {connector.category}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <Button variant="outline" onClick={onCancel} className="w-full">
        Cancel
      </Button>
    </div>
  );
}

