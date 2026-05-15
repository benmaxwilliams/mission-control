import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const PROJECTS_FILE = 'C:\\\\Users\\\\bwill\\\\.openclaw\\\\shared\\\\projects.json';

function ensureProjectsFile() {
  if (!fs.existsSync(PROJECTS_FILE)) {
    const defaultProjects = [
      {
        id: 'P001',
        name: 'Mission Control',
        description: 'Next.js dashboard for OpenClaw agent coordination',
        progress: 75,
        status: 'active',
        milestones: [
          { id: 'm1', title: 'Initial setup', completed: true, dueDate: '2026-05-09' },
          { id: 'm2', title: 'Task board', completed: true, dueDate: '2026-05-10' },
          { id: 'm3', title: 'Project screen', completed: false, dueDate: '2026-05-11' },
          { id: 'm4', title: 'Calendar integration', completed: false, dueDate: '2026-05-15' }
        ],
        notes: [],
        linkedTaskIds: ['T001', 'T002', 'T007'],
        createdAt: '2026-05-09T06:51:00Z',
        updatedAt: '2026-05-10T00:00:00Z'
      },
      {
        id: 'P002',
        name: 'Garden Automation',
        description: 'Schedule and track garden planting with seasonal reminders',
        progress: 40,
        status: 'active',
        milestones: [
          { id: 'm1', title: 'Monthly cron job', completed: true, dueDate: '2026-05-10' },
          { id: 'm2', title: 'Plant database', completed: false, dueDate: '2026-05-20' }
        ],
        notes: [],
        linkedTaskIds: ['T004'],
        createdAt: '2026-05-10T06:02:00Z',
        updatedAt: '2026-05-10T06:14:00Z'
      },
      {
        id: 'P003',
        name: 'Learning Documentation',
        description: 'Create instructional documentation for OpenClaw system',
        progress: 0,
        status: 'backlog',
        milestones: [],
        notes: [],
        linkedTaskIds: ['T005'],
        createdAt: '2026-05-10T07:13:00Z',
        updatedAt: '2026-05-10T07:13:00Z'
      }
    ];
    fs.writeFileSync(PROJECTS_FILE, JSON.stringify(defaultProjects, null, 2));
  }
}

function readProjects() {
  ensureProjectsFile();
  try {
    const data = fs.readFileSync(PROJECTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

function writeProjects(projects: any[]) {
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2));
}

export async function GET() {
  const projects = readProjects();
  return NextResponse.json(projects);
}

export async function POST(request: NextRequest) {
  const projects = readProjects();
  const body = await request.json();
  
  const newProject = {
    id: `P${String(projects.length + 1).padStart(3, '0')}`,
    name: body.name,
    description: body.description || '',
    progress: 0,
    status: 'backlog',
    milestones: [],
    notes: [],
    linkedTaskIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  
  projects.push(newProject);
  writeProjects(projects);
  
  return NextResponse.json(newProject, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const projects = readProjects();
  const body = await request.json();
  
  const index = projects.findIndex((p: any) => p.id === body.id);
  if (index === -1) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 });
  }
  
  projects[index] = {
    ...projects[index],
    ...body,
    updatedAt: new Date().toISOString()
  };
  
  writeProjects(projects);
  return NextResponse.json(projects[index]);
}

export async function DELETE(request: NextRequest) {
  const projects = readProjects();
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'Project ID required' }, { status: 400 });
  }
  
  const filtered = projects.filter((p: any) => p.id !== id);
  writeProjects(filtered);
  
  return NextResponse.json({ success: true });
}