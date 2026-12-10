# Twin

Did you beat holding SOL?

Twin prints a single receipt for any Solana wallet: you versus a twin that only bought SOL — then versus BTC, gold, and tokenized S&P (SPYx). One number. One image. Optionally sealed on-chain.

Built for the [Long Tail](https://superteam.fun/earn/hackathon/long-tail) hackathon, **Analytics, Data & Media** track.

- Live: [twin-receipt.vercel.app](https://twin-receipt.vercel.app)
- Demo (2 min): [twin-receipt.vercel.app/watch](https://twin-receipt.vercel.app/watch)
- Repo: [github.com/crtmneric/twin-receipt](https://github.com/crtmneric/twin-receipt)

**Data provided by [CoinGecko](https://www.coingecko.com/en/api).**

## Screenshots

| Land | Receipt |
| --- | --- |
| ![Land](docs/land.png) | ![Receipt](docs/receipt.png) |

| Tokens | Seal |
| --- | --- |
| ![Tokens](docs/tokens.png) | ![Seal](docs/seal.png) |

## Setup

Windows / PowerShell:

```powershell
npm install
copy .env.example .env.local
# edit .env.local and paste your CoinGecko Analyst/Pro key
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Paste a Solana address, or print one of the three preset wallets. No wallet extension required to read a receipt.

```
COINGECKO_API_KEY=          # required, server-only
SOLANA_RPC_URL=             # optional, public RPC is enough for one seal tx
SEAL_TREASURY=              # optional, defaults to the Solana incinerator
```

Never commit `.env.local`. The key is read only in `app/api/*`.

### Deploy (Vercel)

```powershell
npx vercel login
npx vercel env add COINGECKO_API_KEY
npx vercel --prod
```

Add `SOLANA_RPC_URL` if public RPC is flaky. Rotate the CoinGecko key after this chat — it was pasted in the open.

## How CoinGecko is used

Every figure on the receipt comes from the CoinGecko Pro API (`https://pro-api.coingecko.com/api/v3`, header `x-cg-pro-api-key`). Calls run on the server. Successful responses are cached for 60 seconds. Failures are never cached.

| Endpoint | Why |
| --- | --- |
| `GET /onchain/wallets/{address}/pnl?networks=solana` | Lifetime realized + unrealized P&L, per-token gap |
| `GET /onchain/wallets/{address}/balances?networks=solana` | Current bag value and mark-to-market |
| `GET /onchain/networks/solana/wallets/{address}/trades` | Last 30 days of DEX trades for the matched twin |
| `GET /coins/{id}/market_chart` | SOL, BTC, PAXG, SPYx prices (30d hourly + 365d daily) |
| `GET /onchain/networks/solana/tokens/{address}/info` | Token drill-in: holders, mint/freeze, GT score |
| `GET /onchain/networks/solana/tokens/{address}/top_holders` | Who sits above you on that mint |

**Matched twin (the insight):** each quote-funded buy in the window (SOL/USDC/USDT in, token out) is treated as if that USD had bought the index at that moment. Residual inventory of those tokens, marked at CoinGecko’s last price, plus sell proceeds back to quote, is “you now.” The USD gap versus the SOL twin is the hero number. YTD percentages on SOL/BTC/gold/SPYx are **index performance**, labeled separately — not a cashflow match.

If the wallet has no quote-funded DEX buys in 30 days, Twin does not invent a twin. It shows lifetime trading P&L and says so.

## How Solana is used

- Receipts are Solana-address-scoped. CoinGecko’s Solana wallet endpoints are the on-chain data layer; Twin never scans token accounts on public RPC.
- Wallet Standard connect (Phantom, Solflare, Backpack, …) on the Seal screen.
- **Seal:** a signed transaction that transfers 0.001 SOL to the incinerator (or `SEAL_TREASURY`) and writes a memo `{ wallet, deltaUsd, vs: "sol", ts }`. The Solscan link is the receipt outside the screenshot.

## Demo

Guest path (no wallet): open the app → **Trader** → watch the paper print → **Tokens** → tap **TWO** → **Seal** → Download PNG.

Seal path: connect Phantom on the Seal screen → sign 0.001 SOL.

Watch the 2-minute sell at [twin-receipt.vercel.app/watch](https://twin-receipt.vercel.app/watch) (also `/twin-demo.mp4`). Script in [docs/DEMO.md](docs/DEMO.md).

## Stack

Next.js 16 (App Router) · TypeScript · Tailwind v4 · CoinGecko Pro API · Solana Wallet Adapter · Vercel
