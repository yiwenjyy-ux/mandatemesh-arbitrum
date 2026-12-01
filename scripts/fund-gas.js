// Fund the agent wallets with native ETH gas from the deployer (testnet only).
import { formatEther, parseEther } from 'viem';
import { makeClients, loadWallets } from '../lib/config.js';
import { logEvent } from '../lib/log.js';

const AMOUNTS = { buyerAgent: '0.01', facilitator: '0.01', sellerAgent: '0.002' };

const { chainId, publicClient, walletClient, address: deployer } = await makeClients('deployer');
const wallets = loadWallets();
console.log(`funding gas on chain ${chainId} from deployer ${deployer}: ${formatEther(await publicClient.getBalance({ address: deployer }))} ETH`);

for (const [role, amt] of Object.entries(AMOUNTS)) {
  const to = wallets[role].address;
  const value = parseEther(amt);
  const hash = await walletClient.sendTransaction({ to, value });
  const rc = await publicClient.waitForTransactionReceipt({ hash });
  const bal = await publicClient.getBalance({ address: to });
  console.log(`${role} ${to}: sent ${amt} ETH (tx ${hash}, gasUsed ${rc.gasUsed}) -> balance ${formatEther(bal)} ETH`);
  logEvent('fund-gas', 'transfer', { role, to, amountEth: amt, tx: hash, gasUsed: rc.gasUsed.toString(), chainId });
}
console.log(`deployer balance after: ${formatEther(await publicClient.getBalance({ address: deployer }))} ETH`);
