import cors from 'cors';
import express, { type Express } from 'express';
import { env } from './config/env.js';
import { healthRouter } from './modules/health/health.routes.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { gameRouter } from './modules/game/game.routes.js';
import { tasksRouter } from './modules/task/task.routes.js';
import { referralsRouter } from './modules/referral/referral.routes.js';
import { leaderboardRouter } from './modules/leaderboard/leaderboard.routes.js';
import { adminRouter } from './modules/admin/admin.routes.js';
import { adsRouter } from './modules/ads/ads.routes.js';
import { storeRouter } from './modules/store/store.routes.js';
import { clanRouter } from './modules/clan/clan.routes.js';
import { battlePassRouter } from './modules/battlepass/battlepass.routes.js';
import { tokenRouter } from './modules/token/token.routes.js';
import { WEBHOOK_PATH, webhookHandler } from './modules/bot/bot.js';
import { errorHandler, notFound } from './common/middleware/error.js';

export function createApp(): Express {
  const app = express();
  app.set('trust proxy', 1); // real client IP from X-Forwarded-For (behind Render/Vercel)

  app.use(express.json());
  app.use(
    cors({
      origin: env.CORS_ORIGINS === '*' ? true : env.CORS_ORIGINS.split(','),
    }),
  );

  app.use('/health', healthRouter);
  app.use('/auth', authRouter);
  app.use('/game', gameRouter);
  app.use('/tasks', tasksRouter);
  app.use('/referrals', referralsRouter);
  app.use('/leaderboard', leaderboardRouter);
  app.use('/admin', adminRouter);
  app.use('/ads', adsRouter);
  app.use('/store', storeRouter);
  app.use('/clans', clanRouter);
  app.use('/battlepass', battlePassRouter);
  app.use('/token', tokenRouter);

  // Telegram webhook (production only; null in dev/polling mode).
  if (webhookHandler) app.use(WEBHOOK_PATH, webhookHandler);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
