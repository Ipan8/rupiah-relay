# Celo Rupiah Relay — GAS BLOCKER REPORT (7 Dec 2026, ~09:40 WIB)

## Status: STOPPED at deploy — gas shortfall, needs Ivan decision (0.7–1 CELO)

Per task guardrail ("If gas runs short, STOP and report — do not pull more funds
without asking") and Ivan's 09:18 order ("cek and recheck, QC oke baru submit"):
execution is STOPPED before any mainnet tx was sent. No funds moved, no tx
submitted on mainnet. All steps below are verified live.

## What IS verified and done (checked + rechecked live)

| # | Check | Result | Evidence |
|---|-------|--------|----------|
| 1 | Agent balances live (forno) | USDT 10.693244, CELO 0.17974219 | `node check-usdt-balance.mjs` 09:18 WIB; Ivan funding tx 0xa3a190…b2f5 success block 84709005 |
| 2 | Fresh Textile preview quotes | 8.25 USDT → 15,267,992 IDRX atomic = 152,679.92 IDR; 8.2 USDT → 151,754.67 IDR; 10 USDT → 185,063.45 IDR | agent preview-only runs 09:20 WIB |
| 3 | Conversion amount decided | **Sell 8.25 USDT (8,250,000 atomic)** → recipient gets ~151,916.52 IDR after 0.5% fee (763.40 IDR) — covers Rp 150,000 shirt + 1,917 IDR margin. Leftover USDT in agent wallet: 2.443244 | math from live quote |
| 4 | Contract compiles + tests | `forge build` OK (only known reentrancy-events lint warning, documented false positive); `forge test` **29/29 PASS** | 09:2x WIB |
| 5 | Attribution tag | Loops-issued `celo_e8a3571fc9bd` (agentId 10226) — MUST be set as ATTRIBUTION_TAG env at run time (preview runs derived a different tag because env was unset) | agent-registration.json |
| 6 | Recipient | "Landoo Tie-Dye", wallet 0xF362843F6d41B5C05eFC951a44ebD31590907704 | confirmed by Ivan |

## The blocker: Celo mainnet gas price is ~200 gwei (verified 4 independent ways)

1. `eth_gasPrice` (forno, live): **202.5 gwei** (block 84709994).
2. My own gas-send tx 0x4ef13f8c… (block 84708938): gasUsed 21,000, **effectiveGasPrice 202.5 gwei**, fee 0.0042525 CELO.
3. Ivan's funding tx 0xa3a190… (block 84709005): gasUsed 39,001, **effectiveGasPrice 200.001 gwei**, fee 0.0078 CELO.
4. Recent blocks 84710271–84710273: CELO-denominated txs pay effective **200.58–232 gwei**; base fee ≈ 200.5 gwei, stable for 30+ min while blocks are ~3% full → it is a **floor**, not congestion. It is NOT decaying.
5. Forge deploy attempts: default estimate 200 gwei base fee → needs 1.258 CELO (insufficient funds); explicit `--with-gas-price 25gwei` → node rejects: **"gas fee cap is below the minimum base fee"**.

Deploy gas (RupiahRelay, creation bytecode 12,317 bytes, deployed 10,694 bytes):
- Forge estimate: 3,146,325 gas → at 202.5 gwei = **0.637 CELO**
- Byte math (21,000 + code deposit + constructor): ~2.5M gas → ~0.50 CELO
- Sepolia actual (per prior notes): 1,895,355 gas → 0.384 CELO
- **Any estimate: deploy ALONE needs 0.38–0.64 CELO. Wallet has 0.1797 CELO.**

Full run cost at 202.5 gwei (worst case):
- Deploy 3,146,325 gas → 0.637 CELO
- Approve USDT→relay ~46k → 0.009 CELO
- Deposit ~120k → 0.024 CELO
- approveReactor (agent) ~46k → 0.009 CELO
- swapAndPay (agent) ~400–600k → 0.08–0.12 CELO
- **Total ≈ 0.76–0.80 CELO. Have 0.1797. Shortfall ≈ 0.58–0.62 CELO.**

## Alternatives checked and ruled out (do NOT retry these)

- **Lower gas price (25 gwei):** node rejects, "below the minimum base fee". Floor is ~200 gwei.
- **Pay gas in USDT (CIP-64 feeCurrency):** `eth_gasPrice([USDT 0x4806…])` reverts **"Currency not in the directory"** — the USDT the wallet holds is NOT a whitelisted fee currency.
- **Pay gas in native USDT (0x0e2a…, 18 dec):** it IS whitelisted (gasPrice 9,788,850,000 atomic/gas ≈ 9.79 gwei; recent blocks show CIP-64 txs paying ~9.7 gwei effective in it) — BUT the agent wallet holds ZERO of it, and acquiring it needs a swap = sending funds to a DEX = outside the planned conversion + needs CELO gas anyway. Ruled out per guardrail.
- **Optimizer to shrink the contract:** even aggressive size optimisation (~1.2M gas) still needs ~0.24 CELO for deploy alone > 0.1797, and leaves 0 CELO for the rest. Not sufficient, and it would change the audited bytecode under time pressure. Not attempted.
- **Wait for gas to drop:** base fee flat at ~200 gwei for 30+ min with near-empty blocks. No evidence it will drop before the 16:00 deadline. Monitoring is cheap (re-check eth_gasPrice), but the plan cannot depend on it.

## What Ivan must decide (ONE of these)

**Recommended: Ivan sends 1 CELO to the agent wallet 0xa9cB01C54930511202fd75734bcdDe8FbE9B2453**
(`0xa9cB01C54930511202fd75734bcdDe8FbE9B2453` — agent wallet, same address that already holds the USDT.)
- 1 CELO ≈ $0.30. Covers worst-case deploy (0.637) + all steps (~0.13) + retry buffer.
- Minimum that works: **0.7 CELO** (covers deploy 0.637 + steps only if nothing retries — tight).
- Excess CELO stays in the agent wallet for future conversions; nothing is wasted.
- Send from Ivan's phone (he holds the CELO); the agent wallet address above is copy-paste ready.

**Alternative: approve faucet code PM2M4C** — only if the faucet pays ≥0.7 CELO; amount unknown, so the direct send is more reliable.

**If Ivan says no / no reply:** the conversion cannot happen on mainnet today — deploy alone is unaffordable. Report that honestly; do NOT improvise a USDT→CELO swap (guardrail).

## Ready-to-run the moment CELO lands (all prepared, nothing executed)

1. **Deploy** (from `contracts/`):
   `PRIVATE_KEY=0x… forge script script/Deploy.s.sol --rpc-url https://forno.celo.org --broadcast --with-gas-price 250gwei --priority-gas-price 0.1gwei`
   (250 gwei cap covers the ~200.6 base fee + margin; effective will be ~200.6 gwei. Do NOT use the 5 gwei default and do NOT use 25 gwei — both proven to fail.)
   Record relay address + deploy tx hash; verify immutables (usdt/idrx/reactor/permit2/owner) on-chain.
2. **Deposit script** (prepared, `agent/deposit-mainnet.mjs`): approve relay 8,250,000 USDT → `deposit(recipient 0xF362…, 8,250,000)`. Uses live eth_gasPrice for fees. Run with `RELAY_ADDRESS=<deployed>`. Record approve tx + deposit tx + payoutId (0).
3. **Agent fee fix REQUIRED before the swap** (known defect, mainnet): `agent/src/index.js` `executePayout` hardcodes `maxFeePerGas: parseGwei('5')` — forno will reject this ("below the minimum base fee"). Fix: replace with live `eth_gasPrice` (or flat 250 gwei) before running the agent. Do NOT run the agent unpatched — it would loop-retry and fail every tick.
4. **Run agent once**: `AGENT_PRIVATE_KEY=0x… RELAY_ADDRESS=<deployed> ATTRIBUTION_TAG=celo_e8a3571fc9bd node src/index.js --once` with `agent/jobs.json` payoutId 0 queued (prepared below).
5. **Verify payout**: `payouts(0).done == true`, recipient IDRX balance +~151,917 IDR (15,191,xxx atomic), `feesAccrued` ~763 IDR. Re-check every tx receipt live.
6. **Proof package + QC round** (entry-quality-control skill) → **Loops submit** (browser step — parent agent; if Loops needs login/Turnstile, report the blocker).

## Files prepared this run

- This report: `verify-2026-12-07/gas-blocker-report.md`
- Deposit script (not run): `agent/deposit-mainnet.mjs`
- Agent job queue (not run): `agent/jobs.json` (payoutId 0, recipient 0xF362…, usdtIn 8250000)
- Gas evidence scripts: `agent/gas-check.mjs`, `agent/gas-quick.mjs`, `agent/gas-truth.mjs`, `agent/gas-blocks.mjs`, `agent/gas-usdt.mjs`, `agent/gas-fee-currencies.mjs`

## Deadline math

Now ~09:40 WIB. Deadline 16:00 WIB (~6h 20m left). Once CELO lands, steps 1–5 take ~15–30 min (mostly waiting for receipts) + QC ~30 min + Loops submit. Comfortable IF the CELO decision comes in the next ~2–3 hours. If no CELO by ~14:00, escalate: the submit window gets tight.
