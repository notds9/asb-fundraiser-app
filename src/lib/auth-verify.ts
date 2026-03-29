import { createHmac, timingSafeEqual } from 'crypto';

function getSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET environment variable is not set');
  return secret;
}

function verify(signed: string): string | null {
  const lastDot = signed.lastIndexOf('.');
  if (lastDot === -1) return null;

  const value = signed.slice(0, lastDot);
  const signature = signed.slice(lastDot + 1);

  const secret = getSecret();
  const expected = createHmac('sha256', secret).update(value).digest('hex');

  try {
    const sigBuf = Buffer.from(signature, 'hex');
    const expBuf = Buffer.from(expected, 'hex');
    if (sigBuf.length !== expBuf.length) return null;
    if (!timingSafeEqual(sigBuf, expBuf)) return null;
  } catch {
    return null;
  }

  return value;
}

/**
 * Verify a session token string. Returns true if valid and not expired.
 */
export function verifySessionToken(token: string): boolean {
  const value = verify(token);
  if (!value) return false;

  const match = value.match(/^session:(\d+)$/);
  if (!match) return false;

  const expires = parseInt(match[1], 10);
  return Date.now() <= expires;
}
