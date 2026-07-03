import { Router } from 'express';
import { telegramAuth, type AuthedRequest } from '../../common/middleware/auth.js';
import { User } from '../user/user.model.js';
import { getReferrals } from './referral.service.js';

export const referralsRouter: Router = Router();

referralsRouter.use(telegramAuth);

// GET /referrals — invite link + referred friends.
referralsRouter.get('/', async (req: AuthedRequest, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(404).json({ error: 'User not found' });
    return;
  }
  res.json(await getReferrals(user));
});
