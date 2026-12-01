# Arbitrum Sepolia testnet run — evidence (2026-12-01)

Network: **Arbitrum Sepolia**, chain ID **421614**, RPC
`https://sepolia-rollup.arbitrum.io/rpc`, explorer
https://sepolia.arbiscan.io. Parent chain: Ethereum Sepolia (11155111).
All funds are testnet funds; no mainnet assets were touched at any point.

Wallets are the Arbitrum-port test wallets, stored outside the repo in
`~/workspace/arbitrum-hackathon-private/wallets.json` (mode 600):

- deployer 0x9e429B0500ce6Df97671a7F6D5eF8101B00b7c29
- buyerAgent 0x31cA8F2cC01d3e8e4611581896f8782dCaeb5b72
- sellerAgent 0x5f4f5Ef59bF4719Ba0e6f85ef6423a507EE8abf0
- facilitator 0x6dde08bB3CaAd77a281f752D12EDedE6B43c5319

## Funding path (faucet -> bridge -> L2)

1. Google Cloud Web3 faucet paid **0.05 ETH** to the deployer on
   **Ethereum Sepolia** (faucet tx
   `0x39e3509b78f38aed3e079d37ea153e37f2370838…`). L1 balance verified
   on-chain before bridging: exactly 0.05 ETH.
2. Bridge to Arbitrum Sepolia: **0.045 ETH** via the official delayed
   Inbox `depositEth()` (Inbox
   `0xaAe29B0366299461418F5324a79Afc425BE5ae21` on Sepolia L1; its
   `bridge()` returns `0x38f918D0E9F1b721EDaA41302E399fa1B79333a9`,
   matching docs.arbitrum.io).
   - L1 tx: `0xf1ce8646c3e0a2f7153f80a8a6a1b1759084666650ce0493af3f1302f64bffd0`
     (L1 block 12248055), gasUsed 189894, gas cost 0.000284841001519152 ETH.
   - L2 credit: full 0.045 ETH at the deployer address, confirmed by
     polling the L2 balance (~9 minutes after the L1 tx).
   - L1 remainder kept for gas: 0.004715158998480848 ETH.
   - Note: `@arbitrum/sdk`'s `EthBridger.deposit` errored in this
     environment, so the equivalent direct Inbox contract call was used.

## Deployment (Arbitrum Sepolia, from deployer)

| Contract | Address | Deploy tx | gasUsed |
|---|---|---|---|
| TestUSD | 0x8ea914b1d1cda66a7dd8c18451c636c1c8427fe0 | 0xe7e9fd0de39dc6eed71ddbef8edcb2624ff737dd3150a75ac6b6940d75cee686 | 735925 |
| TestARB | 0xba387703c168c1b0db6d2c8ac3cf52ee19549f8f | 0x096bb025ca7bcb5ef8ead855befd17cd33f3e08717a5827d7a69023e8dbf619b | 417204 |
| ReceiptRegistry | 0x598847e340fcd70a0380967187a16e3342405729 | 0x165a1a32538b0a5cde7eeac1ad578e353516718935535a818dd41e24ecd31f24 | 368127 |
| MiniAMM | 0x2a740e6b42ad91cab2af76adf701e24090de3a00 | 0xb3216f4c291b811cf8a55ea4ecf75ae1a7d2cf049f86ae3195aba8c1faf8d22f | 563064 |

Deployment record: `deployments/421614.json`.

Seed + token funding (deployer, in `scripts/deploy.js` order):

| Step | Tx | gasUsed |
|---|---|---|
| mint 10000 tARB -> deployer | 0x4ffb0c8e067ba4947d008aa02cd90f09b905b679aee09bf3edbb598e3775f413 | 68325 |
| mint 100000 tUSDC -> deployer | 0xe189995e288196d5b145e20590236e3fe894adb634d14b6a167f8a493b457769 | 68344 |
| approve tARB -> MiniAMM | 0xd0a6220fe0a837a5284450446634a33d6594c5618229231493d0500a795f0722 | 46151 |
| approve tUSDC -> MiniAMM | 0xce94893d1e960ae66ad3f1dfc92c121ee39c220e75e41c3db77d8d04282e0602 | 46126 |
| addLiquidity 1000 tARB / 2000 tUSDC | 0x67e6359e124937481cd8548fe72a757936ef6216ed87d79f8ae76e7f2457058b | 135355 |
| transfer 500 tUSDC -> buyer | 0x230d42f6213d63ddf2fb57ff086e30fdd6a73017c7d14496b4382bee2fe325fa | 51609 |
| transfer 100 tARB -> buyer | 0x5774fb11a04e8c5c70830cab31fb3a02825ab259b8308f88845cfa5687543a12 | 51723 |
| transfer 10 tUSDC -> seller | 0x426f93e03ccaa98ab5afb85707753a9f6edf3abc06481f1b3aaab765d370be59 | 51609 |

Liquidity seeded: 1000 tARB / 2000 tUSDC, spot = 2.000000 USDC/ARB.

Agent gas funding (`scripts/fund-gas.js`, from deployer):

| Role | Amount | Tx | gasUsed |
|---|---|---|---|
| buyerAgent | 0.01 ETH | 0x9001c3f5f59603394e7fa878ab31ea53fd9f7dd3d94d6d0b23ccf82c72a89506 | 21000 |
| facilitator | 0.01 ETH | 0x32acd53ccf8f2dd0ec447e922c72fea0c592e78b6f585c23dd766b1488f725a4 | 21000 |
| sellerAgent | 0.002 ETH | 0xbbfaacd1678e48a836805da9773b3356e6c03b9fecc2ed148ce36ba650474b28 | 21000 |

