"use client";

import { Search, Bell } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function TopNav({ title }: { title: string }) {
  return (
    <div className="flex h-[52px] items-center justify-between border-b border-border bg-background-secondary px-6">
      {/* Left - Title */}
      <div className="text-sm font-medium">{title}</div>

      {/* Center - Search */}
      <div className="relative w-[300px]">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search... (⌘K)"
          className="w-full bg-background border-border pl-9 text-sm"
        />
      </div>

      {/* Right - Actions */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
          <Bell className="h-4 w-4" />
        </Button>
        <Avatar className="h-8 w-8">
          <AvatarImage src="" />
          <AvatarFallback className="bg-primary text-primary-foreground text-xs">B</AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}