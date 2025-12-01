"use client";

import { useParams, useRouter } from "next/navigation";
import { trpc } from "@/components/providers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Server, Play, Settings, BarChart3, FileText } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export default function ServerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const serverId = params.id as string;

  const { data: server, isLoading } = trpc.servers.getById.useQuery({
    serverId,
  });

  const deployMutation = trpc.servers.deploy.useMutation({
    onSuccess: () => {
      // Refresh server data
      router.refresh();
    },
  });

  if (isLoading) {
    return <div className="text-center py-12">Loading server...</div>;
  }

  if (!server) {
    return <div className="text-center py-12">Server not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold">{server.name}</h1>
            <Badge
              variant={
                server.status === "active"
                  ? "default"
                  : server.status === "error"
                  ? "destructive"
                  : "secondary"
              }
            >
              {server.status}
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">{server.description}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              deployMutation.mutate({ serverId: server.id });
            }}
            disabled={deployMutation.isLoading || server.status === "deploying"}
          >
            <Play className="mr-2 h-4 w-4" />
            {deployMutation.isLoading ? "Deploying..." : "Deploy"}
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/dashboard/servers/${server.id}/edit`}>
              <Settings className="mr-2 h-4 w-4" />
              Edit
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Environment</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold capitalize">{server.environment}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Tools</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{server.tools?.length || 0}</p>
            <p className="text-xs text-muted-foreground">Configured tools</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Resources</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{server.resources?.length || 0}</p>
            <p className="text-xs text-muted-foreground">Available resources</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Server Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Server ID</span>
              <span className="font-mono text-sm">{server.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Slug</span>
              <span className="font-mono text-sm">{server.slug}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Created</span>
              <span>{format(new Date(server.createdAt), "MMM d, yyyy")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Last Updated</span>
              <span>{format(new Date(server.updatedAt), "MMM d, yyyy")}</span>
            </div>
            {server.deployments && server.deployments[0] && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Endpoint</span>
                <span className="font-mono text-sm">
                  {server.deployments[0].endpointUrl || "Not deployed"}
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href={`/dashboard/servers/${server.id}/edit`}>
                <Settings className="mr-2 h-4 w-4" />
                Edit Configuration
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href={`/dashboard/servers/${server.id}/analytics`}>
                <BarChart3 className="mr-2 h-4 w-4" />
                View Analytics
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href={`/dashboard/servers/${server.id}/logs`}>
                <FileText className="mr-2 h-4 w-4" />
                View Logs
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href={`/dashboard/servers/${server.id}/test`}>
                <Server className="mr-2 h-4 w-4" />
                Test Server
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

