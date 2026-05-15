"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "../components/sidebar";
import { TopNav } from "../components/topnav";
import { Bot, Cpu, Circle, CheckCircle, AlertCircle, Settings } from "lucide-react";

interface Agent {
  name: string;
  model: {
    primary: string;
    fallbacks: string[];
  };
}

const agentIcons: Record<string, string> = {
  main: "⚙️",
  "schedule-manager": "📅",
  builder: "🔨",
  dante: "🎭",
  architect: "🏗️",
  planner: "📋",
};

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch from OpenClaw config - in production would be an API
    fetchAgents();
  }, []);

  const fetchAgents = async () => {
    try {
      // This would normally come from an API endpoint
      const agentData: Agent[] = [
        { name: "main", model: { primary: "ollama/minimax-m2.5:cloud", fallbacks: ["ollama/gemma4:latest", "ollama/minimax-m2.5:cloud"] } },
        { name: "schedule-manager", model: { primary: "ollama/gemma4:latest", fallbacks: ["ollama/gemma4:31b", "ollama/minimax-m2.5:cloud"] } },
        { name: "builder", model: { primary: "ollama/gemma4:latest", fallbacks: ["ollama/gemma4:31b", "ollama/minimax-m2.5:cloud"] } },
        { name: "dante", model: { primary: "ollama/gemma4:latest", fallbacks: ["ollama/minimax-m2.5:cloud"] } },
        { name: "architect", model: { primary: "ollama/minimax-m2.5:cloud", fallbacks: ["ollama/gemma4:latest"] } },
        { name: "planner", model: { primary: "ollama/deepseek-r1", fallbacks: ["ollama/qwen3:30b-a3b"] } },
      ];
      setAgents(agentData);
    } catch (error) {
      console.error("Failed to fetch agents:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatModel = (modelName: string) => {
    return modelName.replace("ollama/", "");
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <TopNav />
      
      <main className="pl-64 pt-16">
        <div className="p-6">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white mb-2">Agents</h1>
            <p className="text-slate-400">Active agents and their current models</p>
          </div>

          {loading ? (
            <div className="text-slate-400">Loading...</div>
          ) : (
            <div className="grid gap-4">
              {agents.map((agent) => (
                <div
                  key={agent.name}
                  className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-800 rounded-lg flex items-center justify-center text-2xl">
                        {agentIcons[agent.name] || "🤖"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-white font-medium capitalize">{agent.name.replace(/-/g, " ")}</h3>
                          <CheckCircle className="w-4 h-4 text-green-400" />
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Cpu className="w-3 h-3 text-cyan-400" />
                          <span className="text-cyan-400 font-mono text-xs">
                            {agent.model?.primary ? formatModel(agent.model.primary) : "not configured"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                        <Circle className="w-2 h-2 fill-green-400 text-green-400" />
                        <span>Online</span>
                      </div>
                      <button className="text-slate-500 hover:text-white transition-colors">
                        <Settings className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {agent.model?.fallbacks && agent.model.fallbacks.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-800">
                      <p className="text-xs text-slate-500 mb-1">Fallbacks:</p>
                      <div className="flex flex-wrap gap-2">
                        {agent.model.fallbacks.map((fb, i) => (
                          <span 
                            key={i}
                            className="px-2 py-1 bg-slate-800 rounded text-xs text-slate-400 font-mono"
                          >
                            {formatModel(fb)}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}