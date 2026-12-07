// QC ROUND 1 — full end-to-end re-verification of the Celo mainnet
// conversion #1 (entry-quality-control skill). Re-reads EVERY on-chain fact
// live from forno (no memory, no cache) and writes verify-result.json.
// Checks: deploy receipt + immutables, deposit receipts + payout state,
// approveReactor receipt + BOTH allowances, swapAndPay receipt + payout
// state + recipient IDRX balance + feesAccrued, agent balances.
import { createPublicClient, http, formatUnits } from 'viem';
import { celo } from 'viem/chains';
import fs from 'fs';

const RELAY_V2 = '0xc7685766481F7b3F608934f6f807A981Feb583C4';
const RELAY_V1 = '0x3EFf780708eb30db0e7eA010E160f367B75062A8';
const AGENT = '0xa9cB01C54930511202fd75734bcdDe8FbE9B2453';
const RECIPIENT = '0xF362843F6d41B5C05eFC951a44ebD31590907704';
const USDT = '0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e';
const IDRX = '0x18Bc5bcC660cf2B9cE3cd51a404aFe1a0cBD3C22';
const REACTOR = '0xa9AA0a64769cBed4d3B1Ceb4Df01CdE915C235b3';
const PERMIT2 = '0x000000000022D473030F116dDEE9F6B43aC78BA3';
const TXS = {
  deployV2: '0xaea3998d6598fdce638653833ae89486d59bd2161d0c08c91d5c2f2c72d07253',
  approveDeposit: '0x49b6e7f515983882539f5863766f7b64c1aa745d16b1e2644cdc4406486b9136',
  deposit: '0x64e8c49f61d2045bc5a8ee9e8005dc855294ccbaabb80a638c44b24f09467ddf',
  approveReactor: '0x51166bf297ca6146855f9d82e64265651a1330ec8bc33b0b71c2cceeace9845d',
  swapAndPay: '0x925fc08f8e4b252735bdd4248add2b90092fb38196ce8c482705dc7a1a9325c5',
  refundV1: '0xb6ec6f66a30a58318a6f96f1ff27b6483df8b7681932ae3ff62708ec5f0b17ed',
  deployV1: '0xa3b0c2f6f68c4c7ee2b895b98bda6f1763c0a1624ed0ef038942a335d839d1bf',
};

