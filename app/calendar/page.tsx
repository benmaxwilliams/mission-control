"use client";

import { useState, useEffect, useMemo } from "react";
import { Sidebar } from "../components/sidebar";
import { TopNav } from "../components/topnav";
import { ChevronLeft, ChevronRight, Clock, Play, Pause, AlertCircle, CheckCircle, XCircle, RefreshCw, Calendar as CalendarIcon } from "lucide-react";

interface CronJob {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  schedule: string;
  scheduleKind: string;
  nextRun: string;
  lastRun: string;
  lastRunStatus: string;
  lastStatus: string;
  lastDurationMs: number;
  lastError: string;
  consecutiveErrors: number;
  agentId: string;
}

type ViewMode = "day" | "week" | "month";

const statusConfig = {
  ok: { color: "#2EA043", icon: CheckCircle },
  error: { color: "#F85149", icon: XCircle },
  unknown: { color: "#8A8A8D", icon: AlertCircle },
};

export default function CalendarPage() {
  const [jobs, setJobs] = useState<CronJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<ViewMode>("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await fetch("/api/cron");
      const data = await res.json();
      setJobs(data);
      setLastRefresh(new Date());
    } catch (error) {
      console.error("Failed to fetch cron jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysForView = () => {
    const days: Date[] = [];
    const start = new Date(currentDate);
    
    if (view === "day") {
      days.push(start);
    } else if (view === "week") {
      const day = start.getDay();
      const diff = start.getDate() - day;
      for (let i = 0; i < 7; i++) {
        const d = new Date(start);
        d.setDate(diff + i);
        days.push(d);
      }
    } else {
      const year = start.getFullYear();
      const month = start.getMonth();
      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);
      for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
        days.push(new Date(d));
      }
    }
    return days;
  };

  const getJobsForDay = (day: Date) => {
    return jobs.filter(job => {
      if (!job.nextRun) return false;
      const nextRun = new Date(job.nextRun);
      return nextRun.toDateString() === day.toDateString();
    });
  };

  const getHours = () => {
    return Array.from({ length: 24 }, (_, i) => i);
  };

  const formatTime = (hour: number) => {
    if (hour === 0) return "12 AM";
    if (hour < 12) return `${hour} AM`;
    if (hour === 12) return "12 PM";
    return `${hour - 12} PM`;
  };

  const navigate = (direction: number) => {
    const newDate = new Date(currentDate);
    if (view === "day") {
      newDate.setDate(newDate.getDate() + direction);
    } else if (view === "week") {
      newDate.setDate(newDate.getDate() + (direction * 7));
    } else {
      newDate.setMonth(newDate.getMonth() + direction);
    }
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const days = getDaysForView();
  const hours = getHours();

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <TopNav />
      
      <main className="pl-64 pt-16">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">Calendar</h1>
              <p className="text-slate-400">
                {view === "day" 
                  ? currentDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
                  : view === "week"
                    ? `${days[0]?.toLocaleDateString("en-US", { month: "short", day: "numeric" })} - ${days[6]?.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`
                    : `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`
                }
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={goToToday} className="px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors">
                Today
              </button>
              <div className="flex items-center gap-1">
                <button onClick={() => navigate(-1)} className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors">
                  <ChevronLeft className="w-5 h-5 text-white" />
                </button>
                <button onClick={() => navigate(1)} className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors">
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              </div>
              <div className="flex bg-slate-800 rounded-lg p-1">
                {(["day", "week", "month"] as ViewMode[]).map((v) => (
                  <button
                    key={v}
                    onClick={() => setView(v)}
                    className={`px-3 py-1 rounded text-sm capitalize transition-colors ${
                      view === v ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <button onClick={fetchJobs} className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
                <RefreshCw className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="text-slate-400">Loading...</div>
          ) : (
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
              {/* Week/Day View */}
              {(view === "day" || view === "week") && (
                <div className="flex">
                  {/* Time column */}
                  <div className="w-16 flex-shrink-0 border-r border-slate-800">
                    <div className="h-12 border-b border-slate-800"></div>
                    {hours.map(hour => (
                      <div key={hour} className="h-12 border-b border-slate-800 px-2 flex items-start justify-end">
                        <span className="text-xs text-slate-500 -mt-1">{formatTime(hour)}</span>
                      </div>
                    ))}
                  </div>
                  
                  {/* Days columns */}
                  <div className="flex-1 flex">
                    {days.map((day, dayIndex) => {
                      const dayJobs = getJobsForDay(day);
                      const isToday = day.toDateString() === new Date().toDateString();
                      
                      return (
                        <div key={dayIndex} className="flex-1 min-w-[120px] border-r border-slate-800 last:border-r-0">
                          {/* Day header */}
                          <div className={`h-12 border-b border-slate-800 flex flex-col items-center justify-center ${isToday ? "bg-cyan-900/30" : ""}`}>
                            <span className="text-xs text-slate-500">{day.toLocaleDateString("en-US", { weekday: "short" })}</span>
                            <span className={`text-sm font-medium ${isToday ? "text-cyan-400" : "text-white"}`}>
                              {day.getDate()}
                            </span>
                          </div>
                          
                          {/* Time slots */}
                          <div className="relative">
                            {hours.map(hour => (
                              <div key={hour} className="h-12 border-b border-slate-800/50"></div>
                            ))}
                            
                            {/* Jobs as blocks */}
                            {dayJobs.map(job => {
                              const jobTime = new Date(job.nextRun);
                              const hour = jobTime.getHours();
                              const minutes = jobTime.getMinutes();
                              const top = (hour * 48) + (minutes * 0.8);
                              const StatusIcon = statusConfig[job.lastRunStatus as keyof typeof statusConfig]?.icon || AlertCircle;
                              const statusColor = statusConfig[job.lastRunStatus as keyof typeof statusConfig]?.color || "#8A8A8D";
                              
                              return (
                                <div
                                  key={job.id}
                                  className="absolute left-1 right-1 bg-cyan-900/60 border-l-2 rounded px-2 py-1 cursor-pointer hover:bg-cyan-800/60 transition-colors overflow-hidden"
                                  style={{ 
                                    top: `${top}px`,
                                    borderColor: statusColor,
                                    height: "40px"
                                  }}
                                >
                                  <div className="flex items-center gap-1">
                                    <StatusIcon className="w-3 h-3 flex-shrink-0" style={{ color: statusColor }} />
                                    <span className="text-xs text-white truncate font-medium">
                                      {job.name}
                                    </span>
                                  </div>
                                  <span className="text-[10px] text-slate-400">
                                    {jobTime.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Month View */}
              {view === "month" && (
                <div>
                  {/* Weekday headers */}
                  <div className="grid grid-cols-7 border-b border-slate-800">
                    {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                      <div key={day} className="h-10 flex items-center justify-center text-sm text-slate-500">
                        {day}
                      </div>
                    ))}
                  </div>
                  
                  {/* Calendar grid */}
                  <div className="grid grid-cols-7">
                    {/* Empty cells for first week */}
                    {days[0] && Array.from({ length: days[0].getDay() }).map((_, i) => (
                      <div key={`empty-${i}`} className="h-24 border-b border-r border-slate-800 bg-slate-950/30"></div>
                    ))}
                    
                    {/* Days */}
                    {days.map((day, i) => {
                      const dayJobs = getJobsForDay(day);
                      const isToday = day.toDateString() === new Date().toDateString();
                      
                      return (
                        <div 
                          key={i} 
                          className={`h-24 border-b border-r border-slate-800 p-1 ${isToday ? "bg-cyan-900/20" : ""}`}
                        >
                          <div className={`text-sm font-medium mb-1 ${isToday ? "text-cyan-400" : "text-slate-400"}`}>
                            {day.getDate()}
                          </div>
                          <div className="space-y-1">
                            {dayJobs.slice(0, 3).map(job => {
                              const StatusIcon = statusConfig[job.lastRunStatus as keyof typeof statusConfig]?.icon || AlertCircle;
                              const statusColor = statusConfig[job.lastRunStatus as keyof typeof statusConfig]?.color || "#8A8A8D";
                              return (
                                <div key={job.id} className="flex items-center gap-1 text-[10px]">
                                  <StatusIcon className="w-2 h-2" style={{ color: statusColor }} />
                                  <span className="text-slate-300 truncate">{job.name}</span>
                                </div>
                              );
                            })}
                            {dayJobs.length > 3 && (
                              <div className="text-[10px] text-slate-500">+{dayJobs.length - 3} more</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Jobs List */}
          <div className="mt-6">
            <h2 className="text-lg font-semibold text-white mb-4">All Scheduled Jobs</h2>
            <div className="space-y-3">
              {jobs.map(job => {
                const StatusIcon = statusConfig[job.lastRunStatus as keyof typeof statusConfig]?.icon || AlertCircle;
                const statusColor = statusConfig[job.lastRunStatus as keyof typeof statusConfig]?.color || "#8A8A8D";
                
                return (
                  <div key={job.id} className="bg-slate-900/50 border border-slate-800 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {job.enabled ? (
                        <Play className="w-4 h-4 text-green-400" />
                      ) : (
                        <Pause className="w-4 h-4 text-slate-500" />
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-white font-medium">{job.name}</span>
                          <StatusIcon className="w-4 h-4" style={{ color: statusColor }} />
                        </div>
                        <div className="text-xs text-slate-500">
                          {job.schedule} • Next: {job.nextRun}
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-slate-500">
                      {job.lastRun ? `Last: ${job.lastRun}` : "Never run"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}