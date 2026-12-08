# Security & Privacy Policy

## 100% Zero-External-Network Architecture

MailKatman is engineered so that **your emails never leave your Google account**:

- **Zero AI / Zero External APIs:** No `UrlFetchApp.fetch()` calls exist anywhere in the codebase. No telemetry, no analytics, no third-party servers.
- **Google Apps Script Native Execution:** Runs strictly inside your own Google Apps Script project under your own Google account permissions.
- **Browser Playground (`docs/index.html`):** Runs 100% in client-side RAM; dragged `.eml` files are parsed locally and never uploaded.

## Phishing Shield Threat Model (`PHISHING_SUSPECT`)

The deterministic Phishing Shield is an **early-warning triage layer**, not a replacement for enterprise email security gateways:

- **What it detects:** `dmarc=fail`, combined `spf=fail + dkim=fail`, IDN punycode homograph domains (`xn--`), display-name impersonation of 26 protected brands from unauthorized domains, zero-width / soft-hyphen keyword obfuscation, RFC 2047 encoded spoofing, and dangerous executable attachments (`.exe`, `.js`, `.vbs`, `.scr`, `.iso`, `.bat`, `.ps1`, etc.).
- **False-positive protection:** Legitimate forwarded newsletters that fail SPF alone while passing DKIM/DMARC are **not** flagged.
- **Cryptographic priority:** Even if a previously replied contact's address is spoofed with `dmarc=fail` or carries an `.exe` attachment, the Phishing Shield still flags it.

## Reporting a Vulnerability

If you discover a bypass, regex denial-of-service (ReDoS), or security issue, please open a private security advisory on GitHub or report it without publishing real user PII.
