import { INDEX_IDS, type IndexId } from "./types";
import {
  cgGet,
  paginate,
  type BalanceResponse,
  type MarketChart,
  type PnlResponse,
  type Trade,
  type TradesResponse,
  CoinGeckoError,
} from "./coingecko";
import { buildReceipt } from "./twin";

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function loadReceipt(wallet: string) {
  const end = new Date();
  const start = new Date(end.getTime() - 30 * 24 * 60 * 60 * 1000);
  const windowStart = isoDate(start);
  const windowEnd = isoDate(end);

  const chartParams = { vs_currency: "usd", days: 30, interval: "hourly" } as const;
  const ytdParams = { vs_currency: "usd", days: 365, interval: "daily" } as const;

  const [pnl, balances, trades, ...chartPairs] = await Promise.all([
    cgGet<PnlResponse>(`/onchain/wallets/${wallet}/pnl`, {
      networks: "solana",
      per_page: 100,
    }),
    cgGet<BalanceResponse>(`/onchain/wallets/${wallet}/balances`, {
      networks: "solana",
    }),
    paginate<TradesResponse>(
      `/onchain/networks/solana/wallets/${wallet}/trades`,
      { from: windowStart, to: windowEnd, include_anomalous: false },
      6,
    ),
    ...INDEX_IDS.flatMap((id) => [
      cgGet<MarketChart>(`/coins/${id}/market_chart`, chartParams),
      cgGet<MarketChart>(`/coins/${id}/market_chart`, ytdParams),
    ]),
  ]);

  const charts = {} as Record<IndexId, [number, number][]>;
  const ytdCharts = {} as Record<IndexId, [number, number][]>;
  INDEX_IDS.forEach((id, i) => {
    charts[id] = (chartPairs[i * 2] as MarketChart).prices ?? [];
    ytdCharts[id] = (chartPairs[i * 2 + 1] as MarketChart).prices ?? [];
  });

  return buildReceipt({
    wallet,
    windowStart,
    windowEnd,
    pnl,
    balances,
    trades: trades as Trade[],
    charts,
    ytdCharts,
  });
}

export { CoinGeckoError };
