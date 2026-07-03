import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BatteryCharging,
  Bell,
  ChevronLeft,
  Coins,
  Flame,
  MousePointerClick,
  Tractor,
  Trophy,
  Users,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { Leaderboard, UpgradeKey } from '@tap/shared';
import { api } from '@/shared/api/client';
import { formatNumber } from '@/shared/lib/format';
import { applyTheme, getThemeMode, setThemeMode, type ThemeMode } from '@/shared/lib/theme';
import { useGame } from '@/shared/store/game.store';
import { Avatar } from '@/shared/ui/Avatar';
import { leagueFor } from '@/features/profile/leagues';
import { TokenScreen } from '@/features/token/TokenScreen';

const UPGRADE_META: Record<UpgradeKey, { name: string; icon: LucideIcon }> = {
  multitap: { name: 'Multitap', icon: MousePointerClick },
  energyLimit: { name: 'Energy Limit', icon: Zap },
  recharge: { name: 'Recharge', icon: BatteryCharging },
  autoFarm: { name: 'Auto-Farm', icon: Tractor },
};

const THEME_MODES: ThemeMode[] = ['system', 'light', 'dark'];

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-3">
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="mt-1 text-lg font-bold tabular-nums">{value}</div>
    </div>
  );
}

export function ProfileScreen({ onClose }: { onClose: () => void }) {
  const profile = useGame((s) => s.profile);
  const balance = useGame((s) => s.balance);
  const totalEarned = useGame((s) => s.totalEarned);
  const coinsPerTap = useGame((s) => s.coinsPerTap);
  const referralCount = useGame((s) => s.referralCount);
  const daily = useGame((s) => s.daily);
  const upgrades = useGame((s) => s.upgrades);
  const notificationsEnabled = useGame((s) => s.notificationsEnabled);
  const setNotifications = useGame((s) => s.setNotifications);

  const rankQ = useQuery<Leaderboard>({
    queryKey: ['leaderboard', 'global'],
    queryFn: () => api.getLeaderboard('global'),
  });
  const rank = rankQ.data?.me?.rank;

  const [walletOpen, setWalletOpen] = useState(false);
  const [mode, setMode] = useState<ThemeMode>(getThemeMode());
  const changeTheme = (m: ThemeMode) => {
    setThemeMode(m);
    applyTheme();
    setMode(m);
  };

  const name = profile.firstName ?? profile.username ?? 'Player';
  const league = leagueFor(totalEarned);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background animate-in fade-in slide-in-from-bottom-4 duration-300">
      <header
        className="flex items-center gap-2 border-b px-3 py-2"
        style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
      >
        <button
          type="button"
          onClick={onClose}
          className="grid h-9 w-9 place-items-center rounded-lg hover:bg-secondary"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold">Profile</h1>
      </header>

      <div
        className="flex-1 space-y-4 overflow-y-auto p-4"
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        {/* Hero */}
        <div className="flex flex-col items-center gap-2 text-center">
          <Avatar
            seed={String(profile.telegramId ?? profile.username ?? name)}
            photoUrl={profile.photoUrl}
            name={name}
            size={80}
            className="ring-2 ring-amber-400"
          />
          <div>
            <div className="text-xl font-bold">{name}</div>
            {profile.username && (
              <div className="text-sm text-muted-foreground">@{profile.username}</div>
            )}
          </div>
          <div className="flex items-center gap-1 rounded-full bg-amber-500/10 px-3 py-1 text-sm font-semibold text-amber-600">
            <span>{league.current.emoji}</span> {league.current.name} League
          </div>
        </div>

        {/* League progress */}
        <div className="rounded-xl border bg-card p-4">
          <div className="mb-1 flex items-center justify-between text-sm">
            <span className="font-medium">
              {league.current.emoji} {league.current.name}
            </span>
            {league.next ? (
              <span className="text-muted-foreground">
                {league.next.emoji} {league.next.name}
              </span>
            ) : (
              <span className="text-muted-foreground">Max league 🎉</span>
            )}
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-700"
              style={{ width: `${league.progress}%` }}
            />
          </div>
          {league.next && (
            <div className="mt-1 text-center text-xs text-muted-foreground">
              {formatNumber(league.toNext)} to {league.next.name}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-2">
          <Stat icon={Coins} label="Balance" value={formatNumber(balance)} />
          <Stat icon={Trophy} label="Total earned" value={formatNumber(totalEarned)} />
          <Stat icon={Trophy} label="Rank" value={rank ? `#${formatNumber(rank)}` : '—'} />
          <Stat icon={Users} label="Friends" value={formatNumber(referralCount)} />
          <Stat icon={Flame} label="Day streak" value={String(daily.streak)} />
          <Stat icon={MousePointerClick} label="Coins / tap" value={formatNumber(coinsPerTap)} />
        </div>

        {/* Boosts summary */}
        <div>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Your boosts</h2>
          <div className="grid grid-cols-2 gap-2">
            {upgrades.map((u) => {
              const meta = UPGRADE_META[u.key];
              const Icon = meta.icon;
              return (
                <div
                  key={u.key}
                  className="flex items-center gap-2 rounded-xl border bg-card p-2.5"
                >
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-secondary text-amber-500">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">{meta.name}</div>
                    <div className="text-xs text-muted-foreground">Level {u.level}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* $TAP Wallet (B3) */}
        <button
          type="button"
          onClick={() => setWalletOpen(true)}
          className="flex w-full items-center gap-3 rounded-xl border border-amber-500/40 bg-linear-to-r from-amber-500/10 to-orange-500/10 p-3"
        >
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand text-white">
            <Wallet className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1 text-left">
            <div className="font-semibold">$TAP Wallet</div>
            <div className="text-xs text-muted-foreground">Connect TON &amp; claim your $TAP</div>
          </div>
          <span className="shrink-0 text-muted-foreground">›</span>
        </button>

        {/* Appearance */}
        <div>
          <h2 className="mb-2 text-sm font-semibold text-muted-foreground">Appearance</h2>
          <div className="flex rounded-xl bg-secondary p-1">
            {THEME_MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => changeTheme(m)}
                className={`flex-1 rounded-lg py-2 text-sm font-medium capitalize transition-colors ${
                  mode === m ? 'bg-background shadow-sm' : 'text-muted-foreground'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <button
          type="button"
          onClick={() => setNotifications(!notificationsEnabled)}
          className="flex w-full items-center gap-3 rounded-xl border bg-card p-3"
        >
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-secondary text-amber-500">
            <Bell className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1 text-left">
            <div className="font-semibold">Notifications</div>
            <div className="text-xs text-muted-foreground">Energy full &amp; daily reminders</div>
          </div>
          <span
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
              notificationsEnabled ? 'bg-brand' : 'bg-secondary'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
                notificationsEnabled ? 'left-[22px]' : 'left-0.5'
              }`}
            />
          </span>
        </button>

        <p className="pt-2 text-center text-xs text-muted-foreground">Tap-to-Earn · v1.0</p>
      </div>

      {walletOpen && <TokenScreen onClose={() => setWalletOpen(false)} />}
    </div>
  );
}
