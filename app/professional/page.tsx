"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "../components/sidebar";
import { TopNav } from "../components/topnav";
import { Plus, Folder, ChevronRight, Clock, CheckCircle, Circle, ArrowRight, X, ExternalLink, Flag, User, ArrowDownCircle, Trash2, Edit2, Save, Clock3 } from "lucide-react";

interface Milestone {
  id: string;
  title: string;
  completed: boolean;
  dueDate: string;
}

interface ProjectNote {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface Project {
  id: string;
  name: string;
  description: string;
  kind: "Personal" | "Health" | "Financial" | "Professional";
  progress: number;
  status: "active" | "backlog" | "completed";
  milestones: Milestone[];
  notes: ProjectNote[];
  linkedTaskIds: string[];
  createdAt: string;
  updatedAt: string;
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

const PROJECT_KINDS = ["Personal", "Health", "Financial", "Professional"] as const;

export default function ProfessionalPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [showNewNoteModal, setShowNewNoteModal] = useState(false);
  const [newNoteContent, setNewNoteContent] = useState("");
  const [editingNote, setEditingNote] = useState<ProjectNote | null>(null);
  const [editNoteContent, setEditNoteContent] = useState("");
  const [allTasks, setAllTasks] = useState<Task[]>([]);

  useEffect(() => {
    fetchProjects();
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

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      // Filter to only show Professional kind projects
      const professionalProjects = data.filter((p: Project) => p.kind === "Professional");
      setProjects(professionalProjects);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
    } finally {
      setLoading(false);
    }
  };

  const getProjectTasks = (projectId: string) => {
    return allTasks.filter((t) => t.project_id === projectId);
  };

  const addNote = async (projectId: string) => {
    if (!newNoteContent.trim()) return;

    const project = projects.find((p) => p.id === projectId);
    if (!project) return;

    const newNote: ProjectNote = {
      id: `note_${Date.now()}`,
      content: newNoteContent,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedNotes = [...(project.notes || []), newNote];

    try {
      await fetch("/api/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: projectId, notes: updatedNotes }),
      });

      setProjects(
        projects.map((p) =>
          p.id === projectId ? { ...p, notes: updatedNotes } : p
        )
      );
      setShowNewNoteModal(false);
      setNewNoteContent("");
      if (selectedProject?.id === projectId) {
        setSelectedProject({ ...selectedProject, notes: updatedNotes });
      }
    } catch (error) {
      console.error("Failed to add note:", error);
    }
  };

  const updateNote = async (projectId: string, noteId: string) => {
    if (!editNoteContent.trim()) return;

    const project = projects.find((p) => p.id === projectId);
    if (!project || !project.notes) return;

    const updatedNotes = project.notes.map((note) =>
      note.id === noteId
        ? { ...note, content: editNoteContent, updatedAt: new Date().toISOString() }
        : note
    );

    try {
      await fetch("/api/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: projectId, notes: updatedNotes }),
      });

      setProjects(
        projects.map((p) =>
          p.id === projectId ? { ...p, notes: updatedNotes } : p
        )
      );
      setEditingNote(null);
      setEditNoteContent("");
      if (selectedProject?.id === projectId) {
        setSelectedProject({ ...selectedProject, notes: updatedNotes });
      }
    } catch (error) {
      console.error("Failed to update note:", error);
    }
  };

