import { ShoppingBag } from 'lucide-react';
import { formatNumber } from '@/shared/lib/format';
import { useGame } from '@/shared/store/game.store';
import { Avatar } from '@/shared/ui/Avatar';

export function TopBar({ onProfile, onShop }: { onProfile: () => void; onShop: () => void }) {
  const profile = useGame((s) => s.profile);
  const balance = useGame((s) => s.balance);
  const name = profile.firstName ?? profile.username ?? 'Player';
  const seed = String(profile.telegramId ?? profile.username ?? 'player');

  return (
    <header
      className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b bg-background/90 px-4 py-2 backdrop-blur"
      style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
    >
      <button
        type="button"
        onClick={onProfile}
        className="flex min-w-0 items-center gap-2 rounded-full py-0.5 pr-2 active:opacity-70"
      >
        <Avatar
          seed={seed}
          photoUrl={profile.photoUrl}
          name={name}
          size={32}
          className="ring-2 ring-amber-300/50"
        />
        <span className="truncate text-sm font-medium">{name}</span>
      </button>
      <div className="flex shrink-0 items-center gap-2">
        <div className="flex items-center gap-1 rounded-full bg-brand px-3 py-1 text-sm font-bold text-white shadow-sm tabular-nums">
          <span>🪙</span>
          {formatNumber(balance)}
        </div>
        <button
          type="button"
          onClick={onShop}
          className="grid h-8 w-8 place-items-center rounded-full bg-secondary text-amber-500 active:scale-95"
        >
          <ShoppingBag className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
