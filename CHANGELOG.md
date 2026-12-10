# Changelog

## v5.1.0 — Practical Simplicity Presets & Round-6 Deep Bug Audit (12 Critical Production Fixes)
- **Zero-Clutter 1-Line `PRESET` Selector (`src/01_Config.gs`):**
  - **`PRESET: 'SUPERHUMAN'`** *(New Clean Default!)*: Creates ONLY **15 crisp colored labels** in Gmail sidebar (7 Split Inboxes + Red Phishing Alert + 5 daily actions: `Snooze-Evening`, `Snooze-Tomorrow`, `Remind-2Days`, `Follow-up Due`, `BlackHole`) while running the full 28-category 9-layer engine invisibly under the hood!
  - **`PRESET: 'INBOX_ZERO'`**: Same clean 15 labels + auto-archives `News & Marketing` & `Notifications` out of Primary Inbox.
  - **`PRESET: 'PRO'`**: Full 48-label power-user mode (28 sub-categories + 7 Splits + 11 workflows).
  - Added 1-word top-of-menu entry points: **`baslat()`**, **`testEt()`**, **`supur()`**.
- **12 Round-6 Production Bug Fixes:**
  1. **Phishing Isolation:** `PHISHING_SUSPECT` no longer maps to `SPLIT_VIP`, never gets VIP-starred, and ALWAYS keeps its bright-red `Phishing Suspect` label even in Simple / Splits-Only mode.
  2. **Clean VIP Starring:** `SUPERHUMAN_STAR_VIP` only auto-stars `VIP_PRIORITY` (never stars 2FA/OTP codes or phishing!).
  3. **Homoglyph False-Positive Elimination:** `hasMixedScriptHomoglyph()` now checks mixed scripts **per word** instead of whole-string — eliminating false positives on `"β-release"`, `"Δ latency"`, and `"Привет Alex"` while adding **RFC 2047 Base64 decoding** (`=?UTF-8?B?...?=`) to catch encoded Cyrillic spoofs!
  4. **Transient `429`/`5xx` Timer Protection:** `processSnoozeWorkflow()` and `processRemindMeWorkflow()` preserve scheduled timers on transient `429`/`5xx` errors instead of deleting them.
  5. **Incoming-Email Remind-Me Fix:** Tagging an unanswered incoming email with `Remind-2Days` no longer falsely cancels as "already replied" when due.
  6. **Simple-Mode Sweep & Unsubscribe Radar:** `sweepInboxZero()` and `scanUnsubscribeRadar()` now match both `Split/*` and `Katman/*` labels.
  7. **Fallback Worker & Stale Cache Parity:** `applyDecisionFallback()` and `runFallbackWorker()` now clear stale Snooze/Remind/Awaiting labels; `applyDecisionApi()` refreshes `removeLabelIds` on stale-cache retry; cache keys include active `PRESET` & `LANGUAGE`; `processSnoozeWorkflow()` never pushes already-scheduled wake times forward on retries.
- **Calm Superhuman Live Playground (`docs/index.html`):** Decluttered 2-pane Superhuman layout, dedicated red `🛡️ Phishing` pill, 1-click Copy on OTP/PNR/Tracking/Amount chips, browser TR/EN auto-detect, and collapsible drawers for `.eml` testing & technical trace.

## v5.0.0 — Superhuman Edition (7 Split Inboxes, 48 Colored Labels, 4-Tier Snooze, Remind-Me + Auto-Draft, Sweep, Unsub Radar & `Cmd+K` Playground)
- **7 Superhuman Colored Split Inboxes (`Split/*`) + 1-Click `superhumanModunuAc()`:** Every email routes to its clean Split (`Split/VIP`, `Split/People`, `Split/Calendar`, `Split/Docs & Code`, `Split/Finance & Orders`, `Split/News & Marketing`, `Split/Notifications`) alongside 28 categories (or toggle `SUPERHUMAN_SPLITS_ONLY: true`). `superhumanModunuAc()` sets up all **48 colored Gmail labels**, 24/7 triggers, and emails a copy-paste **Gmail Multiple Inboxes & Keyboard Shortcuts Setup Card**.
- **Superhuman Inbox Zero Mode (`SUPERHUMAN_INBOX_ZERO_MODE` + `inboxZeroTemizle()` Sweep):** Optional auto-archiving of `SPLIT_NEWS` & `SPLIT_NOTIFICATIONS` + VIP auto-starring + 1-click Sweep for expired OTPs (>24h), old read newsletters/notifications, promos, and cold outreach.
- **4-Tier Calendar Auto-Snooze + Reply Auto-Cancel:** `Snooze-Evening` (18:00), `Snooze-Tomorrow` (08:00), `Snooze-Weekend` (Sat 10:00), and `Snooze-NextWeek` (Mon 08:00) checked every 10 minutes — AND incoming replies automatically strip active Snooze/Remind labels & clear timers in O(1) memory!
- **Remind Me if No Reply (`Remind-2Days` / `Remind-5Days`) + Zero-AI Auto-Draft Follow-up (`hatirlatmaIsle()`):** Silently cancels if the recipient replies early; otherwise wakes to Inbox as `UNREAD` with red `Follow-up Due` and creates a ready-to-send polite follow-up reply draft (without duplicating existing drafts).
- **Superhuman Unsubscribe Radar (`abonelikRaporu()`) & Sender Relationship Dossier:** Groups noisiest bulk senders by count with exact `List-Unsubscribe` + **RFC 8058 1-Click** badges; every decision includes a zero-AI `relationship` (`VIP`, `INNER_CIRCLE`, `KNOWN_CONTACT`, `FIRST_TIME_HUMAN`, `COLD_OUTREACH`, `THREAT`) and `senderDossier` backed by **56 L1 shards + 16 L2 Drive buckets (~300k+ capacity)**.
- **Interactive Superhuman `Cmd+K` Live Playground (`docs/index.html`):** Full Split Inbox tabs, **`Cmd+K`/`Ctrl+K` Command Palette**, keyboard triage (`j`/`k`/`e`/`h`/`r`/`u`/`z`), Inbox Zero screen, Sender Dossier, and local `.eml` inspection.
- **420-Check Test Fortress:** Expanded to **420/420 passing (0 failed)** at **~17,900 emails/sec (55.6 µs/email)** with **100% zero-body early exit**.

