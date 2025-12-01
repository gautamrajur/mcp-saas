"use client";

import { trpc } from "@/components/providers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Database, Globe, FileText, MessageSquare, Zap } from "lucide-react";
import Link from "next/link";

const connectorIcons: Record<string, any> = {
  database: Database,
  crm: MessageSquare,
  storage: FileText,
  communication: MessageSquare,
  custom: Zap,
};

export default function ConnectorsPage() {
  const { data: connectors, isLoading } = trpc.connectors.list.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Connectors</h1>
        <p className="text-muted-foreground">
          Browse and install pre-built connectors for your MCP servers
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading connectors...</div>
      ) : connectors && connectors.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {connectors.map((connector) => {
            const Icon = connectorIcons[connector.category] || Zap;
            return (
              <Card key={connector.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Icon className="h-6 w-6 text-primary" />
                      <div>
                        <CardTitle className="text-lg">{connector.name}</CardTitle>
                        <Badge variant="secondary" className="mt-1">
                          {connector.category}
                        </Badge>
                      </div>
                    </div>
                    {connector.isOfficial && (
                      <Badge variant="default">Official</Badge>
                    )}
                  </div>
                  <CardDescription>{connector.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {connector.installCount || 0} installs
                    </span>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/dashboard/connectors/${connector.slug}`}>
                        View Details
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Zap className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No connectors yet</h3>
            <p className="text-muted-foreground text-center">
              Connectors will appear here once they're added to the platform
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
