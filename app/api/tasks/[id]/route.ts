import { NextRequest, NextResponse } from 'next/server';
import { TasksRepository } from '@/lib/tasks-repository';

const repo = new TasksRepository();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const task = repo.findById(id);
  if (!task) {
    return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: task });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await request.json();
    const task = repo.update(id, body);
    if (!task) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: task });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const deleted = repo.delete(id);
  if (!deleted) {
    return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
  }
  return NextResponse.json({ success: true, message: `Task ${id} deleted` });
}
