import { useQuery } from '@tanstack/react-query';
import { api, type DashboardData } from '@/shared/api/client';

function fmt(n: number): string {
  return n.toLocaleString('en-US');
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
    </div>
  );
}

export function Dashboard() {
  const q = useQuery<DashboardData>({ queryKey: ['dashboard'], queryFn: api.dashboard });
  const d = q.data;
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Players" value={fmt(d?.users ?? 0)} />
        <Stat label="Active (24h)" value={fmt(d?.active24h ?? 0)} />
        <Stat label="Coins in circulation" value={fmt(d?.coinsInCirculation ?? 0)} />
        <Stat label="Total earned" value={fmt(d?.totalEarned ?? 0)} />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="⭐ Stars revenue" value={fmt(d?.starsRevenue ?? 0)} />
        <Stat label="Purchases" value={fmt(d?.purchases ?? 0)} />
        <Stat label="Ad revenue (sponsored)" value={fmt(d?.adRevenue ?? 0)} />
        <Stat label="🚩 Flagged users" value={fmt(d?.flagged ?? 0)} />
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="💎 $TAP claimed" value={fmt(d?.tapClaimed ?? 0)} />
        <Stat label="Token claims" value={fmt(d?.tapClaims ?? 0)} />
      </div>
      <div className="rounded-xl border bg-card p-4">
        <h2 className="mb-2 font-semibold">Top referrers</h2>
        {(d?.topReferrers ?? []).length === 0 ? (
          <p className="text-sm text-muted-foreground">No referrers yet.</p>
        ) : (
          d?.topReferrers.map((r) => (
            <div
              key={`${r.name}-${r.referralCount}`}
              className="flex justify-between border-b py-1 text-sm last:border-0"
            >
              <span>{r.name}</span>
              <span>{r.referralCount} invites</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
