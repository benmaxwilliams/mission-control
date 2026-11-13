import fs from 'fs';
import path from 'path';

const TASKS_PATH = 'C:\\Users\\bwill\\.openclaw\\shared\\TASKS.json';
const CONFIG_PATH = 'C:\\Users\\bwill\\.openclaw\\shared\\TASKS.config';

export const VALID_STATUSES = ['backlog', 'in_progress', 'blocked', 'in_review', 'design', 'done'];
export const VALID_PRIORITIES = ['low', 'medium', 'high', 'critical'];
export const VALID_TYPES = ['task', 'defect', 'story', 'bug'];
export const VALID_OWNERS = ['foreman', 'builder', 'schedule-manager', 'architect', 'Ben', 'subagent'];

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: string;
  owner: string;
  assigned_to?: string;
  project_id?: string;
  priority?: string;
  type?: string;
  estimated_minutes?: number;
  actual_minutes?: number;
  created_at: string;
  updated_at: string;
  due_date?: string;
  depends_on?: string[];
  goal?: string;
  instructions?: string;
  output?: string;
  success_criteria?: string[];
  blocker?: string | null;
  evidence?: Evidence[];
}

export interface Evidence {
  source: string;
  timestamp: string;
  text: string;
}

export interface TaskFilters {
  status?: string;
  owner?: string;
  project_id?: string;
  priority?: string;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
}

export interface PaginatedResult<T> {
  tasks: T[];
  total: number;
}

export class TasksRepository {
  private filePath: string;
  private configPath: string;

  constructor(
    filePath: string = TASKS_PATH,
    configPath: string = CONFIG_PATH
  ) {
    this.filePath = filePath;
    this.configPath = configPath;
  }

  // ============ VALIDATION HELPERS ============

  /** Scans all tasks for invalid status values. Call at startup to catch corruption. */
  validateAllStatuses(): { taskId: string; invalidStatus: string }[] {
    const tasks = this.readTasks();
    const invalid: { taskId: string; invalidStatus: string }[] = [];
    for (const [id, task] of Object.entries(tasks)) {
      if (task.status && !VALID_STATUSES.includes(task.status)) {
        invalid.push({ taskId: id, invalidStatus: task.status });
      }
    }
    return invalid;
  }

  // ============ READ ============

  findAll(filters?: TaskFilters, pagination?: PaginationOptions): PaginatedResult<Task> {
    const tasks = this.readTasks();
    let result = Object.values(tasks);

    if (filters?.status) result = result.filter(t => t.status === filters.status);
    if (filters?.owner) result = result.filter(t => t.owner === filters.owner);
    if (filters?.project_id) result = result.filter(t => t.project_id === filters.project_id);
    if (filters?.priority) result = result.filter(t => t.priority === filters.priority);

    // Sort by created_at descending (newest first)
    result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    const total = result.length;
    const page = pagination?.page || 1;
    const limit = pagination?.limit || 20;
    const start = (page - 1) * limit;
    const paginated = result.slice(start, start + limit);

    return { tasks: paginated, total };
  }

  findById(id: string): Task | null {
    const tasks = this.readTasks();
    return tasks[id] || null;
  }

  // ============ CREATE ============

  create(data: Partial<Task>): Task {
    const errors = this.validate(data, true);
    if (errors.length > 0) throw new Error(errors.join(', '));

    const tasks = this.readTasks();
    const id = this.generateId();
    const now = new Date().toISOString();

    const task: Task = {
      id,
      title: data.title!,
      description: data.description || '',
      status: data.status || 'backlog',
      owner: data.owner || 'foreman',
      assigned_to: data.assigned_to || '',
      project_id: data.project_id || 'other',
      priority: data.priority || 'medium',
      type: data.type || 'task',
      estimated_minutes: data.estimated_minutes || 0,
      actual_minutes: 0,
      created_at: now,
      updated_at: now,
      depends_on: data.depends_on || [],
      goal: data.goal || '',
      instructions: data.instructions || '',
      output: '',
      success_criteria: [],
      blocker: null,
      evidence: []
    };

    tasks[id] = task;
    this.writeTasks(tasks);
    return task;
  }

  // ============ UPDATE ============

  update(id: string, data: Partial<Task>): Task | null {
    const tasks = this.readTasks();
    if (!tasks[id]) return null;

    if (data.status && !VALID_STATUSES.includes(data.status)) {
      throw new Error(`Invalid status: ${data.status}`);
    }

    const updated = { ...tasks[id], ...data, updated_at: new Date().toISOString() };
    tasks[id] = updated;
    this.writeTasks(tasks);
    return updated;
  }

  updateStatus(id: string, status: string): Task | null {
    if (!VALID_STATUSES.includes(status)) {
      throw new Error(`Invalid status: ${status}`);
    }
    return this.update(id, { status });
  }

  addEvidence(id: string, evidence: Evidence): Task | null {
    const tasks = this.readTasks();
    if (!tasks[id]) return null;

    const task = tasks[id];
    task.evidence = task.evidence || [];
    task.evidence.push(evidence);
    task.updated_at = new Date().toISOString();

    this.writeTasks(tasks);
    return task;
  }

  // ============ DELETE ============

  delete(id: string): boolean {
    const tasks = this.readTasks();
    if (!tasks[id]) return false;
    delete tasks[id];
    this.writeTasks(tasks);
    return true;
  }

  // ============ PRIVATE ============

  private readTasks(): Record<string, Task> {
    if (!fs.existsSync(this.filePath)) return {};
    const content = fs.readFileSync(this.filePath, 'utf-8');
    const parsed = JSON.parse(content);
    
    // Handle both formats:
    // - Old: { "tasks": [ ... ] }
    // - New: { "T001": { ... }, "T002": { ... } }
    if (Array.isArray(parsed)) {
      // Old array format - convert to object
      const obj: Record<string, Task> = {};
      parsed.forEach((t: Task) => { obj[t.id] = t; });
      return obj;
    }
    if (parsed.tasks && Array.isArray(parsed.tasks)) {
      // { "tasks": [ ... ] } format
      const obj: Record<string, Task> = {};
      parsed.tasks.forEach((t: Task) => { obj[t.id] = t; });
      return obj;
    }
    return parsed; // Already in { "T001": {...} } format
  }

  private writeTasks(tasks: Record<string, Task>): void {
    fs.writeFileSync(this.filePath, JSON.stringify(tasks, null, 2), 'utf-8');
  }

  private generateId(): string {
    let config = { nextId: 1 };
    if (fs.existsSync(this.configPath)) {
      config = JSON.parse(fs.readFileSync(this.configPath, 'utf-8'));
    }
    const id = `T${config.nextId.toString().padStart(3, '0')}`;
    config.nextId++;
    fs.writeFileSync(this.configPath, JSON.stringify(config, null, 2), 'utf-8');
    return id;
  }

  private validate(data: Partial<Task>, isCreate: boolean = false): string[] {
    const errors: string[] = [];
    if (isCreate && !data.title) errors.push('title is required');
    if (data.status && !VALID_STATUSES.includes(data.status)) {
      errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
    }
    if (data.priority && !VALID_PRIORITIES.includes(data.priority)) {
      errors.push(`priority must be one of: ${VALID_PRIORITIES.join(', ')}`);
    }
    if (data.type && !VALID_TYPES.includes(data.type)) {
      errors.push(`type must be one of: ${VALID_TYPES.join(', ')}`);
    }
    if (data.owner && !VALID_OWNERS.includes(data.owner)) {
      errors.push(`owner must be one of: ${VALID_OWNERS.join(', ')}`);
    }
    return errors;
  }
}
