"use client";

import { use } from "react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { trpc } from "@/components/providers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Play, CheckCircle, XCircle } from "lucide-react";

export default function TestPage() {
  const params = useParams();
  const serverId = params.id as string;
  const [selectedTool, setSelectedTool] = useState<string | null>(null);
  const [inputParams, setInputParams] = useState("{}");
  const [testResult, setTestResult] = useState<any>(null);
  const [isRunning, setIsRunning] = useState(false);

  const { data: server } = trpc.servers.getById.useQuery({ serverId });

  const handleRunTest = async () => {
    if (!selectedTool) return;

    setIsRunning(true);
    try {
      const params = JSON.parse(inputParams);
      // TODO: Actually call the MCP server
      // For now, simulate a response
      setTimeout(() => {
        setTestResult({
          success: true,
          output: { result: "Test executed successfully" },
          duration: 123,
        });
        setIsRunning(false);
      }, 1000);
    } catch (error) {
      setTestResult({
        success: false,
        error: "Invalid JSON parameters",
      });
      setIsRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Test Server</h1>
        <p className="text-muted-foreground">
          Test your MCP server tools and verify they work correctly
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Select Tool</CardTitle>
            <CardDescription>Choose a tool to test</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {server?.tools && server.tools.length > 0 ? (
              <div className="space-y-2">
                {server.tools.map((tool) => (
                  <Button
                    key={tool.id}
                    variant={selectedTool === tool.id ? "default" : "outline"}
                    className="w-full justify-start"
                    onClick={() => {
                      setSelectedTool(tool.id);
                      setTestResult(null);
                    }}
                  >
                    {tool.name}
                  </Button>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No tools configured yet
              </div>
            )}
          </CardContent>
        </Card>

        {selectedTool && (
          <Card>
            <CardHeader>
              <CardTitle>Input Parameters</CardTitle>
              <CardDescription>
                Enter the parameters for the selected tool
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Parameters (JSON)</Label>
                <Textarea
                  value={inputParams}
                  onChange={(e) => setInputParams(e.target.value)}
                  className="font-mono text-sm"
                  rows={8}
                  placeholder='{"id": "123"}'
                />
              </div>
              <Button
                onClick={handleRunTest}
                disabled={isRunning}
                className="w-full"
              >
                <Play className="mr-2 h-4 w-4" />
                {isRunning ? "Running..." : "Run Test"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {testResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {testResult.success ? (
                <>
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  Test Successful
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-500" />
                  Test Failed
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {testResult.success ? (
                <>
                  <div>
                    <Label>Output</Label>
                    <pre className="mt-2 rounded-md bg-muted p-4 text-sm overflow-auto">
                      {JSON.stringify(testResult.output, null, 2)}
                    </pre>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Duration: {testResult.duration}ms
                  </div>
                </>
              ) : (
                <div className="text-destructive">{testResult.error}</div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
