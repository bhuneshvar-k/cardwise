import { importCardAdvisor } from '@cardwise/db/jobs';
import { runCronJob } from '@/server/cron';

export const maxDuration = 300;

/** Nightly CardAdvisor import, triggered by Vercel Cron (see vercel.json). */
export function GET(request: Request) {
  return runCronJob(request, 'CardAdvisor import', (db) => importCardAdvisor(db));
}
