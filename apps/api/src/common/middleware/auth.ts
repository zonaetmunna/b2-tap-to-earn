import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../security.js';

export interface AuthedRequest extends Request {
  userId?: string;
  telegramId?: number;
  adminId?: string;
  adminRole?: string;
}

function bearer(req: Request): string | null {
  const h = req.headers.authorization;
  return h?.startsWith('Bearer ') ? h.slice(7) : null;
}

export function telegramAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = bearer(req);
  const payload = token ? verifyToken(token) : null;
  if (!payload?.sub || payload.kind === 'admin') {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  req.userId = payload.sub;
  req.telegramId = payload.tg;
  next();
}

export function adminAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = bearer(req);
  const payload = token ? verifyToken(token) : null;
  if (!payload?.sub || payload.kind !== 'admin') {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  req.adminId = payload.sub;
  req.adminRole = payload.role;
  next();
}
