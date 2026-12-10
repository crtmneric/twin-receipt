import { NextResponse } from "next/server";
import { parseSolanaAddress } from "@/lib/address";
import { CoinGeckoError, loadReceipt } from "@/lib/build-receipt";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ address: string }> },
) {
  const { address: raw } = await params;
  const address = parseSolanaAddress(decodeURIComponent(raw));
  if (!address) {
    return NextResponse.json({ error: "Not a Solana address" }, { status: 400 });
  }

  try {
    const receipt = await loadReceipt(address);
    return NextResponse.json(receipt);
  } catch (err) {
    if (err instanceof CoinGeckoError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error(err);
    return NextResponse.json({ error: "CoinGecko timed out" }, { status: 502 });
  }
}
