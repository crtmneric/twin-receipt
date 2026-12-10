export type PricePoint = [number, number];

export function priceAt(series: PricePoint[], timestampMs: number): number | null {
  if (!series.length) return null;
  let lo = 0;
  let hi = series.length - 1;
  if (timestampMs <= series[0][0]) return series[0][1];
  if (timestampMs >= series[hi][0]) return series[hi][1];
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (series[mid][0] <= timestampMs) lo = mid;
    else hi = mid;
  }
  const a = series[lo];
  const b = series[hi];
  if (b[0] === a[0]) return a[1];
  const t = (timestampMs - a[0]) / (b[0] - a[0]);
  return a[1] + (b[1] - a[1]) * t;
}

export function seriesReturn(series: PricePoint[]): number | null {
  if (series.length < 2) return null;
  const first = series[0][1];
  const last = series[series.length - 1][1];
  if (!first) return null;
  return ((last - first) / first) * 100;
}

export function lastPrice(series: PricePoint[]): number | null {
  if (!series.length) return null;
  return series[series.length - 1][1];
}
