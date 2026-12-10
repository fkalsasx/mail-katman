# Changelog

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