## Full loop — run 1 (via `scripts/demo-testnet.js`)

Transcript: `evidence/testnet-demo-2026-12-01T04-57-09-091Z.log`.

- Mandate registered (seller verified the EIP-712 signature):
  `0x7b1a7a9ff33bf987eb494cdafb7750be2bdeea487c71fdd7506c8a6a949f6467`
  (perTxCap 0.05 tUSDC, totalCap 0.5 tUSDC, scope `signal-purchase`;
  local id check: true)
- `GET /api/signal` -> **HTTP 402**, x402 requirements: scheme `exact`,
  network `eip155:421614`, amount 10000 (0.01 tUSDC), payTo = seller agent
- Facilitator settled the EIP-3009 authorization on-chain:
  settle tx `0x95b67c85cf2834a99704e5eed3a0c13d0ba2f3621ad84ac8d1801e6bad92981a`
  (gasUsed 65256)
- Receipt written to ReceiptRegistry (index **0**):
  receipt tx `0x969cba2b881663083c6e137f656afd5ad66cae56023daf51f8fae518791e5241`
  (gasUsed 226176)
- Signal delivered: **FLAT**, drift +18 bps, confidence 61, refPrice 2.000000
- Risk module correctly **skipped the trade** (FLAT = no edge, no action).
- Buyer after run 1: 499.99 tUSDC (= 500 − 0.01 signal fee, exact),
  100 tARB (unchanged).

## Full loop — run 2 (trade execution)

Seller-side log: `evidence/testnet-run2-seller.log`. The signal direction
is a deterministic function of the task id and block number; run 1 landed
FLAT, so the buyer was run once more against the same deployment to
exercise the trade leg.

- Mandate registered:
  `0xa8338a0985123b96438c7b3656b26d4f75179c2055743526c7feb9cdd8f64c16`
  (local id check: true)
- `GET /api/signal` -> **HTTP 402**, same requirements shape
  (`eip155:421614`, 0.01 tUSDC)
- Facilitator settled on-chain:
  settle tx `0x6fe4afc7eb886fe50377ce2ed8072134e865d86542c1107f63d7f383f6c5ea43`
  (gasUsed 65256)
- Receipt written to ReceiptRegistry (index **1**):
  receipt tx `0x35054927b42aad192859db58cd9bb2a84d7585ada7f56fdab7cfc41a317d845c`
  (gasUsed 209076)
- Signal delivered: **SHORT**, drift −120 bps, confidence 95,
  refPrice 2.000000
- Risk-capped trade executed by buyer (sell a 20-tUSDC-equivalent slice
  of tARB at spot, ≤1% slippage guard):
  approve tx `0xd4a29fbc24e512e9548b2f314b901014dfe89b6027d2eeecd412fd81ae063e4a`
  (gasUsed 46139); swap tx
  `0x2b37e03c9287e473d7253f91875f1617ef1b456f9f277478858438f3a3d34ef6`
  (gasUsed 67958): **10 tARB -> 19.74316 tUSDC** — exactly the AMM quote
  `getAmountOut(10 tARB, reserves 1000/2000)` = 19.74316 tUSDC.

## Reconciliation (on-chain reads after both runs — exact)

- Buyer tUSDC: 500 − 0.01 (run 1 fee) − 0.01 (run 2 fee) + 19.74316
  (swap out) = **519.72316** ✓
- Buyer tARB: 100 − 10 (swap in) = **90** ✓
- Seller tUSDC: 10 + 0.01 + 0.01 = **10.02** ✓ (both signal fees received)
- Deployer tUSDC: 100000 minted − 2000 liquidity − 500 buyer − 10 seller
  = **97490** ✓; tARB: 10000 − 1000 − 100 = **8900** ✓
- AMM reserves: **1010 tARB / 1980.25684 tUSDC** (= 1000 + 10 in /
  2000 − 19.74316 out) ✓; spot after trade 1.960650
- ReceiptRegistry `receiptCount()` = **2** ✓ (indices 0 and 1)
- ETH (gas) reconciliation, also exact:
  - deployer: 0.045 bridged − 0.022 funded to agents − 0.000053357927708
    own gas = **0.022946642072292** ✓
  - buyer: 0.01 − 0.00000092278 (approve) − 0.000001359295916 (swap)
    = **0.009997717924084** ✓
  - facilitator: 0.01 − 0.000011331011184 (2 settles + 2 receipts)
    = **0.009988668988816** ✓
  - seller: **0.002** (untouched — the seller sends no transactions) ✓

## Gas summary

| Scope | Txs | Total cost |
|---|---|---|
| L1 bridge (Sepolia) | 1 | 0.000284841001519152 ETH (189894 gas) |
| L2 deploy + seed + gas funding | 15 | 0.000053357927708 ETH |
| L2 loop (2 settles, 2 receipts, 1 approve, 1 swap) | 6 | 0.0000136130871 ETH |
| **L2 total** | **21** | **0.000066971014808 ETH** |
| **Grand total** | **22** | **0.000351812016327152 ETH** |

Per-transaction gas for the loop steps is listed inline above; the full
per-tx table was collected on-chain by `scripts/collect-evidence.js`.
Event log for both runs: `data/events.jsonl` (chainId 421614 entries).
