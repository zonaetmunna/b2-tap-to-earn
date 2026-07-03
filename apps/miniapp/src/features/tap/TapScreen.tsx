import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { Zap } from 'lucide-react';
import { formatNumber } from '@/shared/lib/format';
import { haptic } from '@/shared/lib/telegram';
import { useGame } from '@/shared/store/game.store';
import { leagueFor } from '@/features/profile/leagues';

interface Pop {
  id: number;
  x: number;
  y: number;
  amount: number;
}

function timeToFull(energy: number, maxEnergy: number, regenPerSec: number): string {
  if (energy >= maxEnergy || regenPerSec <= 0) return 'Full';
  const s = Math.ceil((maxEnergy - energy) / regenPerSec);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
}

export function TapScreen() {
  const balance = useGame((s) => s.balance);
  const totalEarned = useGame((s) => s.totalEarned);
  const energy = useGame((s) => s.energy);
  const maxEnergy = useGame((s) => s.maxEnergy);
  const regenPerSec = useGame((s) => s.regenPerSec);
  const coinsPerTap = useGame((s) => s.coinsPerTap);
  const tap = useGame((s) => s.tap);
  const regen = useGame((s) => s.regen);
  const sync = useGame((s) => s.sync);

  const [pops, setPops] = useState<Pop[]>([]);
  const popId = useRef(0);

  useEffect(() => {
    const regenTimer = setInterval(() => regen(0.2), 200);
    const syncTimer = setInterval(() => void sync(), 1500);
    const onHide = () => void sync();
    document.addEventListener('visibilitychange', onHide);
    return () => {
      clearInterval(regenTimer);
      clearInterval(syncTimer);
      document.removeEventListener('visibilitychange', onHide);
      void sync();
    };
  }, [regen, sync]);

  const onTap = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (!tap()) return;
    haptic('light');
    const rect = e.currentTarget.getBoundingClientRect();
    const id = popId.current++;
    setPops((p) => [
      ...p,
      { id, x: e.clientX - rect.left, y: e.clientY - rect.top, amount: coinsPerTap },
    ]);
    setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), 800);
  };

  const league = leagueFor(totalEarned);
  const energyPct = Math.min(100, (energy / maxEnergy) * 100);
  const outOfEnergy = energy < 1;

  return (
    <div className="flex flex-1 flex-col items-center gap-4 p-4 select-none">
      {/* Balance */}
      <div className="flex flex-col items-center gap-0.5 pt-2">
        <div className="flex items-center gap-2 text-4xl font-extrabold tabular-nums">
          <span className="text-3xl">🪙</span>
          {formatNumber(balance)}
        </div>
        <div className="text-sm text-muted-foreground">+{formatNumber(coinsPerTap)} per tap</div>
      </div>

      {/* League progress */}
      <div className="w-full max-w-xs rounded-2xl border bg-card/60 px-3 py-2">
        <div className="mb-1 flex items-center justify-between text-xs font-medium">
          <span>
            {league.current.emoji} {league.current.name}
          </span>
          {league.next && <span className="text-muted-foreground">{league.next.emoji}</span>}
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-500"
            style={{ width: `${league.progress}%` }}
          />
        </div>
      </div>

      {/* Coin */}
      <div className="flex flex-1 items-center justify-center">
        <div className="relative">
          <button
            type="button"
            onPointerDown={onTap}
            disabled={outOfEnergy}
            className="relative grid h-72 w-72 place-items-center rounded-full disabled:opacity-60"
          >
            <span
              className={`absolute inset-5 rounded-full bg-amber-400/25 blur-2xl ${
                outOfEnergy ? '' : 'animate-pulse'
              }`}
            />
            <span className="relative grid h-64 w-64 place-items-center rounded-full bg-linear-to-b from-amber-200 via-amber-400 to-amber-600 text-8xl shadow-2xl ring-4 ring-amber-300/40 transition-transform duration-75 active:scale-90">
              🪙
            </span>
          </button>
          {pops.map((p) => (
            <span
              key={p.id}
              className="pointer-events-none absolute animate-[floatUp_0.8s_ease-out_forwards] text-3xl font-bold text-amber-500 drop-shadow"
              style={{ left: p.x, top: p.y }}
            >
              +{p.amount}
            </span>
          ))}
        </div>
      </div>

      {/* Energy */}
      <div className="w-full max-w-sm pb-2">
        <div className="mb-1 flex items-center justify-between text-sm font-medium">
          <span className="flex items-center gap-1">
            <Zap className="h-4 w-4 text-amber-500" />
            {formatNumber(Math.floor(energy))} / {formatNumber(maxEnergy)}
          </span>
          <span className="text-xs text-muted-foreground">
            {energy >= maxEnergy
              ? 'Full ⚡'
              : `Full in ${timeToFull(energy, maxEnergy, regenPerSec)}`}
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-200"
            style={{ width: `${energyPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