## v4.0.0 — 20× L1+L2 Hybrid Memory (300k+), 100% Early Exit, Guaranteed Label Colors, Auto-Snooze & 361-Check Fortress
- **20× Larger 2-Tier Hybrid Memory (`09_Memory.gs`):** Combines **L1 Hot Memory** (`PropertiesService`, 54 shards, ~15,000 active records, 1 RPC) with **L2 Deep Cold Archive** (16 Google Drive JSON buckets, **300,000+ records**!). Evicted L1 entries automatically spill to L2 (zero data loss) and transparently read-through promote back on lookup. Stress-tested with **30,000 live records**!
- **Guaranteed Live Color Sync (`renkleriGuncelle()` + 35 Colored Labels):** Parent folder (`Katman` / `Layer`), all 28 categories, and all 6 workflow labels now carry official Gmail palette colors — AND existing colorless labels are automatically patched via `Gmail.Users.Labels.patch()`.
- **100% Zero-Body Early-Exit Mode (`STRICT_EARLY_EXIT: true`):** Resolves **100% of emails** purely from metadata, RFC headers, free snippet, and L1+L2 memory without ever downloading full email bodies — hitting **~17,500 emails/sec (57.2 µs/email)**!
- **Paid-Service Killer Additions:**
  - **Auto-Snooze (`Ertele-Yarın` / `Ertele-Haftaya`):** Write-ahead persisted Snooze workflow that archives snoozed threads and wakes them back into Inbox as UNREAD right at 08:00.
  - **Paper Trail Attachment Hub (`Katman/Ek Dosyalı` / `Layer/Has Attachments`):** Cross-tags `.pdf`/`.docx`/`.xlsx`/`.ics`/`.pkpass` emails automatically.
  - **Zero-AI Structured Extraction + Urgency + Confidence:** Extracts actual `OTP`, `PNR`, `Tracking`, and `Amount` values plus `urgency` (`CRITICAL`–`LOW`) and `confidence` (`50–100%`) in microseconds.
- **Round-5 Production Reliability Audit Fixes:**
  - **Cyrillic & Greek Homoglyph Phishing Defense:** Catches `"Gаrаnti BBVA"`, `"PаyPаl"`, `"Αkbank"` mixed-script spoofing.
  - **429 / 5xx Rate-Limit Re-Queue Retry:** Transient Gmail API failures re-queue remaining emails cleanly instead of dropping them.
  - **`AWAITING_REPLY` Auto-Clear** on incoming replies even when `SKIP_ALREADY_LABELED` skips re-classifying.
  - **HTML-only body fallback** when `plainBody` is empty + L0 `confidence`/`urgency`/`extracted` completeness.
- **361-Check Test Fortress:** 361/361 passing (0 failed) including 30,000-record L1+L2 spill stress test and 30,000-email benchmark.

