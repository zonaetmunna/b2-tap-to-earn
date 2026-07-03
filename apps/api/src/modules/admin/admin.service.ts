import { Purchase } from '../store/purchase.model.js';
import { TaskModel } from '../task/task.model.js';
import { TokenClaim } from '../token/token.model.js';
import { User } from '../user/user.model.js';

export async function dashboard() {
  const dayAgo = new Date(Date.now() - 86_400_000);
  const [users, active24h, agg, topRef, purchaseAgg, sponsorAgg, flagged, tokenAgg] =
    await Promise.all([
    User.estimatedDocumentCount(),
    User.countDocuments({ lastSeenAt: { $gte: dayAgo } }),
    User.aggregate<{ balance: number; earned: number }>([
      { $group: { _id: null, balance: { $sum: '$balance' }, earned: { $sum: '$totalEarned' } } },
    ]),
    User.find({ referralCount: { $gt: 0 } })
      .sort({ referralCount: -1 })
      .limit(5)
      .select('firstName username referralCount')
      .lean(),
    Purchase.aggregate<{ stars: number; count: number }>([
      { $group: { _id: null, stars: { $sum: '$stars' }, count: { $sum: 1 } } },
    ]),
    TaskModel.aggregate<{ adRevenue: number }>([
      { $group: { _id: null, adRevenue: { $sum: '$spent' } } },
    ]),
    User.countDocuments({ flagged: true }),
    TokenClaim.aggregate<{ tap: number; count: number }>([
      { $group: { _id: null, tap: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
  ]);
  const sums = agg[0] ?? { balance: 0, earned: 0 };
  const purchases = purchaseAgg[0] ?? { stars: 0, count: 0 };
  const tokens = tokenAgg[0] ?? { tap: 0, count: 0 };
  return {
    users,
    active24h,
    coinsInCirculation: sums.balance,
    totalEarned: sums.earned,
    starsRevenue: purchases.stars,
    purchases: purchases.count,
    adRevenue: sponsorAgg[0]?.adRevenue ?? 0,
    flagged,
    tapClaimed: tokens.tap,
    tapClaims: tokens.count,
    topReferrers: topRef.map((u) => ({
      name: u.firstName ?? u.username ?? 'Player',
      referralCount: u.referralCount ?? 0,
    })),
  };
}

export async function listUsers(search: string, page: number, flagged = false, limit = 20) {
  const filter: Record<string, unknown> = {};
  if (search) {
    filter.$or = [{ username: new RegExp(search, 'i') }, { firstName: new RegExp(search, 'i') }];
  }
  if (flagged) filter.flagged = true;
  const [items, total] = await Promise.all([
    User.find(filter)
      .sort({ totalEarned: -1 })
      .skip(page * limit)
      .limit(limit)
      .select('telegramId username firstName balance totalEarned referralCount isBanned flagged flagReasons')
      .lean(),
    User.countDocuments(filter),
  ]);
  return {
    items: items.map((u) => ({
      id: String(u._id),
      telegramId: u.telegramId,
      name: u.firstName ?? u.username ?? 'Player',
      username: u.username ?? '',
      balance: u.balance ?? 0,
      totalEarned: u.totalEarned ?? 0,
      referralCount: u.referralCount ?? 0,
      isBanned: u.isBanned ?? false,
      flagged: u.flagged ?? false,
      flagReasons: u.flagReasons ?? [],
    })),
    total,
    page,
  };
}

export async function updateUser(
  id: string,
  patch: { isBanned?: boolean; balanceDelta?: number; clearFlags?: boolean },
) {
  const user = await User.findById(id);
  if (!user) return null;
  if (typeof patch.isBanned === 'boolean') user.isBanned = patch.isBanned;
  if (typeof patch.balanceDelta === 'number') user.balance = Math.max(0, user.balance + patch.balanceDelta);
  if (patch.clearFlags) {
    user.flagged = false;
    user.flagReasons = [];
  }
  await user.save();
  return { id: String(user._id), balance: user.balance, isBanned: user.isBanned, flagged: user.flagged };
}
