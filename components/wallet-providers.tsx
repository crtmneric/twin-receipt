"use client";

import { Buffer } from "buffer";
import { useMemo } from "react";
import { ConnectionProvider, WalletProvider } from "@solana/wallet-adapter-react";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";

if (typeof window !== "undefined") {
  window.Buffer = window.Buffer || Buffer;
}

const FALLBACK_RPC = "https://api.mainnet-beta.solana.com";

export function WalletProviders({
  children,
  rpcUrl,
}: {
  children: React.ReactNode;
  rpcUrl?: string;
}) {
  const endpoint = rpcUrl || FALLBACK_RPC;
  const wallets = useMemo(() => [], []);

  return (
    <ConnectionProvider endpoint={endpoint}>
      <WalletProvider wallets={wallets} autoConnect={false}>
        <WalletModalProvider>{children}</WalletModalProvider>
      </WalletProvider>
    </ConnectionProvider>
  );
}
