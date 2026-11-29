import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

// Server-side admin session. The login route sets a signed, httpOnly cookie;
// every /api/admin/* handler calls requireAdmin() before touching data.
// The signing key is ADMIN_PASSWORD, so changing the password ends all sessions.

export const ADMIN_COOKIE = 'cz_admin';
const MAX_AGE_SECONDS = 60 * 60 * 12;

function sign(expires: number, secret: string): string {
  return createHmac('sha256', secret).update(`cz-admin:${expires}`).digest('hex');
}

export function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function createAdminToken(): { value: string; maxAge: number } | null {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return null;
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS;
  return { value: `${expires}.${sign(expires, secret)}`, maxAge: MAX_AGE_SECONDS };
}

export async function isAdmin(): Promise<boolean> {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return false;
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  const [expiresRaw, signature] = token.split('.');
  const expires = Number(expiresRaw);
  if (!signature || !Number.isFinite(expires)) return false;
  if (expires < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(signature, sign(expires, secret));
}

/** Returns a 401 response when the caller is not signed in, otherwise null. */
export async function requireAdmin(): Promise<NextResponse | null> {
  if (await isAdmin()) return null;
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
