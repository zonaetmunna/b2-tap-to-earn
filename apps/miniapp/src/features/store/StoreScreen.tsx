import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft } from 'lucide-react';
import type { StoreProduct } from '@tap/shared';
import { api } from '@/shared/api/client';
import { formatNumber } from '@/shared/lib/format';
import { tg } from '@/shared/lib/telegram';
import { useGame } from '@/shared/store/game.store';
import { Button } from '@/shared/ui/Button';

export function StoreScreen({ onClose }: { onClose: () => void }) {
  const setState = useGame((s) => s.setState);
  const productsQ = useQuery<StoreProduct[]>({ queryKey: ['products'], queryFn: api.getProducts });
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const buy = async (p: StoreProduct) => {
    setBusy(p.id);
    setMsg(null);
    try {
      const { link } = await api.createInvoice(p.id);
      if (tg?.openInvoice) {
        tg.openInvoice(link, async (status) => {
          if (status === 'paid') {
            setMsg('✅ Purchase complete!');
            setState(await api.getState());
          } else if (status === 'failed') {
            setMsg('Payment failed — try again.');
          }
          setBusy(null);
        });
      } else {
        setMsg('Open inside Telegram to pay with Stars.');
        setBusy(null);
      }
    } catch (e) {
      setMsg((e as Error).message);
      setBusy(null);
    }
  };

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
        <h1 className="text-lg font-bold">Shop</h1>
      </header>

      <div
        className="flex-1 space-y-3 overflow-y-auto p-4"
        style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
      >
        <p className="text-sm text-muted-foreground">Buy with Telegram Stars ⭐</p>
        {msg && (
          <div className="rounded-lg bg-amber-500/10 p-2 text-center text-sm font-medium text-amber-600">
            {msg}
          </div>
        )}
        {productsQ.data?.map((p) => (
          <div key={p.id} className="flex items-center gap-3 rounded-xl border bg-card p-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-secondary text-2xl">
              {p.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{p.title}</div>
              <div className="text-xs text-muted-foreground">{p.desc}</div>
            </div>
            <Button onClick={() => buy(p)} disabled={busy === p.id} className="shrink-0">
              ⭐ {formatNumber(p.stars)}
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
