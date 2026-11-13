import { NextRequest, NextResponse } from 'next/server';
import { TasksRepository, VALID_STATUSES } from '@/lib/tasks-repository';

const repo = new TasksRepository();

// Startup validation: warn if any tasks have invalid statuses
const invalidStatuses = repo.validateAllStatuses();
if (invalidStatuses.length > 0) {
  console.warn(
    `[TasksRepository] WARNING: ${invalidStatuses.length} task(s) have invalid statuses: ` +
    invalidStatuses.map(s => `${s.taskId}='${s.invalidStatus}'`).join(', ')
  );
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const filters = {
    status: searchParams.get('status') || undefined,
    owner: searchParams.get('owner') || undefined,
    project_id: searchParams.get('project_id') || undefined,
    priority: searchParams.get('priority') || undefined,
  };
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = parseInt(searchParams.get('limit') || '20', 10);
  const result = repo.findAll(filters, { page, limit });
  return NextResponse.json({ success: true, data: result.tasks, total: result.total, page, limit });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const task = repo.create(body);
    return NextResponse.json({ success: true, data: task }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...updates } = body;
    
    if (!id) {
      return NextResponse.json({ success: false, error: 'Task ID is required' }, { status: 400 });
    }
    
    const task = repo.update(id, updates);
    if (!task) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: task });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400 });
  }
}
