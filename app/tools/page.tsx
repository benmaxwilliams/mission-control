"use client";

import { Sidebar } from "../components/sidebar";
import { TopNav } from "../components/topnav";
import { Wrench, Search, Plus, Zap, Clock, CheckCircle, XCircle } from "lucide-react";

const mockTools = [
  { id: 1, name: "web_search", description: "Search the web using Brave Search API", status: "active", usage: 142 },
  { id: 2, name: "web_fetch", description: "Fetch and extract content from URLs", status: "active", usage: 89 },
  { id: 3, name: "exec", description: "Execute shell commands", status: "active", usage: 67 },
  { id: 4, name: "message", description: "Send messages via Discord/Telegram", status: "active", usage: 45 },
  { id: 5, name: "browser", description: "Control browser automation", status: "inactive", usage: 23 },
  { id: 6, name: "memory", description: "Search and retrieve from memory", status: "active", usage: 18 },
];

export default function ToolsPage() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <TopNav />
      
      <main className="pl-64 pt-16">
        <div className="p-6 max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">Tools</h1>
              <p className="text-slate-400">Manage and configure available tools</p>
            </div>
            <button className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
              <Plus className="w-4 h-4" />
              Add Tool
            </button>
          </div>

          {/* Search and Filters */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search tools..."
                className="w-full bg-slate-900/50 border border-slate-800 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <select className="bg-slate-900/50 border border-slate-800 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Tools Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockTools.map((tool) => (
              <div
                key={tool.id}
                className="bg-slate-900/50 border border-slate-800 rounded-xl p-5 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center">
                      <Wrench className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold">{tool.name}</h3>
                      <span className={`text-xs flex items-center gap-1 ${
                        tool.status === "active" ? "text-green-400" : "text-slate-500"
                      }`}>
                        {tool.status === "active" ? (
                          <><CheckCircle className="w-3 h-3" /> Active</>
                        ) : (
                          <><XCircle className="w-3 h-3" /> Inactive</>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
                <p className="text-slate-400 text-sm mb-4">{tool.description}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Zap className="w-4 h-4" />
                    {tool.usage} uses
                  </span>
                  <span className="text-slate-500 flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    Last: 2h ago
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}