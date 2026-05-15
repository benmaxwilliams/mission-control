"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "./components/sidebar";
import { TopNav } from "./components/topnav";
import { AgentStatusGrid } from "./components/agent-status-card";
import { ActivityFeed } from "./components/activity-feed";
import { ToolBuilderSection } from "./components/tool-builder-section";
import { Activity, Bot, Zap, TrendingUp } from "lucide-react";

interface Task {
  id: string;
  status: string;
}

interface CronJob {
  id: string;
  enabled: boolean;
}

export default function Home() {
  const [taskCount, setTaskCount] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch tasks
      const tasksRes = await fetch("/api/tasks");
      const tasks: Task[] = await tasksRes.json();
      setTaskCount(tasks.length);
      setCompletedCount(tasks.filter(t => t.status === "done" || t.status === "complete").length);
      setActiveCount(tasks.filter(t => t.status === "in_progress" || t.status === "assigned").length);
      
      // Fetch cron jobs for active count
      const cronRes = await fetch("/api/cron");
      const crons: CronJob[] = await cronRes.json();
      const activeCrons = crons.filter(c => c.enabled).length;
      setActiveCount(prev => prev + activeCrons);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <TopNav />
      
      <main className="pl-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">Dashboard Overview</h1>
            <p className="text-slate-400">Monitor and control your multi-agent system</p>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                  <Bot className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Active Agents</p>
                  <p className="text-white text-2xl font-semibold">{loading ? "..." : activeCount}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Total Tasks</p>
                  <p className="text-white text-2xl font-semibold">{loading ? "..." : taskCount}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Completed</p>
                  <p className="text-white text-2xl font-semibold">{loading ? "..." : completedCount}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">In Progress</p>
                  <p className="text-white text-2xl font-semibold">{loading ? "..." : activeCount}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Agent Status - 2 columns */}
            <div className="lg:col-span-2">
              <h2 className="text-lg font-semibold text-white mb-4">Agent Status</h2>
              <AgentStatusGrid />
            </div>
            
            {/* Activity Feed - 1 column */}
            <div>
              <ActivityFeed />
            </div>
          </div>

          {/* Tool Builder Section */}
          <div>
            <ToolBuilderSection />
          </div>
        </div>
      </main>
    </div>
  );
}