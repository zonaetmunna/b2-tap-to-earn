import {
  DEFAULT_BATTLE_PASS,
  battlePassSchema,
  type BattlePass,
  type BattlePassState,
} from '@tap/shared';
import type { UserDoc } from '../user/user.model.js';
import { bumpLeaderboard } from '../leaderboard/leaderboard.service.js';
import { BattlePassConfigModel } from './battlepass.model.js';

let cache: BattlePass | null = null;

/** The live season (cached). Falls back to the built-in default if none is seeded. */
export async function getSeason(): Promise<BattlePass> {
  if (cache) return cache;
  const doc = await BattlePassConfigModel.findById('singleton').lean();
  const parsed = doc ? battlePassSchema.safeParse((doc as { data: unknown }).data) : null;
  cache = parsed?.success ? parsed.data : DEFAULT_BATTLE_PASS;
  return cache;
}

export async function saveSeason(season: BattlePass): Promise<BattlePass> {
  await BattlePassConfigModel.findByIdAndUpdate('singleton', { data: season }, { upsert: true });
  cache = season;
  return season;
}

export function clearSeasonCache(): void {
  cache = null;
}

/** Reset the player's progress when they first meet a new season (base = current earnings). */
function ensureSeason(user: UserDoc, season: BattlePass): boolean {
  if ((user.bpSeasonId ?? 0) === season.seasonId) return false;
  user.bpSeasonId = season.seasonId;
  user.bpBaseEarned = user.totalEarned;
  user.bpPremium = false;
  user.bpClaimedFree = [];
  user.bpClaimedPremium = [];
  return true;
}

export async function buildBattlePassState(user: UserDoc): Promise<BattlePassState> {
  const season = await getSeason();
  if (ensureSeason(user, season)) await user.save();

  const xp = Math.max(0, user.totalEarned - (user.bpBaseEarned ?? 0));
  const rawLevel = Math.floor(xp / season.xpPerLevel);
  const level = Math.min(season.tiers.length, rawLevel);
  const claimedFree = new Set(user.bpClaimedFree ?? []);
  const claimedPremium = new Set(user.bpClaimedPremium ?? []);

  return {
    seasonId: season.seasonId,
    title: season.title,
    endsAt: season.endsAt,
    xp,
    level,
    xpPerLevel: season.xpPerLevel,
    xpIntoLevel: xp - rawLevel * season.xpPerLevel,
    premium: user.bpPremium ?? false,
    premiumPriceStars: season.premiumPriceStars,
    tiers: season.tiers.map((t) => ({
      ...t,
      unlocked: level >= t.level,
      freeClaimed: claimedFree.has(t.level),
      premiumClaimed: claimedPremium.has(t.level),
    })),
  };
}

export type BpClaimResult = { ok: true; reward: number } | { ok: false; error: string };

/** Claim a single tier's reward on the free or premium track. */
export async function claimTier(
  user: UserDoc,
  level: number,
  track: 'free' | 'premium',
): Promise<BpClaimResult> {
  const season = await getSeason();
  ensureSeason(user, season);

  const tier = season.tiers.find((t) => t.level === level);
  if (!tier) return { ok: false, error: 'Unknown tier' };

  const xp = Math.max(0, user.totalEarned - (user.bpBaseEarned ?? 0));
  if (Math.floor(xp / season.xpPerLevel) < level) {
    return { ok: false, error: 'Tier not unlocked yet' };
  }

  if (track === 'premium') {
    if (!user.bpPremium) return { ok: false, error: 'Premium pass required' };
    if ((user.bpClaimedPremium ?? []).includes(level)) return { ok: false, error: 'Already claimed' };
    user.bpClaimedPremium = [...(user.bpClaimedPremium ?? []), level];
    user.balance += tier.premium;
    user.totalEarned += tier.premium;
    await user.save();
    bumpLeaderboard(user.telegramId, user.totalEarned);
    return { ok: true, reward: tier.premium };
  }

  if ((user.bpClaimedFree ?? []).includes(level)) return { ok: false, error: 'Already claimed' };
  user.bpClaimedFree = [...(user.bpClaimedFree ?? []), level];
  user.balance += tier.free;
  user.totalEarned += tier.free;
  await user.save();
  bumpLeaderboard(user.telegramId, user.totalEarned);
  return { ok: true, reward: tier.free };
}

/** Grant the premium track (called from the Stars payment handler). */
export async function unlockPremium(user: UserDoc): Promise<void> {
  const season = await getSeason();
  ensureSeason(user, season);
  user.bpPremium = true;
  await user.save();
}
