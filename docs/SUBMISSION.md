# MandateMesh — HackQuest submission copy (draft)

> Purpose: Arbitrum Open House Dubai — Online Buildathon (HackQuest),
> submission deadline **2026-12-06**. Field names below follow the usual
> HackQuest project form; map them to the live form at submission time.
> Copy discipline: strictly matches what the code in this repo does.
> Equivalent / stand-in components are disclosed as such (see
> "What is a stand-in, honestly").
>
> Status of claims: the full loop is **verified on a local chain**
> (`evidence/LOCAL.md`) and **live on Arbitrum Sepolia** — deployed and
> run end-to-end on 2026-12-01 with exact balance reconciliation
> (`evidence/TESTNET.md`). The "Live on Arbitrum Sepolia" section below
> carries the real contract addresses and transaction links.

---

## Project name

```text
MandateMesh
```

## Tagline

```text
Bounded, auditable agent-to-agent payments on Arbitrum: sign one mandate, settle every micropayment on-chain via x402 with a verifiable receipt.
```

## Links

- **GitHub Repo**: ⏳ this repo, once pushed to GitHub (Yi to create/push).
- **Website**: leave blank, or the GitHub repo (the dashboard runs locally:
  `npm run dashboard`, see README).
- **Video**: ⏳ a fresh demo video should be recorded against the live
  Arbitrum Sepolia deployment (now live — see "Live on Arbitrum
  Sepolia" below; the existing HSK video shows chain 133 / HashKey
  branding — do not reuse as-is).

## Tags / Tracks

Web3, AI, Payments, Agents (pick what the form offers).

## Team info

```text
Solo builder. I design and ship full-stack Web3/AI agent prototypes
end-to-end — smart contracts, agent services, settlement infrastructure
and live dashboards — with every claim in this submission backed by a
transaction on the public testnet explorer.
```

## Contact info (organizers only)

- Telegram: `@yiyi218218`
- Discord: `wen516218`

---

## About the project

### The problem

AI agents are starting to buy services from other agents — data, signals,
compute — but there is no safe way to let them pay. Give an agent an
unrestricted wallet and a bug or a prompt injection can drain it. Require
a human to approve every micropayment and the whole agent economy stalls.
What is missing is a payment rail where spending authority is **bounded in
advance** and **every payment leaves an auditable trail**.

### How MandateMesh works

MandateMesh implements a mandate-based agent payment pattern end-to-end on
Arbitrum Sepolia:

1. **Mandate — authorize once, with hard bounds.** The buyer agent issues
   an EIP-712-signed *Payment Mandate*: who may be paid, a per-transaction
   cap (0.05 tUSDC), a total cap (0.5 tUSDC), an expiry (1 hour) and a task
   scope (`signal-purchase`). A standing authorization — never a blank
   cheque.
2. **x402 payment — pay per request, gaslessly.** The seller agent's API
   answers `402 Payment Required` with x402 payment requirements (scheme
   `exact`, network `eip155:421614`). The buyer pays by signing an
   EIP-3009 `TransferWithAuthorization` — no gas needed from the buyer.
3. **Settlement + on-chain receipt.** A facilitator verifies *both*
   signatures (the mandate and the payment authorization), enforces the
   mandate caps and nonce freshness, settles the transfer on-chain, and
   writes a verifiable receipt to the `ReceiptRegistry` contract — one
   auditable record per paid task.
