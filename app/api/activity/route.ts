import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const ACTIVITY_FILE = 'C:\\\\Users\\\\bwill\\\\.openclaw\\\\shared\\\\activity.json';

// Helper to read activity entries
function readActivity() {
  try {
    if (fs.existsSync(ACTIVITY_FILE)) {
      const data = fs.readFileSync(ACTIVITY_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading activity:', error);
  }
  return [];
}

// Helper to write activity entries
function writeActivity(activities: any[]) {
  fs.writeFileSync(ACTIVITY_FILE, JSON.stringify(activities, null, 2));
}

// Helper to generate activity from tasks changes
function generateActivityFromTasks() {
  const TASKS_FILE = 'C:\\\\Users\\\\bwill\\\\.openclaw\\\\shared\\\\TASKS.json';
  const activities: any[] = [];
  
  try {
    if (fs.existsSync(TASKS_FILE)) {
      const data = fs.readFileSync(TASKS_FILE, 'utf-8');
      const tasks = JSON.parse(data);
      
      // Generate activity from recent task changes
      tasks.forEach((task: any) => {
        if (task.status === 'complete' || task.status === 'done') {
          activities.push({
            id: `act-${task.id}-complete`,
            type: 'task',
            agent: task.owner || 'foreman',
            action: `Completed task: ${task.id}`,
            details: task.title,
            status: 'success',
            timestamp: task.updated_at || task.created_at,
            taskId: task.id,
            projectId: task.project_id || null,
          });
        }
        
        if (task.status === 'in_progress') {
          activities.push({
            id: `act-${task.id}-started`,
            type: 'task',
            agent: task.owner || 'foreman',
            action: `Started working on: ${task.id}`,
            details: task.title,
            status: 'info',
            timestamp: task.updated_at || task.created_at,
            taskId: task.id,
            projectId: task.project_id || null,
          });
        }
        
        if (task.status === 'needs_review') {
          activities.push({
            id: `act-${task.id}-review`,
            type: 'task',
            agent: task.owner || 'foreman',
            action: `Submitted for review: ${task.id}`,
            details: task.title,
            status: 'info',
            timestamp: task.updated_at || task.created_at,
            taskId: task.id,
            projectId: task.project_id || null,
          });
        }
      });
    }
  } catch (error) {
    console.error('Error generating activity from tasks:', error);
  }
  
  return activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

// Helper to generate activity from worklog
function generateActivityFromWorklog() {
  const WORKLOG_FILE = 'C:\\\\Users\\\\bwill\\\\.openclaw\\\\shared\\\\worklog.md';
  const activities: any[] = [];
  
  try {
    if (fs.existsSync(WORKLOG_FILE)) {
      // Worklog doesn't have structured activity yet - extend later
    }
  } catch (error) {
    console.error('Error reading worklog:', error);
  }
  
  return activities;
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const groupBy = searchParams.get('groupBy'); // 'task' | 'project' | 'agent'
  const filterType = searchParams.get('type');
  const agent = searchParams.get('agent');
  
  // Generate activity from various sources
  const taskActivities = generateActivityFromTasks();
  const manualActivities = readActivity();
  
  // Combine and sort by timestamp
  let activities = [...manualActivities, ...taskActivities];
  activities = activities.sort((a, b) => 
    new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  
  // Apply filters
  if (filterType) {
    activities = activities.filter(a => a.type === filterType);
  }
  
  if (agent) {
    activities = activities.filter(a => a.agent === agent);
  }
  
  // Group results if requested
  let result = activities;
  if (groupBy === 'task') {
    const grouped: Record<string, any[]> = {};
    activities.forEach(a => {
      const key = a.taskId || 'unassigned';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(a);
    });
    result = Object.entries(grouped).map(([taskId, items]) => ({
      taskId,
      items,
      count: items.length,
    }));
  } else if (groupBy === 'project') {
    const grouped: Record<string, any[]> = {};
    activities.forEach(a => {
      const key = a.projectId || 'unassigned';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(a);
    });
    result = Object.entries(grouped).map(([projectId, items]) => ({
      projectId,
      items,
      count: items.length,
    }));
  } else if (groupBy === 'agent') {
    const grouped: Record<string, any[]> = {};
    activities.forEach(a => {
      const key = a.agent || 'unknown';
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(a);
    });
    result = Object.entries(grouped).map(([agentName, items]) => ({
      agent: agentName,
      items,
      count: items.length,
    }));
  }
  
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const activities = readActivity();
  const body = await request.json();
  
  const newActivity = {
    id: `act-${Date.now()}`,
    type: body.type || 'general',
    agent: body.agent || 'foreman',
    action: body.action,
    details: body.details || '',
    status: body.status || 'info',
    timestamp: new Date().toISOString(),
    taskId: body.taskId || null,
    projectId: body.projectId || null,
  };
  
  activities.push(newActivity);
  writeActivity(activities);
  
  return NextResponse.json(newActivity, { status: 201 });
}