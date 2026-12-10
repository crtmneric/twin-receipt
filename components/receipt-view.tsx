"use client";

import type { ReceiptPayload } from "@/lib/types";
import { formatPct, formatSignedUsd, formatUsd, shortAddress } from "@/lib/format";
import { Attribution } from "./attribution";
import { Sparkline } from "./sparkline";
import { useCountUp } from "./use-count-up";

export function ReceiptView({ data }: { data: ReceiptPayload }) {
  const sol = data.indices.find((i) => i.id === "solana");
  const matched = data.matchedAvailable && sol;
  const hero = matched ? sol.deltaUsd : data.lifetime.totalUsd;
  const counted = useCountUp(hero);
  const win = hero > 0;
  const tone = hero === 0 ? "text-ink" : win ? "text-win" : "text-loss";

  return (
    <article>
      <header className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] tracking-[0.22em] text-mute uppercase">Twin</p>
          <p className="mt-2 font-serif text-[15px]">{shortAddress(data.wallet)}</p>
        </div>
        <p className="text-right text-[11px] leading-5 text-mute">
          {matched ? "30-day matched" : "lifetime P&L"}
          <br />
          {data.windowStart} → {data.windowEnd}
        </p>
      </header>

      <div className="mt-12 border-t border-rule pt-8">
        <p className="text-[12px] tracking-[0.16em] text-mute uppercase">
          {matched ? "vs holding SOL" : "trading P&L"}
        </p>
        <p className={`font-serif tabular mt-3 text-[56px] leading-none ${tone}`}>
          {formatSignedUsd(counted)}
        </p>
        {matched && sol?.deltaPct !== null ? (
          <p className={`mt-3 text-[15px] ${tone}`}>{formatPct(sol.deltaPct, 1)}</p>
        ) : null}
      </div>

      {data.sparkline.length > 1 ? (
        <div className="mt-8">
          <Sparkline points={data.sparkline} className="w-full" />
          <div className="mt-2 flex justify-between text-[11px] text-mute">
            <span>you</span>
            <span>SOL twin</span>
          </div>
        </div>
      ) : null}

      {!matched ? (
        <p className="mt-8 text-[13px] leading-6 text-mute">
          No quote-funded DEX buys in this window, so there is no matched twin.
          The number above is lifetime trading P&L.
        </p>
      ) : (
        <dl className="mt-10 space-y-3 text-[13px]">
          <Row k="You spent" v={formatUsd(data.deployedUsd)} />
          <Row k="You now" v={formatUsd(data.youUsd)} />
          <Row k="SOL twin now" v={formatUsd(sol.twinUsd)} />
        </dl>
      )}

      <ul className="mt-10 border-t border-rule pt-6">
        {data.indices.map((row) => {
          const delta = matched ? row.deltaUsd : null;
          const color =
            delta === null || delta === 0
              ? "text-ink"
              : delta > 0
                ? "text-win"
                : "text-loss";
          return (
            <li
              key={row.id}
              className="flex items-baseline justify-between py-2.5 text-[14px]"
            >
              <span className="text-mute">{row.ticker}</span>
              <span className="tabular flex items-baseline gap-4">
                {delta !== null ? (
                  <span className={color}>{formatSignedUsd(delta)}</span>
                ) : (
                  <span className="text-mute">YTD {formatPct(row.ytdPct, 0)}</span>
                )}
                {matched ? (
                  <span className="w-16 text-right text-[12px] text-mute">
                    YTD {formatPct(row.ytdPct, 0)}
                  </span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ul>

      <dl className="mt-8 space-y-2 border-t border-rule pt-6 text-[12px] text-mute">
        <Row k="Lifetime P&L" v={formatSignedUsd(data.lifetime.totalUsd)} />
        <Row k="Wallet now" v={formatUsd(data.bagUsd)} />
        <Row k="Tokens traded" v={String(data.lifetime.tokens)} />
        <Row k="DEX trades / 30d" v={String(data.tradeCount)} />
      </dl>

      <p className="mt-3 text-[11px] leading-5 text-mute">
        Matched twin: USD spent on quote-funded buys, as if each buy had purchased
        the index at that moment. YTD is index performance, not a cashflow match.
      </p>

      <div className="mt-10">
        <Attribution onPaper />
      </div>
    </article>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt>{k}</dt>
      <dd className="tabular text-ink">{v}</dd>
    </div>
  );
}
