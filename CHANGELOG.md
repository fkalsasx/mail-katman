# Changelog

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
