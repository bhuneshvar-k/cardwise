// @vitest-environment node
import { describe, expect, test, vi } from 'vitest';

vi.mock('server-only', () => ({}));

const SECRET = 's'.repeat(32);

function request(authorization?: string): Request {
  const headers = authorization ? { authorization } : undefined;
  return new Request('https://cardwise.test/api/cron/import', { headers });
}

describe('cron authorisation', () => {
  test('accepts the bearer token Vercel Cron sends', async () => {
    const { isCronAuthorized } = await import('./cron');
    expect(isCronAuthorized(request(`Bearer ${SECRET}`), SECRET)).toBe(true);
  });

  test('refuses a missing or wrong token', async () => {
    const { isCronAuthorized } = await import('./cron');
    expect(isCronAuthorized(request(), SECRET)).toBe(false);
    expect(isCronAuthorized(request('Bearer wrong'), SECRET)).toBe(false);
    expect(isCronAuthorized(request(SECRET), SECRET)).toBe(false);
  });

  test('refuses every request when no secret is configured', async () => {
    const { isCronAuthorized } = await import('./cron');
    expect(isCronAuthorized(request('Bearer '), undefined)).toBe(false);
    expect(isCronAuthorized(request('Bearer undefined'), undefined)).toBe(false);
  });
});
