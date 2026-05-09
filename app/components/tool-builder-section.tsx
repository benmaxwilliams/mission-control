"use client";

import { Wrench, Plus, Play, Code, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Tool {
  id: string;
  name: string;
  description: string;
  status: "active" | "draft" | "deprecated";
  uses: number;
}

const tools: Tool[] = [
  { id: "1", name: "File Reader", description: "Read files from the filesystem", status: "active", uses: 142 },
  { id: "2", name: "Command Executor", description: "Execute shell commands", status: "active", uses: 98 },
  { id: "3", name: "Web Search", description: "Search the web via Brave API", status: "active", uses: 76 },
  { id: "4", name: "Web Fetcher", description: "Fetch and extract web content", status: "active", uses: 54 },
  { id: "5", name: "Browser Controller", description: "Control headless browser", status: "draft", uses: 12 },
  { id: "6", name: "Memory Manager", description: "Store and retrieve memories", status: "active", uses: 33 },
];

const statusVariants = {
  active: "bg-green-500/20 text-green-400 border-green-500/30",
  draft: "bg-amber-500/20 text-amber-400 border-amber-500/30",
  deprecated: "bg-red-500/20 text-red-400 border-red-500/30",
};

export function ToolBuilderSection() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <Wrench className="w-5 h-5 text-cyan-400" />
          Tool Builder
        </h3>
        <Button variant="outline" size="sm" className="border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800">
          <Plus className="w-4 h-4 mr-2" />
          New Tool
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool) => (
          <Card key={tool.id} className="bg-slate-800/50 border-slate-700 hover:border-slate-600 transition-colors">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white text-base">{tool.name}</CardTitle>
                <Badge variant="outline" className={statusVariants[tool.status]}>
                  {tool.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-slate-400 text-sm mb-4">{tool.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">{tool.uses} uses</span>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-white">
                    <Code className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-white">
                    <Play className="w-4 h-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}