<div align="center">

# MailKatman v5.0 — Superhuman Edition

**Zero-AI Superhuman Alternative for Gmail (~17,900 emails/sec) — 7 Split Inboxes, 48 Colored Labels, 4-Tier Auto-Snooze, Remind-Me + Auto-Draft, Inbox Zero Sweep, 300k+ 20× Hybrid Memory & `Cmd+K` Live Playground — 24/7 Free on Google Apps Script**

*No LLMs. No $30/mo subscription. No servers. No external dependencies. Runs 100% inside your own Google account in 56 microseconds.*

[![Tests](https://img.shields.io/badge/Tests-420%2F420%20Passing-10b981?style=for-the-badge)](tests/run_tests.js)
[![Early Exit](https://img.shields.io/badge/Early--Exit-100%25%20Zero--Body-0ea5e9?style=for-the-badge)](#benchmarks--verification-420-check-fortress)
[![Speed](https://img.shields.io/badge/Speed-~17%2C900%20emails%2Fsec-06b6d4?style=for-the-badge)](#benchmarks--verification-420-check-fortress)
[![Memory](https://img.shields.io/badge/L1%2BL2%20Memory-300%2C000%2B%20Records-f59e0b?style=for-the-badge)](#20-hybrid-memory-architecture-300000-records)
[![Labels](https://img.shields.io/badge/Colored%20Labels-48%20Gmail%20Colors-7c3aed?style=for-the-badge)](#48-color-coded-labels-7-splits--28-categories--11-workflows)
[![Zero AI](https://img.shields.io/badge/AI%20%2F%20LLM-0%25%20Zero--AI-10b981?style=for-the-badge)](SECURITY.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

**[Try Live Superhuman `Cmd+K` Playground](https://fkalsasx.github.io/mail-katman/)** · **[60-Second Setup](#60-second-setup-247-free)** · **[vs. Superhuman / SaneBox](#mailkatman-v50-vs-superhuman--sanebox--hey)** · **[Türkçe (README.tr.md)](README.tr.md)**

</div>

---

## MailKatman v5.0 vs. Superhuman / SaneBox / Hey

| Feature / Metric | MailKatman v5.0 (Superhuman Edition) | Superhuman / SaneBox / Hey / AI Sorters |
|---|---|---|
| **Cost** | **Free forever** (Google Apps Script) | $10–$36 / month per inbox |
| **Split Inbox** | **7 Colored Split Inboxes** (`VIP`, `People`, `Calendar`, `Docs & Code`, `Finance & Orders`, `News & Marketing`, `Notifications`) + Gmail Multiple Inboxes Setup Card | Superhuman $30/mo |
| **Auto-Snooze** | **4-Tier Calendar Snooze** (`Evening 18:00`, `Tomorrow 08:00`, `Weekend Sat 10:00`, `Next Mon 08:00`) + **Auto-Cancel on Early Reply** | Superhuman / SaneBox |
| **Remind Me if No Reply** | **`Remind-2Days` / `Remind-5Days`** → silently cancels if replied, OR wakes to Inbox as `UNREAD` + `Follow-up Due` + **Zero-AI Auto-Draft Follow-up** | Superhuman $30/mo |
| **Inbox Zero & Unsub** | **Auto-Archive Noise Splits + `inboxZeroTemizle()` Sweep + `abonelikRaporu()` RFC 8058 1-Click Unsubscribe Radar** | Superhuman $30/mo |
| **Sender Dossier** | **Zero-AI Relationship Dossier** (`VIP`, `INNER_CIRCLE`, `KNOWN_CONTACT`, `FIRST_TIME_HUMAN`, `COLD_OUTREACH`, `THREAT`) from 300k+ memory | Paid sidebar |
| **Speed & Privacy** | **55.6 µs/email (~17,900 emails/sec)** · **0% body downloads** · **0 outbound HTTP calls (`UrlFetchApp`)** | 800–3,000 ms · inbox shipped to vendor/LLM cloud |
| **Color-Coded Labels** | **All 48 Gmail labels colored & auto-patched** (`renkleriGuncelle()`) | Limited or gray |
| **Memory Capacity** | **300,000+ records** (L1 56-Shard Hot + L2 16-Bucket Drive Cold Archive) | Vendor cloud DB |
| **Phishing Shield** | `DMARC=fail`, **Cyrillic/Greek homoglyphs** (`Gаrаnti`), lookalike domains, punycode `xn--`, zero-width, `.exe`/`.zip`+TLD | Often bypassed by prompt injection / homoglyphs |
| **Verification** | **420/420 automated tests**, `429` auto-requeue, write-ahead timers, zero-loss queue | Proprietary black box |

---

## What's New in v5.0 — Superhuman Edition

1. **7 Colored Superhuman Split Inboxes + 1-Click `superhumanModunuAc()`:**
   - Every email routes to both its surgical 28-category label AND its clean Superhuman Split (`Split/VIP`, `Split/People`, `Split/Calendar`, `Split/Docs & Code`, `Split/Finance & Orders`, `Split/News & Marketing`, `Split/Notifications`) — or toggle `SUPERHUMAN_SPLITS_ONLY: true` for an ultra-minimal 7-tab view.
   - Turn on `SUPERHUMAN_INBOX_ZERO_MODE: true` to auto-archive `News & Marketing` and `Notifications` out of Primary Inbox while starring `Split/VIP`.
   - Running **`superhumanModunuAc()`** sets up all **48 colored labels**, installs 24/7 triggers, and emails you a **Superhuman Gmail Setup Card** with copy-paste queries for Gmail **Multiple Inboxes** + keyboard shortcuts (`j/k`, `e`, `l`, `s`, `r`, `g+i`).
2. **4-Tier Calendar Auto-Snooze + Smart Reply Auto-Cancel:**
   - `Snooze-Evening` (today `18:00`), `Snooze-Tomorrow` (tomorrow `08:00`), `Snooze-Weekend` (upcoming Saturday `10:00`), `Snooze-NextWeek` (upcoming Monday `08:00`) — checked every 10 minutes with write-ahead persistence.
   - If the sender replies early while snoozed, MailKatman **automatically strips the Snooze label and cancels the timer** in O(1) memory!
3. **Remind Me if No Reply (`Remind-2Days` / `Remind-5Days`) + Zero-AI Auto-Draft Follow-up:**
   - Label any sent thread `Remind-2Days` or `Remind-5Days` → archived cleanly out of sight.
   - If they reply before the deadline: **silently cancelled** (zero noise).
   - If still no reply: wakes back to Inbox as `UNREAD`, adds red **`Follow-up Due`**, and drops a ready-to-send polite follow-up **draft reply** (only if no draft already exists)!
4. **Inbox Zero Sweep (`inboxZeroTemizle()`) & 1-Click Unsubscribe Radar (`abonelikRaporu()`):**
   - **Sweep:** Safely archives expired OTPs (>24h), old read newsletters/notifications (>3d), old promos (>7d), and cold outreach (>3d) without ever deleting anything.
   - **Unsubscribe Radar:** Groups your noisiest senders by frequency with exact `List-Unsubscribe` links and **RFC 8058 1-Click** badges.
5. **Interactive Superhuman `Cmd+K` Live Playground (`docs/index.html`):**
   - Full Split Inbox tabs, **`Cmd+K` / `Ctrl+K` Command Palette**, keyboard triage (`j`/`k` navigate, `e` archive + Inbox Zero screen, `h` snooze, `r` remind, `u` unsubscribe, `z` undo), Sender Relationship Dossier, and local `.eml` drag-and-drop!

---

## 20× Hybrid Memory Architecture (300,000+ Records)

```mermaid
flowchart LR
    M["Incoming Email"] --> L1["L1 Hot Memory: 56 PropertiesService Shards (~15k active · 1 RPC)"]
    L1 -->|Hit < 0.05 ms| RET["Instant O(1) Dossier / Contacts / BlackHole / Snooze / Remind-Me"]
    L1 -->|L1 Miss| L2["L2 Deep Archive: 16 Google Drive JSON Buckets (300,000+ records)"]
    L2 -->|Read-Through Promotion| L1
    L1 -->|Shard > 7.6 KB Spill| L2
```

---

## 60-Second Setup (24/7 Free)

1. Open [script.google.com](https://script.google.com) → **New Project** (`MailKatman`).
2. Replace `Code.gs` with the entire contents of **[`dist/MailKatman_TekDosya.gs`](dist/MailKatman_TekDosya.gs)** and save (`Ctrl+S`).
3. *(Optional for English labels)* Set `LANGUAGE: 'en'` at the top of the file.
4. *(Recommended for all 48 Colored Labels & Delta Sync)* Left sidebar **Services (+)** → **Gmail API** → **Add**.
5. Run **`superhumanModunuAc`** for 1-click Superhuman setup (48 colored labels + 24/7 triggers + Gmail Multiple Inboxes Setup Card emailed to you)! *(Upgrading? Run **`renkleriGuncelle`** once to patch all 48 colors!)*

---

## 48 Color-Coded Labels (7 Splits + 28 Categories + 11 Workflows)

- **2 Colored Parents:** `Layer` (`Katman`) · `Split`
- **7 Superhuman Split Inboxes:** `Split/VIP`, `Split/People`, `Split/Calendar`, `Split/Docs & Code`, `Split/Finance & Orders`, `Split/News & Marketing`, `Split/Notifications`
- **11 Colored Workflows:** `BlackHole`, `Screener`, `Awaiting Reply`, `Follow-up Due`, `Remind-2Days`, `Remind-5Days`, `Snooze-Evening`, `Snooze-Tomorrow`, `Snooze-Weekend`, `Snooze-NextWeek`, `Has Attachments`
- **28 Colored Categories:** `VIP Priority`, `Phishing Suspect`, `Security & OTP`, `Government & Official`, `Health & Medical`, `Invoices & Receipts`, `Crypto & Investing`, `Finance & Banking`, `Shipping & Tracking`, `Food & Grocery`, `Travel & Flights`, `Events & Tickets`, `Shopping & Orders`, `Support & Tickets`, `Jobs & Career`, `Work & Meetings`, `Dev & Infrastructure`, `AI & Cloud Tools`, `Education & Courses`, `Legal & Policies`, `Subscriptions`, `Cold Outreach`, `News & Newsletters`, `Promotions & Deals`, `Gaming & Streaming`, `Social & Community`, `Personal`, `Automated & System`

---

## Benchmarks & Verification (420-Check Fortress)

Verified locally with zero dependencies (`node tests/run_tests.js`):

```text
Total Automated Assertions              : 420 / 420 PASSED (0 failed)
Zero-Body Early-Exit Rate               : 96 / 96 (100%)
Engine Knowledge Base                   : 28 categories + 7 Splits + 11 workflows (48 colored labels) · 915 domains · 649 patterns (7,085 AC nodes)
20x L1+L2 Memory Stress Test            : 30,000 records lossless (max L1 shard 7,340 B <= 8,200 B)
30,000-Email Throughput Benchmark (V8)  : 55.6 µs/email · 17,977 emails/sec (Zero AI)
Single-File GAS Bundle                  : 289.0 KB (9 modules, 0 dependencies)
```

Try **`Cmd+K`** and **`j / k / e / h`** right now in the **[Live Superhuman Playground](https://fkalsasx.github.io/mail-katman/)**!

## License

MIT © 2026 — See [LICENSE](LICENSE) and [SECURITY.md](SECURITY.md).
