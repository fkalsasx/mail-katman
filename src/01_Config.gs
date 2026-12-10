/**
 * MailKatman v5.1 (Practical Superhuman Edition) — Sıfır Yapay Zekalı, 7/24 Gmail Motoru
 * Modül 01: Sade Kullanıcı Ayarları (Tek Satırda Mod Seç, Tek Tıkla baslat() Çalıştır!)
 */

var MK_CONFIG = {
  // =========================================================================
  // SADECE BU 3 SATIRA BAKMAN YETERLİ!
  // =========================================================================

  // 1) HAZIR MOD SEÇ (Tek kelime!):
  //    'SUPERHUMAN' -> (ÖNERİLEN / SADE!) Sadece 15 temiz renkli etiket (7 Split + Kırmızı Phishing + 5 pratik aksiyon).
  //                    Arka planda 28 kategorilik 9 katmanlı motor tam güç çalışır, kenar çubuğun tertemiz kalır!
  //    'INBOX_ZERO' -> SUPERHUMAN ile aynı + Bülten & Bildirimleri otomatik arşive alır (Gelen Kutusu hep sıfır!).
  //    'PRO'        -> Tüm 48 renkli etiket (28 detay kategori + 7 Split + 11 iş akışı).
  PRESET: 'SUPERHUMAN',

  // 2) Etiket dili: 'tr' veya 'en'
  LANGUAGE: 'tr',

  // 3) En önemli kişiler ve şirket domainleri (her zaman Split/VIP + Yıldızlı!)
  VIP_SENDERS: [],
  VIP_DOMAINS: [],

  // =========================================================================
  // İLERİ DÜZEY AYARLAR (Dokunmana gerek yok — hepsi hazır optimize!)
  // =========================================================================
  LABEL_PREFIX: 'Katman',
  SPLIT_PREFIX: 'Split',
  SUPERHUMAN_SPLIT_INBOX: true,
  SUPERHUMAN_SPLITS_ONLY: null,       // null = PRESET belirler ('SUPERHUMAN'/'INBOX_ZERO' -> true, 'PRO' -> false)
  SUPERHUMAN_INBOX_ZERO_MODE: null,   // null = PRESET belirler ('INBOX_ZERO' -> true, diğerleri -> false)
  SUPERHUMAN_AUTO_ARCHIVE_SPLITS: ['SPLIT_NEWS', 'SPLIT_NOTIFICATIONS'],
  SUPERHUMAN_STAR_VIP: true,          // Yalnızca VIP_PRIORITY maillerini otomatik yıldızlar (OTP/Phishing yıldızlanmaz!)

  // 4-Kademeli Erteleme (Snooze) & Remind-Me + Otomatik Takip Taslağı
  SNOOZE_ENABLED: true,
  SNOOZE_WAKE_HOUR: 8,        // Ertele-Yarın & Ertele-Haftaya (Pazartesi) uyanma saati
  SNOOZE_EVENING_HOUR: 18,    // Ertele-Akşam uyanma saati (bugün 18:00)
  SNOOZE_WEEKEND_HOUR: 10,    // Ertele-HaftaSonu uyanma saati (Cumartesi 10:00)
  REMIND_ME_ENABLED: true,
  SUPERHUMAN_AUTO_DRAFT_FOLLOWUP: true,

  // Arka plan çalışma sıklığı (dakika: 1, 5, 10, 15, 30) & Kuyruk / Zaman Aşımı
  TRIGGER_INTERVAL_MINUTES: 1,
  DRY_RUN: false,
  MAX_MESSAGES_PER_RUN: 45,
  BACKFILL_BATCH_SIZE: 100,
  MAX_EXECUTION_MS: 45000,

  // %100 Sıfır-Gövde Erken Çıkış (gövde indirmeden ~18.000 mail/saniye hız!)
  STRICT_EARLY_EXIT: true,
  EARLY_EXIT_SCORE: 72,
  AMBIGUOUS_MARGIN: 18,
  ENABLE_SECONDARY_LABEL: false,
  SECONDARY_MIN_SCORE: 55,

  // 20x Çift Katmanlı Dev Hafıza (L1: 56 PropertiesService shard + L2: 16 Drive kovası = 300.000+ kayıt!)
  ENABLE_DEEP_DRIVE_MEMORY: true,
  DRIVE_DB_FOLDER_NAME: 'MailKatman_DB',
  DRIVE_BACKUP_FILENAME: 'MailKatman_Hafiza_Yedek.json',
  LEARN_REPLIED_CONTACTS: true,
  CONTACTS_REFRESH_HOURS: 12,
  SENT_SCAN_THREADS: 250,
  LEARN_FROM_USER_CORRECTIONS: true,
  ENABLE_CADENCE_PROFILING: true,
  ONE_WAY_BROADCAST_THRESHOLD: 4,
  SKIP_ALREADY_LABELED: true,

  // Güvenlik & Ek İş Akışları
  ENABLE_PHISHING_SHIELD: true,
  BLACKHOLE_ENABLED: true,
  SCREENER_ENABLED: false,
  FOLLOW_UP_ENABLED: false,
  FOLLOW_UP_MIN_DAYS: 3,
  FOLLOW_UP_MAX_DAYS: 14,
  TAG_IMPORTANT_ATTACHMENTS: false,
  AUTO_CLEANUP_ENABLED: false,
  AUTO_CLEANUP_RULES: {
    SECURITY_OTP:  { olderThanHours: 24, archive: true, markRead: true },
    PROMOTIONS:    { olderThanDays: 14,  archive: true, markRead: true },
    COLD_OUTREACH: { olderThanDays: 7,   archive: true, markRead: true }
  },
  DAILY_DIGEST_ENABLED: false,
  DAILY_DIGEST_HOUR: 21,
  SHEETS_LOG_SPREADSHEET_ID: '',
  SHEETS_LOG_SHEET_NAME: 'MailKatmanLog',

  // Kategori Bazlı Varsayılan Aksiyonlar (Güvenli: Phishing yıldızlanmaz, kırmızı uyarı etiketiyle Gelen Kutusunda durur)
  CATEGORY_ACTIONS: {
    VIP_PRIORITY:      { archive: false, markRead: false, star: true  },
    PHISHING_SUSPECT:  { archive: false, markRead: false, star: false },
    SECURITY_OTP:      { archive: false, markRead: false, star: false },
    GOVERNMENT:        { archive: false, markRead: false, star: false },
    HEALTH_MEDICAL:    { archive: false, markRead: false, star: false },
    INVOICES_RECEIPTS: { archive: false, markRead: false, star: false },
    CRYPTO_INVEST:     { archive: false, markRead: false, star: false },
    FINANCE_BANK:      { archive: false, markRead: false, star: false },
    CARGO_TRACKING:    { archive: false, markRead: false, star: false },
    FOOD_DELIVERY:     { archive: false, markRead: false, star: false },
    TRAVEL_FLIGHTS:    { archive: false, markRead: false, star: false },
    EVENTS_TICKETS:    { archive: false, markRead: false, star: false },
    SHOPPING_ORDERS:   { archive: false, markRead: false, star: false },
    SUPPORT_TICKETS:   { archive: false, markRead: false, star: false },
    JOBS_CAREER:       { archive: false, markRead: false, star: false },
    WORK_MEETINGS:     { archive: false, markRead: false, star: false },
    DEV_TECH:          { archive: false, markRead: false, star: false },
    AI_CLOUD_TOOLS:    { archive: false, markRead: false, star: false },
    EDUCATION:         { archive: false, markRead: false, star: false },
    LEGAL_POLICY:      { archive: false, markRead: false, star: false },
    SUBSCRIPTIONS:     { archive: false, markRead: false, star: false },
    COLD_OUTREACH:     { archive: false, markRead: false, star: false },
    NEWS_NEWSLETTER:   { archive: false, markRead: false, star: false },
    PROMOTIONS:        { archive: false, markRead: false, star: false },
    GAMING_MEDIA:      { archive: false, markRead: false, star: false },
    SOCIAL:            { archive: false, markRead: false, star: false },
    PERSONAL:          { archive: false, markRead: false, star: false },
    SYSTEM_AUTO:       { archive: false, markRead: false, star: false }
  },

  // Katman 0 Sabitleme & Özel Kurallar
  PINNED_SENDERS: {},
  PINNED_DOMAINS: {},
  IGNORE_SENDERS: [],
  IGNORE_DOMAINS: [],
  CUSTOM_RULES: [],

  // Dinamik PRESET çözümleyicileri (açıkça true/false verilmişse elle ayara saygı duyar!)
  isSplitsOnlyMode: function () {
    if (this.SUPERHUMAN_SPLITS_ONLY === true || this.SUPERHUMAN_SPLITS_ONLY === false) {
      return this.SUPERHUMAN_SPLITS_ONLY;
    }
    var p = String(this.PRESET || 'SUPERHUMAN').toUpperCase();
    return p === 'SUPERHUMAN' || p === 'INBOX_ZERO';
  },
  isInboxZeroMode: function () {
    if (this.SUPERHUMAN_INBOX_ZERO_MODE === true || this.SUPERHUMAN_INBOX_ZERO_MODE === false) {
      return this.SUPERHUMAN_INBOX_ZERO_MODE;
    }
    return String(this.PRESET || '').toUpperCase() === 'INBOX_ZERO';
  }
};
