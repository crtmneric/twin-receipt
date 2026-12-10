import { isQuoteMint } from "./quotes";
import { priceAt, lastPrice, seriesReturn } from "./chart";
import { num, type Trade, type BalanceResponse, type PnlResponse } from "./coingecko";
import { INDEX_IDS, type IndexId, type IndexRow, type ReceiptPayload, type SparkPoint, type TokenGap } from "./types";

const INDEX_META: Record<IndexId, { label: string; ticker: string }> = {
  solana: { label: "holding SOL", ticker: "SOL" },
  bitcoin: { label: "holding BTC", ticker: "BTC" },
  "pax-gold": { label: "holding gold", ticker: "XAU" },
  "sp500-xstock": { label: "holding SPYx", ticker: "SPYx" },
};

function tsMs(iso: string): number {
  return new Date(iso).getTime();
}

export function buildReceipt(args: {
  wallet: string;
  windowStart: string;
  windowEnd: string;
  pnl: PnlResponse;
  balances: BalanceResponse;
  trades: Trade[];
  charts: Record<IndexId, [number, number][]>;
  ytdCharts: Record<IndexId, [number, number][]>;
}): ReceiptPayload {
  const { wallet, windowStart, windowEnd, pnl, balances, trades, charts, ytdCharts } = args;

  const realized = num(pnl.data.attributes.total_realized_pnl_usd);
  const unrealized = num(pnl.data.attributes.total_unrealized_pnl_usd);
  const bagUsd = num(balances.data.attributes.total_value_usd);

  const priceNow: Record<IndexId, number> = {
    solana: lastPrice(charts.solana) ?? 0,
    bitcoin: lastPrice(charts.bitcoin) ?? 0,
    "pax-gold": lastPrice(charts["pax-gold"]) ?? 0,
    "sp500-xstock": lastPrice(charts["sp500-xstock"]) ?? 0,
  };

  type Inventory = { amount: number; symbol: string; lastPx: number };
  const inventory = new Map<string, Inventory>();
  let deployedUsd = 0;
  let sellToQuoteUsd = 0;
  const twinUnits: Record<IndexId, number> = {
    solana: 0,
    bitcoin: 0,
    "pax-gold": 0,
    "sp500-xstock": 0,
  };

  const sorted = [...trades].sort(
    (a, b) => tsMs(a.attributes.block_timestamp) - tsMs(b.attributes.block_timestamp),
  );

  const sparkline: SparkPoint[] = [];

  for (const trade of sorted) {
    const a = trade.attributes;
    const vol = num(a.volume_in_usd);
    const t = tsMs(a.block_timestamp);
    const fromQuote = isQuoteMint(a.from_token_address);
    const toQuote = isQuoteMint(a.to_token_address);

    if (fromQuote && !toQuote && vol > 0) {
      deployedUsd += vol;
      for (const id of INDEX_IDS) {
        const px = priceAt(charts[id], t);
        if (px && px > 0) twinUnits[id] += vol / px;
      }
      const token = a.to_token_address.toLowerCase();
      const prev = inventory.get(token) ?? {
        amount: 0,
        symbol: "",
        lastPx: num(a.price_to_in_usd),
      };
      prev.amount += num(a.to_token_amount);
      prev.lastPx = num(a.price_to_in_usd) || prev.lastPx;
      inventory.set(token, prev);
    } else if (toQuote && !fromQuote && vol > 0) {
      sellToQuoteUsd += vol;
      const token = a.from_token_address.toLowerCase();
      const prev = inventory.get(token);
      if (prev) {
        prev.amount -= num(a.from_token_amount);
        prev.lastPx = num(a.price_from_in_usd) || prev.lastPx;
      }
    } else if (!fromQuote && !toQuote && vol > 0) {
      const sold = a.from_token_address.toLowerCase();
      const bought = a.to_token_address.toLowerCase();
      const fromPrev = inventory.get(sold);
      if (fromPrev) fromPrev.amount -= num(a.from_token_amount);
      const toPrev = inventory.get(bought) ?? {
        amount: 0,
        symbol: "",
        lastPx: num(a.price_to_in_usd),
      };
      toPrev.amount += num(a.to_token_amount);
      toPrev.lastPx = num(a.price_to_in_usd) || toPrev.lastPx;
      inventory.set(bought, toPrev);
    }

    const invUsd = [...inventory.values()].reduce(
      (s, i) => s + Math.max(0, i.amount) * (i.lastPx || 0),
      0,
    );
    sparkline.push({
      t,
      you: sellToQuoteUsd + invUsd,
      twin: twinUnits.solana * (priceAt(charts.solana, t) ?? priceNow.solana),
    });
  }

  const balancePx = new Map<string, number>();
  for (const b of balances.data.attributes.balances ?? []) {
    const px = num(b.price_usd);
    if (px > 0) balancePx.set(b.address.toLowerCase(), px);
  }

  let residualUsd = 0;
  for (const [mint, inv] of inventory) {
    if (inv.amount <= 0) continue;
    const px = balancePx.get(mint) || inv.lastPx;
    residualUsd += inv.amount * px;
  }

  const youUsd = sellToQuoteUsd + residualUsd;
  const matchedAvailable = deployedUsd > 0 && priceNow.solana > 0;

  const indices: IndexRow[] = INDEX_IDS.map((id) => {
    const twinUsd = twinUnits[id] * priceNow[id];
    const deltaUsd = youUsd - twinUsd;
    const deltaPct = twinUsd > 0 ? (deltaUsd / twinUsd) * 100 : null;
    return {
      id,
      label: INDEX_META[id].label,
      ticker: INDEX_META[id].ticker,
      twinUsd,
      youUsd,
      deltaUsd,
      deltaPct,
      ytdPct: seriesReturn(ytdCharts[id]),
    };
  });

  const tokens: TokenGap[] = (pnl.data.attributes.token_stats ?? [])
    .filter((t) => t.network === "solana")
    .map((t) => {
      const realizedUsd = num(t.realized_pnl_usd);
      const unrealizedUsd = num(t.unrealized_pnl_usd);
      return {
        address: t.address,
        symbol: t.symbol,
        name: t.name,
        realizedUsd,
        unrealizedUsd,
        totalUsd: realizedUsd + unrealizedUsd,
        buyUsd: num(t.total_buy_usd),
        sellUsd: num(t.total_sell_usd),
      };
    })
    .sort((a, b) => Math.abs(b.totalUsd) - Math.abs(a.totalUsd))
    .slice(0, 12);

  const sampledSpark =
    sparkline.length <= 48
      ? sparkline
      : sparkline.filter((_, i) => i % Math.ceil(sparkline.length / 48) === 0);

  return {
    wallet,
    windowDays: 30,
    windowStart,
    windowEnd,
    matchedAvailable,
    lifetime: {
      realizedUsd: realized,
      unrealizedUsd: unrealized,
      totalUsd: realized + unrealized,
      tokens: pnl.data.attributes.total_tokens,
    },
    bagUsd,
    deployedUsd,
    youUsd,
    indices,
    sparkline: sampledSpark,
    tokens,
    tradeCount: trades.length,
    buyCount: sorted.filter(
      (t) =>
        isQuoteMint(t.attributes.from_token_address) &&
        !isQuoteMint(t.attributes.to_token_address),
    ).length,
  };
}
