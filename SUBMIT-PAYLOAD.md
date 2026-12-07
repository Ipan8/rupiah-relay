# Loops Submit Payload — Celo "Agents Open for Business" (Track 1 Stablecoin Corridors)

**Deadline: 7 Dec 2026, 16:00 WIB.** Everything below is verified on-chain
(7 Dec ~10:35 WIB, forno + ankr + celoscan). Parent = submit this via the
browser task; this file is the complete copy-paste source.

## 1. Project identity

- **Name:** Rupiah Relay
- **One-liner:** An agent that takes a client's USDT, swaps it to IDRX on
  Textile FX, and pays an Indonesian freelancer — keeping a 0.5% fee to fund
  its own gas.
- **Repo:** https://github.com/Ipan8/rupiah-relay
- **Demo (live status page):** https://rupiah-relay-ipan12.vercel.app
- **Attribution tag:** `celo_e8a3571fc9bd` (on every agent tx)
- **Track:** Track 1 — Stablecoin Corridors ($2,000: 1st $1,000 / 2nd $600 / 3rd $400)
- **ERC-8004:** agentId **10226**, registry 0x8004A169FB4a3325136EB29fA0ceB6D2e539a432
  - Registration tx: https://celoscan.io/tx/0xfc3632ab38aa726053ae94122a26c8bee31947b5329fc504bace30dfdcbbbd89
    (success, block 84395534, 3 Dec 2026)
  - `ownerOf(10226)` = `getAgentWallet(10226)` = agent wallet 0xa9cB01C54930511202fd75734bcdDe8FbE9B2453
  - `tokenURI(10226)` = https://rupiah-relay-ipan12.vercel.app/agent.json
  - ⚠️ https://8004scan.io/agent/10226 returns HTTP 404 via fetch (7 Dec
    ~10:35) — cite the on-chain registry proof above, not just that link.

## 2. The conversion (proof of a real job for a real person)

- **Recipient (named user, outside the team):** "Landoo Tie-Dye" — tie-dye
  brand (not a legal name), IDRX wallet
  `0xF362843F6d41B5C05eFC951a44ebD31590907704`
- **Job:** 1 tie-dye shirt, Rp 150,000
- **Conversion #1 (7 Dec 2026):** 8.25 USDT in → **15,324,720 atomic IDRX
  (Rp 153,247.20)** out; fee 76,623 atomic (0.5%); recipient received
  **15,248,097 atomic IDRX = Rp 152,480.97** (covers the Rp 150,000 shirt
  + Rp 2,480.97 margin).
- **RFQ:** rfq_qYlmrCkND_k0u7FB (Textile FX, buy 15,324,720, minOut 15,248,096)

## 3. Transaction hashes (Celo mainnet, all celoscan)

| Step | Hash |
|---|---|
| Deploy relay v2 | https://celoscan.io/tx/0xaea3998d6598fdce638653833ae89486d59bd2161d0c08c91d5c2f2c72d07253 (block 84712664, fee 0.492407187 CELO) |
| Approve relay USDT | https://celoscan.io/tx/0x49b6e7f515983882539f5863766f7b64c1aa745d16b1e2644cdc4406486b9136 (block 84712709) |
| Deposit 8.25 USDT (payout 0) | https://celoscan.io/tx/0x64e8c49f61d2045bc5a8ee9e8005dc855294ccbaabb80a638c44b24f09467ddf (block 84712711) |
| approveReactor | https://celoscan.io/tx/0x51166bf297ca6146855f9d82e64265651a1330ec8bc33b0b71c2cceeace9845d (block 84712740) |
| **swapAndPay (the conversion)** | https://celoscan.io/tx/0x925fc08f8e4b252735bdd4248add2b90092fb38196ce8c482705dc7a1a9325c5 (block 84712742, gas 415,572) |
| withdrawFees (76,623 IDRX) | https://celoscan.io/tx/0xe29b1d88d3f2bd7d7efdee442e48dfff8c973146cd370e3bda66e901dbeaa7b6 (block 84712895) |

- **Relay contract (v2):** https://celoscan.io/address/0xc7685766481F7b3F608934f6f807A981Feb583C4
- **Agent wallet:** https://celoscan.io/address/0xa9cB01C54930511202fd75734bcdDe8FbE9B2453
- **Revenue proof:** 76,623 atomic IDRX (Rp 766.23) now in the agent wallet
  (`feesAccrued` on the relay = 0 after withdrawal).
- **Note for the form:** relay v1 (0x3EFf780708eb30db0e7eA010E160f367B75062A8)
  is abandoned — its payout 0 was refunded after the mainnet reactor
  rejected the Permit2-only approval (`TRANSFER_FROM_FAILED`); v2 fixes it
  with a direct USDT approval to the reactor. Do not cite v1.

## 4. How it works (for the form's description fields)

Client deposits USDT into RupiahRelay (escrow, EIP-1271 TakerControl signed
by the agent). The agent previews Textile FX, takes a firm RFQ, approves the
reactor (Permit2 + direct USDT approval), and calls `swapAndPay`: the
reactor swaps USDT → IDRX and the relay pays the recipient in one
transaction, keeping a 0.5% fee that funds the agent's own gas
(self-sustaining per the brief). ERC-8004 identity (agentId 10226) and the
Loops attribution tag are on every agent transaction.

## 5. REQUIRED pre-submit steps (parent — do these BEFORE opening Loops)

1. **Push the fixed code to GitHub** (repo Ipan8/rupiah-relay, HEAD is
   86115f5d — STALE, predates today). Files changed in the workdir
   (`~/workspace/celo-agents-open-for-business/`):
   - `contracts/src/RupiahRelay.sol` (v2 fix: direct USDT approval)
   - `agent/src/index.js` (gas 250/1 gwei, pending nonces, dual allowance check)
   - `agent/deposit-mainnet.mjs`, `agent/jobs.json` (bare array), `agent/status.json`
   - `README.md` (mainnet facts; Permit2-only claim corrected)
   - `web/index.html`, `web/status.json`, `web/agent.json` (mainnet conversion #1)
   - `verify-2026-12-07/` (gas-blocker report + qc-round-1 evidence)
   - Do NOT push `agent/.env`, key files, or `~/.agent-wallets/` — secrets stay local.
2. **Redeploy the Vercel demo** (https://rupiah-relay-ipan12.vercel.app) so
   the live page shows the mainnet conversion (local `web/` is updated;
   the live site still shows Sepolia until redeployed). After deploy, open
   the page and confirm it says "CELO MAINNET" + "153,247 IDR".
3. **Loops submit via browser task** (Track 1 Stablecoin Corridors).
   If Loops needs a login / Turnstile: STOP and report exactly what is
   needed — no passwords, no bypasses. Expected login: GitHub (Ipan8) or
   the Loops enrolment account.
4. **After submit:** record the confirmation (screenshot + any reference
   number) in this workdir and report it to Ivan.

## 6. Honest gaps (do not hide these if the form asks)

- No photo of the finished shirt yet (recipient-side; on-chain payout is
  the hard proof).
- No <3 min demo video (not a hard requirement; live demo page + tx
  hashes are the evidence).
- 8004scan link 404s via fetch — on-chain registry proof supplied instead.
- Ubeswap swap (0.1 USDT → ~1.93 CELO for gas) was a funding step, not part
  of the conversion; CELO live price $0.0494, not $0.30 as old estimates said.
