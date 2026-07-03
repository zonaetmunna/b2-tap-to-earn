export interface League {
  name: string;
  emoji: string;
  min: number; // totalEarned threshold
}

export const LEAGUES: League[] = [
  { name: 'Bronze', emoji: '🥉', min: 0 },
  { name: 'Silver', emoji: '🥈', min: 50_000 },
  { name: 'Gold', emoji: '🥇', min: 250_000 },
  { name: 'Platinum', emoji: '💎', min: 1_000_000 },
  { name: 'Diamond', emoji: '💠', min: 5_000_000 },
  { name: 'Master', emoji: '👑', min: 25_000_000 },
  { name: 'Legend', emoji: '🔥', min: 100_000_000 },
];

export interface LeagueProgress {
  current: League;
  next: League | null;
  index: number;
  progress: number; // 0-100 toward the next league
  toNext: number; // coins remaining to the next league
}

export function leagueFor(totalEarned: number): LeagueProgress {
  let index = 0;
  for (let i = 0; i < LEAGUES.length; i++) {
    if (totalEarned >= LEAGUES[i].min) index = i;
  }
  const current = LEAGUES[index];
  const next = LEAGUES[index + 1] ?? null;
  const progress = next
    ? Math.min(100, ((totalEarned - current.min) / (next.min - current.min)) * 100)
    : 100;
  const toNext = next ? Math.max(0, next.min - totalEarned) : 0;
  return { current, next, index, progress, toNext };
}
