const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const moneyFine = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function formatUsd(value: number, fine = false): string {
  const abs = Math.abs(value);
  const formatted = (fine && abs < 1000 ? moneyFine : money).format(abs);
  if (value < 0) return `−${formatted}`;
  return formatted;
}

export function formatSignedUsd(value: number): string {
  const abs = Math.abs(value);
  const formatted = (abs < 1000 ? moneyFine : money).format(abs);
  if (value > 0) return `+${formatted}`;
  if (value < 0) return `−${formatted}`;
  return formatted;
}

export function formatPct(value: number | null, digits = 0): string {
  if (value === null || Number.isNaN(value) || !Number.isFinite(value)) {
    return "—";
  }
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(digits)}%`;
}

export function shortAddress(address: string): string {
  if (address.length < 10) return address;
  return `${address.slice(0, 4)}…${address.slice(-4)}`;
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
