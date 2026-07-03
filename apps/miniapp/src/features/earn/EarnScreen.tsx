import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Task } from '@tap/shared';
import { Loading } from '@/shared/ui/Loading';
import { formatNumber as fmt } from '@/shared/lib/format';
import { api } from '@/shared/api/client';
import { showRewardedAd } from '@/shared/lib/adsgram';
import { useGame } from '@/shared/store/game.store';
import { Button } from '@/shared/ui/Button';
import { SpinScreen } from '@/features/minigames/SpinScreen';
import { BattlePassScreen } from '@/features/battlepass/BattlePassScreen';

export function EarnScreen() {
  const daily = useGame((s) => s.daily);
  const claimDaily = useGame((s) => s.claimDaily);
  const claimTask = useGame((s) => s.claimTask);
  const adReward = useGame((s) => s.adReward);
  const canSpin = useGame((s) => s.canSpin);
  const qc = useQueryClient();
  const tasksQ = useQuery<Task[]>({ queryKey: ['tasks'], queryFn: api.getTasks });

  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [spinOpen, setSpinOpen] = useState(false);
  const [bpOpen, setBpOpen] = useState(false);

  const onDaily = async () => {
    setBusy('daily');
    const r = await claimDaily();
    setMsg(r.ok ? `+${fmt(r.reward ?? 0)} daily reward!` : (r.error ?? 'Failed'));
    setBusy(null);
  };

  const watchAd = async (type: 'energy' | 'coins') => {
    setBusy(`ad-${type}`);
    try {
      await showRewardedAd();
      const r = await adReward(type);
      setMsg(
        r.ok
          ? type === 'energy'
            ? '⚡ Energy refilled!'
            : '🪙 Bonus coins added!'
          : (r.error ?? 'Failed'),
      );
    } finally {
      setBusy(null);
    }
  };

  const onTask = async (t: Task) => {
    if (t.type === 'link' && t.target) window.open(t.target, '_blank');
    setBusy(t.id);
    const r = await claimTask(t.id);
    if (r.ok) {
      setMsg(`+${fmt(r.reward ?? 0)}!`);
      void qc.invalidateQueries({ queryKey: ['tasks'] });
    } else {
      setMsg(r.error ?? 'Failed');
    }
    setBusy(null);
  };

  return (
    <div className="flex flex-1 flex-col gap-3 p-4">
      <h1 className="text-lg font-bold">Earn</h1>
      {msg && (
        <div className="rounded-lg bg-amber-500/10 p-2 text-center text-sm font-medium text-amber-600">
          {msg}
        </div>
      )}

      <button
        type="button"
        onClick={() => setBpOpen(true)}
        className="flex items-center gap-3 rounded-xl border border-amber-500/40 bg-linear-to-r from-amber-500/10 to-orange-500/10 p-3 text-left"
      >
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-brand text-2xl">
          🎟️
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Battle Pass</div>
          <div className="text-xs text-muted-foreground">Level up & claim seasonal rewards</div>
        </div>
        <span className="shrink-0 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white">
          Open
        </span>
      </button>

      <button
        type="button"
        onClick={() => setSpinOpen(true)}
        className="flex items-center gap-3 rounded-xl border bg-card p-3 text-left"
      >
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-secondary text-2xl">
          🎡
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Lucky spin</div>
          <div className="text-xs text-muted-foreground">
            {canSpin ? 'Your free daily spin is ready!' : 'Come back tomorrow for a free spin'}
          </div>
        </div>
        <span className="shrink-0 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white">
          {canSpin ? 'Spin' : '✓'}
        </span>
      </button>

      <button
        type="button"
        onClick={() => watchAd('energy')}
        disabled={busy === 'ad-energy'}
        className="flex items-center gap-3 rounded-xl border bg-card p-3 text-left disabled:opacity-60"
      >
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-secondary text-2xl">
          🎬
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Free energy</div>
          <div className="text-xs text-muted-foreground">Watch a short ad → full energy</div>
        </div>
        <span className="shrink-0 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white">
          {busy === 'ad-energy' ? '…' : 'Watch'}
        </span>
      </button>

      <button
        type="button"
        onClick={() => watchAd('coins')}
        disabled={busy === 'ad-coins'}
        className="flex items-center gap-3 rounded-xl border bg-card p-3 text-left disabled:opacity-60"
      >
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-secondary text-2xl">
          🎬
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Bonus coins</div>
          <div className="text-xs text-muted-foreground">Watch a short ad → bonus coins</div>
        </div>
        <span className="shrink-0 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white">
          {busy === 'ad-coins' ? '…' : 'Watch'}
        </span>
      </button>

      <button
        type="button"
        onClick={onDaily}
        disabled={!daily.canClaim || busy === 'daily'}
        className="flex items-center gap-3 rounded-xl border bg-card p-3 text-left disabled:opacity-60"
      >
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-secondary text-2xl">
          🎁
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-semibold">Daily reward</div>
          <div className="text-xs text-muted-foreground">
            {daily.canClaim
              ? `Day ${daily.streak} · +${fmt(daily.nextReward)}`
              : `Streak ${daily.streak} · come back tomorrow`}
          </div>
        </div>
        <span className="shrink-0 rounded-lg bg-brand px-3 py-2 text-sm font-semibold text-white">
          {daily.canClaim ? 'Claim' : '✓'}
        </span>
      </button>

      <h2 className="mt-2 text-sm font-semibold text-muted-foreground">Tasks</h2>
      {tasksQ.isLoading && <Loading />}
      {tasksQ.data?.map((t) => (
        <div key={t.id} className="flex items-center gap-3 rounded-xl border bg-card p-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-secondary text-2xl">
            {t.icon || '⭐'}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-semibold">{t.title}</span>
              {t.sponsor && (
                <span className="shrink-0 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-600">
                  Ad
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground">+{fmt(t.reward)}</div>
          </div>
          {t.status === 'claimed' ? (
            <span className="shrink-0 text-sm text-muted-foreground">✓ Done</span>
          ) : (
            <Button
              disabled={t.status !== 'done' || busy === t.id}
              onClick={() => onTask(t)}
              className="min-w-[76px] shrink-0 rounded-lg px-3"
            >
              {t.status === 'done' ? 'Claim' : 'Locked'}
            </Button>
          )}
        </div>
      ))}

      {spinOpen && <SpinScreen onClose={() => setSpinOpen(false)} />}
      {bpOpen && <BattlePassScreen onClose={() => setBpOpen(false)} />}
    </div>
  );
}
