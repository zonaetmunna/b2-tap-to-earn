import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface TgUser {
  id: number;
  username?: string;
  first_name?: string;
  last_name?: string;
  photo_url?: string;
}

/** Verify Telegram Mini App initData (HMAC per the WebApp spec). Returns the
 *  user + start_param on success, or null if the signature is invalid. */
export function verifyInitData(
  initData: string,
): { user: TgUser; startParam?: string } | null {
  if (!env.BOT_TOKEN) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');

  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(env.BOT_TOKEN)
    .digest();
  const computed = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');
  if (computed !== hash) return null;

  const userJson = params.get('user');
  if (!userJson) return null;
  try {
    const user = JSON.parse(userJson) as TgUser;
    return { user, startParam: params.get('start_param') ?? undefined };
  } catch {
    return null;
  }
}

export interface JwtPayload {
  sub: string;
  tg?: number;
  role?: string;
  kind?: 'admin';
}

export function signUserToken(userId: string, telegramId: number): string {
  return jwt.sign({ sub: userId, tg: telegramId }, env.JWT_SECRET, {
    expiresIn: '30d',
  });
}

export function signAdminToken(adminId: string, role: string): string {
  return jwt.sign({ sub: adminId, role, kind: 'admin' }, env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
  } catch {
    return null;
  }
}

/* Password hashing (scrypt — no extra dependency). */

export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(pw, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(pw: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(pw, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(test));
}
