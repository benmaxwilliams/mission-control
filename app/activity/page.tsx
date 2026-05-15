"use client";

import { useState, useEffect, useCallback } from "react";
import { Sidebar } from "../components/sidebar";
import { TopNav } from "../components/topnav";
import { Activity, Search, Filter, ArrowUpRight, ArrowDownRight, Bot, MessageSquare, Terminal, Globe, ChevronDown } from "lucide-react";

interface ActivityEntry {
  id: string;
  type: string;
  agent: string;
  action: string;
  details?: string;
  status: string;
  timestamp: string;
  taskId?: string;
  projectId?: string;
}

type ViewMode = "feed" | "task" | "project" | "agent";

const getActivityIcon = (type: string) => {
  switch (type) {
    case "task": return <Terminal className="w-4 h-4" />;
    case "message": return <MessageSquare className="w-4 h-4" />;
    case "exec": return <Terminal className="w-4 h-4" />;
    case "agent": return <Bot className="w-4 h-4" />;
    case "web": return <Globe className="w-4 h-4" />;
    default: return <Activity className="w-4 h-4" />;
  }
};

const getActivityColor = (type: string, status: string) => {
  if (status === "error") return "text-red-400 bg-red-500/20";
  if (status === "success") return "text-green-400 bg-green-500/20";
  return "text-cyan-400 bg-cyan-500/20";
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "success": return "text-green-400";
    case "error": return "text-red-400";
    case "info": return "text-cyan-400";
    default: return "text-slate-400";
  }
};

const formatTimestamp = (timestamp: string) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  
  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
  return date.toLocaleDateString();
};

interface GroupedItems {
  count: number;
  items: ActivityEntry[];
}

export default function ActivityPage() {
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<ViewMode>("feed");
  const [filterType, setFilterType] = useState<string>("");
  const [filterAgent, setFilterAgent] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);
  
  // Stats
  const [stats, setStats] = useState({
    total: 0,
    success: 0,
    failed: 0,
    agents: 0
  });

  const fetchActivity = useCallback(async () => {
    setLoading(true);
    try {
      let url = "/api/activity?";
      if (viewMode !== "feed") {
        url += `groupBy=${viewMode}&`;
      }
      if (filterType) {
        url += `type=${filterType}&`;
      }
      if (filterAgent) {
        url += `agent=${filterAgent}&`;
      }
      
      const res = await fetch(url);
      const data = await res.json();
      
      if (viewMode === "feed") {
        setActivities(data);
        
        // Calculate stats
        const total = data.length;
        const success = data.filter((a: ActivityEntry) => a.status === "success").length;
        const failed = data.filter((a: ActivityEntry) => a.status === "error").length;
        const uniqueAgents = new Set(data.map((a: ActivityEntry) => a.agent)).size;
        
        setStats({ total, success, failed, agents: uniqueAgents });
      } else {
        setActivities([]);
        // Grouped data
        setStats({
          total: data.reduce((sum: number, g: GroupedItems) => sum + g.count, 0),
          success: 0,
          failed: 0,
          agents: data.length
        });
      }
    } catch (error) {
      console.error("Failed to fetch activity:", error);
    } finally {
      setLoading(false);
    }
  }, [viewMode, filterType, filterAgent]);

  useEffect(() => {
    fetchActivity();
  }, [fetchActivity]);

  const filteredActivities = activities.filter(a => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        a.action.toLowerCase().includes(query) ||
        a.agent.toLowerCase().includes(query) ||
        (a.details && a.details.toLowerCase().includes(query))
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <TopNav />
      
      <main className="pl-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">Activity</h1>
              <p className="text-slate-400">Monitor system activity and events</p>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => fetchActivity()}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-lg text-sm transition-colors"
              >
                Refresh
              </button>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Total Events</p>
                  <p className="text-white text-2xl font-semibold">{stats.total}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <ArrowUpRight className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Successful</p>
                  <p className="text-white text-2xl font-semibold">{stats.success}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                  <ArrowDownRight className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Failed</p>
                  <p className="text-white text-2xl font-semibold">{stats.failed}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-500/20 rounded-lg flex items-center justify-center">
                  <Bot className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Active Agents</p>
                  <p className="text-white text-2xl font-semibold">{stats.agents}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Search, Filters, and View Toggle */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search activity..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 border rounded-lg py-2.5 px-4 transition-colors ${
                showFilters 
                  ? "bg-cyan-600 border-cyan-600 text-white" 
                  : "bg-slate-900/50 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
              }`}
            >
              <Filter className="w-4 h-4" />
              Filter
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? "rotate-180" : ""}`} />
            </button>
            
            {/* View Toggle */}
            <div className="flex bg-slate-900/50 border border-slate-800 rounded-lg p-1">
              {(["feed", "task", "project", "agent"] as ViewMode[]).map((v) => (
                <button
                  key={v}
                  onClick={() => setViewMode(v)}
                  className={`px-3 py-1 rounded text-sm capitalize transition-colors ${
                    viewMode === v ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-white"
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-4">
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Type</label>
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">All Types</option>
                    <option value="task">Task</option>
                    <option value="message">Message</option>
                    <option value="exec">Exec</option>
                    <option value="agent">Agent</option>
                    <option value="web">Web</option>
                  </select>
                </div>
                
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Agent</label>
                  <select
                    value={filterAgent}
                    onChange={(e) => setFilterAgent(e.target.value)}
                    className="bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">All Agents</option>
                    <option value="foreman">Foreman</option>
                    <option value="builder">Builder</option>
                    <option value="schedule-manager">Schedule Manager</option>
                    <option value="architect">Architect</option>
                    <option value="ben">Ben</option>
                  </select>
                </div>
                
                <button
                  onClick={() => {
                    setFilterType("");
                    setFilterAgent("");
                  }}
                  className="mt-5 px-3 py-2 text-sm text-slate-400 hover:text-white transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          )}

          {/* Activity Feed */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-slate-400">Loading activity...</div>
            ) : filteredActivities.length === 0 ? (
              <div className="p-8 text-center text-slate-400">No activity found</div>
            ) : (
              <div className="divide-y divide-slate-800">
                {filteredActivities.map((activity) => (
                  <div key={activity.id} className="p-4 flex items-center gap-4 hover:bg-slate-800/30 transition-colors">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getActivityColor(activity.type, activity.status)}`}>
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-white font-medium">{activity.agent}</span>
                        <span className="text-slate-500">•</span>
                        <span className="text-slate-400">{activity.action}</span>
                      </div>
                      {activity.details && (
                        <span className="text-xs text-slate-500">{activity.details}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs ${getStatusColor(activity.status)}`}>{activity.status}</span>
                      <span className="text-slate-500 text-sm">{formatTimestamp(activity.timestamp)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}