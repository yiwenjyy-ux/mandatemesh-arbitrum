# Arbitrum Sepolia faucet checklist (researched 2026-12-01)

Goal: fund the four port test wallets with Arbitrum Sepolia ETH (gas only).
Amounts needed are tiny — the equivalent full deploy + loop on HSK testnet
cost ≈ 0.013 native total across all wallets, and Arbitrum Sepolia gas is
cheap. One successful drip to the **deployer** is enough to start: the
deployer can forward test ETH to the facilitator and buyer on-chain
(testnet-internal transfer, no faucet needed per wallet).

Wallets (all balance 0, verified via the public RPC on 2026-12-01):

- deployer 0x9e429B0500ce6Df97671a7F6D5eF8101B00b7c29 ← **fund this one first**
- buyerAgent 0x31cA8F2cC01d3e8e4611581896f8782dCaeb5b72
- sellerAgent 0x5f4f5Ef59bF4719Ba0e6f85ef6423a507EE8abf0
- facilitator 0x6dde08bB3CaAd77a281f752D12EDedE6B43c5319

⚠️ Caveat: faucet terms change often and were compiled from the providers'
pages and recent guides on 2026-12-01 — **nobody has claimed yet** (per
instructions), so each row must be re-confirmed on the faucet page at
claim time.

## Options, ranked for our situation (brand-new empty wallets)

| # | Faucet | Gives (Arbitrum Sepolia) | Requirements | Yi needed? |
|---|---|---|---|---|
| 1 | **Chainlink Faucet** — faucets.chain.link | ~0.5 ETH + 25 test LINK per claim | Connect a wallet; no mainnet-balance check reported | **Yes** — wallet connect + any captcha/attestation in his browser |
| 2 | **L2Faucet** — l2faucet.com | Small ETH drip, amount varies with demand | Device attestation (WebAuthn) instead of a balance — designed for fresh addresses | **Yes** — attestation must happen on his device/browser |
| 3 | **Bridge route** — bridge.arbitrum.io | Converts Ethereum Sepolia ETH → Arbitrum Sepolia ETH (~10 min) | First get Sepolia ETH from a no-gate faucet (e.g. the pk910 PoW faucet — browser mining, no login, no balance), then bridge | **Yes** — bridging is a wallet-signed transaction |
| 4 | Alchemy — alchemy.com/faucets/arbitrum-sepolia | 0.1 ETH / 24 h | **≥ 0.001 ETH on Ethereum mainnet + mainnet activity** at the same address; no account needed | Not usable for our fresh wallets (0 mainnet balance) unless Yi funds one address with real ETH — **not recommended, breaks the zero-cost rule in spirit** |
| 5 | QuickNode — faucet.quicknode.com/arbitrum/sepolia | Base drip / 12 h (X post doubles it) | **Small mainnet balance required**; no account | Same mainnet-balance blocker as Alchemy |
| 6 | GetBlock | Daily drip after free signup | Signup + **≥ 0.005 ETH mainnet** | Worse than 4/5 — skip |

Bonus (not gas): **Circle Faucet** — faucet.circle.com gives 20 test USDC
on Arbitrum Sepolia with only a reCAPTCHA. Not needed — the demo uses its
own `TestUSD` — but it is the route if we later switch the payment token
to Circle's real testnet USDC (address
0x75faf114eafb1BDbe2F0316DF893fd58CE46AA4d).

## Recommended path

1. **Yi (one short browser session)**: open the Chainlink faucet, connect
   a wallet holding/importing the deployer test key (or any wallet Yi
   controls on Arbitrum Sepolia), claim to the **deployer address**
   above. If Chainlink's pool is dry or gated, fall back to L2Faucet
   (device attestation), then to the bridge route.
2. **Agent (after funding lands)**: verify deployer balance via RPC,
   forward ~0.02 ETH each to facilitator + buyerAgent from the deployer
   (plain testnet transfers), then `npm run compile && npm run deploy`
   against Arbitrum Sepolia and re-run the full loop; record tx links
   from https://sepolia.arbiscan.io in `evidence/TESTNET.md`.

## What must be done by Yi personally

- Any faucet claim that requires connecting a wallet, passing a captcha /
  device attestation, or signing (Chainlink / L2Faucet / bridge). These
  are login/signature actions on his side per house rules.
- Nothing else: no account signup is required for the recommended
  faucets, no payment, no card, no mainnet funds.
