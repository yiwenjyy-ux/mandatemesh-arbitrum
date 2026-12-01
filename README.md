# MandateMesh — Arbitrum Sepolia port

**Bounded, auditable agent-to-agent payments on Arbitrum.**
Ported from the HSK Chain Horizon Hackathon entry for the **Arbitrum Open
House Dubai — Online Buildathon** (HackQuest, submission deadline
2026-12-06).

## The idea

AI agents can't be given a blank cheque, and they can't ask a human to
approve every micropayment either. MandateMesh implements a mandate-based
payment pattern end-to-end:

1. **Mandate** — the buyer agent issues an EIP-712-signed *Payment
   Mandate*: who may be paid, a per-transaction cap, a total cap, an
   expiry and a task scope. A standing, bounded authorization — not a
   blank cheque.
2. **x402 payment** — the seller's API answers `402 Payment Required`
   with x402 payment requirements. The buyer pays with a gasless EIP-3009
   `TransferWithAuthorization` (the x402 `exact` scheme).
3. **Settlement + receipt** — a facilitator verifies *both* signatures
   and the mandate caps, settles on-chain, and writes a verifiable
   receipt to `ReceiptRegistry` — one auditable record per paid task.
4. **Trade** — the buyer is a trading agent: it spends the signal it just
   bought, executing a swap on an AMM under hard-coded risk guardrails
   (per-trade cap, slippage limit, no trade on a FLAT signal).

A live dashboard renders mandates, settlements, receipts, pool state and
balances as they happen.

## Architecture

| Path | Role |
|---|---|
| `contracts/TestUSD.sol` | ERC-20 with EIP-3009; EIP-712 domain aligned with Circle USDC on Arbitrum Sepolia (`USD Coin` / `2`) |
| `contracts/TestARB.sol` | 18-decimal test token for the demo pair (testnet only, no value) |
| `contracts/ReceiptRegistry.sol` | One verifiable on-chain receipt per paid task |
| `contracts/MiniAMM.sol` | Constant-product AMM demo venue (venue sits behind an adapter; can be re-pointed at a Uniswap V3 router) |
| `agents/seller/server.js` | Service agent: `POST /api/mandates`, `GET /api/signal` (x402-gated) |
| `agents/buyer/agent.js` | Trading agent: mandate → pay → signal → risk-checked swap |
| `facilitator/facilitator.js` | x402 facilitator role: dual-signature + cap verification, settlement, receipts |
| `dashboard/` | Live dashboard (chain state + event feed) |
| `scripts/` | `compile.js` (solc), `deploy.js`, `demo-local.js` (one-command full loop) |

The facilitator is a local implementation of the standard x402
facilitator interface (verify → settle); a hosted x402 facilitator can be
swapped in without changing the mandate format.

## Network

- **Arbitrum Sepolia** — chain ID **421614**
- RPC: `https://sepolia-rollup.arbitrum.io/rpc` (override with `ARB_RPC`)
- Explorer: https://sepolia.arbiscan.io

## Run it

```bash
npm install

# 1) One-command local end-to-end demo (in-process ganache chain,
#    test wallets pre-funded by ganache)
npm run demo:local
#    Latest verified run: evidence/LOCAL.md

# 2) Arbitrum Sepolia testnet
#    - test wallets live OUTSIDE the repo:
#      ~/workspace/arbitrum-hackathon-private/wallets.json (mode 600)
#    - fund the deployer wallet with Arbitrum Sepolia ETH
#      (see evidence/FAUCET.md for the faucet checklist)
npm run compile
npm run deploy          # writes deployments/421614.json

# 3) Seller + buyer + dashboard
npm run seller          # x402-gated signal API on :4021
node agents/buyer/agent.js
npm run dashboard
```

## Evidence

- `evidence/LOCAL.md` — full loop re-verified locally after the port
  (mandate → 402 → settlement → receipt #0 → LONG signal → 20 tUSDC →
  9.871580 tARB, balances reconcile exactly).
- `evidence/FAUCET.md` — Arbitrum Sepolia faucet checklist and which
  steps need the account owner personally.
- `docs/SUBMISSION.md` — HackQuest submission copy (draft; testnet
  addresses to be filled after deployment).

## Safety

Testnet only. The test wallets hold no real funds and their keys live
outside this repo. `TestUSD`/`TestARB` are valueless demo tokens with
open faucet mints — never deploy them on mainnet.
