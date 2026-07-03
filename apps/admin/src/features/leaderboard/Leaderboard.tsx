import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { LeaderboardEntry, LeaderboardScope } from '@tap/shared';
import { api } from '@/shared/api/client';

function fmt(n: number): string {
  return n.toLocaleString('en-US');
}

const SCOPES: LeaderboardScope[] = ['global', 'weekly'];

export function Leaderboard() {
  const [scope, setScope] = useState<LeaderboardScope>('global');
  const q = useQuery<LeaderboardEntry[]>({
    queryKey: ['adminLeaderboard', scope],
    queryFn: () => api.leaderboard(scope),
  });
  const rows = q.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Leaderboard</h1>
        <div className="flex rounded-lg bg-secondary p-0.5 text-sm">
          {SCOPES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setScope(s)}
              className={`rounded-md px-3 py-1 capitalize ${
                scope === s ? 'bg-background font-semibold' : 'text-muted-foreground'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left">
            <tr>
              <th className="w-16 p-2">Rank</th>
              <th className="p-2">Player</th>
              <th className="p-2">Total earned</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.telegramId} className="border-t">
                <td className="p-2 font-bold">#{e.rank}</td>
                <td className="p-2">{e.name}</td>
                <td className="p-2 tabular-nums">{fmt(e.totalEarned)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <p className="text-sm text-muted-foreground">No players yet.</p>}
    </div>
  );
}
