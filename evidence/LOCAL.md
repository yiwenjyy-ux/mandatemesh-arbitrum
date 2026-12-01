# Local loop run — evidence (2026-12-01, Arbitrum port)

Setup: in-process ganache chain (chain ID **13337**, local only), the four
new Arbitrum-port test wallets pre-funded with 100 ETH each by ganache.
Wallets are NEW for this port (generated 2026-12-01, stored outside the
repo in `~/workspace/arbitrum-hackathon-private/wallets.json`, mode 600):

- deployer 0x9e429B0500ce6Df97671a7F6D5eF8101B00b7c29
- buyerAgent 0x31cA8F2cC01d3e8e4611581896f8782dCaeb5b72
- sellerAgent 0x5f4f5Ef59bF4719Ba0e6f85ef6423a507EE8abf0
- facilitator 0x6dde08bB3CaAd77a281f752D12EDedE6B43c5319

Command: `npm run demo:local` (compile → deploy → seller server → buyer
agent). Full transcript:
`evidence/local-demo-2026-12-01T04-25-13-411Z.log`. **Result: LOCAL DEMO
COMPLETE, first run, no errors.**

## Deployment (local chain 13337)

| Contract | Address |
|---|---|
| TestUSD | 0x8ea914b1d1cda66a7dd8c18451c636c1c8427fe0 |
| TestARB | 0xba387703c168c1b0db6d2c8ac3cf52ee19549f8f |
| ReceiptRegistry | 0x598847e340fcd70a0380967187a16e3342405729 |
| MiniAMM | 0x2a740e6b42ad91cab2af76adf701e24090de3a00 |

Liquidity seeded: 1000 tARB / 2000 tUSDC, spot = 2.000000 USDC/ARB.
Buyer funded with 500 tUSDC + 100 tARB; seller with 10 tUSDC.

## Full loop

- Mandate registered (seller verified the EIP-712 signature):
  `0x349766cade8e8238b93a02f7d2d739580ba127e29deb720b087ce462c75addee`
  (perTxCap 0.05 tUSDC, totalCap 0.5 tUSDC, scope `signal-purchase`;
  local id check: true)
- `GET /api/signal` → **HTTP 402**, x402 requirements: scheme `exact`,
  network `eip155:13337`, amount 10000 (0.01 tUSDC), payTo = seller agent
- Facilitator settled the EIP-3009 authorization on-chain:
  settle tx `0x2e3243fbe63550c131a3dcc067417a216f916f812b71fbd16b9c0bf59e889d5e`
- Receipt written to ReceiptRegistry (index **0**):
  receipt tx `0x98ccc6b52c05cf94517c6258b96a3028b2e5968c45e5e82f2d022b630ea73b61`
- Signal delivered: **LONG**, drift +37 bps, confidence 67, refPrice 2.000000
- Risk-capped trade executed by buyer: 20 tUSDC → 9.871580343970612988 tARB,
  swap tx `0x57340b3ee59558bdb73f7ef3d8dbcbe72e5147770cd7b467b91deba854744d3f`
- Balance reconciliation (on-chain reads after the run): buyer
  500 − 0.01 (signal) − 20 (trade) = **479.99 tUSDC**;
  100 + 9.871580 = **109.871580 tARB**. Exact match.

## Port-specific checks

- Token rename verified end-to-end: contracts compile as `TestARB`
  (symbol `tARB`, name "Test ARB"), pair label `tARB/tUSDC`, dashboard
  fields renamed (`buyerArb`).
- x402 network string is derived from the live chain ID
  (`eip155:${chainId}`), so on Arbitrum Sepolia it will read
  `eip155:421614` with no code change.
- Chain config (`lib/config.js`) now defaults to Arbitrum Sepolia:
  chain ID 421614, RPC `https://sepolia-rollup.arbitrum.io/rpc`,
  explorer `https://sepolia.arbiscan.io`, native currency ETH.
  Verified against the live RPC on 2026-12-01: `eth_chainId` returned
  `0x66eee` (421614); all four new wallets returned balance 0, as
  expected before faucet funding (see `evidence/FAUCET.md`).
