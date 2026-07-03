import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { GameConfig } from '@tap/shared';
import { api } from '@/shared/api/client';

export function Config() {
  const q = useQuery<GameConfig>({ queryKey: ['config'], queryFn: api.getConfig });
  const [text, setText] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (q.data) setText(JSON.stringify(q.data, null, 2));
  }, [q.data]);

  const save = async () => {
    setMsg(null);
    let parsed: GameConfig;
    try {
      parsed = JSON.parse(text) as GameConfig;
    } catch {
      setMsg('Invalid JSON');
      return;
    }
    try {
      await api.saveConfig(parsed);
      setMsg('Saved ✓ — changes are live');
    } catch (e) {
      setMsg((e as Error).message);
    }
  };

  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">Economy config</h1>
      <p className="text-sm text-muted-foreground">
        Edit the live game config (tap values, energy, upgrade tables, referral bonus, daily
        rewards). Validated on save; changes apply immediately.
      </p>
      {msg && <div className="rounded-lg bg-secondary p-2 text-sm">{msg}</div>}
      <textarea
        className="h-[60vh] w-full rounded-xl border bg-background p-3 font-mono text-xs"
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
      />
      <button
        type="button"
        onClick={save}
        className="rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground"
      >
        Save
      </button>
    </div>
  );
}
