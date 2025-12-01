"use client";

import { useParams, useRouter } from "next/navigation";
import { trpc } from "@/components/providers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Link from "next/link";

export default function EditServerPage() {
  const params = useParams();
  const router = useRouter();
  const serverId = params.id as string;

  const { data: server, isLoading } = trpc.servers.getById.useQuery({
    serverId,
  });

  const updateServer = trpc.servers.update.useMutation({
    onSuccess: () => {
      router.push(`/dashboard/servers/${serverId}`);
    },
  });

  if (isLoading) {
    return <div className="text-center py-12">Loading server...</div>;
  }

  if (!server) {
    return <div className="text-center py-12">Server not found</div>;
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    updateServer.mutate({
      serverId,
      name: formData.get("name") as string,
      description: formData.get("description") as string,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Edit Server</h1>
        <p className="text-muted-foreground">
          Update your server configuration
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Server Details</CardTitle>
          <CardDescription>
            Update your server name and description
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Server Name</Label>
              <Input
                id="name"
                name="name"
                defaultValue={server.name}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                name="description"
                defaultValue={server.description || ""}
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={updateServer.isLoading}>
                {updateServer.isLoading ? "Saving..." : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Visual Builder</CardTitle>
          <CardDescription>
            Use the visual builder to configure tools, resources, and prompts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild className="w-full">
            <Link href={`/dashboard/servers/${serverId}/edit/builder`}>
              Open Visual Builder
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

