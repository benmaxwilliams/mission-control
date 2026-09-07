"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "../components/sidebar";
import { TopNav } from "../components/topnav";
import { Plus, GripVertical, X, User, Flag, Edit2, Search, List, Kanban, Filter, ChevronDown, AlertTriangle } from "lucide-react";

interface Task {
  id: string;
  title: string;
  description?: string;
  status: "design" | "backlog" | "in_progress" | "in_review" | "blocked" | "done";
  owner: string;
  assigned_to?: string;
  priority: "high" | "medium" | "low";
  type: "task" | "defect";
  created_at: string;
  updated_at?: string;
  estimated_minutes?: number;
  actual_minutes?: number;
  project_id?: string;
  goal?: string;
  blocker?: string;
}

interface ProjectOption {
  id: string;
  name: string;
}

const DESIGN_STATUS = "design" as const;

const columns = [
  { id: "design", title: "Design", color: "#9F7AEA" },
  { id: "backlog", title: "Backlog", color: "#8A8A8D" },
  { id: "in_progress", title: "In Progress", color: "#5E6AD2" },
  { id: "blocked", title: "Blocked", color: "#F85149" },
  { id: "in_review", title: "In Review", color: "#D29922" },
  { id: "done", title: "Done", color: "#2EA043" },
];

const priorityColors = {
  high: "#F85149",
  medium: "#D29922",
  low: "#2EA043",
};

const ownerOptions = ["foreman", "builder", "schedule-manager", "planner", "manager", "architect", "Ben"];

const defaultProjectOptions = [
  { id: "P001", name: "Mission Control" },
  { id: "P002", name: "Garden Automation" },
  { id: "P003", name: "Learning Documentation" },
  { id: "other", name: "Other" },
];

// For filtering (includes "All" option)
const filterProjectOptions = [
  { id: "", name: "All" },
  ...defaultProjectOptions
];

