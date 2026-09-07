"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "../components/sidebar";
import { TopNav } from "../components/topnav";
import { Plus, Folder, ChevronRight, Clock, CheckCircle, Circle, ArrowRight, X, ExternalLink, Flag, User, ArrowDownCircle, Trash2, Link2, Unlink } from "lucide-react";

interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  progress: number;
  status: "active" | "backlog" | "completed";
  milestones: Milestone[];
  notes: string[];
  linkedTaskIds: string[];
  createdAt: string;
  updatedAt: string;
}

interface DesignTask {
  id: string;
  title: string;
  description?: string;
  status: string;
  owner: string;
  assigned_to?: string;
  priority: "high" | "medium" | "low";
  created_at: string;
  project_id?: string;
  estimated_minutes?: number;
}

interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  owner: string;
  priority: string;
  project_id?: string;
}

const statusColors = {
  active: "#5E6AD2",
  backlog: "#8A8A8D",
  completed: "#2EA043",
};

const priorityColors = {
  high: "#F85149",
  medium: "#D29922",
  low: "#2EA043",
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [designTasks, setDesignTasks] = useState<DesignTask[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectDesc, setNewProjectDesc] = useState("");
  const [showLinkTasks, setShowLinkTasks] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    fetchProjects();
    fetchDesignTasks();
    fetchAllTasks();
  }, []);

  const fetchAllTasks = async () => {
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      setAllTasks(data.data || []);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    }
  };

  const fetchDesignTasks = async () => {
    try {
      const res = await fetch("/api/tasks");
      const data = await res.json();
      // Filter to only show tasks with "design" status
      const designOnly = data.filter((t: DesignTask) => t.status === "design");
      setDesignTasks(designOnly);
    } catch (error) {
      console.error("Failed to fetch design tasks:", error);
    }
  };

  const moveToBacklog = async (taskId: string) => {
    try {
      await fetch("/api/tasks", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: taskId, status: "backlog" }),
      });
      // Remove from design tasks list
      setDesignTasks(designTasks.filter(t => t.id !== taskId));
    } catch (error) {
      console.error("Failed to move task to backlog:", error);
    }
  };

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      setProjects(data);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateProgress = async (projectId: string, newProgress: number) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    // Optimistic update
    setProjects(projects.map(p => p.id === projectId ? { ...p, progress: newProgress } : p));

    try {
      await fetch("/api/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: projectId, progress: newProgress }),
      });
    } catch (error) {
      // Revert on error
      setProjects(projects.map(p => p.id === projectId ? { ...p, progress: project.progress } : p));
    }
  };

  const createProject = async () => {
    if (!newProjectName.trim()) return;

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newProjectName, description: newProjectDesc }),
      });

      if (res.ok) {
        const newProject = await res.json();
        setProjects([...projects, newProject]);
        setShowNewModal(false);
        setNewProjectName("");
        setNewProjectDesc("");
      }
    } catch (error) {
      console.error("Failed to create project:", error);
    }
  };

  const deleteProject = async (projectId: string) => {
    try {
      await fetch(`/api/projects?id=${projectId}`, { method: "DELETE" });
      setProjects(projects.filter(p => p.id !== projectId));
      setSelectedProject(null);
      setShowDeleteConfirm(false);
    } catch (error) {
      console.error("Failed to delete project:", error);
    }
  };

  const toggleMilestone = async (projectId: string, milestoneId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    const updatedMilestones = project.milestones.map(m =>
      m.id === milestoneId ? { ...m, completed: !m.completed } : m
    );
    const completedCount = updatedMilestones.filter(m => m.completed).length;
    const progress = updatedMilestones.length > 0 
      ? Math.round((completedCount / updatedMilestones.length) * 100)
      : project.progress;

    setProjects(projects.map(p => p.id === projectId ? { ...p, milestones: updatedMilestones, progress } : p));

    try {
      await fetch("/api/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: projectId, milestones: updatedMilestones, progress }),
      });
    } catch (error) {
      console.error("Failed to update milestone:", error);
    }
  };

  const linkTaskToProject = async (projectId: string, taskId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project || project.linkedTaskIds.includes(taskId)) return;

    const updatedLinkedTaskIds = [...project.linkedTaskIds, taskId];
    
    // Optimistic update
    setProjects(projects.map(p => p.id === projectId ? { ...p, linkedTaskIds: updatedLinkedTaskIds } : p));
    
    // Also update the task's project_id
    try {
      await Promise.all([
        fetch("/api/projects", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: projectId, linkedTaskIds: updatedLinkedTaskIds }),
        }),
        fetch("/api/tasks", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: taskId, project_id: projectId }),
        })
      ]);
    } catch (error) {
      console.error("Failed to link task:", error);
    }
  };

  const unlinkTaskFromProject = async (projectId: string, taskId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    const updatedLinkedTaskIds = project.linkedTaskIds.filter(id => id !== taskId);
    
    // Optimistic update
    setProjects(projects.map(p => p.id === projectId ? { ...p, linkedTaskIds: updatedLinkedTaskIds } : p));
    
    try {
      await Promise.all([
        fetch("/api/projects", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: projectId, linkedTaskIds: updatedLinkedTaskIds }),
        }),
        fetch("/api/tasks", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: taskId, project_id: "other" }),
        })
      ]);
    } catch (error) {
      console.error("Failed to unlink task:", error);
    }
  };

  // Get unlinked tasks that can be linked to this project
  const getUnlinkedTasks = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return [];
    return allTasks.filter(t => 
      t.status !== 'done' && 
      t.status !== 'design' && 
      !project.linkedTaskIds.includes(t.id) &&
      (!t.project_id || t.project_id === 'other' || t.project_id === projectId)
    );
  };

  // Get task counts by status for a project
  const getProjectTaskCounts = (projectId: string) => {
    const projectTasks = allTasks.filter(t => t.project_id === projectId);
    return {
      total: projectTasks.length,
      backlog: projectTasks.filter(t => t.status === 'backlog').length,
      in_progress: projectTasks.filter(t => t.status === 'in_progress').length,
      blocked: projectTasks.filter(t => t.status === 'blocked').length,
      in_review: projectTasks.filter(t => t.status === 'in_review').length,
      done: projectTasks.filter(t => t.status === 'done').length,
    };
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <TopNav />
      
      <main className="pl-64 pt-16">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">Projects</h1>
              <p className="text-slate-400">Track your major projects with progress and milestones</p>
            </div>
            <button 
              onClick={() => setShowNewModal(true)}
              className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          </div>

          {loading ? (
            <div className="text-slate-400">Loading...</div>
          ) : (
            <div className="flex gap-6">
              <div className="flex-1">
                {/* Design Tasks Section */}
                {designTasks.length > 0 && (
                  <div className="mb-8">
                    <div className="flex items-center gap-2 mb-4">
                      <ArrowDownCircle className="w-5 h-5 text-purple-400" />
                      <h2 className="text-lg font-semibold text-white">Design Tasks</h2>
                      <span className="text-slate-500 text-sm">({designTasks.length})</span>
                    </div>
                    <p className="text-slate-400 text-sm mb-4">Tasks in design review. Approve to move to backlog.</p>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead>
                          <tr className="text-left text-xs text-slate-500 border-b border-slate-800">
                            <th className="pb-2 font-medium">ID</th>
                            <th className="pb-2 font-medium">Created</th>
                            <th className="pb-2 font-medium">Project</th>
                            <th className="pb-2 font-medium">Title</th>
                            <th className="pb-2 font-medium">Estimate</th>
                            <th className="pb-2 font-medium">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {designTasks.map((task) => (
                            <tr
                              key={task.id}
                              className="border-b border-purple-500/20 hover:bg-slate-800/50 transition-colors"
                            >
                              <td className="py-3 pr-4">
                                <span className="text-xs text-slate-500">{task.id}</span>
                              </td>
                              <td className="py-3 pr-4">
                                <span className="text-xs text-slate-400">
                                  {task.created_at ? new Date(task.created_at).toLocaleDateString() : '-'}
                                </span>
                              </td>
                              <td className="py-3 pr-4">
                                <span className="text-xs text-cyan-400">
                                  {task.project_id || 'other'}
                                </span>
                              </td>
                              <td className="py-3 pr-4">
                                <div className="flex items-center gap-2">
                                  <span className="text-white text-sm">{task.title}</span>
                                  <span className="px-1.5 py-0.5 bg-purple-500/20 text-purple-400 rounded text-xs">
                                    Design
                                  </span>
                                </div>
                              </td>
                              <td className="py-3 pr-4">
                                <span className="text-xs text-slate-400">
                                  {task.estimated_minutes ? `${task.estimated_minutes}m` : '-'}
                                </span>
                              </td>
                              <td className="py-3">
                                <button
                                  onClick={() => moveToBacklog(task.id)}
                                  className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                                >
                                  Move to Backlog
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Project List */}
                <div className="grid gap-4">
                  {projects.map((project) => (
                    <div
                      key={project.id}
                      onClick={() => setSelectedProject(project)}
                      className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 hover:border-slate-700 cursor-pointer transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Folder className="w-5 h-5 text-cyan-400" />
                          <div>
                            <h3 className="text-white font-medium">{project.name}</h3>
                            <p className="text-slate-500 text-sm">{project.description}</p>
                          </div>
                        </div>
                        <div 
                          className="px-2 py-1 rounded text-xs font-medium"
                          style={{ backgroundColor: `${statusColors[project.status]}20`, color: statusColors[project.status] }}
                        >
                          {project.status}
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-3">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-slate-400">Progress</span>
                          <span className="text-white">{project.progress}%</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-cyan-500 transition-all"
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Quick Edit Progress */}
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={project.progress}
                          onChange={(e) => updateProgress(project.id, parseInt(e.target.value))}
                          onClick={(e) => e.stopPropagation()}
                          className="flex-1 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                        />
                        <span className="text-slate-500 text-sm">{getProjectTaskCounts(project.id).total} tasks</span>
                        <div className="flex gap-1.5">
                          {getProjectTaskCounts(project.id).in_progress > 0 && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-indigo-500/20 text-indigo-400" title="In Progress">
                              {getProjectTaskCounts(project.id).in_progress}
                            </span>
                          )}
                          {getProjectTaskCounts(project.id).blocked > 0 && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-red-500/20 text-red-400" title="Blocked">
                              {getProjectTaskCounts(project.id).blocked}
                            </span>
                          )}
                          {getProjectTaskCounts(project.id).in_review > 0 && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-amber-500/20 text-amber-400" title="In Review">
                              {getProjectTaskCounts(project.id).in_review}
                            </span>
                          )}
                          {getProjectTaskCounts(project.id).done > 0 && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-green-500/20 text-green-400" title="Done">
                              {getProjectTaskCounts(project.id).done}
                            </span>
                          )}
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-500" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Project Detail Panel */}
              {selectedProject && (
                <div className="w-96 bg-slate-900/50 border border-slate-800 rounded-xl p-4 h-fit">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-white">{selectedProject.name}</h2>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => setShowDeleteConfirm(true)}
                        className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                        title="Delete project"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => setSelectedProject(null)}>
                        <X className="w-4 h-4 text-slate-500" />
                      </button>
                    </div>
                  </div>

                  <p className="text-slate-400 text-sm mb-4">{selectedProject.description}</p>

                  {/* Milestones */}
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-slate-400 mb-2">Milestones</h3>
                    {selectedProject.milestones.length > 0 ? (
                      <div className="space-y-2">
                        {selectedProject.milestones.map((milestone) => (
                          <div 
                            key={milestone.id}
                            onClick={() => toggleMilestone(selectedProject.id, milestone.id)}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            {milestone.completed ? (
                              <CheckCircle className="w-4 h-4 text-green-400" />
                            ) : (
                              <Circle className="w-4 h-4 text-slate-600" />
                            )}
                            <span className={milestone.completed ? "text-slate-400 line-through" : "text-white text-sm"}>
                              {milestone.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500 text-sm">No milestones yet</p>
                    )}
                  </div>

                  {/* Linked Tasks */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-medium text-slate-400">Linked Tasks</h3>
                      <button 
                        onClick={() => setShowLinkTasks(!showLinkTasks)}
                        className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                      >
                        <Link2 className="w-3 h-3" />
                        Link
                      </button>
                    </div>
                    {selectedProject.linkedTaskIds.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedProject.linkedTaskIds.map((taskId) => {
                          const task = allTasks.find(t => t.id === taskId);
                          return (
                            <div 
                              key={taskId}
                              className="group flex items-center gap-1 px-2 py-1 bg-slate-800 rounded text-xs"
                            >
                              <span className="text-cyan-400">{taskId}</span>
                              {task && (
                                <span className="text-slate-400 max-w-[100px] truncate">{task.title}</span>
                              )}
                              <button 
                                onClick={(e) => {
                                  e.stopPropagation();
                                  unlinkTaskFromProject(selectedProject.id, taskId);
                                }}
                                className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-slate-500 text-sm">No linked tasks</p>
                    )}
                  </div>

                  {/* Link Task Panel */}
                  {showLinkTasks && (
                    <div className="mb-4 p-3 bg-slate-800 rounded-lg">
                      <h4 className="text-xs font-medium text-slate-400 mb-2">Link a task</h4>
                      <div className="space-y-1 max-h-40 overflow-y-auto">
                        {getUnlinkedTasks(selectedProject.id).map(task => (
                          <button
                            key={task.id}
                            onClick={() => {
                              linkTaskToProject(selectedProject.id, task.id);
                              setShowLinkTasks(false);
                            }}
                            className="w-full text-left px-2 py-1.5 text-xs hover:bg-slate-700 rounded flex items-center gap-2"
                          >
                            <span className="text-cyan-400">{task.id}</span>
                            <span className="text-slate-300 truncate">{task.title}</span>
                          </button>
                        ))}
                        {getUnlinkedTasks(selectedProject.id).length === 0 && (
                          <p className="text-slate-500 text-xs">No available tasks to link</p>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="text-xs text-slate-500">
                    Created: {new Date(selectedProject.createdAt).toLocaleDateString()}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {/* New Project Modal */}
      {showNewModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-96">
            <h2 className="text-xl font-bold text-white mb-4">New Project</h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Project Name</label>
                <input
                  type="text"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Project name..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  autoFocus
                />
              </div>
              
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Description</label>
                <textarea
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  placeholder="What is this project about..."
                  rows={3}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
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
                onClick={createProject}
                className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-96">
            <h2 className="text-xl font-bold text-white mb-2">Delete Project?</h2>
            <p className="text-slate-400 text-sm mb-4">
              Are you sure you want to delete "{selectedProject?.name}"? This action cannot be undone.
            </p>
            
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => selectedProject && deleteProject(selectedProject.id)}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}