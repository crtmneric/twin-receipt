"use client";

import { useState } from "react";
import {
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { MEMO_PROGRAM_ID } from "@solana/spl-memo";
import type { ReceiptPayload } from "@/lib/types";
import { formatSignedUsd, shortAddress } from "@/lib/format";
import { Attribution } from "./attribution";

type SealConfig = {
  treasury: string;
  lamports: number;
};

export function SealView({
  data,
  config,
  onShare,
}: {
  data: ReceiptPayload;
  config: SealConfig | null;
  onShare: () => Promise<void>;
}) {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, connected } = useWallet();
  const { setVisible } = useWalletModal();
  const [sig, setSig] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [shareState, setShareState] = useState<"idle" | "done" | "err">("idle");
  const [error, setError] = useState<string | null>(null);

  const sol = data.indices.find((i) => i.id === "solana");
  const delta = data.matchedAvailable && sol ? sol.deltaUsd : data.lifetime.totalUsd;

  async function seal() {
    if (!connected || !publicKey) {
      setVisible(true);
      return;
    }
    if (!config) {
      setError("Seal config missing");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const memo = JSON.stringify({
        twin: 1,
        w: data.wallet,
        d: Math.round(delta),
        vs: "sol",
        ts: Date.now(),
      });
      const tx = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey(config.treasury),
          lamports: config.lamports,
        }),
        new TransactionInstruction({
          keys: [{ pubkey: publicKey, isSigner: true, isWritable: false }],
          programId: MEMO_PROGRAM_ID,
          data: Buffer.from(memo, "utf8"),
        }),
      );
      const signature = await sendTransaction(tx, connection);
      await connection.confirmTransaction(signature, "confirmed");
      setSig(signature);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Seal failed");
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    setShareState("idle");
    try {
      await onShare();
      setShareState("done");
    } catch {
      setShareState("err");
    }
  }

  const tweet = encodeURIComponent(
    `Twin: ${formatSignedUsd(delta)} vs holding SOL.\n${typeof window !== "undefined" ? window.location.href : ""}`,
  );

  return (
    <article>
      <p className="text-[11px] tracking-[0.22em] text-mute uppercase">Seal</p>
      <h2 className="font-serif mt-3 text-[28px] leading-tight">
        Put the verdict on-chain
      </h2>
      <p className="mt-4 text-[14px] leading-6 text-mute">
        {formatSignedUsd(delta)} vs SOL, wallet {shortAddress(data.wallet)}.
        0.001 SOL, burned, with a memo.
      </p>

      <button
        type="button"
        onClick={seal}
        disabled={busy}
        className="mt-10 w-full border border-ink py-3 text-[13px] tracking-[0.18em] uppercase disabled:opacity-50"
      >
        {busy ? "Sealing…" : connected ? "Seal 0.001 SOL" : "Connect wallet"}
      </button>

      {error ? <p className="mt-4 text-[13px] text-loss">{error}</p> : null}

      {sig ? (
        <a
          href={`https://solscan.io/tx/${sig}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 block text-[13px] underline decoration-rule underline-offset-4"
        >
          View on Solscan
        </a>
      ) : null}

      <div className="mt-12 flex flex-col gap-4">
        <button
          type="button"
          onClick={share}
          className="text-left text-[14px] text-ink"
        >
          Download PNG
          {shareState === "done" ? " — saved" : ""}
          {shareState === "err" ? " — failed" : ""}
        </button>
        <a
          href={`https://x.com/intent/tweet?text=${tweet}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[14px] text-ink"
        >
          Post to X
        </a>
      </div>

      <div className="mt-12">
        <Attribution onPaper />
      </div>
    </article>
  );
}
