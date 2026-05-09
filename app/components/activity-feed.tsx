"use client";

import { Bot, MessageSquare, CheckCircle, AlertCircle, Clock } from "lucide-react";

interface ActivityItem {
  id: string;
  type: "task" | "message" | "success" | "error";
  agent: string;
  message: string;
  time: string;
}

const activities: ActivityItem[] = [
  { id: "1", type: "success", agent: "Builder", message: "Completed task: Build Mission Control Next.js app", time: "2 min ago" },
  { id: "2", type: "task", agent: "Foreman", message: "Delegated T002 to Builder agent", time: "5 min ago" },
  { id: "3", type: "message", agent: "Architect", message: "Reviewed OpenClaw configuration", time: "12 min ago" },
  { id: "4", type: "success", agent: "Schedule Manager", message: "Processed 3 calendar events", time: "18 min ago" },
  { id: "5", type: "task", agent: "Foreman", message: "Created task: Review system architecture", time: "25 min ago" },
  { id: "6", type: "error", agent: "Builder", message: "Failed: npm install timeout (retrying)", time: "28 min ago" },
];

const typeIcons = {
  task: Bot,
  message: MessageSquare,
  success: CheckCircle,
  error: AlertCircle,
};

const typeColors = {
  task: "text-cyan-400",
  message: "text-blue-400",
  success: "text-green-400",
  error: "text-red-400",
};

export function ActivityFeed() {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-700 flex items-center justify-between">
        <h3 className="text-white font-medium flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          Recent Activity
        </h3>
        <span className="text-xs text-slate-500">{activities.length} events</span>
      </div>
      
      <div className="divide-y divide-slate-700/50">
        {activities.map((activity) => {
          const Icon = typeIcons[activity.type];
          return (
            <div key={activity.id} className="px-5 py-3 hover:bg-slate-700/30 transition-colors">
              <div className="flex items-start gap-3">
                <Icon className={`w-4 h-4 mt-0.5 ${typeColors[activity.type]}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm">{activity.message}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-slate-500">{activity.agent}</span>
                    <span className="text-xs text-slate-600">•</span>
                    <span className="text-xs text-slate-500">{activity.time}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}