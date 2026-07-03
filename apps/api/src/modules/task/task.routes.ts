import { Router } from 'express';
import { telegramAuth, type AuthedRequest } from '../../common/middleware/auth.js';
import { User } from '../user/user.model.js';
import { claimTask, listTasks } from './task.service.js';

export const tasksRouter: Router = Router();

tasksRouter.use(telegramAuth);

// GET /tasks — active tasks with per-user status.
tasksRouter.get('/', async (req: AuthedRequest, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json(await listTasks(user));
});

// POST /tasks/:id/claim — claim a completed task's reward.
tasksRouter.post('/:id/claim', async (req: AuthedRequest, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const result = await claimTask(user, String(req.params.id));
  if ('error' in result) {
    res.status(400).json(result);
    return;
  }
  res.json(result);
});
