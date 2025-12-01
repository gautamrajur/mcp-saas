import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-background to-muted">
      <div className="mx-auto max-w-4xl space-y-8 text-center">
        <h1 className="text-6xl font-bold tracking-tight">
          Build MCP Servers
          <br />
          <span className="text-primary">Without Code</span>
        </h1>
        <p className="text-xl text-muted-foreground">
          Visual drag-and-drop builder for Model Context Protocol servers.
          Deploy to production in minutes.
        </p>
        <div className="flex gap-4 justify-center">
          <Button asChild size="lg">
            <Link href="/auth/signup">Get Started</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/docs">Documentation</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

