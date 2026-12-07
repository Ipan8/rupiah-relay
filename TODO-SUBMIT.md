# TODO — Registrasi & Submission (Rupiah Relay)

## Registrasi (langkah Ivan — belum dilakukan)

- [x] Buat repo GitHub publik `rupiah-relay` (dibuat Suneo via browser 21 Nov 21:25, https://github.com/Ipan8/rupiah-relay)
- [x] Push scaffold ini ke repo (21 Nov 21:35, commit 986c1bb1, 20 file, via push_files bulk)
- [x] Daftar di https://www.loops.house/agents-open-for-business
      (nama proyek, repo publik, handle Telegram) → catat **attribution tag** di sini:
      Tag: `celo_e8a3571fc9bd` ✅ (diterima 21 Nov 21:40 WIB, enrolment Step 1 selesai; sign-in via GitHub Ipan8 — Ivan pilih sendiri)
      (Tag sudah dipasang di kode agent 21 Nov 21:44 — `.env.example` + README + DESIGN diperbarui; push ke repo menyusul.)
- [ ] Follow @Celo + @CeloDevs di X (HP Ivan)
- [x] Tentukan penerima IDRX pertama (di luar tim): Landoo Tie-Dye (brand), 0xF362843F6d41B5C05eFC951a44ebD31590907704 — 1 kaos Rp 150.000, payout #1 DONE 7 Des
      Nama: `______________________`  Alamat: `______________________`
- [x] Danai wallet agent `0xa9cB01C54930511202fd75734bcdDe8FbE9B2453` (Celo mainnet): 10,593244 USDT dari Ivan 7 Des 09:16 (tx 0xa3a1903d…) + 2,06 CELO (swap Ubeswap 0,1 USDT → ~1,93 CELO) — saldo agent pasca-konversi: 0,85 CELO + 2,243244 USDT + 76.623 atomic IDRX
      5 CELO + 25 USD₮ — keputusan uang Ivan
- [x] Verifikasi varian USDT yang masuk = USD₮ `0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e` (10,593244 USDT diterima 7 Des 09:16, tx 0xa3a1903d…)
- [ ] Gabung Telegram grup hackathon t.me/celoagenthackathons (opsional, info + office hours)

## Build (Suneo)

- [x] Pasang attribution tag di kode agent (21 Nov — via `@celo/attribution-tags`
      `withAttribution`; tag Loops resmi `celo_e8a3571fc9bd` dari `ATTRIBUTION_TAG`, fallback `codeFromRepo` hanya kalau env kosong)
- [x] Registrasi ERC-8004 agent (3 Des 2026 ~18:10 WIB — agentId **10226**, tx 0xfc3632ab38aa726053ae94122a26c8bee31947b5329fc504bace30dfdcbbbd89, block 84395534; gas ~0.036 CELO dari faucet resmi 0.25 CELO) → catat ID + link 8004scan
      ERC-8004 ID: `10226`
      Link: https://8004scan.io/agent/10226
      Prep SELESAI 21 Nov: signatures exact dari repo publik erc-8004 (ABI di `research/`),
      `agent-registration.json` + draft `agent/src/register-8004.js`.
      Registrasi = `register(agentURI)` DARI wallet agent (bukan dari relay).
- [x] Integrasi Textile RFQ API v2 (21 Nov — preview live terverifikasi:
      10 USDT → 18.378.002 atomic IDRX; agent v1 lengkap: preview → firm RFQ
      (taker = relay, TakerControl EIP-712 + EIP-1271) → approveReactor →
      swapAndPay → status.json; `--dry-run` + preview-only teruji jalan)
- [x] Deploy RupiahRelay.sol ke Celo Sepolia → test end-to-end (faucet gratis) — DONE 24 Nov 2026, relay 0x7eF98a8914B6b9771B3746065a94c54F29D46610, bukti agent/sepolia-proof.json
- [x] Deploy ke Celo mainnet (7 Des 2026) → alamat kontrak: `0xc7685766481F7b3F608934f6f807A981Feb583C4`, tx 0xaea3998d6598fdce638653833ae89486d59bd2161d0c08c91d5c2f2c72d07253, block 84712664 (relay v2; v1 0x3EFf… refunded — direct-approval fix)
- [x] Konversi #1 USD₮ → IDRX → payout ke penerima (7 Des 2026) → deposit 0x64e8c49f…, swapAndPay 0x925fc08f8e4b252735bdd4248add2b90092fb38196ce8c482705dc7a1a9325c5 (block 84712742), 8.25 USDT → 15.324.720 IDRX, penerima terima Rp 152.480,97; withdrawFees 0xe29b1d88… (block 84712895, 76.623 IDRX). QC 31/31 PASS.
- [ ] Konversi #2–#3 (repeat use) → tx hash: `______________________`
- [ ] Bukti kerja (proof package — lihat README): foto kaos tie-dye (proses + jadi)
      di `proof/` + konfirmasi penerima + hubungan keluarga diungkap di README
- [x] Halaman status live (web/) + README final — DIUPDATE 7 Des (mainnet): web/index.html + web/status.json + web/agent.json + README.md; MASIH BUTUH: push GitHub + redeploy Vercel (lihat SUBMIT-PAYLOAD.md §5)
- [ ] Video demo <3 menit
- [x] Tanggapi AskBots review ronde 1 — SELESAI 28 Nov 08:58 (demo live + README + homepage + balas issue #1); ronde 2 (4 Des) masih terbuka — GitHub issue di repo

## Submission (sebelum Sen 7 Des 2026, 16:00 WIB)

- [x] Deskripsi + masalah + cara kerja (dari README/DESIGN) — siap di SUBMIT-PAYLOAD.md
- [x] Link repo publik + link demo/status page — siap di SUBMIT-PAYLOAD.md (repo HEAD 86115f5d STALE — push dulu sebelum submit)
- [x] Alamat kontrak + alamat agent + ERC-8004 ID/link — siap di SUBMIT-PAYLOAD.md
- [x] Tx hash: registrasi ERC-8004, deposit, swapAndPay (≥1), payout IDRX, withdrawFees — semua di SUBMIT-PAYLOAD.md
- [x] Named user: nama + job yang diselesaikan (penerima IDRX) + bukti (bukan self-trading) — Landoo Tie-Dye, 1 kaos Rp 150.000, payout on-chain 7 Des
- [x] Bukti revenue agent: fee yang terkumpul di wallet agent — 76.623 atomic IDRX (Rp 766,23) di wallet agent, feesAccrued = 0
- [ ] Submit di Loops House → catat konfirmasi: `______________________`

## Setelah submit

- [ ] Pantau pengumuman winners Jum 11 Des 2026 (pantau-pengumuman.md)
- [ ] Kalau menang: hadiah dibayar dalam CELO ke payout wallet terdaftar
- [ ] Jalur lanjutan: Prezenti Frontier pool ($45.000, grant s.d. $15.000, apply s.d. 29 Des)
