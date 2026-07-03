import type { NextFunction, Response } from 'express';
import type { AuthedRequest } from './auth.js';

const hits = new Map<string, { count: number; reset: number }>();

/** Simple in-memory per-user (or per-IP) fixed-window rate limiter.
 *  Backs up the server-authoritative tap logic against request flooding. */
export function rateLimit(max: number, windowMs: number) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    const key = req.userId ?? req.ip ?? 'anon';
    const now = Date.now();
    const rec = hits.get(key);
    if (!rec || now > rec.reset) {
      hits.set(key, { count: 1, reset: now + windowMs });
      next();
      return;
    }
    rec.count += 1;
    if (rec.count > max) {
      res.status(429).json({ error: 'Too many requests' });
      return;
    }
    next();
  };
}
