"use client";

import { use } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";

export default function LogsPage() {
  const params = useParams();
  const serverId = params.id as string;
  const [searchQuery, setSearchQuery] = useState("");

  // Mock log data
  const logs = [
    {
      id: "1",
      timestamp: new Date().toISOString(),
      tool: "getUserById",
      status: "success",
      duration: 123,
      message: "Tool executed successfully",
    },
    {
      id: "2",
      timestamp: new Date(Date.now() - 60000).toISOString(),
      tool: "createUser",
      status: "error",
      duration: 45,
      message: "Validation failed",
    },
  ];

  const filteredLogs = logs.filter(
    (log) =>
      log.tool.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Server Logs</h1>
          <p className="text-muted-foreground">
            View and search through your server's execution logs
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search logs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-lg border p-4 hover:bg-muted/50"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                    <span
                      className={`rounded-full px-2 py-1 text-xs ${
                        log.status === "success"
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                  <div className="mt-1">
                    <span className="font-medium">{log.tool}</span>
                    <span className="text-muted-foreground ml-2">
                      {log.message}
                    </span>
                  </div>
                </div>
                <div className="text-sm text-muted-foreground">
                  {log.duration}ms
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

