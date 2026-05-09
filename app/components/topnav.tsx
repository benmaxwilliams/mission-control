"use client";

import { Search, Bell, Plus, Command } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function TopNav() {
  return (
    <header className="h-16 bg-slate-900/50 backdrop-blur-sm border-b border-slate-800 flex items-center justify-between px-6 fixed top-0 left-64 right-0 z-40">
      {/* Search */}
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search agents, tools, activity..."
            className="bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 pl-10 focus-visible:ring-cyan-500"
          />
        </div>
        <div className="hidden md:flex items-center gap-1 text-xs text-slate-500 bg-slate-800/50 px-2 py-1 rounded border border-slate-700">
          <Command className="w-3 h-3" />
          <span>K</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        <Button variant="default" size="sm" className="bg-cyan-600 hover:bg-cyan-700 text-white gap-2">
          <Plus className="w-4 h-4" />
          New Agent
        </Button>
        
        <Button variant="ghost" size="icon" className="text-slate-400 hover:text-white hover:bg-slate-800">
          <Bell className="w-5 h-5" />
        </Button>

        <Avatar className="w-8 h-8">
          <AvatarImage src="" />
          <AvatarFallback className="bg-slate-700 text-white text-sm">BW</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}