4. **The buyer puts what it bought to work.** The buyer is a trading
   agent: it pays for a trading signal (deterministic rule engine over
   the AMM's price action), then trades on the signal under hard-coded
   risk guardrails — per-trade cap (20 tUSDC), slippage limit (≤ 1%), and
   no trade at all on a FLAT signal.

A live dashboard renders mandates, settlements, receipts, pool state and
agent balances as they happen.

### Features

- EIP-712 Payment Mandate with per-tx cap, total cap, expiry and task scope
- x402 `exact` payments via gasless EIP-3009 authorizations (x402 v2 payload)
- Facilitator with dual-signature verification, cap enforcement and replay protection
- `ReceiptRegistry`: one verifiable on-chain receipt per paid task
- Signal-buying trading agent with code-level risk guardrails (cap / slippage / FLAT-skip)
- Live dashboard: balances, AMM pool, receipts and event feed, read straight from chain

### Tech stack

- **Contracts** (Solidity 0.8, compiled with solc): `TestUSD` (ERC-20 +
  EIP-3009), `TestARB`, `ReceiptRegistry`, `MiniAMM` (constant-product pool)
- **Agents & facilitator**: Node.js + viem (EIP-712 signing, HTTP x402 flow)
- **Dashboard**: dependency-free Node HTTP server + vanilla JS, polling chain state
- **Network**: Arbitrum Sepolia — chain ID 421614, RPC
  `https://sepolia-rollup.arbitrum.io/rpc`, explorer
  https://sepolia.arbiscan.io

### Verified loop (local chain, 2026-12-01)

The complete flow was re-run end-to-end after the port: mandate
registered → HTTP 402 → EIP-3009 settlement → receipt #0 written → LONG
signal delivered → risk-capped swap of 20 tUSDC → 9.871580 tARB → balances
reconcile exactly (buyer 500 − 0.01 − 20 = 479.99 tUSDC). Full transcript
and tx hashes: `evidence/LOCAL.md` in the repo.

### Verified loop (Arbitrum Sepolia testnet, 2026-12-01)

The same loop was executed live on Arbitrum Sepolia — twice. Run 1:
mandate registered → HTTP 402 → EIP-3009 settlement → receipt #0 →
**FLAT** signal → risk module correctly skipped the trade (buyer
500 − 0.01 = 499.99 tUSDC, exact). Run 2: settlement → receipt #1 →
**SHORT** signal (drift −120 bps, confidence 95) → risk-capped swap of
10 tARB → 19.74316 tUSDC, exactly the AMM quote. Final reconciliation is
exact to the last atomic unit across buyer, seller, facilitator,
deployer and the AMM reserves (buyer 519.72316 tUSDC / 90 tARB; seller
10.02 tUSDC; `receiptCount()` = 2). Full tx hashes, per-step gas and
the funding path (Google Cloud faucet → official Inbox bridge):
`evidence/TESTNET.md` in the repo.

### Live on Arbitrum Sepolia

Deployed 2026-12-01 on Arbitrum Sepolia (chain ID 421614). Explorer:
https://sepolia.arbiscan.io

| Contract | Address |
|---|---|
| TestUSD | `0x8ea914b1d1cda66a7dd8c18451c636c1c8427fe0` |
| TestARB | `0xba387703c168c1b0db6d2c8ac3cf52ee19549f8f` |
| ReceiptRegistry | `0x598847e340fcd70a0380967187a16e3342405729` |
| MiniAMM | `0x2a740e6b42ad91cab2af76adf701e24090de3a00` |

Key transactions (all on Arbitrum Sepolia):

- Deployments: TestUSD
  [0xe7e9fd0d…](https://sepolia.arbiscan.io/tx/0xe7e9fd0de39dc6eed71ddbef8edcb2624ff737dd3150a75ac6b6940d75cee686),
  TestARB
  [0x096bb025…](https://sepolia.arbiscan.io/tx/0x096bb025ca7bcb5ef8ead855befd17cd33f3e08717a5827d7a69023e8dbf619b),
  ReceiptRegistry
  [0x165a1a32…](https://sepolia.arbiscan.io/tx/0x165a1a32538b0a5cde7eeac1ad578e353516718935535a818dd41e24ecd31f24),
  MiniAMM
  [0xb3216f4c…](https://sepolia.arbiscan.io/tx/0xb3216f4c291b811cf8a55ea4ecf75ae1a7d2cf049f86ae3195aba8c1faf8d22f)
- Liquidity seeded (1000 tARB / 2000 tUSDC):
  [0x67e6359e…](https://sepolia.arbiscan.io/tx/0x67e6359e124937481cd8548fe72a757936ef6216ed87d79f8ae76e7f2457058b)
- Run 1 settlement:
  [0x95b67c85…](https://sepolia.arbiscan.io/tx/0x95b67c85cf2834a99704e5eed3a0c13d0ba2f3621ad84ac8d1801e6bad92981a);
  receipt #0:
  [0x969cba2b…](https://sepolia.arbiscan.io/tx/0x969cba2b881663083c6e137f656afd5ad66cae56023daf51f8fae518791e5241)
- Run 2 settlement:
  [0x6fe4afc7…](https://sepolia.arbiscan.io/tx/0x6fe4afc7eb886fe50377ce2ed8072134e865d86542c1107f63d7f383f6c5ea43);
  receipt #1:
  [0x35054927…](https://sepolia.arbiscan.io/tx/0x35054927b42aad192859db58cd9bb2a84d7585ada7f56fdab7cfc41a317d845c);
  risk-capped swap (10 tARB → 19.74316 tUSDC):
  [0x2b37e03c…](https://sepolia.arbiscan.io/tx/0x2b37e03c9287e473d7253f91875f1617ef1b456f9f277478858438f3a3d34ef6)

### What is a stand-in, honestly

- **Facilitator**: our facilitator implements the standard x402
  facilitator verification contract (mandate signature + caps + payment
  authorization, then settle and receipt) as a local implementation.
  Swapping it for a hosted x402 facilitator is an adapter change, not a
  redesign (roadmap item #1).
- **TestUSD**: a self-deployed ERC-20 + EIP-3009 token whose EIP-712
  domain is exactly aligned with Circle's USDC on Arbitrum Sepolia
  (`USD Coin` / `2`, 6 decimals). Switching to the real testnet USDC
  (0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d) is a one-address change.
- **MiniAMM**: a constant-product AMM standing in for a Uniswap V3 venue;
  the trading venue sits behind an adapter interface, so pointing it at
  SwapRouter02 on Arbitrum needs no logic changes.

### Roadmap

1. Swap the local facilitator for a hosted x402 facilitator (same
   mandate/verification contract).
2. Point the payment token at Circle's testnet USDC on Arbitrum Sepolia;
   adapt the trading venue to Uniswap V3's SwapRouter02.
3. Multi-mandate budgets per agent team (hierarchical caps), receipt
   indexing for fleet-level audit, and mandate revocation hooks.

### Goal

Make agent spending *boringly safe*: authority that is bounded before the
fact, settlement that is verifiable after the fact, and an audit trail a
human can actually read. If agents are going to run an economy, this is
the minimum plumbing it should run on.

---

## Before submitting — needs Yi personally

1. ~~**Faucet**~~ — **done (2026-12-01)**: 0.05 Sepolia ETH claimed via
   the Google Cloud Web3 faucet, 0.045 ETH bridged to Arbitrum Sepolia
   via the official Inbox; deployment and both loop runs completed —
   see `evidence/TESTNET.md`.
2. **GitHub**: create the public repo and push (or authorize the push).
3. **Video**: record/upload a fresh Arbitrum Sepolia demo video
   (YouTube), link goes into the form.
4. **HackQuest account + final submit**: registration/login and the final
   submission click are Yi's; agent fills the form up to that point.
