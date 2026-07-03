import { Router } from 'express';
import { telegramAuth, type AuthedRequest } from '../../common/middleware/auth.js';
import { User } from '../user/user.model.js';
import { buildBattlePassState, claimTier } from './battlepass.service.js';

export const battlePassRouter: Router = Router();

battlePassRouter.use(telegramAuth);

// GET /battlepass — the player's season progress + tier claim state.
battlePassRouter.get('/', async (req: AuthedRequest, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json(await buildBattlePassState(user));
});

// POST /battlepass/claim — body { level, track } → claim one tier reward.
battlePassRouter.post('/claim', async (req: AuthedRequest, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  const level = Number(req.body?.level);
  const track = req.body?.track === 'premium' ? 'premium' : 'free';
  if (!Number.isInteger(level)) {
    res.status(400).json({ error: 'Invalid level' });
    return;
  }
  const result = await claimTier(user, level, track);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({ reward: result.reward, state: await buildBattlePassState(user) });
});
