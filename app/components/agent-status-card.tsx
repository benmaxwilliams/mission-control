"use client";

import { cn } from "@/lib/utils";
import { Bot, Zap, Clock } from "lucide-react";

interface AgentStatusCardProps {
  name: string;
  role: string;
  status: "online" | "busy" | "idle" | "offline";
  tasks: number;
  lastActive: string;
}

const statusColors = {
  online: "bg-green-500",
  busy: "bg-amber-500",
  idle: "bg-slate-500",
  offline: "bg-red-500",
};

const statusTextColors = {
  online: "text-green-400",
  busy: "text-amber-400",
  idle: "text-slate-400",
  offline: "text-red-400",
};

export function AgentStatusCard({ name, role, status, tasks, lastActive }: AgentStatusCardProps) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 hover:border-slate-600 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-slate-700 to-slate-600 rounded-lg flex items-center justify-center">
            <Bot className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-white font-medium">{name}</h3>
            <p className="text-slate-500 text-sm">{role}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={cn("w-2 h-2 rounded-full", statusColors[status])} />
          <span className={cn("text-xs capitalize", statusTextColors[status])}>{status}</span>
        </div>
      </div>

      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-2 text-slate-400">
          <Zap className="w-4 h-4" />
          <span>{tasks} tasks</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="w-4 h-4" />
          <span>{lastActive}</span>
        </div>
      </div>
    </div>
  );
}

export function AgentStatusGrid() {
  const agents = [
    { name: "Foreman", role: "Coordinator", status: "online" as const, tasks: 3, lastActive: "Just now" },
    { name: "Builder", role: "Implementation", status: "busy" as const, tasks: 2, lastActive: "1m ago" },
    { name: "Schedule Manager", role: "Calendar & Email", status: "idle" as const, tasks: 0, lastActive: "15m ago" },
    { name: "Architect", role: "System Review", status: "online" as const, tasks: 1, lastActive: "2m ago" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {agents.map((agent) => (
        <AgentStatusCard key={agent.name} {...agent} />
      ))}
    </div>
  );
}