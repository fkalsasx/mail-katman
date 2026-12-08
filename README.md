<div align="center">

# MailKatman

**Zero-AI, 8-Layer, 26-Category Gmail Classifier Running 24/7 for Free on Google Apps Script**

*No LLMs. No API keys. No servers. No third-party dependencies. ~7,800 emails/sec in pure deterministic JavaScript.*

[![Tests](https://img.shields.io/badge/Tests-122%2F122%20Passing-10b981?style=for-the-badge)](tests/run_tests.js)
[![Zero AI](https://img.shields.io/badge/AI%20%2F%20LLM-0%25%20Zero--AI-10b981?style=for-the-badge)](SECURITY.md)
[![Speed](https://img.shields.io/badge/Speed-~7%2C800%20emails%2Fsec-0ea5e9?style=for-the-badge)](#benchmarks--verification)
[![Categories](https://img.shields.io/badge/Categories-26%20Color--Coded-6366f1?style=for-the-badge)](#26-categories-en--tr)
[![Layers](https://img.shields.io/badge/Pipeline-8%20Layers%20%C2%B7%2093%25%20Early--Exit-f59e0b?style=for-the-badge)](#architecture-8-layers)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero-64748b?style=for-the-badge)](package.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

**[Try Live Browser Playground](https://fkalsasx.github.io/mail-katman/)** · **[60-Second Setup](#60-second-setup-247-free)** · **[Why Zero-AI?](#why-zero-ai-mailkatman-vs-llm-sorters)** · **[Turkish Docs / Türkçe (README.tr.md)](README.tr.md)**

</div>

---

## Why Zero-AI? MailKatman vs. LLM Sorters

Most modern email sorters send your private inbox to paid LLM APIs just to figure out whether an email is a newsletter, an OTP code, or a friend. Email protocols (`RFC 5322`, `RFC 2369`, `RFC 3834`, `SPF/DKIM/DMARC`, MIME structures) already tell you almost everything in **microseconds**.

| Metric | MailKatman (Zero-AI) | Typical LLM / AI Email Sorter |
|---|---|---|
| **Monthly Cost** | **$0 forever** (Google Apps Script free tier) | \$10 – \$30 / month + API tokens |
| **Speed** | **~128 µs / email** (~7,800 emails/sec) | 800 – 3,000 ms / email |
| **Privacy** | **100% inside your Google account** (0 external HTTP calls) | Full email bodies shipped to 3rd-party AI APIs |
| **Server / PC Needed** | **None** — runs 24/7 on Google's servers even with PC off | VPS, Docker host, or browser tab open |
| **Explainability** | Exact trace: `L1:List-Unsubscribe (+26)`, `L4:Konu:"otp" (+74)` | Black box / hallucinations |
| **Phishing Shield** | `DMARC=fail`, brand impersonation, punycode `xn--`, `.exe` blocks | Often fooled by prompt injection |
| **Quota Footprint** | **~93% early-exit** without downloading email bodies + Delta Sync | Downloads full bodies on every message |

---

## Key Features

- **8-Layer Early-Exit Pipeline:** Classifies ~93% of emails using metadata & RFC headers alone — never downloads bodies or attachments unless genuinely ambiguous.
- **26 Color-Coded Gmail Labels (Bilingual EN & TR):** Switch `MK_CONFIG.LANGUAGE` between `'en'` (`Layer/Security & OTP`) and `'tr'` (`Katman/Güvenlik & OTP`) with one line.
- **Zero-Dependency Aho-Corasick Automaton:** Scans **555 bilingual patterns** (5,892 trie nodes) in a **single `O(n)` pass** with Turkish/Unicode folding, HTML-entity decoding, RFC 2047 header decoding, and zero-width obfuscation stripping (`\u200B`, `\u00AD`).
- **809 O(1) Known Domains:** Global & Turkish banks, fintechs, crypto exchanges, couriers, food delivery, airlines, health portals, government domains, dev/cloud/AI tools, and newsletters.
- **Intent > Brand Conflict Resolution:**
  - Steam Guard OTP → **Security & OTP** *(not Gaming)*
  - Steam purchase receipt → **Invoices & Receipts** *(not Gaming)*
  - E-commerce 70% flash sale → **Promotions & Deals** *(not Shopping)*
  - Government courier (`pttkargo.gov.tr`) → **Shipping & Tracking** *(not Government)*
  - Government health portal (`mhrs.gov.tr`) → **Health & Medical** *(not Government)*
  - Spotify Privacy Policy update → **Legal & Policies** *(not Gaming & Streaming)*
- **Zero-AI Phishing Shield:** Catches `DMARC=fail`, `SPF+DKIM=fail`, punycode (`xn--`) homograph domains, 26-brand display-name impersonation, and dangerous `.exe`/`.js`/`.vbs` attachments — without false alarms on legitimate newsletters (`spf=fail` + `dkim=pass`).
- **Zero-Loss Delta Sync Queue:** Uses Gmail API `historyId` delta sync + persistent `MK_PENDING_QUEUE` so traffic bursts or execution timeouts never drop a single email, with automatic fallback to built-in `GmailApp`.
- **Self-Learning User Feedback (Zero AI):** Move any misclassified thread to another `Layer/*` label in Gmail; `geriBildirimOgren()` records that sender in an `O(1)` local hash map for future runs.
- **Optional Automations:** Custom multi-condition rules (`CUSTOM_RULES`), automatic archival of expired OTP codes/promos (`eskiMailleriTemizle`), daily summary email (`gunlukOzetGonder`), and a live **Google Sheets Audit Dashboard** (including extracted 1-click `List-Unsubscribe` URLs!).

---

## Architecture (8 Layers)

```mermaid
flowchart TD
    A["Incoming Gmail Message (Delta Sync + Zero-Loss Queue)"] --> L0["Layer 0: User Rules, Custom Rules & Learned Feedback O(1)"]
    L0 -->|Pinned / Ignored| EXIT["Apply Colored Label + Optional Action"]
    L0 --> L1["Layer 1: Phishing Shield (DMARC/SPF/DKIM, Brand Guard, Punycode) + RFC Headers"]
    L1 --> L2["Layer 2: 809 Domains O(1), TLD, Subdomain, Compound Local-Part & Replied Contacts"]
    L2 --> L3["Layer 3: Attachment & MIME Fingerprint (.ics, .pkpass, invoice .pdf, dangerous .exe/.js)"]
    L3 --> L4["Layer 4: Single-Pass O(n) Aho-Corasick (555 Patterns) + 9 Micro-Regexes"]
    L4 --> DEC{"Clear Winner? (~93% Early Exit)"}
    DEC -->|Yes — Skip Body Download!| L6["Layer 6: Conflict Resolver (Phishing > Security > Intent > Brand)"]
    DEC -->|Ambiguous ~7%| L5["Layer 5: Lazy Body/HTML Fingerprint (4KB Head + Footer + Pixel/UTM/Table)"]
    L5 --> L6
    L6 --> L7["Layer 7: Apply Label, Cache IDs, Log Stats / Sheets, Lifecycle Cleanup"]
```

---

## Interactive Browser Playground (Live on GitHub Pages)

Want to test MailKatman right now with zero signup? Open the **[Live Browser Playground](https://fkalsasx.github.io/mail-katman/)**:
- Drag & drop any `.eml` file (parsed **100% in browser RAM**, zero uploads)
- Test 10 tricky conflict & phishing presets with live microsecond traces
- Run a **10,000-email CPU benchmark** directly in your browser tab

---

## 60-Second Setup (24/7 Free)

1. Open [script.google.com](https://script.google.com) and click **New Project** (name it `MailKatman`).
2. Delete everything in `Code.gs`, paste the entire contents of **[`dist/MailKatman_TekDosya.gs`](dist/MailKatman_TekDosya.gs)**, and save (`Ctrl+S`).
3. *(Optional for English labels)* At the top of the file, set `LANGUAGE: 'en'`.
4. *(Recommended for Delta Sync + 26 colored labels)* In the left sidebar click **Services (+)** → **Gmail API** → **Add**. *(Works even without this via automatic `GmailApp` fallback.)*
5. Select **`ornekTestEt`** from the top dropdown and click **Run** to safely preview classifications on your latest 10 inbox threads without modifying anything.
6. Select **`kurulumYap`** and click **Run** to create all 26 colored labels, learn your replied contacts, and start the **24/7 background trigger**.

You can now close your browser and turn off your computer — MailKatman runs autonomously on Google's servers every minute.

---

## 26 Categories (EN / TR)

| English (`LANGUAGE: 'en'`) | Turkish (`LANGUAGE: 'tr'`) | Primary Zero-AI Signals |
|---|---|---|
| `Layer/Phishing Suspect` | `Katman/Şüpheli & Phishing` | `DMARC=fail`, brand spoofing, punycode `xn--`, `.exe`/`.js` attachments |
| `Layer/Security & OTP` | `Katman/Güvenlik & OTP` | 2FA/OTP codes (`G-482913`), login alerts, password resets |
| `Layer/Government & Official` | `Katman/Resmi & Devlet` | `.gov`, `.gov.tr`, `.bel.tr`, tax/legal/court/municipal notices |
| `Layer/Health & Medical` | `Katman/Sağlık & Randevu` | Hospital portals, lab results, prescriptions, MHRS/e-Nabız |
| `Layer/Invoices & Receipts` | `Katman/Fatura & Makbuz` | Invoices, receipts, Stripe/Paddle, utility/telecom bills, invoice `.pdf` |
| `Layer/Crypto & Investing` | `Katman/Kripto & Yatırım` | Exchanges, stock trades, dividends, IPOs, portfolio reports |
| `Layer/Finance & Banking` | `Katman/Banka & Hesap` | Banks, card statements, wire/EFT/FAST transfers, IBAN |
| `Layer/Shipping & Tracking` | `Katman/Kargo & Teslimat` | Couriers, shipped/out-for-delivery/delivered, tracking numbers |
| `Layer/Food & Grocery` | `Katman/Yemek & Market` | Restaurant delivery and rapid grocery platforms |
| `Layer/Travel & Flights` | `Katman/Seyahat & Ulaşım` | Airlines, PNR codes, `.pkpass` boarding passes, hotels, rides |
| `Layer/Events & Tickets` | `Katman/Etkinlik & Bilet` | Concerts, cinema, sports tickets, conferences, RSVPs |
| `Layer/Shopping & Orders` | `Katman/Sipariş & Alışveriş` | E-commerce order confirmations, returns, refunds |
| `Layer/Support & Tickets` | `Katman/Destek & Talep` | Zendesk/Freshdesk/Intercom headers, `Ticket #` / `Case #` |
| `Layer/Jobs & Career` | `Katman/Kariyer & İK` | Interview invites, ATS platforms (Greenhouse/Lever), offer letters, payroll |
| `Layer/Work & Meetings` | `Katman/İş & Toplantı` | `.ics` calendar invites, Slack/Jira/Linear/Notion/Figma |
| `Layer/Dev & Infrastructure` | `Katman/Yazılım & Dev` | `X-GitHub-*`, GitLab, CI/CD, Vercel, Cloudflare, AWS, SSL/DNS |
| `Layer/AI & Cloud Tools` | `Katman/Bulut & AI Servisleri` | OpenAI, Anthropic, Gemini, Cursor, HuggingFace, API quotas |
| `Layer/Education & Courses` | `Katman/Eğitim & Akademi` | `.edu`/`.edu.tr`, Udemy/Coursera, exams, grades, certificates |
| `Layer/Legal & Policies` | `Katman/Hukuk & Politika` | Privacy policy, Terms of Service, GDPR/KVKK updates |
| `Layer/Subscriptions` | `Katman/Abonelik & Üyelik` | Auto-renewals, trial endings, plan upgrades/cancellations |
| `Layer/News & Newsletters` | `Katman/Haber & Bülten` | `List-Unsubscribe`, Substack/Beehiiv/TLDR/Aposto, digests |
| `Layer/Promotions & Deals` | `Katman/Promosyon & İndirim` | `%` discounts, promo codes, Klaviyo, cart reminders, UTM density |
| `Layer/Gaming & Streaming` | `Katman/Oyun & Medya` | Steam, Epic, Riot, consoles, Spotify, Netflix, Disney+ |
| `Layer/Social & Community` | `Katman/Sosyal & Topluluk` | Instagram, X, YouTube, Reddit, Discord, mentions/replies |
| `Layer/Personal` | `Katman/Kişisel` | Replied contacts, clean `In-Reply-To` threads, plain human messages |
| `Layer/Automated & System` | `Katman/Otomatik & Sistem` | Uncategorized `noreply` bots and routine automated pings |

---

## Benchmarks & Verification

Verified locally with zero dependencies (`node tests/run_tests.js`):

```text
Classification, Conflict, Phishing & Regression Suite : 105 / 105 PASSED (0 failed)
Early-Exit Rate (No Body Downloaded)                  : 98 / 105 (93%)
Fuzz & 160 KB Malformed HTML Resilience               : 5 / 5 PASSED (2.15 ms worst-case)
End-to-End Mock Apps Script (Queue, Cache, Feedback)  : 12 / 12 PASSED
20,000-Email Throughput Benchmark (Node V8)           : 128.7 µs/email · 7,773 emails/sec
Single-File GAS Bundle (dist/MailKatman_TekDosya.gs)  : 188.3 KB (0 dependencies)
```

---

## Development & CLI Deploy (`clasp`)

```bash
# Run all 122 tests + fuzz suite + 20,000-email benchmark
node tests/run_tests.js

# Rebuild dist/MailKatman_TekDosya.gs and docs/engine.js
node scripts/build.js
```

Want to push directly from terminal? Copy `.clasp.json.example` to `.clasp.json`, add your Apps Script ID, and run `npx @google/clasp push`.

## License

MIT © 2026 — See [LICENSE](LICENSE) and [SECURITY.md](SECURITY.md).
