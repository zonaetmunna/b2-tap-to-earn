import { Router } from 'express';
import { leaderboardScopeSchema } from '@tap/shared';
import { telegramAuth, type AuthedRequest } from '../../common/middleware/auth.js';
import { User } from '../user/user.model.js';
import { getLeaderboard } from './leaderboard.service.js';

export const leaderboardRouter: Router = Router();

leaderboardRouter.use(telegramAuth);

// GET /leaderboard?scope=global|weekly
leaderboardRouter.get('/', async (req: AuthedRequest, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const scope = leaderboardScopeSchema.catch('global').parse(req.query.scope);
  res.json(await getLeaderboard(user, scope));
});
