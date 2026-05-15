import { NextResponse } from 'next/server';
import fs from 'fs';

const CRON_JOBS_FILE = 'C:\\Users\\bwill\\.openclaw\\cron\\jobs.json';

export async function GET() {
  try {
    const data = fs.readFileSync(CRON_JOBS_FILE, 'utf-8');
    const cronData = JSON.parse(data);
    
    // Transform jobs to include computed fields
    const jobs = cronData.jobs.map((job: any) => {
      // Parse schedule expression
      let scheduleDisplay = '';
      if (job.schedule.kind === 'cron') {
        scheduleDisplay = job.schedule.expr;
      } else if (job.schedule.kind === 'every') {
        const ms = job.schedule.everyMs;
        if (ms < 60000) {
          scheduleDisplay = `every ${ms}ms`;
        } else if (ms < 3600000) {
          scheduleDisplay = `every ${ms / 60000}min`;
        } else {
          scheduleDisplay = `every ${ms / 3600000}h`;
        }
      }
      
      // Format timestamps
      const formatTime = (ms: number) => {
        if (!ms) return 'Never';
        const date = new Date(ms);
        return date.toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        });
      };
      
      return {
        id: job.id,
        name: job.name,
        description: job.description || '',
        enabled: job.enabled,
        schedule: scheduleDisplay,
        scheduleKind: job.schedule.kind,
        scheduleExpr: job.schedule.expr || job.schedule.everyMs,
        nextRunAtMs: job.state?.nextRunAtMs,
        nextRun: formatTime(job.state?.nextRunAtMs),
        lastRunAtMs: job.state?.lastRunAtMs,
        lastRun: formatTime(job.state?.lastRunAtMs),
        lastRunStatus: job.state?.lastRunStatus || 'unknown',
        lastStatus: job.state?.lastStatus || 'unknown',
        lastDurationMs: job.state?.lastDurationMs,
        lastError: job.state?.lastError,
        consecutiveErrors: job.state?.consecutiveErrors || 0,
        agentId: job.agentId,
        sessionTarget: job.sessionTarget,
        wakeMode: job.wakeMode,
      };
    });
    
    return NextResponse.json(jobs);
  } catch (error) {
    console.error('Failed to read cron jobs:', error);
    return NextResponse.json({ error: 'Failed to fetch cron jobs' }, { status: 500 });
  }
}