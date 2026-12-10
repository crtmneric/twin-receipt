"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import Link from "next/link";
import type { ReceiptPayload } from "@/lib/types";
import { PaperFrame } from "./paper-frame";
import { ReceiptView } from "./receipt-view";
import { TokensView } from "./tokens-view";
import { SealView } from "./seal-view";
import { WalletProviders } from "./wallet-providers";

type View = "receipt" | "tokens" | "seal";

export function ReceiptShell({ address }: { address: string }) {
  const [data, setData] = useState<ReceiptPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setView] = useState<View>("receipt");
  const [config, setConfig] = useState<{
    rpcUrl: string;
    treasury: string;
    lamports: number;
  } | null>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    setError(null);
    setData(null);
    try {
      const res = await fetch(`/api/receipt/${address}`);
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "CoinGecko timed out");
      setData(body as ReceiptPayload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "CoinGecko timed out");
    }
  }, [address]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    fetch("/api/seal/config")
      .then((r) => r.json())
      .then(setConfig)
      .catch(() => setConfig(null));
  }, []);

  const share = useCallback(async () => {
    const node = paperRef.current;
    if (!node) throw new Error("Nothing to capture");
    const png = await toPng(node, {
      pixelRatio: 2,
      backgroundColor: "#f3eee4",
      cacheBust: true,
    });
    const a = document.createElement("a");
    a.href = png;
    a.download = `twin-${address.slice(0, 6)}.png`;
    a.click();
  }, [address]);

  return (
    <WalletProviders rpcUrl={config?.rpcUrl}>
      <div className="flex min-h-full flex-col">
        <header className="flex items-center justify-between px-6 py-5 text-[12px] tracking-[0.16em] text-paper/60 uppercase">
          <Link href="/" className="text-paper/80">
            Twin
          </Link>
          <button type="button" onClick={() => void load()} className="text-paper/50">
            Reprint
          </button>
        </header>

        <div className="flex-1">
          {error ? (
            <PaperFrame>
              <p className="font-serif text-[28px] leading-tight">CoinGecko timed out</p>
              <p className="mt-4 text-[14px] text-mute">{error}</p>
              <button
                type="button"
                onClick={() => void load()}
                className="mt-8 text-[13px] tracking-[0.18em] uppercase"
              >
                Retry
              </button>
            </PaperFrame>
          ) : null}

          {!data && !error ? (
            <PaperFrame printing>
              <p className="text-[11px] tracking-[0.22em] text-mute uppercase">Twin</p>
              <p className="font-serif mt-10 text-[40px] leading-none text-mute">····</p>
              <p className="mt-6 text-[13px] text-mute">Printing…</p>
            </PaperFrame>
          ) : null}

          {data ? (
            <div ref={paperRef}>
              <PaperFrame printing>
                {view === "receipt" ? <ReceiptView data={data} /> : null}
                {view === "tokens" ? <TokensView data={data} /> : null}
                {view === "seal" ? (
                  <SealView data={data} config={config} onShare={share} />
                ) : null}
              </PaperFrame>
            </div>
          ) : null}
        </div>

        {data ? (
          <nav className="sticky bottom-0 flex justify-center gap-8 bg-ink/90 px-6 py-4 text-[12px] tracking-[0.18em] text-mute uppercase backdrop-blur">
            {(
              [
                ["receipt", "Receipt"],
                ["tokens", "Tokens"],
                ["seal", "Seal"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setView(id)}
                className={view === id ? "text-paper" : ""}
              >
                {label}
              </button>
            ))}
          </nav>
        ) : null}
      </div>
    </WalletProviders>
  );
}
