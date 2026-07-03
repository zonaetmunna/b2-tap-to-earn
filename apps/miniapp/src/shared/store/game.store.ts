import { create } from 'zustand';
import type { AdRewardType, DailyState, GameState, UpgradeKey, UpgradeState } from '@tap/shared';
import { api } from '@/shared/api/client';

interface GameStore {
  loaded: boolean;
  coinsPerTap: number;
  maxEnergy: number;
  regenPerSec: number;
  balance: number;
  totalEarned: number;
  energy: number;
  upgrades: UpgradeState[];
  daily: DailyState;
  pending: number;
  offlineEarned: number;
  profile: { telegramId?: number; firstName?: string; username?: string; photoUrl?: string };
  referralCount: number;
  notificationsEnabled: boolean;
  canSpin: boolean;

  setState: (s: GameState) => void;
  setOffline: (n: number) => void;
  clearOffline: () => void;
  tap: () => boolean;
  regen: (dtSec: number) => void;
  sync: () => Promise<void>;
  buy: (key: UpgradeKey) => Promise<{ ok: boolean; error?: string }>;
  claimDaily: () => Promise<{ ok: boolean; reward?: number; day?: number; error?: string }>;
  claimTask: (id: string) => Promise<{ ok: boolean; reward?: number; error?: string }>;
  adReward: (type: AdRewardType) => Promise<{ ok: boolean; error?: string }>;
  setNotifications: (enabled: boolean) => Promise<void>;
}

export const useGame = create<GameStore>()((set, get) => ({
  loaded: false,
  coinsPerTap: 1,
  maxEnergy: 1000,
  regenPerSec: 1,
  balance: 0,
  totalEarned: 0,
  energy: 0,
  upgrades: [],
  daily: { canClaim: false, streak: 0, nextReward: 0 },
  pending: 0,
  offlineEarned: 0,
  profile: {},
  referralCount: 0,
  notificationsEnabled: true,
  canSpin: false,

  setState: (s) =>
    set({
      loaded: true,
      coinsPerTap: s.coinsPerTap,
      maxEnergy: s.maxEnergy,
      regenPerSec: s.regenPerSec,
      balance: s.user.balance,
      totalEarned: s.user.totalEarned,
      energy: s.user.energy,
      upgrades: s.upgrades,
      daily: s.daily,
      profile: {
        telegramId: s.user.telegramId,
        firstName: s.user.firstName,
        username: s.user.username,
        photoUrl: s.user.photoUrl,
      },
      referralCount: s.user.referralCount,
      notificationsEnabled: s.user.notificationsEnabled,
      canSpin: s.canSpin,
      pending: 0,
    }),

  setOffline: (n) => set({ offlineEarned: n }),
  clearOffline: () => set({ offlineEarned: 0 }),

  tap: () => {
    const s = get();
    if (s.energy < 1) return false;
    set({
      energy: s.energy - 1,
      balance: s.balance + s.coinsPerTap,
      totalEarned: s.totalEarned + s.coinsPerTap,
      pending: s.pending + 1,
    });
    return true;
  },

  regen: (dtSec) => {
    const s = get();
    if (s.energy >= s.maxEnergy) return;
    set({ energy: Math.min(s.maxEnergy, s.energy + s.regenPerSec * dtSec) });
  },

  sync: async () => {
    const sent = get().pending;
    if (sent <= 0) return;
    try {
      const res = await api.tap(sent);
      set((st) => {
        const stillPending = st.pending - sent;
        return {
          balance: res.balance + stillPending * st.coinsPerTap,
          totalEarned: res.totalEarned + stillPending * st.coinsPerTap,
          energy: Math.max(0, res.energy - stillPending),
          pending: stillPending,
        };
      });
    } catch {
      /* keep pending; retry next tick */
    }
  },

  buy: async (key) => {
    await get().sync();
    try {
      get().setState(await api.upgrade(key));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: (err as Error).message };
    }
  },

  claimDaily: async () => {
    try {
      const r = await api.claimDaily();
      get().setState(r.state);
      return { ok: true, reward: r.reward, day: r.day };
    } catch (err) {
      return { ok: false, error: (err as Error).message };
    }
  },

  claimTask: async (id) => {
    await get().sync();
    try {
      const r = await api.claimTask(id);
      get().setState(r.state);
      return { ok: true, reward: r.reward };
    } catch (err) {
      return { ok: false, error: (err as Error).message };
    }
  },

  adReward: async (type) => {
    try {
      get().setState(await api.adReward(type));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: (err as Error).message };
    }
  },

  setNotifications: async (enabled) => {
    try {
      get().setState(await api.setSettings({ notificationsEnabled: enabled }));
    } catch {
      /* ignore */
    }
  },
}));
