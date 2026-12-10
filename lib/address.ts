const BASE58 = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

export function parseSolanaAddress(raw: string): string | null {
  const trimmed = raw.trim();
  if (!BASE58.test(trimmed)) return null;
  return trimmed;
}
