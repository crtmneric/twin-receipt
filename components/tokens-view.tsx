"use client";

import { useState } from "react";
import type { ReceiptPayload, TokenDrill } from "@/lib/types";
import { formatSignedUsd, formatUsd, shortAddress } from "@/lib/format";
import { Attribution } from "./attribution";

export function TokensView({ data }: { data: ReceiptPayload }) {
  const [open, setOpen] = useState<string | null>(null);
  const [drill, setDrill] = useState<TokenDrill | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const max = Math.max(
    1,
    ...data.tokens.map((t) => Math.abs(t.totalUsd)),
  );

  async function toggle(address: string) {
    if (open === address) {
      setOpen(null);
      setDrill(null);
      setError(null);
      return;
    }
    setOpen(address);
    setDrill(null);
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/token/${address}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "CoinGecko timed out");
      setDrill(body as TokenDrill);
    } catch (err) {
      setError(err instanceof Error ? err.message : "CoinGecko timed out");
    } finally {
      setLoading(false);
    }
  }

  return (
    <article>
      <p className="text-[11px] tracking-[0.22em] text-mute uppercase">The gap</p>
      <h2 className="font-serif mt-3 text-[28px] leading-tight">Which tokens did this</h2>
      <p className="mt-3 text-[13px] text-mute">Lifetime P&L, largest first.</p>

      {data.tokens.length === 0 ? (
        <p className="mt-10 text-[14px] text-mute">No token P&L for this wallet.</p>
      ) : (
        <ul className="mt-8">
          {data.tokens.map((t) => {
            const width = (Math.abs(t.totalUsd) / max) * 100;
            const win = t.totalUsd > 0;
            return (
              <li key={t.address} className="border-b border-rule">
                <button
                  type="button"
                  onClick={() => toggle(t.address)}
                  className="w-full py-4 text-left"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[15px]">{t.symbol}</span>
                    <span
                      className={`tabular text-[15px] ${win ? "text-win" : "text-loss"}`}
                    >
                      {formatSignedUsd(t.totalUsd)}
                    </span>
                  </div>
                  <div className="mt-2 h-[3px] w-full bg-rule/60">
                    <div
                      className={`h-full ${win ? "bg-win" : "bg-loss"}`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </button>
                {open === t.address ? (
                  <div className="pb-5 text-[13px] text-mute">
                    {loading ? <p>Looking up on CoinGecko…</p> : null}
                    {error ? <p className="text-loss">{error}</p> : null}
                    {drill ? <Drill drill={drill} /> : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <div className="mt-10">
        <Attribution onPaper />
      </div>
    </article>
  );
}

function isLiveAuthority(value: string | null): boolean {
  if (!value) return false;
  const v = value.toLowerCase();
  return v !== "null" && v !== "none" && v !== "revoked";
}

function Drill({ drill }: { drill: TokenDrill }) {
  const mintLive = isLiveAuthority(drill.mintAuthority);
  const freezeLive = isLiveAuthority(drill.freezeAuthority);
  return (
    <div className="space-y-3">
      <p className="text-ink">{drill.name}</p>
      <p>
        Holders {drill.holders?.toLocaleString() ?? "—"}
        {drill.top10Pct !== null ? ` · top 10 ${drill.top10Pct.toFixed(0)}%` : ""}
      </p>
      <p>
        Mint {mintLive ? "still live" : "revoked"}
        {" · "}
        Freeze {freezeLive ? "still live" : "revoked"}
        {drill.gtScore !== null ? ` · GT ${Math.round(drill.gtScore)}` : ""}
      </p>
      {drill.topHolders.length > 0 ? (
        <ol className="space-y-1 pt-1">
          {drill.topHolders.slice(0, 5).map((h) => (
            <li key={h.address} className="flex justify-between gap-3">
              <span>{shortAddress(h.address)}</span>
              <span className="tabular text-ink">
                {h.pct.toFixed(1)}%
                {h.valueUsd ? ` · ${formatUsd(h.valueUsd)}` : ""}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </div>
  );
}
