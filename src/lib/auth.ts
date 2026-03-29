import { cookies } from 'next/headers';
import { createHmac } from 'crypto';
import { verifySessionToken } from './auth-verify';

const SESSION_COOKIE = 'asb_session';
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days in seconds

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET environment variable is not set');
  return secret;
}

function sign(value: string): string {
  const secret = getSecret();
  const signature = createHmac('sha256', secret).update(value).digest('hex');
  return `${value}.${signature}`;
}

export function checkPassword(password: string): boolean {
  const correct = process.env.AUTH_PASSWORD;
  if (!correct) return false;
  return password === correct;
}

export async function createSession(): Promise<void> {
  const expires = Date.now() + SESSION_MAX_AGE * 1000;
  const token = sign(`session:${expires}`);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_MAX_AGE,
    path: '/',
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function isAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  return verifySessionToken(token);
}

export { verifySessionToken } from './auth-verify';
