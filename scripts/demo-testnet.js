// One-command Arbitrum Sepolia testnet end-to-end run:
//   compile -> deploy + seed -> fund agent gas -> seller server -> buyer agent
//   -> evidence transcript. Uses the default RPC (Arbitrum Sepolia 421614)
//   unless ARB_RPC is set.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const env = { ...process.env, PATH: process.env.PATH };
delete env.ARB_RPC; // force the default Arbitrum Sepolia RPC unless caller overrides below
if (process.env.DEMO_ARB_RPC) env.ARB_RPC = process.env.DEMO_ARB_RPC;

const transcript = [];
function run(cmd, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { cwd: root, env });
    let out = '';
    p.stdout.on('data', (d) => { out += d; process.stdout.write(d); });
    p.stderr.on('data', (d) => { out += d; process.stderr.write(d); });
    p.on('close', (code) => { transcript.push(`$ ${cmd} ${args.join(' ')}\n${out}`); code === 0 ? resolve(out) : reject(new Error(`${cmd} exited ${code}`)); });
  });
}
function runBg(cmd, args) {
  const p = spawn(cmd, args, { cwd: root, env });
  let out = '';
  p.stdout.on('data', (d) => { out += d; process.stdout.write(`[bg] ${d}`); });
  p.stderr.on('data', (d) => { out += d; process.stderr.write(`[bg] ${d}`); });
  p.on('close', (code) => transcript.push(`$ ${cmd} ${args.join(' ')} (background, exit ${code})\n${out}`));
  return p;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let seller;
try {
  await run('node', ['scripts/compile.js']);
  await run('node', ['scripts/deploy.js']);
  await run('node', ['scripts/fund-gas.js']);
  seller = runBg('node', ['agents/seller/server.js']);
  let healthy = false;
  for (let i = 0; i < 60; i++) {
    try { const r = await fetch('http://127.0.0.1:4021/health'); if (r.ok) { healthy = true; break; } } catch {}
    await sleep(1000);
  }
  if (!healthy) throw new Error('seller server did not become healthy');
  await run('node', ['agents/buyer/agent.js']);
  console.log('\nTESTNET DEMO COMPLETE');
} finally {
  if (seller) seller.kill();
  mkdirSync(join(root, 'evidence'), { recursive: true });
  const f = join(root, 'evidence', `testnet-demo-${new Date().toISOString().replace(/[:.]/g, '-')}.log`);
  writeFileSync(f, transcript.join('\n---\n'));
  console.log(`transcript saved: ${f}`);
}
