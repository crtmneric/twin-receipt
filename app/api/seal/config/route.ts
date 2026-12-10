import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const INCINERATOR = "1nc1nerator11111111111111111111111111111111";

export async function GET() {
  return NextResponse.json({
    rpcUrl:
      process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com",
    treasury: process.env.SEAL_TREASURY || INCINERATOR,
    lamports: 1_000_000,
  });
}
