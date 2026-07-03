import {
  SPIN_PRIZES,
  computeEnergyNow,
  computeOfflineEarnings,
  dailyPreview,
  dayNumber,
  effectiveStats,
  type GameState,
  type TapResponse,
  type UpgradeKey,
} from '@tap/shared';
import type { UserDoc } from '../user/user.model.js';
import { getConfig } from '../game-config/game-config.service.js';
import { bumpLeaderboard } from '../leaderboard/leaderboard.service.js';
import { buildGameState, getLevels } from '../user/user.service.js';

/** Server-authoritative tap. Recomputes energy from timestamps, applies as many
 *  taps as energy allows, and credits coins. The client's `taps` is only an
 *  upper bound — excess taps beyond available energy are dropped. */
export async function applyTaps(user: UserDoc, taps: number): Promise<TapResponse> {
  const config = await getConfig();
  const stats = effectiveStats(config, getLevels(user));
  const now = Date.now();

  const energyNow = computeEnergyNow(
    user.energy,
    user.lastEnergyAt.getTime(),
    stats.maxEnergy,
    stats.regenPerSec,
    now,
  );
  const applied = Math.min(taps, Math.floor(energyNow));
  const earned = applied * stats.coinsPerTap;

  user.balance += earned;
  user.totalEarned += earned;
  user.energy = energyNow - applied;
  user.lastEnergyAt = new Date(now);
  user.lastSeenAt = new Date(now); // active now → not a re-engagement target
  user.notifiedEnergyAt = null; // reset so the next "energy full" can notify again
  await user.save();
  bumpLeaderboard(user.telegramId, user.totalEarned);

  return {
    balance: user.balance,
    totalEarned: user.totalEarned,
    energy: Math.floor(user.energy),
    applied,
  };
}

export type UpgradeResult =
  | { ok: true; state: GameState }
  | { ok: false; error: string };

/** Buy the next level of an upgrade (server validates cost). */
export async function buyUpgrade(user: UserDoc, key: UpgradeKey): Promise<UpgradeResult> {
  const config = await getConfig();
  const levels = getLevels(user);
  const next = config.upgrades[key][levels[key] + 1] ?? null;

  if (!next) return { ok: false, error: 'Already at max level' };
  if (user.balance < next.cost) return { ok: false, error: 'Not enough coins' };

  user.balance -= next.cost;
  user.levels = { ...levels, [key]: levels[key] + 1 };
  if (key === 'autoFarm') user.autoFarmLastAt = new Date(); // start farming now
  await user.save();

  return { ok: true, state: await buildGameState(user) };
}

/** Credit auto-farm coins accrued while away (capped), reset the clock, save.
 *  Returns the amount earned so the client can show an "earned while away" modal. */
export async function collectOffline(user: UserDoc): Promise<number> {
  const config = await getConfig();
  const stats = effectiveStats(config, getLevels(user));
  const now = Date.now();

  const earned = computeOfflineEarnings(
    stats.autoFarmPerSec,
    user.autoFarmLastAt.getTime(),
    now,
    config.autoFarmCapHours,
  );
  if (earned > 0) {
    user.balance += earned;
    user.totalEarned += earned;
  }
  user.autoFarmLastAt = new Date(now);
  await user.save();
  bumpLeaderboard(user.telegramId, user.totalEarned);
  return earned;
}

export type SpinResult = { ok: true; index: number; state: GameState } | { ok: false; error: string };

/** Daily free spin — weighted random prize, once per day (server-authoritative). */
export async function spin(user: UserDoc): Promise<SpinResult> {
  const now = Date.now();
  const today = dayNumber(now);
  if ((user.lastSpinKey ?? 0) === today) {
    return { ok: false, error: 'Come back tomorrow for your free spin' };
  }

  const total = SPIN_PRIZES.reduce((s, p) => s + p.weight, 0);
  let r = Math.random() * total;
  let index = 0;
  for (let i = 0; i < SPIN_PRIZES.length; i++) {
    r -= SPIN_PRIZES[i].weight;
    if (r <= 0) {
      index = i;
      break;
    }
  }

  const prize = SPIN_PRIZES[index];
  if (prize.kind === 'energy') {
    const config = await getConfig();
    user.energy = effectiveStats(config, getLevels(user)).maxEnergy;
    user.lastEnergyAt = new Date(now);
  } else {
    user.balance += prize.amount;
    user.totalEarned += prize.amount;
  }
  user.lastSpinKey = today;
  await user.save();
  bumpLeaderboard(user.telegramId, user.totalEarned);
  return { ok: true, index, state: await buildGameState(user) };
}

export type DailyClaim =
  | { ok: true; reward: number; day: number; state: GameState }
  | { ok: false; error: string };

export async function claimDaily(user: UserDoc): Promise<DailyClaim> {
  const config = await getConfig();
  const now = Date.now();
  const preview = dailyPreview(
    user.dailyStreak,
    user.lastDailyAt ? user.lastDailyAt.getTime() : null,
    now,
    config.dailyRewards,
  );
  if (!preview.canClaim) return { ok: false, error: 'Already claimed today' };

  user.dailyStreak = preview.streak;
  user.lastDailyAt = new Date(now);
  user.balance += preview.nextReward;
  user.totalEarned += preview.nextReward;
  await user.save();
  bumpLeaderboard(user.telegramId, user.totalEarned);

  return { ok: true, reward: preview.nextReward, day: preview.streak, state: await buildGameState(user) };
}
