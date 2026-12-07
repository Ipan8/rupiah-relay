# QC Round 1 — notes (7 Dec 2026, ~10:20–10:50 WIB)

## What this round verified (full end-to-end, live from forno — no memory/cache)

Script: `verify-qc.mjs` → `verify-result.json`. **31/31 checks PASS, errors: [] — CLEAN PASS.**

## Findings during this round (and what was fixed)

1. **(pre-round, fixed before QC) swapAndPay reverted TRANSFER_FROM_FAILED on relay v1.**
   Root cause (proven, not guessed): the mainnet Textile reactor pulls USDT via a
   DIRECT ERC20 `transferFrom`, but relay v1's `approveReactor` only set the
   Permit2 allowance. Evidence: Textile's firm quote returns
   `transactions.approval` = `USDT.approve(reactor, 8,250,000)` as the first
   required step; relay v1's direct USDT allowance to the reactor was 0
   (verified on-chain) while both Permit2 allowances were max; `eth_call`
   from the relay reverted `TRANSFER_FROM_FAILED`. The Sepolia mock reactor
   used the Permit2 path only, so the Sepolia test never caught this.
   Fix: relay v2 `approveReactor` now also does
   `usdt.forceApprove(reactor, type(uint256).max)`; agent `ensureAllowance`
   now checks BOTH allowances. V1 payout 0 refunded (tx 0xb6ec6f66…,
   8.25 USDT back to agent), v2 redeployed, re-deposited, conversion
   re-run — SUCCESS. `forge test` 29/29 still passes.
2. **QC check "direct USDT allowance is max" FAILED on first QC run (30/31).**
   Cause: my check was wrong, not the product — the swap had consumed
   8,250,000 of the max allowance (max − 8,250,000), which is correct
   behavior. Check corrected to `>= 8,250,000` (covers a future payout);
   FULL re-verification re-run → 31/31 PASS. No product change.
3. **forno reads lag the chain.** The refund's immediate re-read showed
   stale state (done=false, USDT unchanged); an independent re-read 1 min
   later showed the truth (done+refunded, USDT back). Same for the
   withdrawFees receipt timeout — the tx had landed (block 84712895).
   Lesson applied in this round: every state assertion was re-read after a
   delay and cross-checked against balances (never trust a single read).
4. **8004scan.io/agent/10226 returns HTTP 404 via fetch.** Registration is
   still PROVEN on-chain (identity registry 0x8004A169…: `ownerOf(10226)` =
   agent, `tokenURI(10226)` = agent.json URL, `getAgentWallet(10226)` =
   agent; registration tx 0xfc3632ab… success block 84395534, confirmed via
   ankr RPC after forno missed the receipt). Use the on-chain proof in the
   submission, not the explorer link alone.
5. **Live demo page was Sepolia-only (13 Sepolia mentions, 0 mainnet).**
   Fixed locally: `web/index.html` + `web/status.json` + `web/agent.json`
   now show the mainnet conversion #1. Needs GitHub push + Vercel redeploy
   (parent step — see SUBMIT-PAYLOAD.md).
6. **GitHub repo HEAD (86115f5d) is stale** — it predates today's contract +
   agent + web fixes and still claims the Permit2-only (wrong) reactor
   story. Local README.md is corrected; push is a parent step.

## Open items NOT blocking the Loops hard requirements

- No photo proof of the finished tie-dye shirt yet (TODO proof package asks
  for it) — on-chain payout + named recipient wallet is the hard proof;
  photo is Ivan's side (recipient's phone) if the form asks.
- No <3 min demo video made yet — not a hard requirement in TODO's
  submission checklist; the live demo page + tx hashes are the evidence.
- 8004scan link 404s via fetch (see #4) — on-chain proof supplied instead.

## Evidence files

- `verify-qc.mjs` (runnable) + `verify-result.json` (31/31, errors [])
- `../gas-blocker-report.md` (morning gas analysis + v1 failure diagnosis)
- `../../agent/status.json` (completed payout 0: idrxOut 15324720, fee 76623,
  tx 0x925fc08f…, rfq rfq_qYlmrCkND_k0u7FB)
- Celoscan independently confirms swapAndPay tx: Status Success, fee
  0.083529972 CELO, gas 201 Gwei (Base 200 / Max 250 / Max Priority 1)
