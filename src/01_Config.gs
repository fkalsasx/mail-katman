/**
 * MailKatman v5.0 (Superhuman Edition) — Sıfır Yapay Zekalı, 9 Katmanlı, 28 Kategorili + 7 Split Inbox + 20x Dev Hafızalı 7/24 Motor
 * Modül 01: Kullanıcı Ayarları, Superhuman Split Inbox, Remind-Me, 4-Kademeli Snooze & Inbox Zero
 */

var MK_CONFIG = {
  // Etiket dili: 'tr' ("Katman/Haber & Bülten", "Split/VIP") veya 'en' ("Layer/News & Newsletters", "Split/VIP")
  LANGUAGE: 'tr',

  // Gmail sol menüdeki ana klasör (üst etiket) adı.
  LABEL_PREFIX: 'Katman',

  // =========================================================================
  // SUPERHUMAN EDITION MODU (Split Inbox + Inbox Zero + 4-Kademe Snooze + Remind-Me!)
  // =========================================================================
  // Split Inbox: Her maili 28 detay kategorisine ek olarak 7 tertemiz Superhuman akışına ayırır:
  //   Split/VIP · Split/İnsanlar · Split/Takvim · Split/Docs & Kod · Split/Finans & Takip · Split/Bülten & Pazarlama · Split/Bildirimler
  SUPERHUMAN_SPLIT_INBOX: true,
  SPLIT_PREFIX: 'Split',

  // true yaparsan sadece 7 Superhuman Split etiketi uygulanır (28 alt klasörü gizler — ultra minimalist görünüm!).
  // false (varsayılan): Hem 7 Split Inbox hem 28 detaylı Katman etiketi birlikte çalışır!
  SUPERHUMAN_SPLITS_ONLY: false,

  // Inbox Zero Modu (true = Bülten, Promosyon, Bildirim ve Soğuk Satış maillerini Gelen Kutusundan otomatik arşivler;
  // Gelen Kutusu sadece VIP, İnsanlar, Güvenlik, Takvim, Docs/Kod ve Kritik Finans mailleriyle tertemiz kalır!)
  // Güvenli başlangıç için varsayılan false; tek tıkla açmak için superhumanModunuAc() çalıştırabilirsin!
  SUPERHUMAN_INBOX_ZERO_MODE: false,
  SUPERHUMAN_AUTO_ARCHIVE_SPLITS: ['SPLIT_NEWS', 'SPLIT_NOTIFICATIONS'],

  // VIP ve CRITICAL aciliyetli mailleri otomatik yıldızla (Superhuman Important vurgusu)
  SUPERHUMAN_STAR_VIP: true,

  // Remind-Me (Hatırlat-2Gün / Hatırlat-5Gün) süresi dolduğunda hâlâ yanıt gelmediyse
  // thread'i Gelen Kutusuna OKUNMADI uyandır + otomatik nazik takip taslağı (sıfır AI şablon) oluştur!
  REMIND_ME_ENABLED: true,
  SUPERHUMAN_AUTO_DRAFT_FOLLOWUP: true,

  // 4-Kademeli Superhuman Erteleme (Snooze) Saatleri:
  SNOOZE_ENABLED: true,
  SNOOZE_WAKE_HOUR: 8,        // Ertele-Yarın & Ertele-Haftaya (Pazartesi) uyanma saati
  SNOOZE_EVENING_HOUR: 18,    // Ertele-Akşam uyanma saati (bugün 18:00)
  SNOOZE_WEEKEND_HOUR: 10,    // Ertele-HaftaSonu uyanma saati (Cumartesi 10:00)

  // Arka plan çalışma sıklığı (dakika). Geçerli değerler: 1, 5, 10, 15, 30
  TRIGGER_INTERVAL_MINUTES: 1,

  // true yaparsan gerçek Gmail etiketlerine DOKUNMAZ, sadece loga yazar.
  DRY_RUN: false,

  // Tek tetiklemede işlenecek en fazla mail sayısı (aşanlar MK_PENDING_QUEUE ile sıfır kayıpla aktarılır).
  MAX_MESSAGES_PER_RUN: 45,

  // gecmisiTara() çağrısında tek seferde işlenecek eski yazışma sayısı.
  BACKFILL_BATCH_SIZE: 100,

  // Zaman aşımı koruyucusu (ms).
  MAX_EXECUTION_MS: 45000,

  // =========================================================================
  // %100 ERKEN ÇIKIŞ MODU (ZERO-BODY DOWNLOAD — MAKSİMUM HIZ & MİNİMUM KOTA!)
  // =========================================================================
  // true (Varsayılan): Maillerin %100'ü gövde/ek HİÇ İNDİRİLMEDEN sadece metadata + RFC başlıkları
  // + ücretsiz snippet + 20x hafıza ile çözülür! (Her mail için tek hafif RPC, sıfır ağır indirme!)
  // false yaparsan sadece çok belirsiz kalan maillerde Katman 5 tembel gövde taramasını açar.
  STRICT_EARLY_EXIT: true,

  // STRICT_EARLY_EXIT = false iken erken çıkış eşikleri:
  EARLY_EXIT_SCORE: 72,
  AMBIGUOUS_MARGIN: 18,

  // İkinci güçlü kategori varsa (ör. Steam faturası -> Fatura & Makbuz + Oyun & Medya) ikincil etiketi ekle.
  ENABLE_SECONDARY_LABEL: false,
  SECONDARY_MIN_SCORE: 55,

  // =========================================================================
  // 20x ÇİFT KATMANLI DEV HAFIZA (v4.0 — 300.000+ KAYIT KAPASİTESİ!)
  //   L1 Sıcak Hafıza : PropertiesService (54 shard, ~15.000 aktif kayıt, tek RPC <30 ms)
  //   L2 Derin Hafıza : Google Drive 16 parçalı JSON arşivi (~300.000+ kayıt, L1 taşmalarını saklar!)
  // =========================================================================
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

  // =========================================================================
  // PHISHING & GÜVENLİK KALKANI (DMARC/SPF+DKIM + Kiril Homoglif + Marka/Domain + Punycode + Ekler)
  // =========================================================================
  ENABLE_PHISHING_SHIELD: true,

  // =========================================================================
  // PARALI SERVİSLERDEN ÜSTÜN İŞ AKIŞLARI (SaneBox + Hey.com + Superhuman — 0 TL!)
  // =========================================================================
  // 1) SaneBlackHole: Bir maili "Katman/Kara Delik" etiketine at -> ömür boyu otomatik arşiv + okundu!
  BLACKHOLE_ENABLED: true,

  // 2) Auto-Snooze (Superhuman 4-Kademeli Erteleme): Akşam (18:00), Yarın (08:00), HaftaSonu (Cmt 10:00), Haftaya (Pzt 08:00)
  //    Karşı taraf erken yanıt verirse ertelemeyi otomatik iptal eder! (SNOOZE_ENABLED yukarıda tanımlı)

  // 3) Hey.com Screener: İlk kez yazan tanınmayan yabancıları "Katman/İlk Kez Yazan" kapısında tutar.
  SCREENER_ENABLED: false,

  // 4) SaneNoReplies (Yanıt Bekleyen): Gönderdiğin maile X gündür yanıt gelmediyse işaretler, yanıt gelince siler!
  FOLLOW_UP_ENABLED: false,
  FOLLOW_UP_MIN_DAYS: 3,
  FOLLOW_UP_MAX_DAYS: 14,

  // 5) Paper Trail / Ek Dosya Merkezi: Önemli PDF/Office/Bilet eki içeren maillere "Katman/Ek Dosyalı" ekler.
  TAG_IMPORTANT_ATTACHMENTS: false,

  // 6) Eski OTP / Promosyon / Soğuk Satış Otomatik Temizliği (Varsayılan KAPALI — güvenli başlangıç)
  AUTO_CLEANUP_ENABLED: false,
  AUTO_CLEANUP_RULES: {
    SECURITY_OTP:  { olderThanHours: 24, archive: true, markRead: true },
    PROMOTIONS:    { olderThanDays: 14,  archive: true, markRead: true },
    COLD_OUTREACH: { olderThanDays: 7,   archive: true, markRead: true }
  },

  // 7) Zengin HTML Günlük Özet (Kargo takip / PNR / Fatura tutarı çıkarımı + Tek Tıkla Abonelikten Çık!)
  DAILY_DIGEST_ENABLED: false,
  DAILY_DIGEST_HOUR: 21,

  // 8) Google Sheets Canlı Denetim Tablosu (boş = kapalı)
  SHEETS_LOG_SPREADSHEET_ID: '',
  SHEETS_LOG_SHEET_NAME: 'MailKatmanLog',

  // =========================================================================
  // KATEGORİ BAZLI OTOMATİK AKSİYONLAR (Varsayılan: Güvenli Etiketleme, VIP/Phishing Yıldızlı)
  // =========================================================================
  CATEGORY_ACTIONS: {
    VIP_PRIORITY:      { archive: false, markRead: false, star: true  },
    PHISHING_SUSPECT:  { archive: false, markRead: false, star: true  },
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

  // =========================================================================
  // KATMAN 0: VIP, SABİTLEMELER, YOKSAYMA & GELİŞMİŞ KURAL MOTORU (O(1))
  // =========================================================================
  VIP_SENDERS: [],
  VIP_DOMAINS: [],
  PINNED_SENDERS: {},
  PINNED_DOMAINS: {},
  IGNORE_SENDERS: [],
  IGNORE_DOMAINS: [],
  CUSTOM_RULES: []
};