  const deleteNote = async (projectId: string, noteId: string) => {
    const project = projects.find((p) => p.id === projectId);
    if (!project || !project.notes) return;

    const updatedNotes = project.notes.filter((note) => note.id !== noteId);

    try {
      await fetch("/api/projects", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: projectId, notes: updatedNotes }),
      });

      setProjects(
        projects.map((p) =>
          p.id === projectId ? { ...p, notes: updatedNotes } : p
        )
      );
      if (selectedProject?.id === projectId) {
        setSelectedProject({ ...selectedProject, notes: updatedNotes });
      }
    } catch (error) {
      console.error("Failed to delete note:", error);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatShortDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Sidebar />
      <TopNav />

      <main className="pl-64 pt-16">
        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white mb-2">Professional</h1>
            <p className="text-slate-400">Track professional projects and notes</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
            </div>
          ) : projects.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center">
              <Folder className="w-12 h-12 text-slate-500 mx-auto mb-4" />
              <p className="text-slate-400">No professional projects yet.</p>
              <p className="text-slate-500 text-sm mt-1">
                Projects with kind "Professional" will appear here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Projects List */}
              <div className="space-y-4">
                <h2 className="text-lg font-semibold text-white">Professional Projects</h2>
                {projects.map((project) => (
                  <div
                    key={project.id}
                    onClick={() => setSelectedProject(project)}
                    className={`bg-slate-900/50 border rounded-xl p-4 cursor-pointer transition-colors ${
                      selectedProject?.id === project.id
                        ? "border-cyan-500 bg-slate-800/50"
                        : "border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Folder
                          className="w-5 h-5"
                          style={{ color: statusColors[project.status] }}
                        />
                        <h3 className="text-white font-medium">{project.name}</h3>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-500" />
                    </div>
                    {project.description && (
                      <p className="text-sm text-slate-400 mb-3 line-clamp-2">
                        {project.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-4">
                        <span className="text-slate-500">
                          {getProjectTasks(project.id).length} tasks
                        </span>
                        <span className="text-slate-500">
                          {project.notes?.length || 0} notes
                        </span>
                      </div>
                      <span className="text-slate-500">{formatShortDate(project.updatedAt)}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Project Details */}
              <div>
                {selectedProject ? (
                  <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h2 className="text-xl font-semibold text-white">
                          {selectedProject.name}
                        </h2>
                        <p className="text-sm text-slate-400 mt-1">
                          {selectedProject.description}
                        </p>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between text-sm mb-2">
                        <span className="text-slate-400">Progress</span>
                        <span className="text-white">{selectedProject.progress}%</span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-cyan-500 rounded-full transition-all"
                          style={{ width: `${selectedProject.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Tasks */}
                    <div className="mb-6">
                      <h3 className="text-sm font-medium text-slate-400 mb-3">Tasks</h3>
                      {getProjectTasks(selectedProject.id).length === 0 ? (
                        <p className="text-slate-500 text-sm">No tasks linked to this project</p>
                      ) : (
                        <div className="space-y-2">
                          {getProjectTasks(selectedProject.id).map((task) => (
                            <div
                              key={task.id}
                              className="flex items-center justify-between bg-slate-800/50 rounded-lg p-3"
                            >
                              <div>
                                <p className="text-white text-sm">{task.title}</p>
                                <p className="text-xs text-slate-500">{task.status}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Flag
                                  className="w-3.5 h-3.5"
                                  style={{ color: priorityColors[task.priority as keyof typeof priorityColors] }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Notes */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-medium text-slate-400">Notes</h3>
                        <button
                          onClick={() => setShowNewNoteModal(true)}
                          className="flex items-center gap-1 text-sm text-cyan-400 hover:text-cyan-300"
                        >
                          <Plus className="w-4 h-4" />
                          Add Note
                        </button>
                      </div>
                      {(!selectedProject.notes || selectedProject.notes.length === 0) ? (
                        <p className="text-slate-500 text-sm">No notes yet</p>
                      ) : (
                        <div className="space-y-3 max-h-[400px] overflow-y-auto">
                          {selectedProject.notes
                            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                            .map((note) => (
                              <div
                                key={note.id}
                                className="bg-slate-800/50 rounded-lg p-4 border border-slate-700"
                              >
                                {editingNote?.id === note.id ? (
                                  <div className="space-y-3">
                                    <textarea
                                      value={editNoteContent}
                                      onChange={(e) => setEditNoteContent(e.target.value)}
                                      className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500"
                                      rows={4}
                                      placeholder="Note content..."
                                    />
                                    <div className="flex justify-end gap-2">
                                      <button
                                        onClick={() => setEditingNote(null)}
                                        className="px-3 py-1.5 text-sm text-slate-400 hover:text-white"
                                      >
                                        Cancel
                                      </button>
                                      <button
                                        onClick={() => updateNote(selectedProject.id, note.id)}
                                        className="flex items-center gap-1 px-3 py-1.5 text-sm bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg"
                                      >
                                        <Save className="w-3.5 h-3.5" />
                                        Save
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <>
                                    <p className="text-white text-sm whitespace-pre-wrap">
                                      {note.content}
                                    </p>
                                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-700">
                                      <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Clock3 className="w-3.5 h-3.5" />
                                        {formatDate(note.createdAt)}
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <button
                                          onClick={() => {
                                            setEditingNote(note);
                                            setEditNoteContent(note.content);
                                          }}
                                          className="text-slate-500 hover:text-cyan-400"
                                        >
                                          <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button
                                          onClick={() => deleteNote(selectedProject.id, note.id)}
                                          className="text-slate-500 hover:text-red-400"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-8 text-center">
                    <Folder className="w-12 h-12 text-slate-500 mx-auto mb-4" />
                    <p className="text-slate-400">Select a project to view details</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      {/* New Note Modal */}
      {showNewNoteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 w-[500px] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Add Note</h2>
              <button
                onClick={() => setShowNewNoteModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-sm text-slate-400 mb-1 block">Note Content</label>
              <textarea
                value={newNoteContent}
                onChange={(e) => setNewNoteContent(e.target.value)}
                rows={6}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 px-3 text-white resize-none focus:outline-none focus:ring-2 focus:ring-cyan-500"
                placeholder="Write your note here..."
              />
              <p className="text-xs text-slate-500 mt-1">
                Maximum 10,000 characters
              </p>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowNewNoteModal(false)}
                className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => selectedProject && addNote(selectedProject.id)}
                className="bg-cyan-600 hover:bg-cyan-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Add Note
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
