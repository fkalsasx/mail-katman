/**
 * MailKatman v2.0 — Sıfır Yapay Zekalı, 8 Katmanlı, 26 Kategorili, 7/24 Gmail Motoru
 * Modül 01: Kullanıcı Ayarları, Özel Kural Motoru ve Otomasyon Politikaları
 */

var MK_CONFIG = {
  // Etiket dili: 'tr' (Türkçe: "Katman/Haber & Bülten") veya 'en' (English: "Layer/News & Newsletters")
  LANGUAGE: 'tr',

  // Gmail sol menüdeki ana klasör (üst etiket) adı.
  // Boş bırakırsan LANGUAGE'a göre otomatik 'Katman' (tr) veya 'Layer' (en) olur.
  LABEL_PREFIX: 'Katman',

  // Arka plan çalışma sıklığı (dakika). Geçerli değerler: 1, 5, 10, 15, 30
  TRIGGER_INTERVAL_MINUTES: 1,

  // true yaparsan gerçek Gmail etiketlerine DOKUNMAZ, sadece loga yazar.
  DRY_RUN: false,

  // Tek tetiklemede işlenecek en fazla mail sayısı (aşanlar kaybolmaz, kuyrukta sıradaki dakikaya aktarılır).
  MAX_MESSAGES_PER_RUN: 45,

  // gecmisiTara() çağrısında tek seferde işlenecek eski yazışma sayısı.
  BACKFILL_BATCH_SIZE: 100,

  // Zaman aşımı koruyucusu (ms). Apps Script 6 dk limitine yaklaşmadan 45 sn'de güvenle durur.
  MAX_EXECUTION_MS: 45000,

  // İkinci güçlü kategori varsa (ör. Steam faturası -> Fatura & Makbuz + Oyun & Medya) ikincil etiketi de ekle.
  ENABLE_SECONDARY_LABEL: false,
  SECONDARY_MIN_SCORE: 55,

  // İlk 4 katmanda bu skora ulaşılırsa Katman 5'e (gövde indirmeye) HİÇ İNİLMEZ.
  EARLY_EXIT_SCORE: 72,
  AMBIGUOUS_MARGIN: 18,

  // =========================================================================
  // SIFIR-AI ÖĞRENME & KİŞİSEL HAFIZA (Deterministik Hash Tabloları)
  // =========================================================================
  // Gönderilenler (Sent) klasöründen daha önce yanıt verdiğin gerçek kişileri öğrenir.
  LEARN_REPLIED_CONTACTS: true,
  CONTACTS_REFRESH_HOURS: 24,
  MAX_STORED_CONTACTS: 250,

  // Gmail'de elinle başka bir Katman/* etiketine taşıdığın göndericileri deterministik olarak öğrenir.
  // Böylece bir dahaki sefere Katman 0'da O(1) hızla hep senin seçtiğin kategoriye gider!
  LEARN_FROM_USER_CORRECTIONS: true,
  MAX_LEARNED_SENDERS: 200,

  // Halihazırda bir Katman/* etiketi olan yazışmaları tekrar tarama (hız için true).
  SKIP_ALREADY_LABELED: true,

  // =========================================================================
  // PHISHING & GÜVENLİK KALKANI (Sıfır AI — SPF/DKIM/DMARC + Marka Taklidi)
  // =========================================================================
  ENABLE_PHISHING_SHIELD: true,

  // =========================================================================
  // OPSİYONEL OTOMASYONLAR (Varsayılan KAPALI — Güvenli Başlangıç)
  // =========================================================================
  // Eski OTP/doğrulama kodlarını ve promosyonları belirli süre sonra otomatik arşivle/okundu yap.
  AUTO_CLEANUP_ENABLED: false,
  AUTO_CLEANUP_RULES: {
    SECURITY_OTP: { olderThanHours: 24, archive: true, markRead: true },
    PROMOTIONS:   { olderThanDays: 14,  archive: true, markRead: true }
  },

  // Günlük özet raporu maili (ör. her akşam 21:00'de kendi adresine günün kategori dökümünü yollar).
  DAILY_DIGEST_ENABLED: false,
  DAILY_DIGEST_HOUR: 21,

  // Google Sheets canlı denetim tablosu (boş bırakırsan kapalıdır; bir E-Tablo ID'si verirsen
  // işlenen her maili Tarih | Gönderen | Konu | Kategori | Skor | Katman | Sebep | Çıkış Linki olarak yazar).
  SHEETS_LOG_SPREADSHEET_ID: '',
  SHEETS_LOG_SHEET_NAME: 'MailKatmanLog',

  // =========================================================================
  // KATEGORİ BAZLI OTOMATİK AKSİYONLAR (Varsayılan: Sadece Etiketle)
  // =========================================================================
  CATEGORY_ACTIONS: {
    PERSONAL:          { archive: false, markRead: false, star: false },
    SECURITY_OTP:      { archive: false, markRead: false, star: false },
    PHISHING_SUSPECT:  { archive: false, markRead: false, star: true  },
    GOVERNMENT:        { archive: false, markRead: false, star: false },
    HEALTH_MEDICAL:    { archive: false, markRead: false, star: false },
    FINANCE_BANK:      { archive: false, markRead: false, star: false },
    INVOICES_RECEIPTS: { archive: false, markRead: false, star: false },
    CRYPTO_INVEST:     { archive: false, markRead: false, star: false },
    CARGO_TRACKING:    { archive: false, markRead: false, star: false },
    SHOPPING_ORDERS:   { archive: false, markRead: false, star: false },
    FOOD_DELIVERY:     { archive: false, markRead: false, star: false },
    TRAVEL_FLIGHTS:    { archive: false, markRead: false, star: false },
    EVENTS_TICKETS:    { archive: false, markRead: false, star: false },
    WORK_MEETINGS:     { archive: false, markRead: false, star: false },
    JOBS_CAREER:       { archive: false, markRead: false, star: false },
    DEV_TECH:          { archive: false, markRead: false, star: false },
    AI_CLOUD_TOOLS:    { archive: false, markRead: false, star: false },
    EDUCATION:         { archive: false, markRead: false, star: false },
    SUPPORT_TICKETS:   { archive: false, markRead: false, star: false },
    LEGAL_POLICY:      { archive: false, markRead: false, star: false },
    SUBSCRIPTIONS:     { archive: false, markRead: false, star: false },
    NEWS_NEWSLETTER:   { archive: false, markRead: false, star: false },
    PROMOTIONS:        { archive: false, markRead: false, star: false },
    GAMING_MEDIA:      { archive: false, markRead: false, star: false },
    SOCIAL:            { archive: false, markRead: false, star: false },
    SYSTEM_AUTO:       { archive: false, markRead: false, star: false }
  },

  // =========================================================================
  // KATMAN 0: KİŞİSEL SABİTLEMELER & GELİŞMİŞ KURAL MOTORU (O(1))
  // =========================================================================
  // Büyük/küçük harf duyarsızdır.
  PINNED_SENDERS: {
    // 'anne@gmail.com': 'PERSONAL',
    // 'muhasebe@sirketim.com': 'INVOICES_RECEIPTS'
  },

  PINNED_DOMAINS: {
    // 'sirketim.com': 'WORK_MEETINGS'
  },

  IGNORE_SENDERS: [
    // 'dokunma@ornek.com'
  ],

  IGNORE_DOMAINS: [
    // 'yoksay.com'
  ],

  // Gelişmiş çoklu koşul kuralları (tüm verilen alanlar VE mantığıyla kontrol edilir):
  // Desteklenen koşullar: fromContains, domainEquals, subjectContains, snippetContains,
  //                       headerExists, attachmentExt
  // Aksiyonlar: category (zorunlu), archive?, markRead?, star?
  CUSTOM_RULES: [
    // Örnek:
    // {
    //   name: 'Acil Proje Mailleri',
    //   subjectContains: '[ACIL]',
    //   category: 'WORK_MEETINGS',
    //   star: true
    // }
  ]
};
