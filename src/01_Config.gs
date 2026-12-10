/**
 * MailKatman v3.0 — Sıfır Yapay Zekalı, 9 Katmanlı, 28 Kategorili + Parçalı Dev Hafızalı 7/24 Gmail Motoru
 * Modül 01: Kullanıcı Ayarları, VIP/BlackHole/Screener/Yanıt-Takip ve Özel Kural Motoru
 */

var MK_CONFIG = {
  // Etiket dili: 'tr' ("Katman/Haber & Bülten") veya 'en' ("Layer/News & Newsletters")
  LANGUAGE: 'tr',

  // Gmail sol menüdeki ana klasör (üst etiket) adı.
  LABEL_PREFIX: 'Katman',

  // Arka plan çalışma sıklığı (dakika). Geçerli değerler: 1, 5, 10, 15, 30
  TRIGGER_INTERVAL_MINUTES: 1,

  // true yaparsan gerçek Gmail etiketlerine DOKUNMAZ, sadece loga yazar.
  DRY_RUN: false,

  // Tek tetiklemede işlenecek en fazla mail sayısı (aşanlar MK_PENDING_QUEUE ile sıfır kayıpla aktarılır).
  MAX_MESSAGES_PER_RUN: 45,

  // gecmisiTara() çağrısında tek seferde işlenecek eski yazışma sayısı.
  BACKFILL_BATCH_SIZE: 100,

  // Zaman aşımı koruyucusu (ms). Apps Script 6 dk limitine yaklaşmadan 45 sn'de güvenle durur.
  MAX_EXECUTION_MS: 45000,

  // İkinci güçlü kategori varsa (ör. Steam faturası -> Fatura & Makbuz + Oyun & Medya) ikincil etiketi de ekle.
  ENABLE_SECONDARY_LABEL: false,
  SECONDARY_MIN_SCORE: 55,

  // İlk katmanlarda bu skora ulaşılırsa gövde indirmeye (Katman 5) HİÇ İNİLMEZ.
  EARLY_EXIT_SCORE: 72,
  AMBIGUOUS_MARGIN: 18,

  // =========================================================================
  // PARÇALI DEV HAFIZA (v3.0 — 10.000+ KAYIT, TEK RPC OKUMA/YAZMA, SIFIR AI!)
  // =========================================================================
  LEARN_REPLIED_CONTACTS: true,
  CONTACTS_REFRESH_HOURS: 12,
  SENT_SCAN_THREADS: 250,            // İlk/periyodik taramada incelenecek Gönderilenler yazışma sayısı

  // Gmail'de elinle başka Katman/* etiketine taşıdığın göndericileri & domainleri öğrenir.
  LEARN_FROM_USER_CORRECTIONS: true,

  // Gönderici davranış profili: Aynı göndericiden X+ kez mail gelip HİÇ yanıt vermediysen
  // tek yönlü toplu yayın (One-Way Broadcast) olarak tanır.
  ENABLE_CADENCE_PROFILING: true,
  ONE_WAY_BROADCAST_THRESHOLD: 4,

  // Halihazırda bir Katman/* etiketi olan yazışmaları tekrar tarama (hız için true).
  SKIP_ALREADY_LABELED: true,

  // =========================================================================
  // PHISHING & GÜVENLİK KALKANI (DMARC/SPF+DKIM + Marka/Domain Taklidi + Punycode + Ekler)
  // =========================================================================
  ENABLE_PHISHING_SHIELD: true,

  // =========================================================================
  // PROFESYONEL SERVİS ÖZELLİKLERİ (SaneBox / Hey.com / Superhuman — 0 TL!)
  // =========================================================================
  // 1) SaneBlackHole: Bir maili "Katman/Kara Delik" etiketine sürükle -> o gönderici ömür boyu otomatik arşivlenip okundu olur!
  BLACKHOLE_ENABLED: true,

  // 2) Hey.com Screener (İlk Kez Yazan Kapısı): Tanımadığın ve daha önce yazışmadığın yabancıları
  //    doğrudan Kişisel yerine "Katman/İlk Kez Yazan" etiketine alır (yanıtlayınca otomatik onaylanır).
  SCREENER_ENABLED: false,

  // 3) SaneNoReplies (Yanıt Bekleyen Takip): Gönderdiğin maile X gündür yanıt gelmediyse
  //    otomatik "Katman/Yanıt Bekleyen" etiketi basar; yanıt gelince etiketi kaldırır!
  FOLLOW_UP_ENABLED: false,
  FOLLOW_UP_MIN_DAYS: 3,
  FOLLOW_UP_MAX_DAYS: 14,

  // 4) Eski OTP & Promosyon Otomatik Temizliği (Varsayılan KAPALI — güvenli başlangıç)
  AUTO_CLEANUP_ENABLED: false,
  AUTO_CLEANUP_RULES: {
    SECURITY_OTP:  { olderThanHours: 24, archive: true, markRead: true },
    PROMOTIONS:    { olderThanDays: 14,  archive: true, markRead: true },
    COLD_OUTREACH: { olderThanDays: 7,   archive: true, markRead: true }
  },

  // 5) Zengin HTML Günlük Özet Maili (Doğrudan Gmail linkleri + Tek Tıkla Abonelikten Çık listesi!)
  DAILY_DIGEST_ENABLED: false,
  DAILY_DIGEST_HOUR: 21,

  // 6) Google Sheets Canlı Denetim Tablosu (boş bırakırsan kapalı)
  SHEETS_LOG_SPREADSHEET_ID: '',
  SHEETS_LOG_SHEET_NAME: 'MailKatmanLog',

  // 7) Google Drive Hafıza Yedek Dosya Adı (hafizaYedekle / hafizaGeriYukle)
  DRIVE_BACKUP_FILENAME: 'MailKatman_Hafiza_Yedek.json',

  // =========================================================================
  // KATEGORİ BAZLI OTOMATİK AKSİYONLAR (Varsayılan: Sadece Etiketle, VIP/Phishing Yıldızlı)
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
    NEWS_NEWSLETTER:   { archive: false, markRead: false, star: false },
    PROMOTIONS:        { archive: false, markRead: false, star: false },
    COLD_OUTREACH:     { archive: false, markRead: false, star: false },
    GAMING_MEDIA:      { archive: false, markRead: false, star: false },
    SOCIAL:            { archive: false, markRead: false, star: false },
    PERSONAL:          { archive: false, markRead: false, star: false },
    SYSTEM_AUTO:       { archive: false, markRead: false, star: false }
  },

  // =========================================================================
  // KATMAN 0: VIP, SABİTLEMELER, YOKSAYMA & GELİŞMİŞ KURAL MOTORU (O(1))
  // =========================================================================
  // Asla kaçırmak istemediğin insanlar (anında VIP & Öncelikli + Yıldızlanır!):
  VIP_SENDERS: [
    // 'patron@sirketim.com',
    // 'aile@gmail.com'
  ],

  VIP_DOMAINS: [
    // 'en-onemli-musterim.com'
  ],

  PINNED_SENDERS: {
    // 'muhasebe@sirketim.com': 'INVOICES_RECEIPTS'
  },

  PINNED_DOMAINS: {
    // 'sirketim.com': 'WORK_MEETINGS'
  },

  IGNORE_SENDERS: [],
  IGNORE_DOMAINS: [],

  // Gelişmiş çoklu koşul kuralları:
  // Koşullar: fromContains, domainEquals, subjectContains, snippetContains, headerExists, attachmentExt
  // Aksiyonlar: category (zorunlu), archive?, markRead?, star?
  CUSTOM_RULES: [
    // { name: 'Acil Proje', subjectContains: '[ACIL]', category: 'WORK_MEETINGS', star: true }
  ]
};
