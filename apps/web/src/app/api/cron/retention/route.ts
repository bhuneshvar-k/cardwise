import { runRetention } from '@cardwise/db/jobs';
import { runCronJob } from '@/server/cron';

export const maxDuration = 300;

/** Nightly retention sweep, triggered by Vercel Cron (see vercel.json). */
export function GET(request: Request) {
  return runCronJob(request, 'Retention sweep', (db) => runRetention(db));
}
