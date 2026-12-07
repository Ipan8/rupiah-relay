// Deposit for conversion #1 — PREPARED, NOT RUN (needs RELAY_ADDRESS after deploy).
// Approves the relay for 8,250,000 USDT (8.25 USDT) then deposits it for the
// recipient. Uses LIVE eth_gasPrice for fees — mainnet base fee is ~200 gwei,
// do NOT use the 5 gwei hardcoded in the agent.
// Usage: RELAY_ADDRESS=0x... node deposit-mainnet.mjs
// Safety: prints the plan, waits 10s, then sends approve + deposit. Check
// receipts before running the agent.
import { createPublicClient, createWalletClient, http, parseGwei, formatUnits } from 'viem';
import { celo } from 'viem/chains';
import { privateKeyToAccount } from 'viem/accounts';
import fs from 'fs';

const RELAY = process.env.RELAY_ADDRESS;
if (!RELAY) { console.error('RELAY_ADDRESS env required'); process.exit(1); }
const USDT = '0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e';
const RECIPIENT = '0xF362843F6d41B5C05eFC951a44ebD31590907704'; // Landoo Tie-Dye
const AMOUNT = 8250000n; // 8.25 USDT (6 decimals) — 1 shirt Rp 150,000 + 0.5% fee + buffer

const key = JSON.parse(fs.readFileSync('/home/hatch/.agent-wallets/evm.json', 'utf8')).private_key;
const account = privateKeyToAccount(key.startsWith('0x') ? key : `0x${key}`);
const publicClient = createPublicClient({ chain: celo, transport: http('https://forno.celo.org', { timeout: 30000 }) });
const walletClient = createWalletClient({ chain: celo, transport: http('https://forno.celo.org', { timeout: 30000 }), account });

const erc20 = [
  { name: 'approve', type: 'function', stateMutability: 'nonpayable', inputs: [{ type: 'address' }, { type: 'uint256' }], outputs: [{ type: 'bool' }] },
  { name: 'balanceOf', type: 'function', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint256' }] },
];
const relayAbi = [
  { name: 'deposit', type: 'function', stateMutability: 'nonpayable', inputs: [{ type: 'address', name: 'recipient' }, { type: 'uint256', name: 'usdtIn' }], outputs: [{ type: 'uint256', name: 'payoutId' }] },
  { name: 'nextPayoutId', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
];

const gasPrice = await publicClient.getGasPrice();
const maxFee = (gasPrice * 125n) / 100n; // gasPrice + 25% buffer
console.log('agent:', account.address);
console.log('relay:', RELAY, '| recipient:', RECIPIENT, '| amount USDT:', formatUnits(AMOUNT, 6));
console.log('live gasPrice:', gasPrice.toString(), 'wei =', Number(gasPrice) / 1e9, 'gwei; using maxFee', Number(maxFee) / 1e9, 'gwei');
const bal = await publicClient.readContract({ address: USDT, abi: erc20, functionName: 'balanceOf', args: [account.address] });
console.log('agent USDT balance:', formatUnits(bal, 6));
if (bal < AMOUNT) throw new Error('insufficient USDT');
const nextId = await publicClient.readContract({ address: RELAY, abi: relayAbi, functionName: 'nextPayoutId' });
console.log('nextPayoutId (this deposit will be payoutId):', nextId.toString());
console.log('waiting 10s — Ctrl-C to abort...');
await new Promise(r => setTimeout(r, 10000));

const nonceApprove = await publicClient.getTransactionCount({ address: account.address, blockTag: 'pending' });
const approveHash = await walletClient.writeContract({ address: USDT, abi: erc20, functionName: 'approve', args: [RELAY, AMOUNT], maxFeePerGas: maxFee, maxPriorityFeePerGas: parseGwei('1'), nonce: nonceApprove });
console.log('approve tx:', approveHash);
const approveRc = await publicClient.waitForTransactionReceipt({ hash: approveHash, timeout: 120000 });
console.log('approve receipt:', approveRc.status, 'block', approveRc.blockNumber.toString(), 'gasUsed', approveRc.gasUsed.toString(), 'effectiveGasPrice', approveRc.effectiveGasPrice.toString());

const nonceDeposit = await publicClient.getTransactionCount({ address: account.address, blockTag: 'pending' });
const depositHash = await walletClient.writeContract({ address: RELAY, abi: relayAbi, functionName: 'deposit', args: [RECIPIENT, AMOUNT], maxFeePerGas: maxFee, maxPriorityFeePerGas: parseGwei('1'), nonce: nonceDeposit });
console.log('deposit tx:', depositHash);
const depositRc = await publicClient.waitForTransactionReceipt({ hash: depositHash, timeout: 120000 });
console.log('deposit receipt:', depositRc.status, 'block', depositRc.blockNumber.toString(), 'gasUsed', depositRc.gasUsed.toString(), 'effectiveGasPrice', depositRc.effectiveGasPrice.toString());
console.log('DONE — payoutId:', nextId.toString());
