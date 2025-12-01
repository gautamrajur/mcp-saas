import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Book, Code, Zap, Settings, Shield, Plug } from "lucide-react";

const docSections = [
  {
    title: "Getting Started",
    icon: Book,
    description: "Learn the basics of MCP Builder",
    href: "/docs/getting-started",
  },
  {
    title: "Building Servers",
    icon: Code,
    description: "Create and configure MCP servers",
    href: "/docs/building-servers",
  },
  {
    title: "Connectors",
    icon: Plug,
    description: "Use pre-built connectors",
    href: "/docs/connectors",
  },
  {
    title: "Deployment",
    icon: Zap,
    description: "Deploy your servers to production",
    href: "/docs/deployment",
  },
  {
    title: "Security",
    icon: Shield,
    description: "Security best practices",
    href: "/docs/security",
  },
  {
    title: "API Reference",
    icon: Settings,
    description: "Complete API documentation",
    href: "/docs/api",
  },
];

export default function DocsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Documentation</h1>
        <p className="text-muted-foreground">
          Learn how to build, deploy, and manage MCP servers
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {docSections.map((section) => {
          const Icon = section.icon;
          return (
            <Card key={section.title} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Icon className="h-6 w-6 text-primary" />
                  <CardTitle>{section.title}</CardTitle>
                </div>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href={section.href}>
                  <Button variant="outline" className="w-full">
                    Read More
                  </Button>
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
