/** Quote assets: deploying these into a pool is "new capital", not a rotation. */
export const QUOTE_MINTS = new Set(
  [
    "So11111111111111111111111111111111111111112", // wSOL
    "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v", // USDC
    "Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB", // USDT
    "USD1ttGY1N17NEEHLmELoe9XG6C9czSW7nbmKcqeMUP", // USD1
    "2b1kV6DkPAnxd5ixfnxCpjxmKwqjjaYmCZfHsFu24GXo", // PYUSD
    "USDH1SM1ojwWUga67PGrgFHEzMbNt32EL8PszGAdwW5", // USDH
    "A1KLoBrKBde8G6SvA1xG3QQtYso7HPQ8r8wvT5bDpump", // sometimes used
  ].map((m) => m.toLowerCase()),
);

export const QUOTE_SYMBOLS = new Set([
  "SOL",
  "WSOL",
  "USDC",
  "USDT",
  "USD1",
  "PYUSD",
  "USDH",
  "USDS",
  "DAI",
  "USD",
]);

export function isQuoteMint(address: string | null | undefined): boolean {
  if (!address) return false;
  return QUOTE_MINTS.has(address.toLowerCase());
}
