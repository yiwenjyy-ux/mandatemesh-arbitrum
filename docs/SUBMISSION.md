# MandateMesh — HackQuest submission copy (draft)

> Purpose: Arbitrum Open House Dubai — Online Buildathon (HackQuest),
> submission deadline **2026-12-06**. Field names below follow the usual
> HackQuest project form; map them to the live form at submission time.
> Copy discipline: strictly matches what the code in this repo does.
> Equivalent / stand-in components are disclosed as such (see
> "What is a stand-in, honestly").
>
> Status of claims: the full loop is **verified on a local chain**
> (`evidence/LOCAL.md`). The **Arbitrum Sepolia deployment is pending**
> faucet funding of the deployer test wallet (see `evidence/FAUCET.md`);
> the "Live on Arbitrum Sepolia" section must be filled with the real
> addresses/tx links before submitting — do not submit with placeholders.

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
- **Video**: ⏳ a fresh demo video should be recorded against Arbitrum
  Sepolia after deployment (the existing HSK video shows chain 133 /
  HashKey branding — do not reuse as-is).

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

### Live on Arbitrum Sepolia

⏳ **To be filled after deployment** (blocked only on faucet funding of
the deployer test wallet — see `evidence/FAUCET.md`):

| Contract | Address |
|---|---|
| TestUSD | `TBD` |
| TestARB | `TBD` |
| ReceiptRegistry | `TBD` |
| MiniAMM | `TBD` |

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

1. **Faucet**: claim Arbitrum Sepolia ETH to the deployer test wallet
   (Chainlink faucet first choice — see `evidence/FAUCET.md`). Wallet
   connect / captcha / signing are Yi-side actions.
2. **GitHub**: create the public repo and push (or authorize the push).
3. **Video**: record/upload a fresh Arbitrum Sepolia demo video
   (YouTube), link goes into the form.
4. **HackQuest account + final submit**: registration/login and the final
   submission click are Yi's; agent fills the form up to that point.
