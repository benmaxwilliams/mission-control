"use client";

import { Sidebar } from "../components/sidebar";
import { TopNav } from "../components/topnav";
import { Settings, User, Bell, Shield, Palette, Globe, Key, Save, RefreshCw } from "lucide-react";
import { useState } from "react";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");

  const tabs = [
    { id: "general", name: "General", icon: Settings },
    { id: "profile", name: "Profile", icon: User },
    { id: "notifications", name: "Notifications", icon: Bell },
    { id: "security", name: "Security", icon: Shield },
    { id: "appearance", name: "Appearance", icon: Palette },
    { id: "api", name: "API Keys", icon: Key },
  ];

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <TopNav />
      
      <main className="pl-64 pt-16">
        <div className="p-6 max-w-4xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-2">Settings</h1>
            <p className="text-slate-400">Manage your preferences and configuration</p>
          </div>

          <div className="flex gap-6">
            {/* Sidebar Tabs */}
            <div className="w-56 flex-shrink-0">
              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? "bg-slate-800 text-white"
                        : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                    }`}
                  >
                    <tab.icon className="w-5 h-5" />
                    {tab.name}
                  </button>
                ))}
              </nav>
            </div>

            {/* Content */}
            <div className="flex-1">
              {activeTab === "general" && (
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-white mb-6">General Settings</h2>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Workspace Name</label>
                      <input
                        type="text"
                        defaultValue="Mission Control"
                        className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Timezone</label>
                      <select className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500">
                        <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                        <option value="America/New_York">America/New_York (EST)</option>
                        <option value="Europe/London">Europe/London (GMT)</option>
                        <option value="Europe/Paris">Europe/Paris (CET)</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Language</label>
                      <select className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500">
                        <option value="en">English</option>
                        <option value="es">Español</option>
                        <option value="fr">Français</option>
                        <option value="de">Deutsch</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between py-4 border-t border-slate-800">
                      <div>
                        <h3 className="text-white font-medium">Auto-refresh</h3>
                        <p className="text-slate-400 text-sm">Automatically refresh dashboard data</p>
                      </div>
                      <button className="w-12 h-6 bg-cyan-600 rounded-full relative transition-colors">
                        <span className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full transition-transform"></span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                      <Save className="w-4 h-4" />
                      Save Changes
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "profile" && (
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-white mb-6">Profile Settings</h2>
                  
                  <div className="space-y-6">
                    <div className="flex items-center gap-6">
                      <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center">
                        <User className="w-10 h-10 text-slate-400" />
                      </div>
                      <button className="text-cyan-400 hover:text-cyan-300 text-sm">Change Avatar</button>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Display Name</label>
                      <input
                        type="text"
                        defaultValue="Ben"
                        className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Email</label>
                      <input
                        type="email"
                        defaultValue="ben@example.com"
                        className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                      <Save className="w-4 h-4" />
                      Save Changes
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "notifications" && (
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-white mb-6">Notification Preferences</h2>
                  
                  <div className="space-y-4">
                    {[
                      { title: "Task Completed", desc: "Get notified when tasks complete" },
                      { title: "Agent Errors", desc: "Alert on agent failures" },
                      { title: "New Messages", desc: "Notify on new messages" },
                      { title: "System Updates", desc: "Important system announcements" },
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between py-3 border-b border-slate-800 last:border-0">
                        <div>
                          <h3 className="text-white font-medium">{item.title}</h3>
                          <p className="text-slate-400 text-sm">{item.desc}</p>
                        </div>
                        <button className="w-12 h-6 bg-slate-700 rounded-full relative transition-colors">
                          <span className="absolute left-1 top-1 w-4 h-4 bg-slate-500 rounded-full transition-transform"></span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "security" && (
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-white mb-6">Security Settings</h2>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Current Password</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">New Password</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-2">Confirm Password</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 px-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      />
                    </div>

                    <div className="flex items-center justify-between py-4 border-t border-slate-800">
                      <div>
                        <h3 className="text-white font-medium">Two-Factor Authentication</h3>
                        <p className="text-slate-400 text-sm">Add an extra layer of security</p>
                      </div>
                      <button className="text-cyan-400 hover:text-cyan-300 text-sm">Enable</button>
                    </div>
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                      <Save className="w-4 h-4" />
                      Update Password
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "appearance" && (
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-white mb-6">Appearance</h2>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-white mb-3">Theme</label>
                      <div className="grid grid-cols-3 gap-3">
                        {["Dark", "Light", "System"].map((theme) => (
                          <button
                            key={theme}
                            className={`py-3 px-4 rounded-lg border ${
                              theme === "Dark"
                                ? "bg-slate-800 border-cyan-500 text-white"
                                : "border-slate-700 text-slate-400 hover:border-slate-600"
                            }`}
                          >
                            {theme}
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-white mb-3">Accent Color</label>
                      <div className="flex gap-3">
                        {["#06b6d4", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444"].map((color) => (
                          <button
                            key={color}
                            className={`w-10 h-10 rounded-full border-2 ${
                              color === "#06b6d4" ? "border-white" : "border-transparent"
                            }`}
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "api" && (
                <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                  <h2 className="text-lg font-semibold text-white mb-6">API Keys</h2>
                  
                  <div className="space-y-4">
                    <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-white font-medium">OpenClaw API</span>
                        <span className="text-xs text-green-400 bg-green-500/20 px-2 py-1 rounded">Active</span>
                      </div>
                      <p className="text-slate-400 text-sm mb-3">Primary API key for OpenClaw integration</p>
                      <div className="flex items-center gap-2">
                        <code className="text-cyan-400 text-sm bg-slate-900 px-2 py-1 rounded">••••••••••••••••</code>
                        <button className="text-slate-400 hover:text-white text-sm">Reveal</button>
                        <button className="text-slate-400 hover:text-white text-sm">Copy</button>
                      </div>
                    </div>

                    <button className="w-full py-3 border-2 border-dashed border-slate-700 rounded-lg text-slate-400 hover:border-slate-600 hover:text-white transition-colors flex items-center justify-center gap-2">
                      <Key className="w-4 h-4" />
                      Add New API Key
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}