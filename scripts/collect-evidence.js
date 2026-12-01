// Collect on-chain evidence for the Arbitrum Sepolia testnet run:
// per-tx gas for every tx in the run + final balances + registry/AMM state.
import { formatEther, formatUnits } from 'viem';
import { makeClients, loadDeployment, loadBuild, loadWallets } from '../lib/config.js';

const { publicClient, chainId } = await makeClients('deployer');
const deployment = loadDeployment(chainId);
const wallets = loadWallets();
const C = deployment.contracts;

const KNOWN = [
  ['deploy TestUSD', '0xe7e9fd0de39dc6eed71ddbef8edcb2624ff737dd3150a75ac6b6940d75cee686'],
  ['deploy TestARB', '0x096bb025ca7bcb5ef8ead855befd17cd33f3e08717a5827d7a69023e8dbf619b'],
  ['deploy ReceiptRegistry', '0x165a1a32538b0a5cde7eeac1ad578e353516718935535a818dd41e24ecd31f24'],
  ['deploy MiniAMM', '0xb3216f4c291b811cf8a55ea4ecf75ae1a7d2cf049f86ae3195aba8c1faf8d22f'],
  ['fund-gas buyer', '0x9001c3f5f59603394e7fa878ab31ea53fd9f7dd3d94d6d0b23ccf82c72a89506'],
  ['fund-gas facilitator', '0x32acd53ccf8f2dd0ec447e922c72fea0c592e78b6f585c23dd766b1488f725a4'],
  ['fund-gas seller', '0xbbfaacd1678e48a836805da9773b3356e6c03b9fecc2ed148ce36ba650474b28'],
  ['run1 settle (facilitator)', '0x95b67c85cf2834a99704e5eed3a0c13d0ba2f3621ad84ac8d1801e6bad92981a'],
  ['run1 receipt (facilitator)', '0x969cba2b881663083c6e137f656afd5ad66cae56023daf51f8fae518791e5241'],
  ['run2 settle (facilitator)', '0x6fe4afc7eb886fe50377ce2ed8072134e865d86542c1107f63d7f383f6c5ea43'],
  ['run2 receipt (facilitator)', '0x35054927b42aad192859db58cd9bb2a84d7585ada7f56fdab7cfc41a317d845c'],
  ['run2 swap (buyer)', '0x2b37e03c9287e473d7253f91875f1617ef1b456f9f277478858438f3a3d34ef6'],
];

const rows = [];
let totalGasCost = 0n;
async function addRow(label, hash) {
  const rc = await publicClient.getTransactionReceipt({ hash });
  const cost = rc.gasUsed * rc.effectiveGasPrice;
  totalGasCost += cost;
  rows.push({ label, hash, block: rc.blockNumber.toString(), gasUsed: rc.gasUsed.toString(), gasCostEth: formatEther(cost), status: rc.status });
  return rc;
}

const firstDeployRc = await addRow(...KNOWN[0]);
for (const [label, hash] of KNOWN.slice(1)) await addRow(label, hash);

// Scan the window between the first deploy block and the run1 settle block for
// the remaining deployer/buyer txs (seed mints/approves/liquidity/transfers, buyer approve).
const settleRc = await publicClient.getTransactionReceipt({ hash: KNOWN[7][1] });
const swapRc = await publicClient.getTransactionReceipt({ hash: KNOWN[11][1] });
const knownHashes = new Set(KNOWN.map(([, h]) => h.toLowerCase()));
const deployerLc = wallets.deployer.address.toLowerCase();
const buyerLc = wallets.buyerAgent.address.toLowerCase();
async function scan(fromBlock, toBlock, label) {
  for (let b = fromBlock; b <= toBlock; b++) {
    const block = await publicClient.getBlock({ blockNumber: BigInt(b), includeTransactions: true });
    for (const tx of block.transactions) {
      const from = tx.from.toLowerCase();
      if ((from === deployerLc || from === buyerLc) && !knownHashes.has(tx.hash.toLowerCase())) {
        knownHashes.add(tx.hash.toLowerCase());
        await addRow(`${label} (from ${from === deployerLc ? 'deployer' : 'buyer'}, nonce ${tx.nonce}, to ${tx.to || 'CREATE'})`, tx.hash);
      }
    }
  }
}
await scan(Number(firstDeployRc.blockNumber), Number(settleRc.blockNumber), 'seed/funding tx');
await scan(Number(swapRc.blockNumber) - 3, Number(swapRc.blockNumber), 'buyer pre-swap tx');

// Final state
const usd = loadBuild('TestUSD'); const arb = loadBuild('TestARB');
const reg = loadBuild('ReceiptRegistry'); const amm = loadBuild('MiniAMM');
const bal = (token, abi, who) => publicClient.readContract({ address: token, abi, functionName: 'balanceOf', args: [who] });
const state = {};
for (const [role, w] of Object.entries(wallets)) {
  state[role] = {
    address: w.address,
    eth: formatEther(await publicClient.getBalance({ address: w.address })),
    tUSDC: formatUnits(await bal(C.TestUSD, usd.abi, w.address), 6),
    tARB: formatUnits(await bal(C.TestARB, arb.abi, w.address), 18),
  };
}
const receiptCount = await publicClient.readContract({ address: C.ReceiptRegistry, abi: reg.abi, functionName: 'receiptCount' });
const reserveA = await publicClient.readContract({ address: C.MiniAMM, abi: amm.abi, functionName: 'reserveA' });
const reserveB = await publicClient.readContract({ address: C.MiniAMM, abi: amm.abi, functionName: 'reserveB' });
const spot = await publicClient.readContract({ address: C.MiniAMM, abi: amm.abi, functionName: 'spotPrice' });

console.log(JSON.stringify({
  rows,
  totalL2GasCostEth: formatEther(totalGasCost),
  state,
  receiptCount: receiptCount.toString(),
  reserves: { tARB: formatUnits(reserveA, 18), tUSDC: formatUnits(reserveB, 6) },
  spotPrice: (Number(spot) / 1e18).toFixed(6),
}, null, 2));
