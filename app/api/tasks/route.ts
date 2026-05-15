import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const TASKS_FILE = 'C:\\\\Users\\\\bwill\\\\.openclaw\\\\shared\\\\TASKS.json';

function readTasks() {
  try {
    const data = fs.readFileSync(TASKS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

function writeTasks(tasks: any[]) {
  fs.writeFileSync(TASKS_FILE, JSON.stringify(tasks, null, 2));
}

export async function GET() {
  const tasks = readTasks();
  return NextResponse.json(tasks);
}

export async function POST(request: NextRequest) {
  const tasks = readTasks();
  const body = await request.json();
  
  const newTask = {
    id: `T${String(tasks.length + 1).padStart(3, '0')}`,
    title: body.title,
    description: body.description || '',
    status: body.status || 'backlog',
    owner: body.owner || 'foreman',
    assigned_to: body.assigned_to || '',
    project_id: body.project_id || 'other',
    priority: body.priority || 'medium',
    type: body.type || 'task',
    estimated_minutes: body.estimated_minutes || null,
    actual_minutes: body.actual_minutes || 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    depends_on: [],
    goal: body.goal || '',
    instructions: body.instructions || '',
    output: '',
    success_criteria: [],
    blocker: null,
    evidence: []
  };
  
  tasks.push(newTask);
  writeTasks(tasks);
  
  return NextResponse.json(newTask, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const tasks = readTasks();
  const body = await request.json();
  
  const index = tasks.findIndex((t: any) => t.id === body.id);
  if (index === -1) {
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  }
  
  tasks[index] = {
    ...tasks[index],
    ...body,
    updated_at: new Date().toISOString()
  };
  
  writeTasks(tasks);
  return NextResponse.json(tasks[index]);
}

export async function DELETE(request: NextRequest) {
  const tasks = readTasks();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Task ID required' }, { status: 400 });
  }
  
  const filtered = tasks.filter((t: any) => t.id !== id);
  writeTasks(filtered);
  
  return NextResponse.json({ success: true });
}