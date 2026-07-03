import { formatNumber as fmt } from '@/shared/lib/format';
import { useGame } from '@/shared/store/game.store';
import { Button } from '@/shared/ui/Button';

export function OfflineModal() {
  const earned = useGame((s) => s.offlineEarned);
  const clear = useGame((s) => s.clearOffline);
  if (earned <= 0) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-6">
      <div className="w-full max-w-xs rounded-2xl bg-card p-6 text-center shadow-xl">
        <div className="text-5xl">💰</div>
        <h2 className="mt-2 text-xl font-bold">While you were away</h2>
        <p className="mt-2 text-3xl font-extrabold text-brand">+{fmt(earned)}</p>
        <p className="mt-1 text-sm text-muted-foreground">your auto-farm kept earning</p>
        <Button onClick={clear} className="mt-5 w-full py-3">
          Collect
        </Button>
      </div>
    </div>
  );
}
