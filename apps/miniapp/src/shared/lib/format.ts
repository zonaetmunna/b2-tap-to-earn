/** Compact, game-style number: comma groups under 100k, then K / M / B / T. */
export function formatNumber(n: number): string {
  const v = Math.floor(n);
  if (v < 100_000) return v.toLocaleString('en-US');

  const units: [number, string][] = [
    [1e12, 'T'],
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
  ];
  for (const [value, suffix] of units) {
    if (v >= value) {
      const num = v / value;
      const str = num >= 100 ? String(Math.round(num)) : num.toFixed(num >= 10 ? 1 : 2);
      return `${str.replace(/\.?0+$/, '')}${suffix}`;
    }
  }
  return String(v);
}
