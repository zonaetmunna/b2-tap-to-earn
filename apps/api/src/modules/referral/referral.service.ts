import { type ReferralInfo } from '@tap/shared';
import { env } from '../../config/env.js';
import { User, type UserDoc } from '../user/user.model.js';

export async function getReferrals(user: UserDoc): Promise<ReferralInfo> {
  const friends = await User.find({ referredBy: user.telegramId })
    .select('telegramId username firstName totalEarned')
    .sort({ totalEarned: -1 })
    .limit(100)
    .lean();

  return {
    count: user.referralCount,
    inviteLink: `https://t.me/${env.BOT_USERNAME}?startapp=ref_${user.telegramId}`,
    friends: friends.map((f) => ({
      telegramId: f.telegramId,
      name: f.firstName ?? f.username ?? 'Player',
      totalEarned: f.totalEarned ?? 0,
    })),
  };
}
