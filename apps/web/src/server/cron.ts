import 'server-only';
import { timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { getDb } from './db';
import { serverEnv } from './env';
import { jsonError, logServerError } from './http';
import type { Db } from '@cardwise/db';

/** Vercel Cron sends `Authorization: Bearer $CRON_SECRET`; anything else is refused. */
export function isCronAuthorized(request: Request, secret: string | undefined): boolean {
  if (!secret) return false;
  const given = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/** Run one scheduled job behind the cron secret and report what it did. */
export async function runCronJob(
  request: Request,
  name: string,
  job: (db: Db) => Promise<unknown>,
): Promise<NextResponse> {
  if (!isCronAuthorized(request, serverEnv().CRON_SECRET)) return jsonError(401, 'Unauthorised');
  try {
    const result = await job(await getDb());
    console.warn(`${name} finished`, result);
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    logServerError(name, error);
    return jsonError(500, `${name} failed`);
  }
}
