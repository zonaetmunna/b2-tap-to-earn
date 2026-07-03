import { useState } from 'react';
import { api } from '@/shared/api/client';

export function Broadcast() {
  const [msg, setMsg] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    setResult(null);
    try {
      const r = await api.broadcast(msg);
      setResult(`Sent to ${r.sent} players`);
      setMsg('');
    } catch (e) {
      setResult((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-3">
      <h1 className="text-2xl font-bold">Broadcast</h1>
      <p className="text-sm text-muted-foreground">
        Send a message to all players via the bot. (No-op recipient count if the bot token isn’t
        configured yet.)
      </p>
      {result && <div className="rounded-lg bg-secondary p-2 text-sm">{result}</div>}
      <textarea
        className="h-40 w-full rounded-xl border bg-background p-3"
        placeholder="Your message…"
        value={msg}
        onChange={(e) => setMsg(e.target.value)}
      />
      <button
        type="button"
        onClick={send}
        disabled={!msg.trim() || busy}
        className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground disabled:opacity-50"
      >
        {busy ? 'Sending…' : 'Send broadcast'}
      </button>
    </div>
  );
}
