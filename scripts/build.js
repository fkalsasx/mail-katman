/**
 * MailKatman v3.0 Çift Hedefli Derleyici (Sıfır Bağımlılık)
 *
 * 1) dist/MailKatman_TekDosya.gs -> Google Apps Script tek kopyala-yapıştır kurulum dosyası (9 modül)
 * 2) docs/engine.js              -> GitHub Pages Canlı Tarayıcı Playground motoru (7 modül)
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const DIST_DIR = path.join(ROOT, 'dist');
const DOCS_DIR = path.join(ROOT, 'docs');

const ENGINE_FILES = [
  '01_Config.gs',
  '02_Taxonomy.gs',
  '03_Domains.gs',
  '04_Patterns.gs',
  '05_AhoCorasick.gs',
  '09_Memory.gs',
  '06_Engine.gs'
];

const ALL_FILES = [
  ...ENGINE_FILES,
  '07_GmailAdapter.gs',
  '08_Main.gs'
];

fs.mkdirSync(DIST_DIR, { recursive: true });
fs.mkdirSync(DOCS_DIR, { recursive: true });

const gasHeader = [
  '/**',
  ' * ============================================================================',
  ' * MailKatman v5.1.0 (Practical Superhuman Edition) — Zero-AI Split Inbox Engine',
  ' * ============================================================================',
  ' * 1-Line Preset at top of file:',
  ' *   - PRESET: "SUPERHUMAN" (Default — Clean 15 colored labels: 7 Splits + Red Phishing + 5 Actions!)',
  ' *   - PRESET: "INBOX_ZERO" (Same 15 labels + auto-archives News & Notifications!)',
  ' *   - PRESET: "PRO"        (Full 48 colored labels: 28 Categories + 7 Splits + 11 Workflows)',
  ' * Setup (60 Seconds — Runs 24/7 Free on Google Servers, Zero PC/Server Needed):',
  ' *   1. Open https://script.google.com -> "New Project".',
  ' *   2. Replace Code.gs with this ENTIRE file and save (Ctrl+S).',
  ' *   3. (Recommended) Left sidebar "Services (+)" -> "Gmail API" -> "Add".',
  ' *   4. Optional: Set LANGUAGE: "en" and add your VIP_SENDERS at the top.',
  ' *   5. Run "baslat()" — done! Sets up colored labels, 24/7 triggers & emails your Setup Card!',
  ' * ============================================================================',
  ' */',
  ''
].join('\n');

const gasChunks = [gasHeader];
for (const file of ALL_FILES) {
  gasChunks.push('// ----------------------------------------------------------------------------');
  gasChunks.push('// SOURCE: ' + file);
  gasChunks.push('// ----------------------------------------------------------------------------\n');
  gasChunks.push(fs.readFileSync(path.join(SRC_DIR, file), 'utf8').trim());
  gasChunks.push('\n');
}

const gasBundle = gasChunks.join('\n');
fs.writeFileSync(path.join(DIST_DIR, 'MailKatman_TekDosya.gs'), gasBundle, 'utf8');

const webHeader = [
  '/**',
  ' * MailKatman v5.1.0 (Practical Superhuman Edition) — Browser Playground Engine Bundle',
  ' * Runs the EXACT same zero-AI 9-layer Split Inbox engine 100% locally in your browser.',
  ' */',
  '(function (root) {',
  ''
].join('\n');

const webChunks = [webHeader];
for (const file of ENGINE_FILES) {
  webChunks.push('// --- ' + file + ' ---');
  webChunks.push(fs.readFileSync(path.join(SRC_DIR, file), 'utf8').trim());
  webChunks.push('');
}
webChunks.push('  root.MailKatman = {');
webChunks.push('    CONFIG: MK_CONFIG,');
webChunks.push('    TAXONOMY: MK_TAXONOMY,');
webChunks.push('    DOMAINS: MK_DOMAINS,');
webChunks.push('    PATTERNS: MK_PATTERNS,');
webChunks.push('    AC: MK_AC,');
webChunks.push('    MEMORY: MK_MEMORY,');
webChunks.push('    ENGINE: MK_ENGINE');
webChunks.push('  };');
webChunks.push('})(typeof window !== "undefined" ? window : globalThis);');
webChunks.push('');

const webBundle = webChunks.join('\n');
fs.writeFileSync(path.join(DOCS_DIR, 'engine.js'), webBundle, 'utf8');

const gasKb = (Buffer.byteLength(gasBundle, 'utf8') / 1024).toFixed(1);
const webKb = (Buffer.byteLength(webBundle, 'utf8') / 1024).toFixed(1);
console.log(`Built dist/MailKatman_TekDosya.gs (${gasKb} KB, ${ALL_FILES.length} modules)`);
console.log(`Built docs/engine.js              (${webKb} KB, ${ENGINE_FILES.length} engine modules)`);
