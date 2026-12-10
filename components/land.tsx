"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PRESET_WALLETS } from "@/lib/presets";
import { parseSolanaAddress } from "@/lib/address";
import { Attribution } from "./attribution";

export function Land() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  function go(address: string) {
    const parsed = parseSolanaAddress(address);
    if (!parsed) {
      setError("Not a Solana address");
      return;
    }
    setError(null);
    router.push(`/w/${parsed}`);
  }

  return (
    <div className="flex min-h-full flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-[420px]">
        <p className="font-serif text-[13px] tracking-[0.22em] text-mute uppercase">
          Twin
        </p>
        <h1 className="font-serif mt-6 text-[40px] leading-[1.05] text-paper">
          Did you beat holding SOL?
        </h1>
        <form
          className="mt-12"
          onSubmit={(e) => {
            e.preventDefault();
            go(value);
          }}
        >
          <label htmlFor="wallet" className="sr-only">
            Solana address
          </label>
          <input
            id="wallet"
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="Paste a wallet"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            className="w-full border-0 border-b border-paper/25 bg-transparent pb-3 text-[15px] text-paper outline-none placeholder:text-mute/80 focus:border-paper"
          />
          {error ? (
            <p className="mt-3 text-[13px] text-loss">{error}</p>
          ) : null}
          <button
            type="submit"
            className="mt-8 text-[13px] tracking-[0.18em] text-paper uppercase"
          >
            Print receipt
          </button>
        </form>

        <div className="mt-16 flex flex-col gap-4">
          {PRESET_WALLETS.map((p) => (
            <button
              key={p.address}
              type="button"
              onClick={() => go(p.address)}
              className="flex items-baseline justify-between border-b border-paper/10 pb-3 text-left"
            >
              <span className="text-[15px] text-paper">{p.label}</span>
              <span className="text-[12px] text-mute">{p.hint}</span>
            </button>
          ))}
        </div>

        <div className="mt-20">
          <Attribution />
          <a
            href="/watch"
            className="mt-6 block text-[12px] tracking-[0.16em] text-mute uppercase"
          >
            2-minute demo
          </a>
        </div>
      </div>
    </div>
  );
}
