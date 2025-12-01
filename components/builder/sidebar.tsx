"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Database,
  Globe,
  FileText,
  MessageSquare,
  Plus,
  Search,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface BuilderSidebarProps {
  onSelectComponent: (type: "tool" | "resource" | "prompt", id?: string) => void;
}

const componentCategories = [
  {
    name: "Data Sources",
    icon: Database,
    items: [
      { name: "PostgreSQL", type: "resource" as const, icon: Database },
      { name: "REST API", type: "resource" as const, icon: Globe },
      { name: "File Storage", type: "resource" as const, icon: FileText },
    ],
  },
  {
    name: "Tools",
    icon: MessageSquare,
    items: [
      { name: "Custom Tool", type: "tool" as const, icon: MessageSquare },
    ],
  },
  {
    name: "Prompts",
    icon: FileText,
    items: [
      { name: "Custom Prompt", type: "prompt" as const, icon: FileText },
    ],
  },
];

export function BuilderSidebar({ onSelectComponent }: BuilderSidebarProps) {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="flex h-full flex-col bg-muted/30">
      <div className="border-b p-4">
        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search components..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {componentCategories.map((category) => (
          <Card key={category.name}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <category.icon className="h-4 w-4" />
                {category.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {category.items
                .filter((item) =>
                  item.name.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((item) => (
                  <Button
                    key={item.name}
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => onSelectComponent(item.type)}
                  >
                    <item.icon className="mr-2 h-4 w-4" />
                    {item.name}
                  </Button>
                ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