## v3.0.0 — Commercial-Grade Triage Workflows, 22× Sharded Memory & 5-Language Engine
- **22× Larger Sharded Memory (`src/09_Memory.gs`):** 54 FNV-1a shards across 6 namespaces (`contacts`, `learned`, `domains`, `profiles`, `blackhole`, `screener`) storing **15,000+ records** within Apps Script's 500 KB budget using 1-RPC bulk load (`getProperties`), 1-RPC dirty-only flush (`setProperties`), 2-char compact category codes, per-shard UTF-8 LRU eviction, auto v2.1 migration, and unlimited **Google Drive JSON Backup & Restore** (`hafizaYedekle` / `hafizaGeriYukle`).
- **SaneBox / Hey.com / Superhuman Workflows ($0 Forever):**
  - **SaneBlackHole (`Katman/Kara Delik` / `Layer/BlackHole`):** Drop any sender once to permanently silence (auto-archive + mark read) in sharded memory.
  - **Hey.com Screener (`Katman/İlk Kez Yazan` / `Layer/Screener`):** Optional gatekeeper quarantining unknown first-time senders until approved/replied.
  - **SaneNoReplies (`Katman/Yanıt Bekleyen` / `Layer/Awaiting Reply`):** Tracks sent emails awaiting reply after X days and auto-clears once replied.
  - **VIP Priority Fast-Lane (`VIP_PRIORITY`):** Starred high-priority routing (still guarded by cryptographic DMARC/malware checks!).
  - **Cold Outreach Blocker (`COLD_OUTREACH`):** Stops sneaky B2B sales / 15-min Calendly / agency pitches from polluting Personal inbox.
  - **Rich HTML Daily Digest (`gunlukOzetGonder`):** Styled evening summary with direct Gmail phishing alert links and 1-click Unsubscribe links.
- **11 Round-4 Classification & Security Blindspots Fixed:**
  - **Quoted-Reply Stripper (`stripQuotedText`):** Personal replies quoting newsletters no longer get hijacked by old `Unsubscribe` footers.
  - **Lookalike Domain Spoof Guard (`detectDomainBrandSpoof`):** Catches `garanti-bbva-destek.com`, `edevlet-iade.net`, etc. even with generic display names.
  - **5-Language Support (TR / EN / DE / FR / ES):** Expanded to **915 O(1) domains**, **649 Aho-Corasick patterns (7,085 nodes)**, full EU diacritics folding (`á/é/í/ó/ú/ñ/ä/ö/ü/ß`), and 5-language unsubscribe footers.
  - **Bracket Tag Parser** (`[Security]`, `[Action Required]`, `[Invoice]`...), **`Feedback-ID` Semantic Parser**, **Group CC/5+ Recipient Detector**, **Sender Cadence One-Way Broadcast Detector**, and **`.zip`/`.rar` + suspicious TLD & `.html`/`.svg` Phishing Attachment Shield**.
  - **Auto Domain Promotion:** 2+ sender corrections on a corporate domain auto-promote that domain in memory.
- **Test Suite:** Expanded to **147 checks** (125 classification/conflict/security/5-language tests + 5 fuzz + 17 E2E including 4,640-record 54-shard stress test).

## v2.1.0 — GitHub Showcase & Round-2 Deep Bug Audit
- **Interactive Live Playground (`docs/index.html` + `docs/engine.js`):** Zero-framework browser UI with drag-and-drop `.eml` parser, 10 tricky presets, live 8-layer decision trace, competing score bars, EN/TR switcher, and 1-click 10,000-email browser benchmark.
- **Bilingual Labels (`LANGUAGE: 'tr' | 'en'`):** Switch all 26 Gmail labels instantly between `Katman/*` (Turkish) and `Layer/*` (English).
- **11 Additional Production Bugs Fixed:**
  - `multipart/mixed` field-masked attachment fetching in Gmail API `metadata` mode (0 body bytes downloaded).
  - UTF-8 byte-accurate trimming for `PropertiesService` 9 KB limits with 2-byte Turkish characters.
  - Zero-width (`\u200B`), soft-hyphen (`\u00AD`), non-breaking space (`\u00A0`), and curly apostrophe normalization against phishing obfuscation.
  - Pure-JS RFC 2047 UTF-8 Base64 & Quoted-Printable header decoder (`=?UTF-8?B?...?=`).
  - Punycode (`xn--`) IDN homograph detection.
  - Cryptographic `DMARC=fail` & dangerous `.exe` attachment checks no longer bypassed by replied-contact memory.
  - 1-level parent subdomain lookup & replied-contact support for academic `.edu.tr` conversations.
  - O(1) exact local-part fast-path cache.
- **Open-Source Infrastructure:** GitHub Actions CI, MIT License, `SECURITY.md`, `CONTRIBUTING.md`, issue template, English `README.md` + Turkish `README.tr.md`.

## v2.0.0 — 26 Categories, 8 Layers, Phishing Shield & Zero-Loss Queue
- Expanded from 16 to **26 colored categories**, **809 O(1) domains**, **555 bilingual patterns (5,892 Aho-Corasick nodes)**, and **9 structural micro-regexes**.
- Added **Zero-AI Phishing Shield** (SPF/DKIM/DMARC + 26-brand impersonation guard), **Attachment/MIME layer**, **Zero-AI Feedback Learning** (`geriBildirimOgren`), **Custom Rules Engine**, **OTP Auto-Cleanup**, **Daily Digest**, and **Google Sheets Live Audit Log**.
- Fixed 13 production bugs including burst/timeout message loss (`MK_PENDING_QUEUE`), multi-header concatenation, `CacheService` label caching, self-email exclusion, and latest-incoming-message detection.

## v1.0.0 — Initial Release
- 6-layer, 16-category zero-AI Google Apps Script Gmail classifier with Aho-Corasick matching and Gmail API Delta Sync.
