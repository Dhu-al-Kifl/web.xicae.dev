# Deployment Checklist — api.xicae.dev

## Pre-Deploy: Wallet Setup (you do this once)

Edit [`wrangler.json`](./wrangler.json) and replace these two values:

```json
"PAYMENT_RECIPIENT_WALLET": "0xYOUR_ACTUAL_WALLET_ADDRESS_HERE",
"ENFORCE_X402": "true"
```

> **Which address?** Any EVM wallet on Base network.
> MetaMask → switch to Base → copy your `0x...` address. That's it.
> No private keys. Just the public address.

---

## Deploy Steps

```bash
cd /media/sir/HDD/api.xicae.dev

# Step 1: Login to Cloudflare (first time only)
pnpm wrangler login

# Step 2: Deploy
pnpm wrangler deploy

# Step 3: Set secret wallet address via CLI (safer than wrangler.json for secrets)
# Alternatively just keep it in wrangler.json vars if you're okay with it in repo
```

---

## Post-Deploy: DNS

In Cloudflare Dashboard → xicae.dev → DNS:

| Type | Name | Target |
|---|---|---|
| `CNAME` | `api` | `api-xicae-dev.<your-account>.workers.dev` |

Or if using Cloudflare Workers routes (already set in wrangler.json):
- The route `api.xicae.dev/*` is already configured
- Just make sure `api.xicae.dev` is proxied (orange cloud) in DNS

---

## Post-Deploy: Verify Live

```bash
# Root check
curl https://api.xicae.dev/

# Prayer times
curl "https://api.xicae.dev/v1/prayer-times?lat=28.6139&lon=77.209"

# MCP tools list
curl -X POST https://api.xicae.dev/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":1}'

# x402 gate test (should get 402)
curl -si -X POST https://api.xicae.dev/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","method":"tools/list","id":2}' | head -5
```
