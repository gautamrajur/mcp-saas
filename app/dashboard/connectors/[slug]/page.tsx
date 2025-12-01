"use client";

import { useParams } from "next/navigation";
import { trpc } from "@/components/providers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export default function ConnectorDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { data: connector, isLoading } = trpc.connectors.getBySlug.useQuery({ slug });
  const [config, setConfig] = useState<Record<string, any>>({});

  if (isLoading) {
    return <div className="text-center py-12">Loading connector...</div>;
  }

  if (!connector) {
    return <div className="text-center py-12">Connector not found</div>;
  }

  const schema = connector.configSchema as any;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Save connector configuration
    alert("Connector configuration saved!");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
          <span className="text-primary font-bold">{connector.name.charAt(0)}</span>
        </div>
        <div>
          <h1 className="text-3xl font-bold">{connector.name}</h1>
          <p className="text-muted-foreground">{connector.description}</p>
        </div>
        <Badge variant="secondary" className="ml-auto">
          {connector.category}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>
              Set up authentication and connection settings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {Object.entries(schema.properties || {}).map(([key, prop]: [string, any]) => (
                <div key={key} className="space-y-2">
                  <Label htmlFor={key}>{prop.title || key}</Label>
                  <Input
                    id={key}
                    type={prop.format === "password" ? "password" : "text"}
                    value={config[key] || ""}
                    onChange={(e) =>
                      setConfig({ ...config, [key]: e.target.value })
                    }
                    placeholder={prop.default?.toString() || ""}
                    required={schema.required?.includes(key)}
                  />
                </div>
              ))}
              <Button type="submit" className="w-full">
                Save Configuration
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Capabilities</CardTitle>
            <CardDescription>
              Available tools and resources from this connector
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Configure this connector to use its tools and resources in your MCP servers.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