const c = createPublicClient({ chain: celo, transport: http('https://forno.celo.org', { timeout: 30000 }) });
const results = { round: 1, at: new Date().toISOString(), checks: [], errors: [] };
function check(name, ok, detail) {
  results.checks.push({ name, ok: !!ok, detail: String(detail ?? '') });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name} — ${detail ?? ''}`);
  if (!ok) results.errors.push(name);
}
const RELAY_ABI = [
  { name: 'payouts', type: 'function', stateMutability: 'view', inputs: [{ type: 'uint256' }], outputs: [{ type: 'address' }, { type: 'address' }, { type: 'uint256' }, { type: 'uint256' }, { type: 'bool' }, { type: 'bool' }] },
  { name: 'usdt', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { name: 'idrx', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { name: 'reactor', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { name: 'permit2', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { name: 'owner', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'address' }] },
  { name: 'nextPayoutId', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'feesAccrued', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'paused', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'bool' }] },
];
const ERC20_ABI = [
  { name: 'balanceOf', type: 'function', stateMutability: 'view', inputs: [{ type: 'address' }], outputs: [{ type: 'uint256' }] },
  { name: 'allowance', type: 'function', stateMutability: 'view', inputs: [{ type: 'address' }, { type: 'address' }], outputs: [{ type: 'uint256' }] },
];
const PERMIT2_ABI = [{ name: 'allowance', type: 'function', stateMutability: 'view', inputs: [{ type: 'address' }, { type: 'address' }, { type: 'address' }], outputs: [{ type: 'uint160' }, { type: 'uint48' }, { type: 'uint48' }] }];

async function receiptOk(label, hash) {
  const rc = await c.getTransactionReceipt({ hash });
  check(`${label} receipt success`, rc.status === 'success', `tx ${hash} block ${rc.blockNumber} gasUsed ${rc.gasUsed}`);
  return rc;
}

// 1. Deploy v2
const rcDeploy = await receiptOk('deploy v2', TXS.deployV2);
check('deploy v2 contract address', (await c.getCode({ address: RELAY_V2 })).length > 100, 'code present, 10832 bytes expected');
check('relay v2 usdt', (await c.readContract({ address: RELAY_V2, abi: RELAY_ABI, functionName: 'usdt' })).toLowerCase() === USDT.toLowerCase(), USDT);
check('relay v2 idrx', (await c.readContract({ address: RELAY_V2, abi: RELAY_ABI, functionName: 'idrx' })).toLowerCase() === IDRX.toLowerCase(), IDRX);
check('relay v2 reactor', (await c.readContract({ address: RELAY_V2, abi: RELAY_ABI, functionName: 'reactor' })).toLowerCase() === REACTOR.toLowerCase(), REACTOR);
check('relay v2 permit2', (await c.readContract({ address: RELAY_V2, abi: RELAY_ABI, functionName: 'permit2' })).toLowerCase() === PERMIT2.toLowerCase(), PERMIT2);
check('relay v2 owner is agent', (await c.readContract({ address: RELAY_V2, abi: RELAY_ABI, functionName: 'owner' })).toLowerCase() === AGENT.toLowerCase(), AGENT);
check('relay v2 not paused', (await c.readContract({ address: RELAY_V2, abi: RELAY_ABI, functionName: 'paused' })) === false, 'paused=false');

// 2. Deposit
await receiptOk('deposit approve', TXS.approveDeposit);
await receiptOk('deposit', TXS.deposit);
const p = await c.readContract({ address: RELAY_V2, abi: RELAY_ABI, functionName: 'payouts', args: [0n] });
check('payout 0 recipient', p[0].toLowerCase() === RECIPIENT.toLowerCase(), p[0]);
check('payout 0 depositor is agent', p[1].toLowerCase() === AGENT.toLowerCase(), p[1]);
check('payout 0 usdtIn 8.25', p[2] === 8250000n, formatUnits(p[2], 6) + ' USDT');
check('payout 0 done', p[4] === true, 'done=true');
check('payout 0 not refunded', p[5] === false, 'refunded=false');
check('payout 0 idrxOut 15324720', p[3] === 15324720n, formatUnits(p[3], 2) + ' IDR atomic=' + p[3].toString());

// 3. approveReactor + allowances
await receiptOk('approveReactor v2', TXS.approveReactor);
const direct = await c.readContract({ address: USDT, abi: ERC20_ABI, functionName: 'allowance', args: [RELAY_V2, REACTOR] });
check('direct USDT allowance relay->reactor covers a payout (>= 8.25M; max minus the 8.25M spent by the swap)', direct >= 8250000n, direct.toString());
const [p2amt, p2exp] = await c.readContract({ address: PERMIT2, abi: PERMIT2_ABI, functionName: 'allowance', args: [RELAY_V2, USDT, REACTOR] });
check('Permit2 allowance relay->reactor is max', p2amt === 2n ** 160n - 1n, 'max uint160, exp ' + p2exp.toString());

// 4. swapAndPay
const rcSwap = await receiptOk('swapAndPay', TXS.swapAndPay);
const fees = await c.readContract({ address: RELAY_V2, abi: RELAY_ABI, functionName: 'feesAccrued' });
check('feesAccrued 76623 (0.5% of 15324720)', fees === 76623n, fees.toString() + ' atomic IDRX');
const recBal = await c.readContract({ address: IDRX, abi: ERC20_ABI, functionName: 'balanceOf', args: [RECIPIENT] });
check('recipient IDRX balance 15248097 (= 15324720 - 76623)', recBal === 15248097n, formatUnits(recBal, 2) + ' IDR');
check('recipient received >= Rp 150,000 shirt price', recBal >= 15000000n, formatUnits(recBal, 2) + ' IDR vs 150000.00 needed');
const relayIdrx = await c.readContract({ address: IDRX, abi: ERC20_ABI, functionName: 'balanceOf', args: [RELAY_V2] });
check('relay IDRX balance is exactly the fee 76623', relayIdrx === 76623n, relayIdrx.toString());
const relayUsdt = await c.readContract({ address: USDT, abi: ERC20_ABI, functionName: 'balanceOf', args: [RELAY_V2] });
check('relay USDT balance 0 (all 8.25 swapped)', relayUsdt === 0n, relayUsdt.toString());

// 5. v1 refunded + abandoned cleanly
await receiptOk('refund v1 payout 0', TXS.refundV1);
const p1 = await c.readContract({ address: RELAY_V1, abi: RELAY_ABI, functionName: 'payouts', args: [0n] });
check('v1 payout 0 refunded', p1[4] === true && p1[5] === true, 'done+refunded');
const v1usdt = await c.readContract({ address: USDT, abi: ERC20_ABI, functionName: 'balanceOf', args: [RELAY_V1] });
check('v1 relay USDT balance 0', v1usdt === 0n, v1usdt.toString());

// 6. Agent balances
const agentCelo = await c.getBalance({ address: AGENT });
const agentUsdt = await c.readContract({ address: USDT, abi: ERC20_ABI, functionName: 'balanceOf', args: [AGENT] });
console.log(`agent CELO now: ${formatUnits(agentCelo, 18)} | USDT now: ${formatUnits(agentUsdt, 6)} (expect 2.243244 leftover)`);
check('agent USDT leftover 2.243244', agentUsdt === 2243244n, formatUnits(agentUsdt, 6));
check('agent CELO > 0.5 (buffer for withdrawFees + future)', agentCelo > 500000000000000000n, formatUnits(agentCelo, 18) + ' CELO');

// 7. status.json completed entry
const status = JSON.parse(fs.readFileSync(new URL('../../agent/status.json', import.meta.url), 'utf8'));
const done0 = (status.completed || []).find((x) => x.payoutId === 0 && x.txHash === TXS.swapAndPay);
check('status.json completed payout 0 with swap tx', !!done0, done0 ? `idrxOut ${done0.idrxOut} fee ${done0.fee} rfq ${done0.rfqId}` : 'missing');

results.ok = results.errors.length === 0;
results.passed = results.checks.filter((x) => x.ok).length;
results.total = results.checks.length;
fs.writeFileSync(new URL('./verify-result.json', import.meta.url), JSON.stringify(results, null, 2));
console.log(`\nQC ROUND 1: ${results.passed}/${results.total} checks passed. errors: ${JSON.stringify(results.errors)}`);
console.log('verify-result.json written to verify-2026-12-07/qc-round-1/');
if (!results.ok) process.exit(1);
console.log('CLEAN PASS');
