import type { Leaderboard, LeaderboardEntry, LeaderboardScope } from '@tap/shared';
import { redis } from '../../infra/redis.js';
import { User, type UserDoc } from '../user/user.model.js';

const GLOBAL_KEY = 'lb:global';
const WEEK_MS = 7 * 86_400_000;

function weeklyKey(): string {
  return `lb:weekly:${Math.floor(Date.now() / WEEK_MS)}`;
}

/** Record a score into the Redis leaderboard (no-op without Redis). */
export function bumpLeaderboard(telegramId: number, totalEarned: number): void {
  if (!redis) return;
  const member = String(telegramId);
  void redis.zadd(GLOBAL_KEY, totalEarned, member).catch(() => {});
  void redis.zadd(weeklyKey(), totalEarned, member).catch(() => {});
}

function nameOf(u: { firstName?: string | null; username?: string | null }, fallback: string): string {
  return u.firstName ?? u.username ?? fallback;
}

async function fromRedis(
  user: UserDoc,
  scope: LeaderboardScope,
  limit: number,
): Promise<Leaderboard> {
  const key = scope === 'weekly' ? weeklyKey() : GLOBAL_KEY;
  const raw = await redis!.zrevrange(key, 0, limit - 1, 'WITHSCORES');

  const ids: number[] = [];
  const scoreById = new Map<number, number>();
  for (let i = 0; i < raw.length; i += 2) {
    const id = Number(raw[i]);
    ids.push(id);
    scoreById.set(id, Number(raw[i + 1]));
  }

  const users = await User.find({ telegramId: { $in: ids } })
    .select('telegramId username firstName')
    .lean();
  const nameById = new Map(users.map((u) => [u.telegramId, nameOf(u, 'Player')]));

  const top: LeaderboardEntry[] = ids.map((id, i) => ({
    rank: i + 1,
    telegramId: id,
    name: nameById.get(id) ?? 'Player',
    totalEarned: scoreById.get(id) ?? 0,
  }));

  const rank = await redis!.zrevrank(key, String(user.telegramId));
  const total = await redis!.zcard(key);
  const me: LeaderboardEntry = {
    rank: (rank ?? total) + 1,
    telegramId: user.telegramId,
    name: nameOf(user, 'You'),
    totalEarned: user.totalEarned,
  };

  return { scope, top, me, total };
}

async function fromMongo(user: UserDoc, limit: number): Promise<Leaderboard> {
  const top = await User.find({})
    .sort({ totalEarned: -1 })
    .limit(limit)
    .select('telegramId username firstName totalEarned')
    .lean();

  const entries: LeaderboardEntry[] = top.map((u, i) => ({
    rank: i + 1,
    telegramId: u.telegramId,
    name: nameOf(u, 'Player'),
    totalEarned: u.totalEarned ?? 0,
  }));

  const higher = await User.countDocuments({ totalEarned: { $gt: user.totalEarned } });
  const total = await User.estimatedDocumentCount();

  return {
    scope: 'global',
    top: entries,
    me: {
      rank: higher + 1,
      telegramId: user.telegramId,
      name: nameOf(user, 'You'),
      totalEarned: user.totalEarned,
    },
    total,
  };
}

export async function getLeaderboard(
  user: UserDoc,
  scope: LeaderboardScope,
  limit = 100,
): Promise<Leaderboard> {
  return redis ? fromRedis(user, scope, limit) : fromMongo(user, limit);
}

/** Top players only (no "me") — used by the admin leaderboard view. */
export async function topPlayers(
  scope: LeaderboardScope,
  limit = 100,
): Promise<LeaderboardEntry[]> {
  if (redis) {
    const key = scope === 'weekly' ? weeklyKey() : GLOBAL_KEY;
    const raw = await redis.zrevrange(key, 0, limit - 1, 'WITHSCORES');
    const ids: number[] = [];
    const scoreById = new Map<number, number>();
    for (let i = 0; i < raw.length; i += 2) {
      const id = Number(raw[i]);
      ids.push(id);
      scoreById.set(id, Number(raw[i + 1]));
    }
    const users = await User.find({ telegramId: { $in: ids } })
      .select('telegramId username firstName')
      .lean();
    const nameById = new Map(users.map((u) => [u.telegramId, nameOf(u, 'Player')]));
    return ids.map((id, i) => ({
      rank: i + 1,
      telegramId: id,
      name: nameById.get(id) ?? 'Player',
      totalEarned: scoreById.get(id) ?? 0,
    }));
  }

  const top = await User.find({})
    .sort({ totalEarned: -1 })
    .limit(limit)
    .select('telegramId username firstName totalEarned')
    .lean();
  return top.map((u, i) => ({
    rank: i + 1,
    telegramId: u.telegramId,
    name: nameOf(u, 'Player'),
    totalEarned: u.totalEarned ?? 0,
  }));
}
