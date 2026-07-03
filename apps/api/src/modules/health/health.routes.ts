import { Router } from 'express';
import mongoose from 'mongoose';

export const healthRouter: Router = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'tap-api',
    time: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'up' : 'down',
  });
});
