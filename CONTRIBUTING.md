# Contributing to MailKatman

Thanks for helping make zero-AI email sorting faster and sharper!

## Quick Dev Setup

No `npm install` required — MailKatman has **zero runtime or dev dependencies**. Only Node.js (18+) is needed to run tests and build bundles.

```bash
# 1. Run all 122 tests, fuzz checks, E2E mock Apps Script tests, and 20k benchmark
node tests/run_tests.js

# 2. Rebuild dist/MailKatman_TekDosya.gs and docs/engine.js after editing src/
node scripts/build.js
```

## How to Contribute

1. **Add Domains (`src/03_Domains.gs`):** Place the lowercase root domain (never include URL paths or trailing slashes!) into the matching `DOMAIN_GROUPS` block. Make sure it isn't duplicated across groups.
2. **Add Keywords (`src/04_Patterns.gs`):** Add lowercase ASCII/Turkish-folded phrases to `RAW_KEYWORDS` with conservative weights so `Intent > Brand` overrides remain clean.
3. **Add Regression Tests (`tests/run_tests.js`):** Every bug fix or new conflict pattern must include a test case in `TEST_CASES`.
4. **Keep Zero Dependencies & Microsecond Speed:** Never add external libraries or catastrophic backtracking regexes. Run `node scripts/build.js` before committing so CI's bundle-freshness check passes.