type ViewMode = "kanban" | "list";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<ProjectOption[]>(defaultProjectOptions);
  const [projectOptions, setProjectOptions] = useState<ProjectOption[]>(defaultProjectOptions);
  const [draggedTask, setDraggedTask] = useState<Task | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<"high" | "medium" | "low">("medium");
  const [newTaskType, setNewTaskType] = useState<"task" | "defect">("task");
  const [newTaskOwner, setNewTaskOwner] = useState<string>("foreman");
  const [newTaskAssignedTo, setNewTaskAssignedTo] = useState<string>("");
  const [newTaskProject, setNewTaskProject] = useState<string>("other");
  const [newTaskEstimate, setNewTaskEstimate] = useState<string>("");
  const [newTaskGoal, setNewTaskGoal] = useState<string>("");
  const [, setLoading] = useState(true);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editPriority, setEditPriority] = useState<"high" | "medium" | "low">("medium");
  const [editStatus, setEditStatus] = useState<Task["status"]>("backlog");
  const [editOwner, setEditOwner] = useState<string>("foreman");
  const [editProject, setEditProject] = useState<string>("other");
  const [editEstimate, setEditEstimate] = useState<string>("");
  const [editType, setEditType] = useState<"task" | "defect">("task");
  const [editBlocker, setEditBlocker] = useState<string>("");
  
  const [viewMode, setViewMode] = useState<ViewMode>("kanban");
  const [showFilters, setShowFilters] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [filterPriority, setFilterPriority] = useState<string>("");
  const [filterOwner, setFilterOwner] = useState<string>("");
  const [filterProject, setFilterProject] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [listPage, setListPage] = useState(1);
  const [listTotal, setListTotal] = useState(0);
  const LIST_PAGE_SIZE = 20;

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (viewMode === "list") {
      fetchTasks(true);
    } else {
      fetchTasks(false);
    }
  }, [viewMode, listPage, searchQuery, filterStatus, filterPriority, filterOwner, filterProject]);

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      const projectList: ProjectOption[] = data.map((p: { id: string; name: string }) => ({
        id: p.id,
        name: p.name
      }));
      // Add "other" as fallback option
      const allProjects = [...projectList, { id: "other", name: "Other" }];
      setProjects(allProjects);
      setProjectOptions(allProjects);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    }
  };

  const fetchTasks = async (forList = false) => {
    try {
      if (forList) {
        // Paginated fetch for list view
        const params = new URLSearchParams({ page: listPage.toString(), limit: LIST_PAGE_SIZE.toString() });
        if (filterStatus) params.set('status', filterStatus);
        if (filterPriority) params.set('priority', filterPriority);
        if (filterOwner) params.set('owner', filterOwner);
        if (filterProject) params.set('project_id', filterProject);
        const res = await fetch(`/api/tasks?${params}`);
        const json = await res.json();
        setTasks(json.data || []);
        setListTotal(json.total || 0);
      } else {
        // Full fetch for kanban view
        const res = await fetch("/api/tasks");
        const json = await res.json();
        setTasks(json.data || json);
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  };

  const createTask = async () => {
    if (!newTaskTitle.trim()) return;
    
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTaskTitle,
          description: newTaskDescription,
          priority: newTaskPriority,
          type: newTaskType,
          owner: newTaskOwner,
          assigned_to: newTaskAssignedTo,
          project_id: newTaskProject,
          estimated_minutes: newTaskEstimate ? parseInt(newTaskEstimate) : null,
          actual_minutes: 0,
          status: "backlog",
          goal: newTaskGoal,
        }),
      });
      
      if (res.ok) {
        const json = await res.json();
        const newTask = json.data || json;
        setTasks([...tasks, newTask]);
        setShowNewModal(false);
        setNewTaskTitle("");
        setNewTaskDescription("");
        setNewTaskPriority("medium");
        setNewTaskType("task");
        setNewTaskOwner("foreman");
        setNewTaskAssignedTo("");
        setNewTaskProject("other");
        setNewTaskEstimate("");
        setNewTaskGoal("");
      }
    } catch (error) {
      console.error("Failed to create task:", error);
    }
  };

  const updateTaskStatus = async (taskId: string, newStatus: Task["status"]) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));

    try {
      await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: taskId, status: newStatus }),
      });
    } catch (error) {
      setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status: task.status } : t)));
      console.error("Failed to update task:", error);
    }
  };

  const updateTask = async (taskId: string, updates: Partial<Task>) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)));

    try {
      await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: taskId, ...updates }),
      });
    } catch (error) {
      setTasks(tasks.map((t) => (t.id === taskId ? { ...t, ...task } : t)));
      console.error("Failed to update task:", error);
    }
  };

  const deleteTask = async (taskId: string) => {
    try {
      await fetch(`/api/tasks?id=${taskId}`, { method: "DELETE" });
      setTasks(tasks.filter((t) => t.id !== taskId));
    } catch (error) {
      console.error("Failed to delete task:", error);
    }
  };

  const handleDragStart = (task: Task) => {
    setDraggedTask(task);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (columnId: string) => {
    if (draggedTask && draggedTask.status !== columnId) {
      if (columnId !== DESIGN_STATUS) {
        updateTaskStatus(draggedTask.id, columnId as Task["status"]);
      }
    }
    setDraggedTask(null);
  };

  const getTasksByStatus = (status: string) => kanbanVisibleTasks.filter((t) => t.status === status);

  // Group tasks by project for swimlane view
  const getProjects = () => {
    const projectIds = [...new Set(kanbanVisibleTasks.map(t => t.project_id || 'other'))];
    return projectIds.map(id => {
      const project = projects.find(p => p.id === id);
      return {
        id: id || 'other',
        name: project?.name || (id === 'other' ? 'Other' : id)
      };
    });
  };

  const getTasksByStatusAndProject = (status: string, projectId: string) => 
    kanbanVisibleTasks.filter((t) => t.status === status && (t.project_id || 'other') === projectId);

  // Kanban: only show non-done tasks, or done tasks that were completed within the last 48 hours
  const isTaskVisibleInKanban = (task: Task) => {
    if (task.status !== "done") return true; // Always show non-done tasks
    const updated = new Date(task.updated_at || task.created_at).getTime();
    const now = Date.now();
    const ageHours = (now - updated) / (1000 * 60 * 60);
    return ageHours <= 48; // Hide done tasks older than 48h
  };

  const kanbanVisibleTasks = tasks.filter(isTaskVisibleInKanban);

  const filteredTasks = tasks.filter(t => {
    if (t.status === DESIGN_STATUS) return false;
    if (filterStatus && t.status !== filterStatus) return false;
    if (filterPriority && t.priority !== filterPriority) return false;
    if (filterOwner && t.owner !== filterOwner) return false;
    if (filterProject && t.project_id !== filterProject) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      if (!t.title.toLowerCase().includes(query) && !t.description?.toLowerCase().includes(query)) {
        return false;
      }
    }
    return true;
  });

  const clearFilters = () => {
    setFilterStatus("");
    setFilterPriority("");
    setFilterOwner("");
    setFilterProject("");
    setSearchQuery("");
    setListPage(1);
  };

  const hasFilters = filterStatus || filterPriority || filterOwner || filterProject || searchQuery;
  const totalPages = Math.ceil(listTotal / LIST_PAGE_SIZE);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <TopNav />
      
      <main className="pl-64 pt-16">
        <div className="p-6 h-[calc(100vh-52px)]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">Tasks</h1>
              <p className="text-slate-400">Shared task board - you and Foreman</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowNewModal(true)}
                className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                New Task
              </button>
            </div>
          </div>

          {/* Open/Total Stats Widget */}
          <div className="flex items-center gap-6 mb-4 px-1">
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-400">Open:</span>
              <span className="text-sm font-semibold text-white">{tasks.filter(t => t.status !== 'done').length}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-400">Total:</span>
              <span className="text-sm font-semibold text-white">{tasks.length}</span>
            </div>
            {viewMode === 'kanban' && (
              <span className="text-xs text-slate-500">(Kanban shows tasks &lt;48h only)</span>
            )}
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 text-sm"
              />
            </div>

            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 border rounded-lg py-2 px-3 text-sm transition-colors ${
                showFilters || hasFilters
                  ? "bg-cyan-600 border-cyan-600 text-white" 
                  : "bg-slate-900/50 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700"
              }`}
            >
              <Filter className="w-4 h-4" />
              Filter
              <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? "rotate-180" : ""}`} />
            </button>

            <div className="flex bg-slate-900/50 border border-slate-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode("kanban")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm transition-colors ${
                  viewMode === "kanban" ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                <Kanban className="w-4 h-4" />
                Kanban
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm transition-colors ${
                  viewMode === "list" ? "bg-cyan-600 text-white" : "text-slate-400 hover:text-white"
                }`}
              >
                <List className="w-4 h-4" />
                List
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 mb-6">
              <div className="flex items-center gap-4 flex-wrap">
                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => { setFilterStatus(e.target.value); setListPage(1); }}
                    className="bg-slate-800 border border-slate-700 rounded-lg py-1.5 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">All</option>
                    <option value="backlog">Backlog</option>
                    <option value="in_progress">In Progress</option>
                    <option value="blocked">Blocked</option>
                    <option value="in_review">In Review</option>
                    <option value="done">Done</option>
                    <option value="design">Design</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Priority</label>
                  <select
                    value={filterPriority}
                    onChange={(e) => { setFilterPriority(e.target.value); setListPage(1); }}
                    className="bg-slate-800 border border-slate-700 rounded-lg py-1.5 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">All</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Owner</label>
                  <select
                    value={filterOwner}
                    onChange={(e) => { setFilterOwner(e.target.value); setListPage(1); }}
                    className="bg-slate-800 border border-slate-700 rounded-lg py-1.5 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">All</option>
                    {ownerOptions.map(o => (
                      <option key={o} value={o} className="capitalize">{o}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-400 mb-1 block">Project</label>
                  <select
                    value={filterProject}
                    onChange={(e) => { setFilterProject(e.target.value); setListPage(1); }}
                    className="bg-slate-800 border border-slate-700 rounded-lg py-1.5 px-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="">All</option>
                    {projectOptions.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                {hasFilters && (
                  <button
                    onClick={clearFilters}
                    className="self-end px-3 py-1.5 text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          )}

          {viewMode === "kanban" ? (
            <div className="flex gap-4 h-[calc(100vh-280px)] overflow-x-auto pb-4">
              {/* Status columns - outer container */}
              {columns.map((column) => (
                <div
                  key={column.id}
                  className="flex-shrink-0 w-[280px] bg-slate-900/20 rounded-xl border border-slate-800 flex flex-col"
                >
                  {/* Column Header */}
                  <div className="sticky top-0 bg-slate-900/80 backdrop-blur px-3 py-2 border-b border-slate-800 rounded-t-xl z-10">
                    <div className="flex items-center gap-1.5 mb-1">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: column.color }} />
                      <h3 className="text-sm font-semibold text-white">{column.title}</h3>
                      <span className="text-xs text-slate-500">({getTasksByStatus(column.id).length})</span>
                    </div>
                  </div>

                  {/* Project Swimlanes within this status column */}
                  <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {getProjects().map((project) => {
                      const projectTasks = getTasksByStatusAndProject(column.id, project.id);
                      if (projectTasks.length === 0) return null;
                      return (
                        <div
                          key={`${column.id}-${project.id}`}
                          className="bg-slate-900/30 rounded-lg p-2 border border-slate-800/50"
                          onDragOver={column.id !== DESIGN_STATUS ? handleDragOver : undefined}
                          onDrop={column.id !== DESIGN_STATUS ? () => handleDrop(column.id) : undefined}
                        >
                          {/* Swimlane Header */}
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-cyan-400">{project.name}</span>
                            <span className="text-[10px] text-slate-600">{projectTasks.length}</span>
                          </div>

                          {/* Tasks in this project/status */}
                          <div className="space-y-1.5">
                            {projectTasks.map((task) => (
                              <div
                                key={task.id}
                                draggable
                                onDragStart={() => handleDragStart(task)}
                                className="bg-slate-800/50 border border-slate-700 rounded-lg p-2 cursor-grab hover:bg-slate-800 transition-colors group"
                              >
                                <div className="flex items-start justify-between mb-1">
                                  <h5 className="text-xs font-medium text-white line-clamp-2">{task.title}</h5>
                                  <button
                                    onClick={() => {
                                      setEditingTask(task);
                                      setEditTitle(task.title);
                                      setEditDescription(task.description || "");
                                      setEditPriority(task.priority);
                                      setEditStatus(task.status);
                                      setEditOwner(task.owner);
                                      setEditProject(task.project_id || "other");
                                      setEditEstimate(task.estimated_minutes?.toString() || "");
                                      setEditType(task.type || "task");
                                      setEditBlocker(task.blocker || "");
                                    }}
                                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-cyan-400 transition-opacity shrink-0"
                                  >
                                    <Edit2 className="w-3 h-3" />
                                  </button>
                                </div>
                                
                                {task.blocker && (
                                  <div className="mt-1 px-1.5 py-1 bg-red-500/10 border border-red-500/20 rounded text-[10px] text-red-400 flex items-center gap-1 mb-1.5">
                                    <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                                    <span className="line-clamp-1">{task.blocker}</span>
                                  </div>
                                )}
                                
                                <div className="flex items-center justify-between text-[10px]">
                                  <div className="flex items-center gap-1">
                                    <Flag className="w-2.5 h-2.5" style={{ color: priorityColors[task.priority] }} />
                                    <span className="text-slate-500 capitalize">{task.priority}</span>
                                    {task.type === "defect" && (
                                      <span className="px-1 py-0.5 rounded text-[10px] font-medium bg-red-500/20 text-red-400">
                                        Defect
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1 text-slate-500">
                                    <span className="capitalize">{task.owner}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    {/* Drop zone when empty */}
                    {getProjects().every(p => getTasksByStatusAndProject(column.id, p.id).length === 0) && (
                      <div className="h-20 border-2 border-dashed border-slate-800 rounded-lg flex items-center justify-center text-slate-600 text-xs">
                        No tasks
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-800/50">
                    <tr>
                      <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">ID</th>
                      <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">Title</th>
                      <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">Status</th>
                      <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">Type</th>
                      <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">Priority</th>
                      <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">Owner</th>
                      <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">Created</th>
                      <th className="text-left text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">Estimate</th>
                      <th className="text-right text-xs font-medium text-slate-400 uppercase tracking-wider px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {filteredTasks.map((task) => (
                      <tr key={task.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3 text-sm text-slate-500">{task.id}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-white font-medium">{task.title}</div>
                          {task.description && (
                            <div className="text-xs text-slate-500 line-clamp-1">{task.description}</div>
                          )}
                          {task.blocker && (
                            <div className="text-xs text-red-400 flex items-center gap-1 mt-0.5">
                              <AlertTriangle className="w-3 h-3" />
                              <span className="line-clamp-1">{task.blocker}</span>
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                            task.status === "done" ? "bg-green-500/20 text-green-400" :
                            task.status === "in_review" ? "bg-amber-500/20 text-amber-400" :
                            task.status === "in_progress" ? "bg-indigo-500/20 text-indigo-400" :
                            "bg-slate-700 text-slate-400"
                          }`}>
                            {task.status?.replace("_", " ") ?? task.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          {task.type === "defect" ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-500/20 text-red-400">
                              Defect
                            </span>
                          ) : (
                            <span className="text-sm text-slate-400">Task</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <Flag className="w-3.5 h-3.5" style={{ color: priorityColors[task.priority] }} />
                            <span className="text-sm text-slate-300 capitalize">{task.priority}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-300 capitalize">{task.owner}</td>
                        <td className="px-4 py-3 text-sm text-slate-500">{formatDate(task.created_at)}</td>
                        <td className="px-4 py-3 text-sm text-slate-500">
                          {task.estimated_minutes ? `${task.estimated_minutes}m` : "-"}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button 
                            onClick={() => {
                              setEditingTask(task);
                              setEditTitle(task.title);
                              setEditDescription(task.description || "");
                              setEditPriority(task.priority);
                              setEditStatus(task.status);
                              setEditOwner(task.owner);
                              setEditProject(task.project_id || "other");
                              setEditEstimate(task.estimated_minutes?.toString() || "");
                              setEditType(task.type || "task");
                              setEditBlocker(task.blocker || "");
                            }}
                            className="text-slate-500 hover:text-cyan-400 transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredTasks.length === 0 && (
                  <div className="p-8 text-center text-slate-500">
                    {hasFilters ? "No tasks match your filters" : "No tasks yet"}
                  </div>
                )}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between mt-4 px-2">
                  <span className="text-sm text-slate-400">
                    Showing {(listPage - 1) * LIST_PAGE_SIZE + 1}–{Math.min(listPage * LIST_PAGE_SIZE, listTotal)} of {listTotal} tasks
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setListPage(p => Math.max(1, p - 1))}
                      disabled={listPage === 1}
                      className="px-3 py-1.5 text-sm bg-slate-800 border border-slate-700 rounded-lg text-slate-300 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Previous
                    </button>
                    <span className="text-sm text-slate-400">
                      Page {listPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setListPage(p => Math.min(totalPages, p + 1))}
                      disabled={listPage === totalPages}
                      className="px-3 py-1.5 text-sm bg-slate-800 border border-slate-700 rounded-lg text-slate-300 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {showNewModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-[420px] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">New Task</h2>
              <button onClick={() => setShowNewModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Title</label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="Task title"
                />
              </div>
              
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Description</label>
                <textarea
                  value={newTaskDescription}
                  onChange={(e) => setNewTaskDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="Optional description"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Type</label>
                  <select
                    value={newTaskType}
                    onChange={(e) => setNewTaskType(e.target.value as "task" | "defect")}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="task">Task</option>
                    <option value="defect">Defect</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Priority</label>
                  <select
                    value={newTaskPriority}
                    onChange={(e) => setNewTaskPriority(e.target.value as "high" | "medium" | "low")}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Owner</label>
                  <select
                    value={newTaskOwner}
                    onChange={(e) => setNewTaskOwner(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    {ownerOptions.map(o => (
                      <option key={o} value={o} className="capitalize">{o}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Project</label>
                  <select
                    value={newTaskProject}
                    onChange={(e) => setNewTaskProject(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    {projectOptions.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-1 block">Estimate (minutes)</label>
                <input
                  type="number"
                  value={newTaskEstimate}
                  onChange={(e) => setNewTaskEstimate(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="Optional estimate"
                />
              </div>

              <div>
                <label className="text-sm text-slate-400 mb-1 block">Goal</label>
                <input
                  type="text"
                  value={newTaskGoal}
                  onChange={(e) => setNewTaskGoal(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="Optional goal"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowNewModal(false)}
                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={createTask}
                className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Create Task
              </button>
            </div>
          </div>
        </div>
      )}

      {editingTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-[420px] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Edit Task</h2>
              <button onClick={() => setEditingTask(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Description</label>
                <textarea
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as Task["status"])}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="backlog">Backlog</option>
                    <option value="in_progress">In Progress</option>
                    <option value="blocked">Blocked</option>
                    <option value="in_review">In Review</option>
                    <option value="done">Done</option>
                    <option value="design">Design</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Type</label>
                  <select
                    value={editType}
                    onChange={(e) => setEditType(e.target.value as "task" | "defect")}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="task">Task</option>
                    <option value="defect">Defect</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Priority</label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value as "high" | "medium" | "low")}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Owner</label>
                  <select
                    value={editOwner}
                    onChange={(e) => setEditOwner(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    {ownerOptions.map(o => (
                      <option key={o} value={o} className="capitalize">{o}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Project</label>
                  <select
                    value={editProject}
                    onChange={(e) => setEditProject(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  >
                    {projectOptions.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Estimate (minutes)</label>
                  <input
                    type="number"
                    value={editEstimate}
                    onChange={(e) => setEditEstimate(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>
              </div>

              {editStatus === "blocked" && (
                <div className="mt-4">
                  <label className="text-sm text-slate-400 mb-1 block">Blocked Reason *</label>
                  <input
                    type="text"
                    value={editBlocker}
                    onChange={(e) => setEditBlocker(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    placeholder="Why is this task blocked?"
                    required
                  />
                </div>
              )}
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => deleteTask(editingTask.id)}
                className="px-4 py-2 text-red-400 hover:text-red-300 transition-colors"
              >
                Delete
              </button>
              <div className="flex gap-3">
                <button
                  onClick={() => setEditingTask(null)}
                  className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    // Require blocker reason when setting status to blocked
                    if (editStatus === "blocked" && !editBlocker.trim()) {
                      alert("Please provide a reason why this task is blocked");
                      return;
                    }
                    
                    await updateTask(editingTask.id, {
                      title: editTitle,
                      description: editDescription,
                      priority: editPriority,
                      status: editStatus,
                      owner: editOwner,
                      project_id: editProject,
                      estimated_minutes: editEstimate ? parseInt(editEstimate) : undefined,
                      type: editType,
                      blocker: editStatus === "blocked" ? editBlocker : undefined,
                    });
                    setEditingTask(null);
                  }}
                  className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
