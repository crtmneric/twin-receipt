export const INDEX_IDS = [
  "solana",
  "bitcoin",
  "pax-gold",
  "sp500-xstock",
] as const;

export type IndexId = (typeof INDEX_IDS)[number];

export type IndexRow = {
  id: IndexId;
  label: string;
  ticker: string;
  twinUsd: number;
  youUsd: number;
  deltaUsd: number;
  deltaPct: number | null;
  ytdPct: number | null;
};

export type TokenGap = {
  address: string;
  symbol: string;
  name: string;
  realizedUsd: number;
  unrealizedUsd: number;
  totalUsd: number;
  buyUsd: number;
  sellUsd: number;
};

export type SparkPoint = {
  t: number;
  you: number;
  twin: number;
};

export type ReceiptPayload = {
  wallet: string;
  windowDays: number;
  windowStart: string;
  windowEnd: string;
  matchedAvailable: boolean;
  lifetime: {
    realizedUsd: number;
    unrealizedUsd: number;
    totalUsd: number;
    tokens: number;
  };
  bagUsd: number;
  deployedUsd: number;
  youUsd: number;
  indices: IndexRow[];
  sparkline: SparkPoint[];
  tokens: TokenGap[];
  tradeCount: number;
  buyCount: number;
};

export type TokenDrill = {
  address: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
  gtScore: number | null;
  gtVerified: boolean | null;
  mintAuthority: string | null;
  freezeAuthority: string | null;
  holders: number | null;
  top10Pct: number | null;
  topHolders: {
    rank: number;
    address: string;
    pct: number;
    valueUsd: number | null;
    realizedUsd: number | null;
  }[];
};
