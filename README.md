<div align="center">

# MailKatman v3.0

**Zero-AI, 9-Layer, 28-Category Gmail Engine with SaneBox/Hey/Superhuman Workflows & 54-Shard Memory — 24/7 Free on Google Apps Script**

*No LLMs. No API fees. No servers. No external dependencies. ~7,900 emails/sec across 5 languages in pure deterministic JavaScript.*

[![Tests](https://img.shields.io/badge/Tests-147%2F147%20Passing-10b981?style=for-the-badge)](tests/run_tests.js)
[![Zero AI](https://img.shields.io/badge/AI%20%2F%20LLM-0%25%20Zero--AI-10b981?style=for-the-badge)](SECURITY.md)
[![Speed](https://img.shields.io/badge/Speed-~7%2C900%20emails%2Fsec-0ea5e9?style=for-the-badge)](#benchmarks--verification)
[![Categories](https://img.shields.io/badge/Labels-28%20Cats%20%2B%203%20Workflows-6366f1?style=for-the-badge)](#28-categories--3-workflow-labels-en--tr)
[![Memory](https://img.shields.io/badge/Sharded%20Memory-15%2C000%2B%20Records-f59e0b?style=for-the-badge)](#54-shard-memory-architecture-22-larger-in-v30)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

**[Try Live Browser Playground](https://fkalsasx.github.io/mail-katman/)** · **[60-Second Setup](#60-second-setup-247-free)** · **[Why Zero-AI?](#why-zero-ai-mailkatman-vs-paid-inbox-tools)** · **[Türkçe (README.tr.md)](README.tr.md)**

</div>

---

## Why Zero-AI? MailKatman vs. Paid Inbox Tools

Most modern inbox tools charge \$15–\$30/month and ship your private emails to third-party servers or LLMs to solve problems that RFC headers, deterministic automata, and smart local memory solve in **microseconds**.

| Feature / Metric | MailKatman v3.0 (Zero-AI) | SaneBox / Hey / Superhuman / AI Sorters |
|---|---|---|
| **Cost** | **\$0 forever** (Google Apps Script) | \$10 – \$30 / month |
| **Speed** | **~127 µs / email** (~7,900 emails/sec) | 800 – 3,000 ms / email |
| **Privacy** | **0 outbound HTTP calls** — stays 100% inside your Google account | OAuth tokens & full email bodies on vendor servers |
| **SaneBlackHole / Screener / Awaiting Reply / VIP** | **All built-in** (3 workflow labels + 28 categories) | Paid tiers only |
| **Cold B2B Sales Blocker** | **Dedicated `Cold Outreach` detector** (Calendly, 15-min calls, agency pitches) | Paid add-on or AI prompt |
| **Memory Capacity** | **54-shard FNV-1a memory (~15,000+ records)** + Google Drive JSON backup | Cloud database |
| **Phishing Shield** | `DMARC=fail`, brand & domain spoofing, punycode `xn--`, zero-width, `.exe`/`.zip`+TLD | Often absent or fooled by prompt injection |
| **Explainability** | Exact trace: `L1:FeedbackID-Newsletter (+46)`, `L4:Etiket[security] (+66)` | Black box |

---

## What's New in v3.0

- **Paid-Service Workflows Included Free:**
  - **BlackHole (`Layer/BlackHole` / `Katman/Kara Delik`):** Drag any annoying email into BlackHole once — MailKatman permanently records the sender in sharded memory and auto-archives + marks read every future email from them.
  - **Screener (`Layer/Screener` / `Katman/İlk Kez Yazan`):** Optional Hey.com-style gatekeeper quarantining unknown first-time human senders until you reply or approve them.
  - **Awaiting Reply (`Layer/Awaiting Reply` / `Katman/Yanıt Bekleyen`):** Optional SaneNoReplies tracker tagging sent emails with no response after X days, and auto-clearing the tag the moment they reply.
  - **VIP Fast-Lane (`VIP_PRIORITY`):** Starred high-priority lane (still protected by cryptographic DMARC & malware checks!).
  - **Rich HTML Evening Digest:** Styled summary with direct clickable Gmail links for phishing alerts and 1-click Unsubscribe links for the day's newsletters.
- **54-Shard Memory Engine (`09_Memory.gs` — 22× Larger!):** Stores **15,000+ records** across 6 sharded namespaces (`contacts`, `learned`, `domains`, `profiles`, `blackhole`, `screener`) with **1-RPC bulk load**, **1-RPC dirty flush**, **auto domain promotion** (after 2 corrections on a domain), **one-way broadcast cadence profiling**, and **Google Drive JSON Backup/Restore**.
- **Sharper 5-Language Discrimination (TR · EN · DE · FR · ES):**
  - **Quoted-Reply Stripping (`stripQuotedText`):** Replying to a friend who forwarded a newsletter no longer triggers false positives from old quoted `Unsubscribe` footers.
  - **Cold Outreach Blocker (`COLD_OUTREACH`):** Catches sneaky B2B sales / agency pitches pretending to be personal emails.
  - **915 O(1) Global & Turkish Domains** + **649 Aho-Corasick Patterns (7,085 nodes)** + **Bracket Tag Parser** (`[Security]`, `[Action Required]`, `[Invoice]`) + **`Feedback-ID` Header Parser** + **Lookalike Bank Domain Detector** (`garanti-bbva-destek.com`) + **Group CC (5+ recipients) Detector** + **`.zip`/`.html`/`.svg` Phishing Attachment Shield**.

---

## 9-Layer Pipeline Architecture

```mermaid
flowchart TD
    A["Incoming Gmail Message (Zero-Loss Queue + Delta Sync)"] --> L0["Layer 0: Ignore, BlackHole, VIP, Custom Rules, Pins & 54-Shard Learned Memory O(1)"]
    L0 -->|BlackHole / Pinned / Ignored| EXIT["Apply Colored Label + Workflow Action"]
    L0 --> L1["Layer 1: Phishing Shield (DMARC/SPF/DKIM, Brand & Lookalike Domain Spoof, Punycode) + Feedback-ID + RFC Headers"]
    L1 --> L2["Layer 2: 915 Domains O(1), TLD, Compound Local-Part, Group CC & Sender Cadence Profile"]
    L2 --> L3["Layer 3: Attachment & MIME Fingerprint (.exe/.html/.zip+TLD, .ics, .pkpass, invoice .pdf)"]
    L3 --> L4["Layer 4: Bracket Tags + 5-Lang O(n) Aho-Corasick (649 Patterns) + 10 Micro-Regexes + Cold Outreach"]
    L4 --> DEC{"Clear Winner? (~93% Early Exit)"}
    DEC -->|Yes — Skip Body Download!| L6["Layer 6: Conflict Resolver (VIP > Phishing > Security > Intent > Brand) + Screener Gate"]
    DEC -->|Ambiguous ~7%| L5["Layer 5: Quote-Stripped Lazy Body/HTML Fingerprint (4KB Head + Footer + Pixel/UTM/Table)"]
    L5 --> L6
    L6 --> L7["Layer 7: Apply Label, 1-RPC Shard Flush, Sheets Audit Log, HTML Digest & Lifecycle Cleanup"]
```

---

## 54-Shard Memory Architecture (22× Larger in v3.0)

Apps Script caps each `PropertiesService` key at 9 KB, but grants **500 KB total** across keys. MailKatman v3.0 shards across 54 FNV-1a buckets with 2-character compact category codes (`VP`, `PS`, `SO`, `NL`...) and reads/writes in **1 bulk RPC**:

| Namespace | Shards | Capacity | Purpose |
|---|---:|---:|---|
| `MK_M_CT_*` | 12 | ~3,500+ | Replied human contacts learned from `in:sent` |
| `MK_M_LR_*` | 10 | ~2,500+ | Manual sender corrections learned from Gmail |
| `MK_M_DM_*` | 6 | ~1,500+ | Auto-promoted corporate domain preferences (2+ corrections) |
| `MK_M_PF_*` | 16 | ~4,500+ | Sender cadence profiles `[received, replied, lastCat, day]` |
| `MK_M_BH_*` | 4 | ~1,000+ | Permanently silenced SaneBlackHole senders/domains |
| `MK_M_SC_*` | 6 | ~2,000+ | Hey.com Screener approved/blocked senders |

Backup & restore the entire memory anytime to Google Drive with `hafizaYedekle()` / `hafizaGeriYukle()`.

---

## 60-Second Setup (24/7 Free)

1. Open [script.google.com](https://script.google.com) → **New Project** (`MailKatman`).
2. Replace `Code.gs` with the entire contents of **[`dist/MailKatman_TekDosya.gs`](dist/MailKatman_TekDosya.gs)** and save (`Ctrl+S`).
3. *(Optional for English labels)* Set `LANGUAGE: 'en'` at the top of the file.
4. *(Recommended)* Left sidebar **Services (+)** → **Gmail API** → **Add**. *(Falls back automatically to `GmailApp` if skipped.)*
5. Preview safely on your last 10 inbox threads with **`ornekTestEt`**, then run **`kurulumYap`** to start 24/7.

---

## 28 Categories + 3 Workflow Labels (EN / TR)

- **Workflows:** `BlackHole` (`Kara Delik`), `Screener` (`İlk Kez Yazan`), `Awaiting Reply` (`Yanıt Bekleyen`)
- **Priority & Security:** `VIP Priority`, `Phishing Suspect`, `Security & OTP`, `Government & Official`, `Health & Medical`
- **Money & Commerce:** `Invoices & Receipts`, `Crypto & Investing`, `Finance & Banking`, `Shipping & Tracking`, `Food & Grocery`, `Shopping & Orders`
- **Travel, Work & Tech:** `Travel & Flights`, `Events & Tickets`, `Support & Tickets`, `Jobs & Career`, `Work & Meetings`, `Dev & Infrastructure`, `AI & Cloud Tools`, `Education & Courses`
- **Reading, Noise & Humans:** `Legal & Policies`, `Subscriptions`, `Cold Outreach`, `News & Newsletters`, `Promotions & Deals`, `Gaming & Streaming`, `Social & Community`, `Personal`, `Automated & System`

---

## Benchmarks & Verification

Verified locally with zero dependencies (`node tests/run_tests.js`):

```text
Classification, Conflict, Phishing, 5-Lang & Regression : 125 / 125 PASSED (0 failed)
Early-Exit Rate (Zero Body Downloads)                   : 114 / 123 (93%)
Fuzz & 160 KB Malformed HTML Resilience                 : 5 / 5 PASSED
End-to-End Mock Apps Script + 4,640-Record Shard Stress : 17 / 17 PASSED (max shard 7,098 B <= 8,200 B)
20,000-Email Throughput Benchmark (Node V8)             : 127.2 µs/email · 7,859 emails/sec
Single-File GAS Bundle (dist/MailKatman_TekDosya.gs)    : 233.8 KB (9 modules, 0 dependencies)
```

Test it right now with zero uploads in the **[Live Browser Playground](https://fkalsasx.github.io/mail-katman/)**!

## License

MIT © 2026 — See [LICENSE](LICENSE) and [SECURITY.md](SECURITY.md).
