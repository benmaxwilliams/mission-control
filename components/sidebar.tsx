"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutGrid, 
  Wrench, 
  Clock, 
  Settings, 
  Bot, 
  Circle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";

const navigation = [
  { name: "Overview", href: "/", icon: LayoutGrid },
  { name: "Tool Builder", href: "/tools", icon: Wrench },
  { name: "Activity", href: "/activity", icon: Clock },
  { name: "Settings", href: "/settings", icon: Settings },
];

const agents = [
  { name: "Foreman", status: "online", lastActivity: "2 min ago" },
  { name: "Builder", status: "online", lastActivity: "1 min ago" },
  { name: "Schedule Manager", status: "offline", lastActivity: "1 hour ago" },
  { name: "Architect", status: "online", lastActivity: "5 min ago" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="flex h-full w-[240px] flex-col bg-background-secondary border-r border-border">
      {/* Logo */}
      <div className="flex h-[52px] items-center gap-2 px-4 border-b border-border">
        <Settings className="h-5 w-5 text-primary" />
        <span className="font-semibold text-sm">Mission Control</span>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors",
                  isActive
                    ? "bg-background-tertiary text-foreground border-l-2 border-primary"
                    : "text-muted-foreground hover:bg-background-tertiary hover:text-foreground"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Agent Status */}
      <div className="border-t border-border p-4">
        <h3 className="text-xs font-medium text-muted-foreground mb-3">AGENT STATUS</h3>
        <div className="space-y-3">
          {agents.map((agent) => (
            <div key={agent.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{agent.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <Circle 
                  className={cn(
                    "h-2 w-2 fill-current",
                    agent.status === "online" ? "text-success" : "text-muted-foreground"
                  )} 
                />
                <span className="text-xs text-muted-foreground">{agent.lastActivity}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}