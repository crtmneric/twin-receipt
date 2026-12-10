import { NextResponse } from "next/server";
import { parseSolanaAddress } from "@/lib/address";
import {
  cgGet,
  num,
  CoinGeckoError,
  type TokenInfoResponse,
  type TopHoldersResponse,
} from "@/lib/coingecko";
import type { TokenDrill } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ address: string }> },
) {
  const { address: raw } = await params;
  const address = parseSolanaAddress(decodeURIComponent(raw));
  if (!address) {
    return NextResponse.json({ error: "Not a Solana mint" }, { status: 400 });
  }

  try {
    const [info, holders] = await Promise.all([
      cgGet<TokenInfoResponse>(
        `/onchain/networks/solana/tokens/${address}/info`,
      ),
      cgGet<TopHoldersResponse>(
        `/onchain/networks/solana/tokens/${address}/top_holders`,
        { holders: 10, include_pnl_details: true },
      ).catch(() => null),
    ]);

    const attrs = info.data.attributes;
    const dist = attrs.holders?.distribution_percentage;
    const drill: TokenDrill = {
      address,
      name: attrs.name,
      symbol: attrs.symbol,
      imageUrl: attrs.image_url ?? null,
      gtScore: attrs.gt_score ?? null,
      gtVerified: attrs.gt_verified ?? null,
      mintAuthority: attrs.mint_authority ?? null,
      freezeAuthority: attrs.freeze_authority ?? null,
      holders: attrs.holders?.count ?? null,
      top10Pct: dist?.top_10 ? num(dist.top_10) : null,
      topHolders: (holders?.data.attributes.holders ?? []).slice(0, 10).map((h) => ({
        rank: h.rank,
        address: h.address,
        pct: num(h.percentage),
        valueUsd: h.value ? num(h.value) : null,
        realizedUsd: h.realized_pnl_usd ? num(h.realized_pnl_usd) : null,
      })),
    };

    return NextResponse.json(drill);
  } catch (err) {
    if (err instanceof CoinGeckoError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "CoinGecko timed out" }, { status: 502 });
  }
}
