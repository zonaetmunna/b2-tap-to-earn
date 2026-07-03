import { Router } from 'express';
import { battlePassSchema, gameConfigSchema, leaderboardScopeSchema } from '@tap/shared';
import { adminAuth, type AuthedRequest } from '../../common/middleware/auth.js';
import { TaskModel } from '../task/task.model.js';
import { dashboard, listUsers, updateUser } from './admin.service.js';
import { broadcast } from '../bot/broadcast.service.js';
import { getConfig, saveConfig } from '../game-config/game-config.service.js';
import { getSeason, saveSeason } from '../battlepass/battlepass.service.js';
import { topPlayers } from '../leaderboard/leaderboard.service.js';
import { getAnalytics } from '../analytics/analytics.service.js';

export const adminRouter: Router = Router();

adminRouter.use(adminAuth);

adminRouter.get('/dashboard', async (_req, res) => {
  res.json(await dashboard());
});

adminRouter.get('/users', async (req: AuthedRequest, res) => {
  const search = String(req.query.search ?? '');
  const page = Number(req.query.page ?? 0) || 0;
  const flagged = req.query.flagged === 'true';
  res.json(await listUsers(search, page, flagged));
});

adminRouter.patch('/users/:id', async (req: AuthedRequest, res) => {
  const result = await updateUser(String(req.params.id), req.body ?? {});
  if (!result) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json(result);
});

adminRouter.get('/config', async (_req, res) => {
  res.json(await getConfig());
});

adminRouter.put('/config', async (req, res) => {
  const parsed = gameConfigSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid config', details: parsed.error.issues });
    return;
  }
  res.json(await saveConfig(parsed.data));
});

adminRouter.get('/battlepass', async (_req, res) => {
  res.json(await getSeason());
});

adminRouter.put('/battlepass', async (req, res) => {
  const parsed = battlePassSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid season', details: parsed.error.issues });
    return;
  }
  res.json(await saveSeason(parsed.data));
});

adminRouter.get('/tasks', async (_req, res) => {
  res.json(await TaskModel.find().sort({ sortOrder: 1 }).lean());
});

adminRouter.post('/tasks', async (req, res) => {
  res.json(await TaskModel.create(req.body));
});

adminRouter.patch('/tasks/:id', async (req: AuthedRequest, res) => {
  res.json(await TaskModel.findByIdAndUpdate(String(req.params.id), req.body, { new: true }));
});

adminRouter.delete('/tasks/:id', async (req: AuthedRequest, res) => {
  await TaskModel.findByIdAndDelete(String(req.params.id));
  res.json({ ok: true });
});

adminRouter.get('/leaderboard', async (req: AuthedRequest, res) => {
  const scope = leaderboardScopeSchema.catch('global').parse(req.query.scope);
  res.json(await topPlayers(scope));
});

adminRouter.get('/analytics', async (_req, res) => {
  res.json(await getAnalytics(14));
});

adminRouter.post('/broadcast', async (req, res) => {
  const sent = await broadcast(String(req.body?.message ?? ''));
  res.json({ sent });
});
