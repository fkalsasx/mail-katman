/**
 * ============================================================================
 * MailKatman v5.1.0 (Practical Superhuman Edition) — Zero-AI Split Inbox Engine
 * ============================================================================
 * 1-Line Preset at top of file:
 *   - PRESET: "SUPERHUMAN" (Default — Clean 15 colored labels: 7 Splits + Red Phishing + 5 Actions!)
 *   - PRESET: "INBOX_ZERO" (Same 15 labels + auto-archives News & Notifications!)
 *   - PRESET: "PRO"        (Full 48 colored labels: 28 Categories + 7 Splits + 11 Workflows)
 * Setup (60 Seconds — Runs 24/7 Free on Google Servers, Zero PC/Server Needed):
 *   1. Open https://script.google.com -> "New Project".
 *   2. Replace Code.gs with this ENTIRE file and save (Ctrl+S).
 *   3. (Recommended) Left sidebar "Services (+)" -> "Gmail API" -> "Add".
 *   4. Optional: Set LANGUAGE: "en" and add your VIP_SENDERS at the top.
 *   5. Run "baslat()" — done! Sets up colored labels, 24/7 triggers & emails your Setup Card!
 * ============================================================================
 */

// ----------------------------------------------------------------------------
// SOURCE: 01_Config.gs
// ----------------------------------------------------------------------------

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


// ----------------------------------------------------------------------------
// SOURCE: 02_Taxonomy.gs
// ----------------------------------------------------------------------------

/**
 * MailKatman v5.0 (Superhuman Edition) — Modül 02: 28 Kategori + 7 Superhuman Split Inbox + 11 İş Akışı Etiketi
 *
 * Toplam 48 resmi Gmail API renkli etiket (Üst klasörler dahil!):
 *   - 28 detaylı kategori (2 harfli kompakt kod + resmi Gmail API renk paleti + TR/EN)
 *   - 7 Superhuman Split Inbox akışı (VIP, İnsanlar, Takvim, Docs & Kod, Finans & Takip, Bülten & Pazarlama, Bildirimler)
 *   - 11 renkli iş akışı etiketi (4-Kademeli Snooze, 2x Remind-Me + Takip Gerekli, Kara Delik, Screener, Yanıt Bekleyen, Ek Dosyalı)
 */

var MK_TAXONOMY = {
  // Ana üst klasör ("Katman" / "Layer") ve Superhuman Split üst klasör ("Split") renkleri
  PARENT_COLOR: { backgroundColor: '#4986e7', textColor: '#ffffff' },
  SPLIT_PARENT_COLOR: { backgroundColor: '#653e9b', textColor: '#ffffff' },

  CATEGORIES: {
    VIP_PRIORITY: {
      id: 'VIP_PRIORITY', code: 'VP',
      label: 'VIP & Öncelikli', labelEn: 'VIP Priority',
      description: 'VIP listendeki en önemli kişi ve domainlerden gelen öncelikli mailler',
      descriptionEn: 'High-priority emails from your VIP senders and domains',
      priority: 120, minScore: 50,
      color: { backgroundColor: '#fad165', textColor: '#000000' }
    },
    PHISHING_SUSPECT: {
      id: 'PHISHING_SUSPECT', code: 'PS',
      label: 'Şüpheli & Phishing', labelEn: 'Phishing Suspect',
      description: 'DMARC/SPF+DKIM hatası, marka/domain taklidi, punycode veya tehlikeli ek uyarısı',
      descriptionEn: 'DMARC/SPF+DKIM fail, brand/domain spoofing, punycode, or dangerous attachment',
      priority: 110, minScore: 60,
      color: { backgroundColor: '#fb4c2f', textColor: '#ffffff' }
    },
    SECURITY_OTP: {
      id: 'SECURITY_OTP', code: 'SO',
      label: 'Güvenlik & OTP', labelEn: 'Security & OTP',
      description: 'Tek kullanımlık doğrulama kodları, 2FA, yeni oturum ve şifre sıfırlama',
      descriptionEn: 'One-time passcodes, 2FA login alerts, and password resets',
      priority: 100, minScore: 40,
      color: { backgroundColor: '#cc3a21', textColor: '#ffffff' }
    },
    GOVERNMENT: {
      id: 'GOVERNMENT', code: 'GV',
      label: 'Resmi & Devlet', labelEn: 'Government & Official',
      description: 'e-Devlet, UYAP, GİB, SGK, noter, belediye ve kamu kurumları',
      descriptionEn: 'Government agencies, tax notices, legal summons, and municipalities',
      priority: 94, minScore: 40,
      color: { backgroundColor: '#822111', textColor: '#ffffff' }
    },
    HEALTH_MEDICAL: {
      id: 'HEALTH_MEDICAL', code: 'HM',
      label: 'Sağlık & Randevu', labelEn: 'Health & Medical',
      description: 'MHRS, e-Nabız, hastane randevusu, tahlil sonucu, reçete ve sağlık sigortası',
      descriptionEn: 'Hospital appointments, lab results, prescriptions, and health portals',
      priority: 90, minScore: 36,
      color: { backgroundColor: '#149e60', textColor: '#ffffff' }
    },
    INVOICES_RECEIPTS: {
      id: 'INVOICES_RECEIPTS', code: 'IR',
      label: 'Fatura & Makbuz', labelEn: 'Invoices & Receipts',
      description: 'e-Arşiv/e-Fatura, ödeme makbuzları, elektrik/su/internet/GSM faturaları',
      descriptionEn: 'Invoices, payment receipts, utility bills, and tax documents',
      priority: 88, minScore: 36,
      color: { backgroundColor: '#076239', textColor: '#ffffff' }
    },
    CRYPTO_INVEST: {
      id: 'CRYPTO_INVEST', code: 'CI',
      label: 'Kripto & Yatırım', labelEn: 'Crypto & Investing',
      description: 'Borsa, hisse, halka arz, temettü, kripto borsaları ve portföy hareketleri',
      descriptionEn: 'Stock trades, dividends, crypto exchanges, and portfolio alerts',
      priority: 86, minScore: 36,
      color: { backgroundColor: '#a46a21', textColor: '#ffffff' }
    },
    FINANCE_BANK: {
      id: 'FINANCE_BANK', code: 'FB',
      label: 'Banka & Hesap', labelEn: 'Finance & Banking',
      description: 'Banka hareketleri, EFT/FAST/havale, kredi kartı ekstresi, IBAN ve bakiye',
      descriptionEn: 'Bank statements, wire transfers, card alerts, and account balances',
      priority: 84, minScore: 35,
      color: { backgroundColor: '#0b804b', textColor: '#ffffff' }
    },
    CARGO_TRACKING: {
      id: 'CARGO_TRACKING', code: 'CT',
      label: 'Kargo & Teslimat', labelEn: 'Shipping & Tracking',
      description: 'Kargoya verildi, dağıtıma çıktı, şubede, takip kodu ve teslim edildi bildirimleri',
      descriptionEn: 'Shipment tracking, out-for-delivery alerts, and parcel deliveries',
      priority: 82, minScore: 36,
      color: { backgroundColor: '#ff7537', textColor: '#ffffff' }
    },
    FOOD_DELIVERY: {
      id: 'FOOD_DELIVERY', code: 'FD',
      label: 'Yemek & Market', labelEn: 'Food & Grocery',
      description: 'Yemeksepeti, Getir, Migros Hemen, Trendyol Yemek ve hızlı market siparişleri',
      descriptionEn: 'Restaurant delivery and rapid grocery orders',
      priority: 80, minScore: 36,
      color: { backgroundColor: '#e66550', textColor: '#ffffff' }
    },
    TRAVEL_FLIGHTS: {
      id: 'TRAVEL_FLIGHTS', code: 'TF',
      label: 'Seyahat & Ulaşım', labelEn: 'Travel & Flights',
      description: 'Uçuş, PNR, biniş kartı, online check-in, otel, otobüs/tren ve Uber/taksi',
      descriptionEn: 'Flights, PNR itineraries, boarding passes, hotels, and rides',
      priority: 79, minScore: 35,
      color: { backgroundColor: '#1a764d', textColor: '#ffffff' }
    },
    EVENTS_TICKETS: {
      id: 'EVENTS_TICKETS', code: 'ET',
      label: 'Etkinlik & Bilet', labelEn: 'Events & Tickets',
      description: 'Konser, sinema, tiyatro, maç bileti, konferans, seminer ve meetup kayıtları',
      descriptionEn: 'Concerts, cinema, sports tickets, conferences, and RSVPs',
      priority: 77, minScore: 36,
      color: { backgroundColor: '#2a9c68', textColor: '#ffffff' }
    },
    SHOPPING_ORDERS: {
      id: 'SHOPPING_ORDERS', code: 'SH',
      label: 'Sipariş & Alışveriş', labelEn: 'Shopping & Orders',
      description: 'E-ticaret sipariş onayı, iptal/iade talebi ve ürün değerlendirme mailleri',
      descriptionEn: 'Order confirmations, returns, and e-commerce updates',
      priority: 75, minScore: 34,
      color: { backgroundColor: '#cf8933', textColor: '#ffffff' }
    },
    SUPPORT_TICKETS: {
      id: 'SUPPORT_TICKETS', code: 'ST',
      label: 'Destek & Talep', labelEn: 'Support & Tickets',
      description: 'Müşteri hizmetleri talep numarası, Zendesk/Freshdesk/Intercom destek yazışmaları',
      descriptionEn: 'Customer support tickets, helpdesk threads, and case updates',
      priority: 74, minScore: 36,
      color: { backgroundColor: '#4a86e8', textColor: '#ffffff' }
    },
    JOBS_CAREER: {
      id: 'JOBS_CAREER', code: 'JC',
      label: 'Kariyer & İK', labelEn: 'Jobs & Career',
      description: 'İş başvurusu, mülakat daveti, teklif mektubu, özgeçmiş ve bordro',
      descriptionEn: 'Job applications, interview invites, recruiters, and payroll',
      priority: 73, minScore: 34,
      color: { backgroundColor: '#0d3472', textColor: '#ffffff' }
    },
    WORK_MEETINGS: {
      id: 'WORK_MEETINGS', code: 'WM',
      label: 'İş & Toplantı', labelEn: 'Work & Meetings',
      description: 'Takvim davetleri (.ics), ekip araçları, kalabalık CC yazışmaları ve belge paylaşımı',
      descriptionEn: 'Calendar invites (.ics), team collaboration tools, group CC threads, and shared docs',
      priority: 71, minScore: 32,
      color: { backgroundColor: '#1c4587', textColor: '#ffffff' }
    },
    DEV_TECH: {
      id: 'DEV_TECH', code: 'DT',
      label: 'Yazılım & Dev', labelEn: 'Dev & Infrastructure',
      description: 'GitHub, GitLab, CI/CD, Vercel, Cloudflare, AWS, Docker, Sentry, domain/SSL',
      descriptionEn: 'Pull requests, CI/CD builds, cloud alerts, SSL, and developer tools',
      priority: 70, minScore: 32,
      color: { backgroundColor: '#653e9b', textColor: '#ffffff' }
    },
    AI_CLOUD_TOOLS: {
      id: 'AI_CLOUD_TOOLS', code: 'AC',
      label: 'Bulut & AI Servisleri', labelEn: 'AI & Cloud Tools',
      description: 'OpenAI, Anthropic, Gemini, Cursor, HuggingFace, API kota ve bulut araç bildirimleri',
      descriptionEn: 'AI platforms, API quotas, model updates, and cloud tooling',
      priority: 69, minScore: 34,
      color: { backgroundColor: '#41236d', textColor: '#ffffff' }
    },
    EDUCATION: {
      id: 'EDUCATION', code: 'ED',
      label: 'Eğitim & Akademi', labelEn: 'Education & Courses',
      description: 'Üniversite (.edu.tr), BTK Akademi, Udemy/Coursera, sınav/ödev/sertifika ve makaleler',
      descriptionEn: 'Universities, online courses, exams, assignments, and academic papers',
      priority: 68, minScore: 32,
      color: { backgroundColor: '#2da2bb', textColor: '#ffffff' }
    },
    LEGAL_POLICY: {
      id: 'LEGAL_POLICY', code: 'LP',
      label: 'Hukuk & Politika', labelEn: 'Legal & Policies',
      description: 'KVKK, GDPR, gizlilik politikası, kullanım koşulları ve sözleşme güncellemeleri',
      descriptionEn: 'Privacy policies, Terms of Service, GDPR/KVKK, and legal notices',
      priority: 64, minScore: 38,
      color: { backgroundColor: '#666666', textColor: '#ffffff' }
    },
    SUBSCRIPTIONS: {
      id: 'SUBSCRIPTIONS', code: 'SB',
      label: 'Abonelik & Üyelik', labelEn: 'Subscriptions',
      description: 'Üyelik yenileme, deneme süresi bitişi, plan değişikliği ve otomatik tahsilat uyarısı',
      descriptionEn: 'Membership renewals, trial endings, and plan changes',
      priority: 62, minScore: 36,
      color: { backgroundColor: '#eaa041', textColor: '#ffffff' }
    },
    COLD_OUTREACH: {
      id: 'COLD_OUTREACH', code: 'CO',
      label: 'Soğuk Satış & Teklif', labelEn: 'Cold Outreach',
      description: 'İnsan gibi görünen B2B satış, 15 dk toplantı/Calendly, SEO/ajans ve iş birliği teklifleri',
      descriptionEn: 'Unsolicited B2B sales pitches, 15-min call asks, Calendly outreach, and agency spam',
      priority: 60, minScore: 44,
      color: { backgroundColor: '#7a4706', textColor: '#ffffff' }
    },
    NEWS_NEWSLETTER: {
      id: 'NEWS_NEWSLETTER', code: 'NL',
      label: 'Haber & Bülten', labelEn: 'News & Newsletters',
      description: 'Haber siteleri, Substack/Beehiiv/Aposto/TLDR, günlük ve haftalık bültenler',
      descriptionEn: 'News outlets, Substack/Beehiiv digests, and curated newsletters',
      priority: 56, minScore: 30,
      color: { backgroundColor: '#3c78d8', textColor: '#ffffff' }
    },
    PROMOTIONS: {
      id: 'PROMOTIONS', code: 'PR',
      label: 'Promosyon & İndirim', labelEn: 'Promotions & Deals',
      description: '% indirim, kupon kodu, kampanya, sepette kalan ürün ve pazarlama teklifleri',
      descriptionEn: 'Discounts, promo codes, flash sales, and marketing offers',
      priority: 54, minScore: 30,
      color: { backgroundColor: '#e07798', textColor: '#ffffff' }
    },
    GAMING_MEDIA: {
      id: 'GAMING_MEDIA', code: 'GM',
      label: 'Oyun & Medya', labelEn: 'Gaming & Streaming',
      description: 'Steam, Epic, Riot, PlayStation, Xbox, Spotify, Netflix, Disney+, BluTV',
      descriptionEn: 'Gaming platforms, wishlists, music, and video streaming updates',
      priority: 50, minScore: 30,
      color: { backgroundColor: '#3d188e', textColor: '#ffffff' }
    },
    SOCIAL: {
      id: 'SOCIAL', code: 'SC',
      label: 'Sosyal & Topluluk', labelEn: 'Social & Community',
      description: 'Instagram, X, YouTube, Reddit, Discord, Ekşi Sözlük, yorum ve takipçi bildirimleri',
      descriptionEn: 'Social media mentions, followers, comments, and forum replies',
      priority: 48, minScore: 30,
      color: { backgroundColor: '#8e63ce', textColor: '#ffffff' }
    },
    PERSONAL: {
      id: 'PERSONAL', code: 'PE',
      label: 'Kişisel', labelEn: 'Personal',
      description: 'Gerçek insanlardan gelen doğrudan yazışmalar ve sohbet zincirleri',
      descriptionEn: 'Direct human-to-human conversations and personal threads',
      priority: 40, minScore: 22,
      color: { backgroundColor: '#16a766', textColor: '#ffffff' }
    },
    SYSTEM_AUTO: {
      id: 'SYSTEM_AUTO', code: 'SA',
      label: 'Otomatik & Sistem', labelEn: 'Automated & System',
      description: 'Diğer sınıflara girmeyen genel noreply ve otomatik sistem bildirimleri',
      descriptionEn: 'Uncategorized noreply bots and low-priority automated pings',
      priority: 10, minScore: 1,
      color: { backgroundColor: '#999999', textColor: '#ffffff' }
    }
  },

  // Superhuman tarzı 7 Renkli Split Inbox Akışı (Gmail Çoklu Gelen Kutusu / Multiple Inboxes ile birebir uyumlu!)
  SPLITS: {
    SPLIT_VIP: {
      id: 'SPLIT_VIP',
      label: 'VIP', labelEn: 'VIP',
      description: 'VIP kişiler, kritik güvenlik/OTP kodları ve acil phishing uyarıları',
      descriptionEn: 'VIP senders, critical security/OTP codes, and phishing alerts',
      color: { backgroundColor: '#fad165', textColor: '#000000' }
    },
    SPLIT_PEOPLE: {
      id: 'SPLIT_PEOPLE',
      label: 'İnsanlar', labelEn: 'People',
      description: 'Gerçek insanlardan gelen doğrudan konuşmalar, kariyer ve canlı destek',
      descriptionEn: 'Direct 1-on-1 human conversations, recruiting, and personal replies',
      color: { backgroundColor: '#16a766', textColor: '#ffffff' }
    },
    SPLIT_CALENDAR: {
      id: 'SPLIT_CALENDAR',
      label: 'Takvim', labelEn: 'Calendar',
      description: 'Toplantı davetleri (.ics), Zoom/Meet, etkinlik biletleri ve sağlık randevuları',
      descriptionEn: 'Calendar invites (.ics), Zoom/Meet, event tickets, and appointments',
      color: { backgroundColor: '#0b804b', textColor: '#ffffff' }
    },
    SPLIT_DOCS_CODE: {
      id: 'SPLIT_DOCS_CODE',
      label: 'Docs & Kod', labelEn: 'Docs & Code',
      description: 'GitHub/GitLab PR, Jira/Linear, Google Docs/Notion/Figma yorumları ve eğitim',
      descriptionEn: 'GitHub/GitLab PRs, Linear/Jira, Google Docs/Notion/Figma comments',
      color: { backgroundColor: '#4a86e8', textColor: '#ffffff' }
    },
    SPLIT_FINANCE: {
      id: 'SPLIT_FINANCE',
      label: 'Finans & Takip', labelEn: 'Finance & Orders',
      description: 'Bankalar, e-Fatura, e-Devlet, kargo takip, uçuş PNR, sipariş ve yemek',
      descriptionEn: 'Banks, invoices, government, tracking numbers, flights, and orders',
      color: { backgroundColor: '#ffad47', textColor: '#000000' }
    },
    SPLIT_NEWS: {
      id: 'SPLIT_NEWS',
      label: 'Bülten & Pazarlama', labelEn: 'News & Marketing',
      description: 'Haber bültenleri, Substack/Beehiiv, indirim kampanyaları ve abonelikler',
      descriptionEn: 'Newsletters, digests, discounts, promotions, and subscriptions',
      color: { backgroundColor: '#3c78d8', textColor: '#ffffff' }
    },
    SPLIT_NOTIFICATIONS: {
      id: 'SPLIT_NOTIFICATIONS',
      label: 'Bildirimler', labelEn: 'Notifications',
      description: 'Sosyal medya, oyun/yayın, soğuk B2B satış ve otomatik sistem bildirimleri',
      descriptionEn: 'Social media, gaming/streaming, cold outreach, and automated bots',
      color: { backgroundColor: '#8e63ce', textColor: '#ffffff' }
    }
  },

  SPLIT_IDS: [
    'SPLIT_VIP', 'SPLIT_PEOPLE', 'SPLIT_CALENDAR', 'SPLIT_DOCS_CODE',
    'SPLIT_FINANCE', 'SPLIT_NEWS', 'SPLIT_NOTIFICATIONS'
  ],

  CATEGORY_TO_SPLIT: {
    VIP_PRIORITY:      'SPLIT_VIP',
    PHISHING_SUSPECT:  null, // ROUND-6 FIX: Phishing ASLA Split/VIP içine girmez! Her zaman kırmızı Şüpheli & Phishing etiketi alır!
    SECURITY_OTP:      'SPLIT_VIP',
    PERSONAL:          'SPLIT_PEOPLE',
    JOBS_CAREER:       'SPLIT_PEOPLE',
    SUPPORT_TICKETS:   'SPLIT_PEOPLE',
    WORK_MEETINGS:     'SPLIT_CALENDAR',
    EVENTS_TICKETS:    'SPLIT_CALENDAR',
    HEALTH_MEDICAL:    'SPLIT_CALENDAR',
    DEV_TECH:          'SPLIT_DOCS_CODE',
    AI_CLOUD_TOOLS:    'SPLIT_DOCS_CODE',
    EDUCATION:         'SPLIT_DOCS_CODE',
    INVOICES_RECEIPTS: 'SPLIT_FINANCE',
    FINANCE_BANK:      'SPLIT_FINANCE',
    CRYPTO_INVEST:     'SPLIT_FINANCE',
    GOVERNMENT:        'SPLIT_FINANCE',
    CARGO_TRACKING:    'SPLIT_FINANCE',
    TRAVEL_FLIGHTS:    'SPLIT_FINANCE',
    SHOPPING_ORDERS:   'SPLIT_FINANCE',
    FOOD_DELIVERY:     'SPLIT_FINANCE',
    LEGAL_POLICY:      'SPLIT_FINANCE',
    NEWS_NEWSLETTER:   'SPLIT_NEWS',
    PROMOTIONS:        'SPLIT_NEWS',
    SUBSCRIPTIONS:     'SPLIT_NEWS',
    SOCIAL:            'SPLIT_NOTIFICATIONS',
    GAMING_MEDIA:      'SPLIT_NOTIFICATIONS',
    COLD_OUTREACH:     'SPLIT_NOTIFICATIONS',
    SYSTEM_AUTO:       'SPLIT_NOTIFICATIONS'
  },

  // Superhuman / SaneBox / Hey.com tarzı renkli iş akışı etiketleri (11 adet!)
  WORKFLOW_LABELS: {
    BLACKHOLE: {
      id: 'BLACKHOLE',
      label: 'Kara Delik', labelEn: 'BlackHole',
      color: { backgroundColor: '#000000', textColor: '#ffffff' }
    },
    SCREENER: {
      id: 'SCREENER',
      label: 'İlk Kez Yazan', labelEn: 'Screener',
      color: { backgroundColor: '#ffad47', textColor: '#000000' }
    },
    AWAITING_REPLY: {
      id: 'AWAITING_REPLY',
      label: 'Yanıt Bekleyen', labelEn: 'Awaiting Reply',
      color: { backgroundColor: '#4986e7', textColor: '#ffffff' }
    },
    FOLLOWUP_DUE: {
      id: 'FOLLOWUP_DUE',
      label: 'Takip Gerekli', labelEn: 'Follow-up Due',
      color: { backgroundColor: '#fb4c2f', textColor: '#ffffff' }
    },
    REMIND_2D: {
      id: 'REMIND_2D',
      label: 'Hatırlat-2Gün', labelEn: 'Remind-2Days',
      color: { backgroundColor: '#f691b3', textColor: '#000000' }
    },
    REMIND_5D: {
      id: 'REMIND_5D',
      label: 'Hatırlat-5Gün', labelEn: 'Remind-5Days',
      color: { backgroundColor: '#e07798', textColor: '#ffffff' }
    },
    SNOOZE_EVENING: {
      id: 'SNOOZE_EVENING',
      label: 'Ertele-Akşam', labelEn: 'Snooze-Evening',
      color: { backgroundColor: '#b694e8', textColor: '#000000' }
    },
    SNOOZE_TOMORROW: {
      id: 'SNOOZE_TOMORROW',
      label: 'Ertele-Yarın', labelEn: 'Snooze-Tomorrow',
      color: { backgroundColor: '#a479e2', textColor: '#ffffff' }
    },
    SNOOZE_WEEKEND: {
      id: 'SNOOZE_WEEKEND',
      label: 'Ertele-HaftaSonu', labelEn: 'Snooze-Weekend',
      color: { backgroundColor: '#a4c2f4', textColor: '#000000' }
    },
    SNOOZE_NEXT_WEEK: {
      id: 'SNOOZE_NEXT_WEEK',
      label: 'Ertele-Haftaya', labelEn: 'Snooze-NextWeek',
      color: { backgroundColor: '#6d9eeb', textColor: '#ffffff' }
    },
    HAS_ATTACHMENT: {
      id: 'HAS_ATTACHMENT',
      label: 'Ek Dosyalı', labelEn: 'Has Attachments',
      color: { backgroundColor: '#44b984', textColor: '#ffffff' }
    }
  },

  IDS: [
    'VIP_PRIORITY', 'PHISHING_SUSPECT', 'SECURITY_OTP', 'GOVERNMENT', 'HEALTH_MEDICAL',
    'INVOICES_RECEIPTS', 'CRYPTO_INVEST', 'FINANCE_BANK', 'CARGO_TRACKING', 'FOOD_DELIVERY',
    'TRAVEL_FLIGHTS', 'EVENTS_TICKETS', 'SHOPPING_ORDERS', 'SUPPORT_TICKETS', 'JOBS_CAREER',
    'WORK_MEETINGS', 'DEV_TECH', 'AI_CLOUD_TOOLS', 'EDUCATION', 'LEGAL_POLICY',
    'SUBSCRIPTIONS', 'COLD_OUTREACH', 'NEWS_NEWSLETTER', 'PROMOTIONS', 'GAMING_MEDIA',
    'SOCIAL', 'PERSONAL', 'SYSTEM_AUTO'
  ],

  WORKFLOW_IDS: [
    'BLACKHOLE', 'SCREENER', 'AWAITING_REPLY', 'FOLLOWUP_DUE',
    'REMIND_2D', 'REMIND_5D',
    'SNOOZE_EVENING', 'SNOOZE_TOMORROW', 'SNOOZE_WEEKEND', 'SNOOZE_NEXT_WEEK',
    'HAS_ATTACHMENT'
  ],

  // Sade Superhuman modunda oluşturulan 5 temel pratik iş akışı (+ kırmızı Şüpheli & Phishing + 7 Split = 15 temiz etiket!)
  SIMPLE_WORKFLOW_IDS: ['BLACKHOLE', 'FOLLOWUP_DUE', 'REMIND_2D', 'SNOOZE_EVENING', 'SNOOZE_TOMORROW'],

  SNOOZE_IDS: ['SNOOZE_EVENING', 'SNOOZE_TOMORROW', 'SNOOZE_WEEKEND', 'SNOOZE_NEXT_WEEK'],
  REMIND_IDS: ['REMIND_2D', 'REMIND_5D'],

  _codeToId: null,

  getCode: function (categoryId) {
    var cat = this.CATEGORIES[categoryId];
    return cat ? cat.code : 'SA';
  },

  getIdFromCode: function (code) {
    if (!this._codeToId) {
      this._codeToId = Object.create(null);
      for (var i = 0; i < this.IDS.length; i++) {
        var id = this.IDS[i];
        this._codeToId[this.CATEGORIES[id].code] = id;
      }
    }
    return this._codeToId[code] || null;
  },

  getActivePrefix: function () {
    if (MK_CONFIG.LABEL_PREFIX) {
      if (MK_CONFIG.LANGUAGE === 'en' && MK_CONFIG.LABEL_PREFIX === 'Katman') return 'Layer';
      return MK_CONFIG.LABEL_PREFIX;
    }
    return MK_CONFIG.LANGUAGE === 'en' ? 'Layer' : 'Katman';
  },

  getSplitPrefix: function () {
    return MK_CONFIG.SPLIT_PREFIX || 'Split';
  },

  getSplitForCategory: function (categoryId) {
    if (categoryId === 'PHISHING_SUSPECT') return null;
    return this.CATEGORY_TO_SPLIT[categoryId] || 'SPLIT_NOTIFICATIONS';
  },

  getSplitDisplayLabel: function (splitId) {
    if (!splitId) return MK_CONFIG.LANGUAGE === 'en' ? 'Phishing Alert' : 'Şüpheli Uyarı';
    var sp = this.SPLITS[splitId] || this.SPLITS.SPLIT_NOTIFICATIONS;
    return MK_CONFIG.LANGUAGE === 'en' ? (sp.labelEn || sp.label) : sp.label;
  },

  getSplitLabelName: function (splitId) {
    var sp = splitId ? this.SPLITS[splitId] : null;
    if (!sp) return '';
    var prefix = this.getSplitPrefix();
    var name = MK_CONFIG.LANGUAGE === 'en' ? sp.labelEn : sp.label;
    return prefix ? (prefix + '/' + name) : name;
  },

  getCategoryDisplayLabel: function (categoryId) {
    var cat = this.CATEGORIES[categoryId] || this.WORKFLOW_LABELS[categoryId] || this.SPLITS[categoryId] || this.CATEGORIES.SYSTEM_AUTO;
    return MK_CONFIG.LANGUAGE === 'en' ? (cat.labelEn || cat.label) : cat.label;
  },

  getFullLabelName: function (categoryId) {
    var prefix = this.getActivePrefix();
    var name = this.getCategoryDisplayLabel(categoryId);
    return prefix ? (prefix + '/' + name) : name;
  },

  getWorkflowLabelName: function (wfId) {
    var wf = this.WORKFLOW_LABELS[wfId];
    if (!wf) return '';
    var prefix = this.getActivePrefix();
    var name = MK_CONFIG.LANGUAGE === 'en' ? wf.labelEn : wf.label;
    return prefix ? (prefix + '/' + name) : name;
  },

  getCategoryIdFromLabelName: function (fullName) {
    if (!fullName) return null;
    for (var i = 0; i < this.IDS.length; i++) {
      var id = this.IDS[i];
      var cat = this.CATEGORIES[id];
      if (this.getFullLabelName(id) === fullName) return id;
      if ('Katman/' + cat.label === fullName || 'Layer/' + cat.labelEn === fullName) return id;
    }
    return null;
  },

  getActiveCategoryIds: function () {
    if (MK_CONFIG.isSplitsOnlyMode && MK_CONFIG.isSplitsOnlyMode()) {
      return ['PHISHING_SUSPECT']; // Sade modda yalnızca kritik kırmızı Phishing etiketi açılır!
    }
    return this.IDS;
  },

  getActiveWorkflowIds: function () {
    if (MK_CONFIG.isSplitsOnlyMode && MK_CONFIG.isSplitsOnlyMode()) {
      var list = this.SIMPLE_WORKFLOW_IDS.slice();
      if (MK_CONFIG.SCREENER_ENABLED && list.indexOf('SCREENER') === -1) list.push('SCREENER');
      if (MK_CONFIG.FOLLOW_UP_ENABLED && list.indexOf('AWAITING_REPLY') === -1) list.push('AWAITING_REPLY');
      if (MK_CONFIG.TAG_IMPORTANT_ATTACHMENTS && list.indexOf('HAS_ATTACHMENT') === -1) list.push('HAS_ATTACHMENT');
      return list;
    }
    return this.WORKFLOW_IDS;
  },

  getTotalColoredLabelCount: function () {
    var count = 1 + this.getActiveCategoryIds().length + this.getActiveWorkflowIds().length;
    if (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX) count += 1 + this.SPLIT_IDS.length;
    return count;
  }
};


// ----------------------------------------------------------------------------
// SOURCE: 03_Domains.gs
// ----------------------------------------------------------------------------

/**
 * MailKatman v2.0 — Modül 03: 450+ Türk & Global Domain Haritası (O(1)),
 * Phishing Marka Taklidi Kalkanı, ESP İmzaları, TLD, Alt Domain ve Bileşik Adres Kuralları
 */

var MK_DOMAINS = (function () {
  // İki parçalı ülke TLD'leri
  var MULTI_TLDS = {
    'com.tr': true, 'org.tr': true, 'net.tr': true, 'gov.tr': true,
    'edu.tr': true, 'bel.tr': true, 'pol.tr': true, 'tsk.tr': true,
    'k12.tr': true, 'av.tr': true,  'dr.tr': true,  'gen.tr': true,
    'biz.tr': true, 'info.tr': true, 'kep.tr': true, 'web.tr': true,
    'co.uk': true,  'org.uk': true, 'ac.uk': true,  'gov.uk': true,
    'com.au': true, 'co.jp': true,  'com.br': true, 'com.de': true,
    'co.il': true,  'co.kr': true,  'co.in': true,  'com.mx': true
  };

  // Kişisel e-posta sağlayıcıları
  var PERSONAL_PROVIDERS = {
    'gmail.com': true, 'googlemail.com': true,
    'outlook.com': true, 'outlook.com.tr': true, 'hotmail.com': true, 'hotmail.com.tr': true,
    'live.com': true, 'msn.com': true, 'windowslive.com': true,
    'icloud.com': true, 'me.com': true, 'mac.com': true,
    'yahoo.com': true, 'yahoo.com.tr': true, 'ymail.com': true,
    'yandex.com': true, 'yandex.com.tr': true, 'yandex.ru': true,
    'proton.me': true, 'protonmail.com': true, 'pm.me': true,
    'tutanota.com': true, 'tuta.io': true, 'tuta.com': true,
    'fastmail.com': true, 'zoho.com': true, 'gmx.com': true, 'gmx.de': true,
    'mail.com': true, 'aol.com': true, 'mynet.com': true, 'superposta.com': true
  };

  // Şüpheli / yüksek istismarlı ucuz TLD'ler (tek başına phishing yapmaz, marka taklidi veya auth hatasıyla birleşince güçlü sinyal verir)
  var SUSPICIOUS_TLDS = {
    '.xyz': true, '.top': true, '.click': true, '.tk': true, '.ml': true,
    '.ga': true, '.cf': true, '.gq': true, '.work': true, '.buzz': true,
    '.icu': true, '.cyou': true, '.cfd': true, '.sbs': true, '.rest': true,
    '.monster': true, '.cam': true, '.loan': true, '.zip': true
  };

  // Korunan Marka Kalkanı (Display Name bu markayı taklit edip resmi domain dışından gelirse PHISHING_SUSPECT!)
  var BRAND_GUARD = [
    { brand: 'garanti bbva',      domains: ['garantibbva.com.tr', 'garanti.com.tr'] },
    { brand: 'garanti bankasi',   domains: ['garantibbva.com.tr', 'garanti.com.tr'] },
    { brand: 'is bankasi',        domains: ['isbank.com.tr', 'isbankasi.com.tr'] },
    { brand: 'akbank',            domains: ['akbank.com', 'akbank.com.tr'] },
    { brand: 'yapi kredi',        domains: ['yapikredi.com.tr'] },
    { brand: 'ziraat bankasi',    domains: ['ziraatbank.com.tr'] },
    { brand: 'vakifbank',         domains: ['vakifbank.com.tr'] },
    { brand: 'halkbank',          domains: ['halkbank.com.tr'] },
    { brand: 'enpara',            domains: ['enpara.com', 'qnbfinansbank.com', 'qnb.com.tr'] },
    { brand: 'papara',            domains: ['papara.com'] },
    { brand: 'e-devlet',          domains: ['turkiye.gov.tr'] },
    { brand: 'edevlet',           domains: ['turkiye.gov.tr'] },
    { brand: 'gelir idaresi',     domains: ['gib.gov.tr'] },
    { brand: 'ptt kargo',         domains: ['ptt.gov.tr', 'pttkargo.gov.tr', 'pttkep.gov.tr'] },
    { brand: 'yurtici kargo',     domains: ['yurticikargo.com'] },
    { brand: 'aras kargo',        domains: ['araskargo.com.tr'] },
    { brand: 'paypal',            domains: ['paypal.com', 'paypal.com.tr'] },
    { brand: 'apple support',     domains: ['apple.com', 'icloud.com'] },
    { brand: 'apple id',          domains: ['apple.com', 'icloud.com'] },
    { brand: 'microsoft account', domains: ['microsoft.com', 'live.com', 'outlook.com'] },
    { brand: 'binance',           domains: ['binance.com', 'binance.tr'] },
    { brand: 'netflix',           domains: ['netflix.com'] },
    { brand: 'steam support',     domains: ['steampowered.com', 'valvesoftware.com'] },
    { brand: 'trendyol',          domains: ['trendyol.com', 'trendyolexpress.com'] },
    { brand: 'hepsiburada',       domains: ['hepsiburada.com', 'hepsijet.com'] },
    { brand: 'dhl express',       domains: ['dhl.com', 'dhl.de'] }
  ];

  // Domain Taklidi / Typosquat Kalkanı (BLINDSPOT #7 FIX: "garanti-bbva-destek.com", "edevlet-iade.net")
  var DOMAIN_BRAND_SPOOF_STEMS = [
    { stem: 'garantibbva',    domains: ['garantibbva.com.tr', 'garanti.com.tr', 'garantibbvaemeklilik.com.tr', 'garantibbvayatirim.com.tr'] },
    { stem: 'garanti-bbva',   domains: ['garantibbva.com.tr', 'garanti.com.tr'] },
    { stem: 'isbank',         domains: ['isbank.com.tr', 'isbankasi.com.tr', 'isyatirim.com.tr'] },
    { stem: 'akbank',         domains: ['akbank.com', 'akbank.com.tr', 'akbankyatirim.com'] },
    { stem: 'yapikredi',      domains: ['yapikredi.com.tr', 'yapikrediyatirim.com.tr'] },
    { stem: 'ziraatbank',     domains: ['ziraatbank.com.tr', 'ziraatkatilim.com.tr'] },
    { stem: 'vakifbank',      domains: ['vakifbank.com.tr', 'vakifkatilim.com.tr'] },
    { stem: 'halkbank',       domains: ['halkbank.com.tr'] },
    { stem: 'enpara',         domains: ['enpara.com'] },
    { stem: 'papara',         domains: ['papara.com'] },
    { stem: 'edevlet',        domains: ['turkiye.gov.tr'] },
    { stem: 'e-devlet',       domains: ['turkiye.gov.tr'] },
    { stem: 'turkiye-gov',    domains: ['turkiye.gov.tr'] },
    { stem: 'pttkargo',       domains: ['pttkargo.gov.tr', 'ptt.gov.tr'] },
    { stem: 'ptt-kargo',      domains: ['pttkargo.gov.tr', 'ptt.gov.tr'] },
    { stem: 'yurticikargo',   domains: ['yurticikargo.com'] },
    { stem: 'paypal',         domains: ['paypal.com', 'paypal.com.tr'] },
    { stem: 'apple-id',       domains: ['apple.com', 'icloud.com'] },
    { stem: 'icloud-verify',  domains: ['apple.com', 'icloud.com'] },
    { stem: 'binance',        domains: ['binance.com', 'binance.tr'] },
    { stem: 'netflix-',       domains: ['netflix.com'] },
    { stem: 'steam-guard',    domains: ['steampowered.com', 'valvesoftware.com'] },
    { stem: 'trendyol-',      domains: ['trendyol.com', 'trendyolexpress.com'] },
    { stem: 'chase-bank',     domains: ['chase.com'] },
    { stem: 'bankofamerica',  domains: ['bankofamerica.com'] }
  ];

  // Ajans / Soğuk Satış & Bülten domain gövde ipuçları
  var OUTREACH_DOMAIN_HINTS = /(?:agency|ajans|growth|outreach|leadgen|leads|demandgen|salesops|mediabuying|seo-?agency|dijitalpazarlama|reklamajansi)/;
  var NEWSLETTER_DOMAIN_HINTS = /(?:weekly|daily|digest|newsletter|bulten|briefing|roundup|gazete|dispatch)/;

  // TLD son ek kuralları (bilinen spesifik domain haritasında yoksa uygulanır)
  var TLD_RULES = [
    { suffix: '.gov.tr', category: 'GOVERNMENT', weight: 62 },
    { suffix: '.bel.tr', category: 'GOVERNMENT', weight: 58 },
    { suffix: '.pol.tr', category: 'GOVERNMENT', weight: 64 },
    { suffix: '.tsk.tr', category: 'GOVERNMENT', weight: 64 },
    { suffix: '.kep.tr', category: 'GOVERNMENT', weight: 60 },
    { suffix: '.gov',    category: 'GOVERNMENT', weight: 58 },
    { suffix: '.gov.uk', category: 'GOVERNMENT', weight: 58 },
    { suffix: '.edu.tr', category: 'EDUCATION',  weight: 56 },
    { suffix: '.k12.tr', category: 'EDUCATION',  weight: 54 },
    { suffix: '.edu',    category: 'EDUCATION',  weight: 52 },
    { suffix: '.ac.uk',  category: 'EDUCATION',  weight: 52 }
  ];

  // ESP / Toplu Gönderim Altyapı İmzaları
  var ESP_MARKERS = [
    { key: 'substack',       category: 'NEWS_NEWSLETTER', weight: 72, bulk: true },
    { key: 'beehiiv',        category: 'NEWS_NEWSLETTER', weight: 72, bulk: true },
    { key: 'revue',          category: 'NEWS_NEWSLETTER', weight: 65, bulk: true },
    { key: 'ghost.io',       category: 'NEWS_NEWSLETTER', weight: 62, bulk: true },
    { key: 'buttondown',     category: 'NEWS_NEWSLETTER', weight: 65, bulk: true },
    { key: 'paragraph.xyz',  category: 'NEWS_NEWSLETTER', weight: 64, bulk: true },
    { key: 'convertkit',     category: 'NEWS_NEWSLETTER', weight: 48, bulk: true },
    { key: 'kit.com',        category: 'NEWS_NEWSLETTER', weight: 46, bulk: true },
    { key: 'mailchimp',      category: 'NEWS_NEWSLETTER', weight: 32, bulk: true },
    { key: 'mcsv.net',       category: 'NEWS_NEWSLETTER', weight: 32, bulk: true },
    { key: 'list-manage',    category: 'NEWS_NEWSLETTER', weight: 32, bulk: true },
    { key: 'klaviyo',        category: 'PROMOTIONS',      weight: 46, bulk: true },
    { key: 'omnisend',       category: 'PROMOTIONS',      weight: 44, bulk: true },
    { key: 'useinsider',     category: 'PROMOTIONS',      weight: 40, bulk: true },
    { key: 'braze',          category: 'PROMOTIONS',      weight: 32, bulk: true },
    { key: 'euromsg',        category: 'PROMOTIONS',      weight: 40, bulk: true },
    { key: 'relateddigital', category: 'PROMOTIONS',      weight: 40, bulk: true },
    { key: 'emarsys',        category: 'PROMOTIONS',      weight: 40, bulk: true },
    { key: 'smartmessage',   category: 'PROMOTIONS',      weight: 38, bulk: true },
    { key: 'setrowid',       category: 'PROMOTIONS',      weight: 36, bulk: true },
    { key: 'brevo',          category: 'NEWS_NEWSLETTER', weight: 28, bulk: true },
    { key: 'sendinblue',     category: 'NEWS_NEWSLETTER', weight: 28, bulk: true },
    { key: 'hubspot',        category: 'NEWS_NEWSLETTER', weight: 26, bulk: true },
    { key: 'mailerlite',     category: 'NEWS_NEWSLETTER', weight: 34, bulk: true },
    { key: 'campaignmonitor',category: 'NEWS_NEWSLETTER', weight: 32, bulk: true },
    { key: 'constantcontact',category: 'NEWS_NEWSLETTER', weight: 32, bulk: true },
    { key: 'zendesk',        category: 'SUPPORT_TICKETS', weight: 54, bulk: false },
    { key: 'freshdesk',      category: 'SUPPORT_TICKETS', weight: 54, bulk: false },
    { key: 'intercom-mail',  category: 'SUPPORT_TICKETS', weight: 36, bulk: false },
    { key: 'helpscout',      category: 'SUPPORT_TICKETS', weight: 52, bulk: false },
    { key: 'sendgrid',       category: 'SYSTEM_AUTO',     weight: 10, bulk: true },
    { key: 'mailgun',        category: 'SYSTEM_AUTO',     weight: 10, bulk: true },
    { key: 'amazonses',      category: 'SYSTEM_AUTO',     weight: 10, bulk: true },
    { key: 'postmarkapp',    category: 'SYSTEM_AUTO',     weight: 10, bulk: true },
    { key: 'sparkpost',      category: 'SYSTEM_AUTO',     weight: 10, bulk: true },
    { key: 'mandrillapp',    category: 'SYSTEM_AUTO',     weight: 10, bulk: true }
  ];

  // 450+ Bilinen Türk & Global Servis Domainleri
  var DOMAIN_GROUPS = {
    FINANCE_BANK: {
      weight: 46,
      domains: [
        // Türk Bankaları & Dijital Bankalar
        'garantibbva.com.tr', 'garanti.com.tr', 'isbank.com.tr', 'isbankasi.com.tr',
        'akbank.com', 'akbank.com.tr', 'yapikredi.com.tr', 'ziraatbank.com.tr',
        'vakifbank.com.tr', 'halkbank.com.tr', 'qnbfinansbank.com', 'qnb.com.tr',
        'denizbank.com', 'teb.com.tr', 'ing.com.tr', 'ingbank.com.tr',
        'kuveytturk.com.tr', 'albaraka.com.tr', 'turkiyefinans.com.tr', 'odeabank.com.tr',
        'fibabanka.com.tr', 'sekerbank.com.tr', 'anadolubank.com.tr', 'hsbc.com.tr',
        'enpara.com', 'cepteteb.com.tr', 'nkolay.com.tr', 'aktifbank.com.tr',
        'ziraatkatilim.com.tr', 'vakifkatilim.com.tr', 'emlakkatilim.com.tr',
        'burgan.com.tr', 'on.com.tr', 'hayatfinans.com.tr', 'tom.com.tr', 'colendi.com',
        // Fintek & Cüzdanlar
        'papara.com', 'tosla.com', 'ininal.com', 'paycell.com.tr', 'naysapp.com.tr',
        'fups.com', 'hadi.com.tr', 'sipay.com.tr', 'param.com.tr', 'ozan.com',
        'iyzico.com', 'paytr.com', 'bkm.com.tr', 'bkmexpress.com.tr', 'troyodeme.com',
        'wise.com', 'revolut.com', 'payoneer.com', 'paypal.com', 'monzo.com', 'n26.com',
        'mercury.com', 'brex.com', 'americanexpress.com', 'mastercard.com', 'visa.com',
        // Global Bankalar & Fintekler (US / EU / UK)
        'chase.com', 'bankofamerica.com', 'wellsfargo.com', 'citi.com', 'citibank.com',
        'capitalone.com', 'usbank.com', 'pnc.com', 'td.com', 'ally.com', 'sofi.com', 'chime.com',
        'venmo.com', 'cash.app', 'zellepay.com', 'klarna.com', 'affirm.com', 'afterpay.com',
        'barclays.co.uk', 'lloydsbank.co.uk', 'natwest.com', 'hsbc.co.uk', 'starlingbank.com',
        'deutsche-bank.de', 'commerzbank.de', 'sparkasse.de', 'dkb.de', 'ing.de', 'bunq.com',
        'bnpparibas.fr', 'societegenerale.fr', 'credit-agricole.fr', 'boursorama.com',
        'santander.com', 'bbva.es', 'bbva.com', 'caixabank.es', 'unicredit.eu', 'intesasanpaolo.com',
        // Sigorta & BES
        'allianz.com.tr', 'axasigorta.com.tr', 'anadolusigorta.com.tr', 'aksigorta.com.tr',
        'agesa.com.tr', 'turkiyesigorta.com.tr', 'mapfre.com.tr', 'somposigorta.com.tr',
        'hdisigorta.com.tr', 'garantibbvaemeklilik.com.tr', 'anadoluhayat.com.tr',
        'findeks.com', 'kkb.com.tr'
      ]
    },

    INVOICES_RECEIPTS: {
      weight: 46,
      domains: [
        // Ödeme / Faturalandırma Altyapıları & e-Fatura Entegratörleri
        'stripe.com', 'paddle.com', 'lemonsqueezy.com', 'gumroad.com', 'fastspring.com',
        'chargebee.com', 'recurly.com', 'braintreepayments.com', 'squareup.com', 'xero.com', 'intuit.com',
        'parasut.com', 'bizimhesap.com', 'logo.com.tr', 'qnbefinans.com', 'uyumsoft.com',
        'foriba.com', 'sovos.com', 'izibiz.com.tr', 'edm.com.tr', 'mikro.com.tr',
        // Telekom, Elektrik, Su, Doğalgaz Faturaları
        'turkcell.com.tr', 'vodafone.com.tr', 'turktelekom.com.tr', 'turk.net', 'superonline.net',
        'millenicom.com.tr', 'kablonet.com.tr', 'turksat.com.tr', 'netspeed.com.tr', 'comnet.com.tr',
        'igdas.istanbul', 'iski.gov.tr', 'aski.gov.tr', 'izsu.gov.tr', 'baskentgaz.com.tr',
        'enerjisa.com.tr', 'ckbogazici.com.tr', 'ckakdeniz.com.tr', 'ckcamlibel.com.tr',
        'gediz.com', 'aydemperakende.com.tr', 'sepas.com.tr', 'dicleelektrik.com.tr'
      ]
    },

    CRYPTO_INVEST: {
      weight: 50,
      domains: [
        'binance.com', 'binance.tr', 'btcturk.com', 'paribu.com', 'bitexen.com',
        'icrypex.com', 'coinbase.com', 'kraken.com', 'okx.com', 'bybit.com',
        'kucoin.com', 'gate.io', 'mexc.com', 'bitget.com', 'bitfinex.com',
        'crypto.com', 'gemini.com', 'ledger.com', 'trezor.io', 'metamask.io', 'phantom.app',
        'midas.com', 'getmidas.com', 'forinvest.com', 'matriksdata.com', 'tradingview.com',
        'isyatirim.com.tr', 'garantibbvayatirim.com.tr', 'akbankyatirim.com', 'yapikrediyatirim.com.tr',
        'gedik.com', 'infoyatirim.com', 'osmanliyatirim.com.tr', 'denizyatirim.com',
        'interactivebrokers.com', 'robinhood.com', 'etoro.com', 'kap.org.tr', 'mkk.com.tr',
        'schwab.com', 'fidelity.com', 'vanguard.com', 'webull.com', 'degiro.eu', 'traderepublic.com',
        'trading212.com', 'metamask.com', 'uniswap.org', 'opensea.io'
      ]
    },

    CARGO_TRACKING: {
      weight: 50,
      domains: [
        'yurticikargo.com', 'araskargo.com.tr', 'mngkargo.com.tr', 'suratkargo.com.tr',
        'pttkargo.gov.tr', 'kolaygelsin.com', 'hepsijet.com', 'trendyolexpress.com',
        'sendeo.com.tr', 'kargomsende.com', 'birgundekargo.com', 'scotty.com.tr',
        'horoz.com.tr', 'borusanlojistik.com', 'ups.com', 'dhl.com', 'dhl.de',
        'fedex.com', 'tnt.com', 'aramex.com', 'dpd.com', 'gls-group.eu', 'usps.com',
        'royalmail.com', 'cainiao.com', '17track.net', 'aftership.com', 'ship24.com',
        'hermesworld.com', 'myhermes.de', 'laposte.fr', 'chronopost.fr', 'colissimo.fr',
        'correos.es', 'seur.com', 'postnl.nl', 'bpost.be', 'canadapost.ca', 'auspost.com.au', 'evri.com'
      ]
    },

    FOOD_DELIVERY: {
      weight: 50,
      domains: [
        'yemeksepeti.com', 'getir.com', 'migros.com.tr', 'migroshemen.com',
        'istegelsin.com', 'tiklagelsin.com', 'dominos.com.tr', 'pizzahut.com.tr',
        'littlecaesars.com.tr', 'burgerking.com.tr', 'mcdonalds.com.tr', 'kfc.com.tr',
        'popeyes.com.tr', 'starbucks.com.tr', 'kahvedunyasi.com', 'komagene.com.tr',
        'carrefoursa.com', 'a101.com.tr', 'bim.com.tr', 'sokmarket.com.tr', 'file.com.tr',
        'ubereats.com', 'doordash.com', 'deliveroo.com', 'wolt.com', 'glovoapp.com',
        'grubhub.com', 'instacart.com', 'just-eat.co.uk', 'lieferando.de', 'thuisbezorgd.nl', 'hellofresh.com'
      ]
    },

    SHOPPING_ORDERS: {
      weight: 44,
      domains: [
        'trendyol.com', 'hepsiburada.com', 'n11.com', 'amazon.com.tr', 'amazon.com', 'amazon.de',
        'amazon.fr', 'amazon.es', 'amazon.it', 'amazon.co.jp',
        'ciceksepeti.com', 'pazarama.com', 'pttavm.com', 'idefix.com', 'dr.com.tr',
        'kitapyurdu.com', 'bkmkitap.com', 'kitapsepeti.com', 'amazon.co.uk',
        'sahibinden.com', 'dolap.com', 'gardrops.com', 'letgo.com', 'zebramo.com', 'arabam.com',
        'lcwaikiki.com', 'lcw.com', 'defacto.com.tr', 'koton.com', 'mavi.com', 'zara.com',
        'hm.com', 'pullandbear.com', 'bershka.com', 'stradivarius.com', 'mango.com',
        'boyner.com.tr', 'beymen.com', 'vakko.com', 'network.com.tr', 'altinyildizclassics.com',
        'decathlon.com.tr', 'nike.com', 'adidas.com.tr', 'puma.com', 'skechers.com.tr', 'flo.com.tr',
        'ikea.com.tr', 'ikea.com', 'koctas.com.tr', 'vivense.com', 'enzahome.com.tr', 'englishhome.com', 'karaca.com',
        'mediamarkt.com.tr', 'mediamarkt.de', 'saturn.de', 'teknosa.com', 'vatanbilgisayar.com', 'itopya.com', 'apple.com',
        'samsung.com', 'xiaomi.com', 'mi.com', 'huawei.com', 'monster.com.tr', 'monsternotebook.com.tr',
        'incehesap.com', 'sinerji.gen.tr', 'gaming.gen.tr', 'gamegaraj.com', 'qp.com.tr',
        'akakce.com', 'cimri.com', 'epey.com',
        'aliexpress.com', 'temu.com', 'ebay.com', 'etsy.com', 'shopify.com', 'shein.com', 'walmart.com',
        'target.com', 'bestbuy.com', 'costco.com', 'newegg.com', 'zalando.de', 'zalando.com',
        'otto.de', 'fnac.com', 'cdiscount.com', 'bol.com', 'coolblue.nl', 'asos.com', 'uniqlo.com',
        'gratis.com', 'watsons.com.tr', 'sephora.com.tr', 'rossmann.com.tr'
      ]
    },

    TRAVEL_FLIGHTS: {
      weight: 48,
      domains: [
        'thy.com', 'turkishairlines.com', 'flypgs.com', 'ajet.com', 'anadolujet.com', 'sunexpress.com',
        'corendonairlines.com', 'lufthansa.com', 'ryanair.com', 'easyjet.com', 'wizzair.com',
        'emirates.com', 'qatarairways.com', 'britishairways.com', 'airfrance.com', 'klm.com',
        'delta.com', 'united.com', 'aa.com', 'southwest.com', 'aircanada.com', 'iberia.com',
        'vueling.com', 'swiss.com', 'austrian.com', 'sas.se', 'finnair.com', 'etihad.com',
        'bahn.de', 'sncf-connect.com', 'eurostar.com', 'renfe.com', 'trenitalia.com', 'amtrak.com', 'lyft.com',
        'obilet.com', 'enuygun.com', 'turna.com', 'ucuzabilet.com', 'skyscanner.com', 'kiwi.com',
        'kamilkoc.com.tr', 'pamukkale.com.tr', 'metroturizm.com.tr', 'flixbus.com',
        'tcddtasimacilik.gov.tr', 'ido.com.tr', 'budo.burulas.com.tr', 'istanbulkart.istanbul',
        'marti.tech', 'binbin.tech', 'uber.com', 'bitaksi.com', 'bolt.eu', 'moov.com.tr', 'tiktak.com',
        'booking.com', 'airbnb.com', 'hotels.com', 'expedia.com', 'agoda.com', 'trivago.com',
        'etstur.com', 'tatilbudur.com', 'tatilsepeti.com', 'jollytur.com', 'otelz.com', 'odamax.com',
        'setur.com.tr', 'prontotour.com', 'tripadvisor.com', 'rentalcars.com', 'avis.com.tr', 'sixt.com.tr'
      ]
    },

    EVENTS_TICKETS: {
      weight: 48,
      domains: [
        'biletix.com', 'passo.com.tr', 'bubilet.com.tr', 'biletinial.com', 'mobilet.com',
        'passo.com', 'paribucineverse.com', 'cinemaximum.com.tr', 'biletway.com', 'iksv.org',
        'zorlupsm.com', 'dasdas.com.tr', 'eventbrite.com', 'luma.com', 'lu.ma',
        'ticketmaster.com', 'stubhub.com', 'dice.fm', 'meetup.com', 'kommunity.com', 'tiyatrolar.com.tr'
      ]
    },

    HEALTH_MEDICAL: {
      weight: 52,
      domains: [
        'mhrs.gov.tr', 'enabiz.gov.tr', 'saglik.gov.tr', 'acibadem.com.tr', 'memorial.com.tr',
        'medipol.com.tr', 'medicalpark.com.tr', 'livhospital.com', 'florence.com.tr',
        'amerikanhastanesi.org', 'kuh.ku.edu.tr', 'baskenthastanesi.com', 'guven.com.tr',
        'doktortakvimi.com', 'doktorsitesi.com', 'bulutklinik.com', 'eczane.com.tr',
        'diyetkolik.com', 'mychart.com', 'zocdoc.com', 'whoop.com', 'ouraring.com'
      ]
    },

    GOVERNMENT: {
      weight: 60,
      domains: [
        'turkiye.gov.tr', 'gib.gov.tr', 'uyap.gov.tr', 'sgk.gov.tr', 'nvi.gov.tr',
        'egm.gov.tr', 'meb.gov.tr', 'icisleri.gov.tr', 'ticaret.gov.tr', 'adalet.gov.tr',
        'csgb.gov.tr', 'iskur.gov.tr', 'osym.gov.tr', 'msb.gov.tr', 'ptt.gov.tr',
        'ibb.istanbul', 'ankara.bel.tr', 'izmir.bel.tr', 'bursa.bel.tr', 'antalya.bel.tr',
        'kep.gov.tr', 'pttkep.gov.tr', 'turkkep.com.tr', 'tnb.org.tr', 'barobirlik.org.tr'
      ]
    },

    JOBS_CAREER: {
      weight: 48,
      domains: [
        'kariyer.net', 'yenibiris.com', 'secretcv.com', 'eleman.net', 'elemanonline.com.tr',
        'indeed.com', 'glassdoor.com', 'wellfound.com', 'angel.co', 'monster.com', 'ziprecruiter.com',
        'greenhouse.io', 'lever.co', 'workday.com', 'myworkday.com', 'myworkdayjobs.com',
        'ashbyhq.com', 'bamboohr.com', 'smartrecruiters.com', 'icims.com', 'taleo.net',
        'jobvite.com', 'breezy.hr', 'workable.com', 'recruitee.com', 'personio.de', 'deel.com', 'remote.com',
        'upwork.com', 'fiverr.com', 'bionluk.com', 'armut.com', 'toptal.com', 'freelancer.com',
        'youthall.com', 'toptalent.co', 'techcareer.net', 'coderspace.io', 'kolayik.com'
      ]
    },

    WORK_MEETINGS: {
      weight: 45,
      domains: [
        'linkedin.com', 'slack.com', 'atlassian.com', 'jira.com', 'trello.com', 'asana.com',
        'monday.com', 'linear.app', 'notion.so', 'makenotion.com', 'clickup.com', 'basecamp.com',
        'zoom.us', 'calendly.com', 'cal.com', 'teams.microsoft.com', 'webex.com', 'loom.com',
        'miro.com', 'figma.com', 'canva.com', 'dropbox.com', 'box.com', 'wetransfer.com',
        'docusign.com', 'docusign.net', 'hellosign.com', 'pandadoc.com', 'airtable.com',
        'coda.io', 'confluence.com', 'hubspot.com', 'salesforce.com', 'pipedrive.com',
        'calendar-notification.google.com', 'docs.google.com', 'drive.google.com'
      ]
    },

    DEV_TECH: {
      weight: 48,
      domains: [
        'github.com', 'gitlab.com', 'bitbucket.org', 'codeberg.org', 'sourceforge.net',
        'vercel.com', 'netlify.com', 'cloudflare.com', 'fly.io', 'render.com', 'railway.app',
        'heroku.com', 'digitalocean.com', 'hetzner.com', 'hetzner.de', 'linode.com', 'vultr.com', 'ovh.com',
        'amazonaws.com', 'aws.amazon.com', 'azure.com', 'oracle.com', 'scaleway.com', 'contabo.com',
        'supabase.io', 'supabase.com', 'firebase.google.com', 'mongodb.com', 'neon.tech', 'planetscale.com',
        'upstash.com', 'turso.tech', 'redis.com', 'elastic.co', 'algolia.com',
        'docker.com', 'npmjs.com', 'pypi.org', 'crates.io', 'nuget.org', 'rubygems.org', 'packagist.org',
        'sentry.io', 'datadoghq.com', 'grafana.com', 'pagerduty.com', 'betterstack.com', 'uptime.com', 'newrelic.com',
        'postman.com', 'insomnia.rest', 'jetbrains.com', 'replit.com', 'codepen.io', 'codesandbox.io', 'expo.dev',
        'godaddy.com', 'namecheap.com', 'porkbun.com', 'gandi.net', 'natro.com', 'turhost.com',
        'guzel.net.tr', 'isimtescil.net', 'ihs.com.tr', 'veridyen.com', 'odeaweb.com', 'cenuta.com',
        'letsencrypt.org', 'twilio.com', 'resend.com', 'mailgun.com', 'sendgrid.com', 'postmarkapp.com',
        'stackoverflow.com', 'stackexchange.com', 'leetcode.com', 'hackerrank.com', 'codeforces.com'
      ]
    },

    AI_CLOUD_TOOLS: {
      weight: 48,
      domains: [
        'openai.com', 'anthropic.com', 'claude.ai', 'deepmind.com', 'ai.google.dev',
        'huggingface.co', 'replicate.com', 'groq.com', 'together.ai', 'fireworks.ai',
        'perplexity.ai', 'midjourney.com', 'elevenlabs.io', 'runwayml.com', 'suno.com',
        'cursor.com', 'cursor.sh', 'codeium.com', 'windsurf.com', 'v0.dev', 'bolt.new', 'lovable.dev',
        'openrouter.ai', 'mistral.ai', 'cohere.com', 'deepseek.com', 'x.ai', 'grok.com',
        'cloud.google.com', 'workspace.google.com', 'weightsandbiases.com', 'wandb.ai', 'modal.com', 'runpod.io'
      ]
    },

    EDUCATION: {
      weight: 46,
      domains: [
        'udemy.com', 'coursera.org', 'edx.org', 'udacity.com', 'pluralsight.com', 'oreilly.com',
        'khanacademy.org', 'duolingo.com', 'codecademy.com', 'freecodecamp.org', 'datacamp.com',
        'skillshare.com', 'brilliant.org', 'masterclass.com', 'domestika.org', 'scrimba.com',
        'btkakademi.gov.tr', 'patika.dev', 'kodluyoruz.org', 'gelecegiyazanlar.turkcell.com.tr',
        'arxiv.org', 'researchgate.net', 'academia.edu', 'ieee.org', 'acm.org', 'springer.com',
        'elsevier.com', 'nature.com', 'sciencedirect.com', 'kaggle.com', 'yok.gov.tr',
        'canvas.instructure.com', 'blackboard.com', 'moodle.org', 'classroom.google.com',
        'turnitin.com', 'gradescope.com', 'piazza.com', 'overleaf.com', 'zotero.org', 'mendeley.com'
      ]
    },

    SUPPORT_TICKETS: {
      weight: 48,
      domains: [
        'zendesk.com', 'freshdesk.com', 'intercom.io', 'helpscout.net', 'kayako.com',
        'zohodesk.com', 'crisp.chat', 'tawk.to', 'frontapp.com', 'servicenow.com',
        'sikayetvar.com', 'trustpilot.com'
      ]
    },

    NEWS_NEWSLETTER: {
      weight: 50,
      domains: [
        'substack.com', 'beehiiv.com', 'medium.com', 'ghost.io', 'revue.email', 'buttondown.email',
        'aposto.com', 'bundle.app', 'fayn.press', 'swipeline.co', 'egirisim.com',
        'tldrnewsletter.com', 'tldr.tech', 'morningbrew.com', 'thehustle.co', '1440.com',
        'stratechery.com', 'pragmaticengineer.com', 'bytebytego.com', 'pointer.io',
        'hackernewsletter.com', 'javascriptweekly.com', 'nodeweekly.com', 'this-week-in-rust.org',
        'changelog.com', 'dev.to', 'hashnode.com', 'daily.dev', 'lobste.rs', 'producthunt.com',
        'webrazzi.com', 'donanimhaber.com', 'shiftdelete.net', 'technopat.net', 'webtekno.com',
        'chip.com.tr', 'log.com.tr', 'evrimagaci.org', 'bilimfili.com', 'kayiprihtim.com',
        'medyascope.tv', 't24.com.tr', 'diken.com.tr', 'gazeteduvar.com.tr', 'bianet.org',
        'bloomberght.com', 'ekonomim.com', 'dunya.com', 'aa.com.tr', 'trthaber.com',
        'bbc.com', 'bbc.co.uk', 'nytimes.com', 'theguardian.com', 'washingtonpost.com',
        'bloomberg.com', 'reuters.com', 'ft.com', 'economist.com', 'wsj.com', 'theverge.com',
        'techcrunch.com', 'wired.com', 'arstechnica.com', 'engadget.com', '9to5mac.com', '9to5google.com'
      ]
    },

    GAMING_MEDIA: {
      weight: 45,
      domains: [
        'steampowered.com', 'valvesoftware.com', 'epicgames.com', 'riotgames.com',
        'playstation.com', 'sonyentertainmentnetwork.com', 'xbox.com', 'nintendo.com',
        'ea.com', 'ubisoft.com', 'blizzard.com', 'battle.net', 'gog.com', 'humblebundle.com',
        'itch.io', 'roblox.com', 'minecraft.net', 'mojang.com', 'rockstargames.com',
        'faceit.com', 'chess.com', 'lichess.org', 'bynogame.com', 'gamesatis.com', 'oyunfor.com',
        'ign.com', 'pcgamer.com', 'kotaku.com', 'merlininkazani.com', 'oyungezer.com.tr',
        'spotify.com', 'netflix.com', 'disneyplus.com', 'primevideo.com', 'hbomax.com', 'max.com',
        'blutv.com', 'exxen.com', 'gain.tv', 'mubi.com', 'todtv.com.tr', 'beinconnect.com.tr',
        'tabii.com', 'ssportplus.com', 'tvplus.com.tr', 'soundcloud.com', 'bandcamp.com',
        'audible.com', 'storytel.com', 'crunchyroll.com', 'deezer.com', 'tidal.com', 'plex.tv'
      ]
    },

    SOCIAL: {
      weight: 46,
      domains: [
        'instagram.com', 'facebookmail.com', 'facebook.com', 'meta.com', 'threads.net',
        'x.com', 'twitter.com', 'youtube.com', 'redditmail.com', 'reddit.com',
        'discord.com', 'discordapp.com', 'twitch.tv', 'kick.com', 'tiktok.com', 'snapchat.com',
        'pinterest.com', 'quora.com', 'tumblr.com', 'bsky.app', 'mastodon.social',
        'telegram.org', 'whatsapp.com', 'eksisozluk.com', 'goodreads.com', 'letterboxd.com',
        'strava.com', 'patreon.com', 'buymeacoffee.com', 'ko-fi.com', 'flickr.com', 'behance.net', 'dribbble.com'
      ]
    }
  };

  // O(1) arama haritası derle
  var DOMAIN_MAP = Object.create(null);
  var DOMAIN_COUNT = 0;
  for (var catId in DOMAIN_GROUPS) {
    var group = DOMAIN_GROUPS[catId];
    for (var i = 0; i < group.domains.length; i++) {
      var d = group.domains[i].toLowerCase();
      if (!DOMAIN_MAP[d]) DOMAIN_COUNT++;
      DOMAIN_MAP[d] = { category: catId, weight: group.weight };
    }
  }

  // Bileşik (tireli/noktalı/artılı) local-part kuralları (BUG #9 FIX!)
  // Örnek: e-fatura@, trendyol-kampanya@, no.reply@, security-alerts@, support+992@
  var LOCAL_PART_RULES = [
    { match: /(?:^|[._\-+])(security|verify|verification|auth|otp|2fa|signin|login|guvenlik|dogrulama|accounts-noreply)(?:$|[._\-+0-9])/, category: 'SECURITY_OTP', weight: 52, automated: true },
    { match: /(?:^|[._\-+])(fatura|efatura|e-fatura|earsiv|e-arsiv|billing|invoice|invoices|receipt|receipts|payment|payments|odeme|makbuz|muhasebe)(?:$|[._\-+0-9])/, category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    { match: /(?:^|[._\-+])(ekstre|dekont|finance|finans|banka|kart)(?:$|[._\-+0-9])/, category: 'FINANCE_BANK', weight: 50, automated: true },
    { match: /(?:^|[._\-+])(kargo|shipping|tracking|delivery|teslimat|dispatch|fulfillment|shipment)(?:$|[._\-+0-9])/, category: 'CARGO_TRACKING', weight: 54, automated: true },
    { match: /(?:^|[._\-+])(orders|order|siparis|siparisler)(?:$|[._\-+0-9])/, category: 'SHOPPING_ORDERS', weight: 50, automated: true },
    { match: /(?:^|[._\-+])(newsletter|newsletters|bulten|haber|haberler|digest|editorial|editor|daily|weekly|news|press|basin|yayin)(?:$|[._\-+0-9])/, category: 'NEWS_NEWSLETTER', weight: 52, automated: true },
    { match: /(?:^|[._\-+])(promo|promos|promotions|deals|kampanya|firsat|indirim|marketing|offers|offer|outlet)(?:$|[._\-+0-9])/, category: 'PROMOTIONS', weight: 50, automated: true },
    { match: /(?:^|[._\-+])(flight|checkin|travel|seyahat|rezervasyon|reservation|booking)(?:$|[._\-+0-9])/, category: 'TRAVEL_FLIGHTS', weight: 48, automated: true },
    { match: /(?:^|[._\-+])(tickets|ticket|bilet|events|etkinlik)(?:$|[._\-+0-9])/, category: 'EVENTS_TICKETS', weight: 48, automated: true },
    { match: /(?:^|[._\-+])(randevu|tahlil|hastane|klinik|health|medical)(?:$|[._\-+0-9])/, category: 'HEALTH_MEDICAL', weight: 50, automated: true },
    { match: /(?:^|[._\-+])(jobs|careers|kariyer|recruiting|recruitment|hr|ik|insankaynaklari|talent|hiring)(?:$|[._\-+0-9])/, category: 'JOBS_CAREER', weight: 50, automated: true },
    { match: /(?:^|[._\-+])(calendar|meetings|toplanti)(?:$|[._\-+0-9])/, category: 'WORK_MEETINGS', weight: 46, automated: true },
    { match: /(?:^|[._\-+])(legal|privacy|kvkk|compliance|policy|hukuk|dpo|gdpr)(?:$|[._\-+0-9])/, category: 'LEGAL_POLICY', weight: 54, automated: true },
    { match: /(?:^|[._\-+])(devops|alerts|alert|ci|cd|builds|build|deploy|status|monitoring|errors|crash|bugs|github|gitlab)(?:$|[._\-+0-9])/, category: 'DEV_TECH', weight: 48, automated: true },
    { match: /(?:^|[._\-+])(support|destek|helpdesk|ticket|tickets|talep|care|musterihizmetleri|help)(?:$|[._\-+0-9])/, category: 'SUPPORT_TICKETS', weight: 42, automated: true },
    { match: /(?:^|[._\-+])(no[._\-]?reply|do[._\-]?not[._\-]?reply|automated|auto|bot|robot|mailer-daemon|postmaster|bounces?|notifications?|notify|bildirim|bilgi|info|iletisim|contact|team|ekip)(?:$|[._\-+0-9])/, category: 'SYSTEM_AUTO', weight: 16, automated: true }
  ];

  // Alt-domain önek ipuçları
  var SUBDOMAIN_HINTS = [
    { prefix: 'newsletter.', category: 'NEWS_NEWSLETTER',  weight: 48 },
    { prefix: 'bulten.',     category: 'NEWS_NEWSLETTER',  weight: 48 },
    { prefix: 'news.',       category: 'NEWS_NEWSLETTER',  weight: 42 },
    { prefix: 'digest.',     category: 'NEWS_NEWSLETTER',  weight: 46 },
    { prefix: 'promo.',      category: 'PROMOTIONS',       weight: 48 },
    { prefix: 'kampanya.',   category: 'PROMOTIONS',       weight: 48 },
    { prefix: 'marketing.',  category: 'PROMOTIONS',       weight: 44 },
    { prefix: 'billing.',    category: 'INVOICES_RECEIPTS',weight: 48 },
    { prefix: 'invoice.',    category: 'INVOICES_RECEIPTS',weight: 48 },
    { prefix: 'fatura.',     category: 'INVOICES_RECEIPTS',weight: 50 },
    { prefix: 'efatura.',    category: 'INVOICES_RECEIPTS',weight: 52 },
    { prefix: 'security.',   category: 'SECURITY_OTP',     weight: 48 },
    { prefix: 'auth.',       category: 'SECURITY_OTP',     weight: 44 },
    { prefix: 'kargo.',      category: 'CARGO_TRACKING',   weight: 50 },
    { prefix: 'shipping.',   category: 'CARGO_TRACKING',   weight: 48 },
    { prefix: 'tracking.',   category: 'CARGO_TRACKING',   weight: 48 },
    { prefix: 'support.',    category: 'SUPPORT_TICKETS',  weight: 44 },
    { prefix: 'help.',       category: 'SUPPORT_TICKETS',  weight: 40 },
    { prefix: 'careers.',    category: 'JOBS_CAREER',      weight: 46 },
    { prefix: 'jobs.',       category: 'JOBS_CAREER',      weight: 46 },
    { prefix: 'status.',     category: 'DEV_TECH',         weight: 42 },
    { prefix: 'alerts.',     category: 'DEV_TECH',         weight: 38 }
  ];

  function extractRootDomain(domain) {
    if (!domain) return '';
    var parts = domain.toLowerCase().split('.');
    if (parts.length <= 2) return domain.toLowerCase();
    var lastTwo = parts[parts.length - 2] + '.' + parts[parts.length - 1];
    if (MULTI_TLDS[lastTwo] && parts.length >= 3) {
      return parts[parts.length - 3] + '.' + lastTwo;
    }
    return lastTwo;
  }

  /**
   * "Ahmet Yılmaz <ahmet+etiket@mail.example.com.tr>" formatını güvenle ayrıştırır.
   * Ayrıca plus-addressing temel adresini de (ahmet@...) döndürür.
   */
  function parseAddress(rawFrom) {
    if (!rawFrom) {
      return { displayName: '', email: '', baseEmail: '', local: '', domain: '', rootDomain: '', tld: '' };
    }
    var str = String(rawFrom).trim();
    var email = '';
    var displayName = '';

    var lt = str.lastIndexOf('<');
    var gt = str.indexOf('>', lt + 1);
    if (lt !== -1 && gt !== -1) {
      displayName = str.substring(0, lt).replace(/^["'\s]+|["'\s]+$/g, '');
      if (displayName.indexOf('=?') !== -1 && typeof MK_AC !== 'undefined' && MK_AC.decodeRfc2047) {
        displayName = MK_AC.decodeRfc2047(displayName).replace(/^["'\s]+|["'\s]+$/g, '');
      }
      email = str.substring(lt + 1, gt).trim().toLowerCase();
    } else {
      var m = str.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
      email = m ? m[0].toLowerCase() : str.toLowerCase();
    }

    var at = email.indexOf('@');
    var local = at !== -1 ? email.substring(0, at) : email;
    var domain = at !== -1 ? email.substring(at + 1) : '';
    var rootDomain = extractRootDomain(domain);
    var plusIdx = local.indexOf('+');
    var baseEmail = (plusIdx !== -1 && domain) ? (local.substring(0, plusIdx) + '@' + domain) : email;
    var lastDot = domain.lastIndexOf('.');
    var tld = lastDot !== -1 ? domain.substring(lastDot) : '';

    return {
      displayName: displayName,
      email: email,
      baseEmail: baseEmail,
      local: local,
      domain: domain,
      rootDomain: rootDomain,
      tld: tld
    };
  }

  function lookupDomain(domain, rootDomain) {
    if (DOMAIN_MAP[domain]) return DOMAIN_MAP[domain];
    // 1 seviye üst alt-domain kontrolü (BUG #22 FIX: mail.calendar-notification.google.com vb.)
    if (domain) {
      var firstDot = domain.indexOf('.');
      if (firstDot !== -1) {
        var parentSub = domain.substring(firstDot + 1);
        if (parentSub !== rootDomain && DOMAIN_MAP[parentSub]) return DOMAIN_MAP[parentSub];
      }
    }
    if (rootDomain && DOMAIN_MAP[rootDomain]) return DOMAIN_MAP[rootDomain];
    return null;
  }

  /**
   * Phishing Kalkanı: Gönderici görünen adı korunan bir markayı taklit ediyor
   * ama gönderen domain o markanın resmi domainlerinden biri DEĞİLSE tespit eder.
   */
  function detectBrandImpersonation(addr, normDisplayName) {
    if (!normDisplayName || !addr.rootDomain) return null;
    // Zaten bilinen güvenilir bir platform domainindeyse taklit sayma (ör. LinkedIn veya Şikayetvar)
    if (DOMAIN_MAP[addr.domain] || DOMAIN_MAP[addr.rootDomain]) return null;

    for (var i = 0; i < BRAND_GUARD.length; i++) {
      var entry = BRAND_GUARD[i];
      if (normDisplayName.indexOf(entry.brand) !== -1) {
        var allowed = false;
        for (var j = 0; j < entry.domains.length; j++) {
          if (addr.rootDomain === entry.domains[j] || addr.domain === entry.domains[j]) {
            allowed = true;
            break;
          }
        }
        if (!allowed) {
          return entry.brand;
        }
      }
    }
    return null;
  }

  // Hızlı O(1) tam local-part önbelleği (maillerin %90'ında 16 regex'i atlar!)
  var EXACT_LOCAL_MAP = {
    'noreply':        { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'no-reply':       { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'no.reply':       { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'donotreply':     { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'do-not-reply':   { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'notifications':  { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'bildirim':       { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'bilgi':          { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'info':           { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'security':       { category: 'SECURITY_OTP',      weight: 52, automated: true },
    'verify':         { category: 'SECURITY_OTP',      weight: 52, automated: true },
    'auth':           { category: 'SECURITY_OTP',      weight: 52, automated: true },
    'otp':            { category: 'SECURITY_OTP',      weight: 52, automated: true },
    'fatura':         { category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    'efatura':        { category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    'e-fatura':       { category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    'billing':        { category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    'invoice':        { category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    'ekstre':         { category: 'FINANCE_BANK',      weight: 50, automated: true },
    'dekont':         { category: 'FINANCE_BANK',      weight: 50, automated: true },
    'kargo':          { category: 'CARGO_TRACKING',    weight: 54, automated: true },
    'shipping':       { category: 'CARGO_TRACKING',    weight: 54, automated: true },
    'siparis':        { category: 'SHOPPING_ORDERS',   weight: 50, automated: true },
    'orders':         { category: 'SHOPPING_ORDERS',   weight: 50, automated: true },
    'bulten':         { category: 'NEWS_NEWSLETTER',   weight: 52, automated: true },
    'newsletter':     { category: 'NEWS_NEWSLETTER',   weight: 52, automated: true },
    'haber':          { category: 'NEWS_NEWSLETTER',   weight: 52, automated: true },
    'kampanya':       { category: 'PROMOTIONS',        weight: 50, automated: true },
    'promo':          { category: 'PROMOTIONS',        weight: 50, automated: true },
    'deals':          { category: 'PROMOTIONS',        weight: 50, automated: true },
    'marketing':      { category: 'PROMOTIONS',        weight: 50, automated: true },
    'bilet':          { category: 'EVENTS_TICKETS',    weight: 48, automated: true },
    'randevu':        { category: 'HEALTH_MEDICAL',    weight: 50, automated: true },
    'kariyer':        { category: 'JOBS_CAREER',       weight: 50, automated: true },
    'ik':             { category: 'JOBS_CAREER',       weight: 50, automated: true },
    'legal':          { category: 'LEGAL_POLICY',      weight: 54, automated: true },
    'kvkk':           { category: 'LEGAL_POLICY',      weight: 54, automated: true },
    'support':        { category: 'SUPPORT_TICKETS',   weight: 42, automated: true },
    'destek':         { category: 'SUPPORT_TICKETS',   weight: 42, automated: true },
    'help':           { category: 'SUPPORT_TICKETS',   weight: 42, automated: true }
  };

  function matchLocalPart(local) {
    if (!local) return null;
    var exact = EXACT_LOCAL_MAP[local];
    if (exact) return exact;
    for (var i = 0; i < LOCAL_PART_RULES.length; i++) {
      if (LOCAL_PART_RULES[i].match.test(local)) return LOCAL_PART_RULES[i];
    }
    return null;
  }

  /**
   * Domain Taklidi Dedektörü (BLINDSPOT #7 FIX):
   * Gönderen görünen adı boş olsa bile domainin kendisi resmi bir banka/devlet markasını
   * taklit ediyorsa (ör. "garanti-bbva-destek.com", "edevlet-iade.net") tespit eder!
   */
  function detectDomainBrandSpoof(addr) {
    if (!addr || !addr.rootDomain) return null;
    if (DOMAIN_MAP[addr.domain] || DOMAIN_MAP[addr.rootDomain]) return null;
    if (PERSONAL_PROVIDERS[addr.rootDomain]) return null;

    var d = addr.rootDomain;
    for (var i = 0; i < DOMAIN_BRAND_SPOOF_STEMS.length; i++) {
      var entry = DOMAIN_BRAND_SPOOF_STEMS[i];
      if (d.indexOf(entry.stem) !== -1) {
        var allowed = false;
        for (var j = 0; j < entry.domains.length; j++) {
          if (d === entry.domains[j]) { allowed = true; break; }
        }
        if (!allowed) return entry.stem;
      }
    }
    return null;
  }

  return {
    PERSONAL_PROVIDERS: PERSONAL_PROVIDERS,
    SUSPICIOUS_TLDS: SUSPICIOUS_TLDS,
    TLD_RULES: TLD_RULES,
    ESP_MARKERS: ESP_MARKERS,
    LOCAL_PART_RULES: LOCAL_PART_RULES,
    SUBDOMAIN_HINTS: SUBDOMAIN_HINTS,
    OUTREACH_DOMAIN_HINTS: OUTREACH_DOMAIN_HINTS,
    NEWSLETTER_DOMAIN_HINTS: NEWSLETTER_DOMAIN_HINTS,
    DOMAIN_COUNT: DOMAIN_COUNT,
    parseAddress: parseAddress,
    extractRootDomain: extractRootDomain,
    lookupDomain: lookupDomain,
    matchLocalPart: matchLocalPart,
    detectBrandImpersonation: detectBrandImpersonation,
    detectDomainBrandSpoof: detectDomainBrandSpoof
  };
})();


// ----------------------------------------------------------------------------
// SOURCE: 04_Patterns.gs
// ----------------------------------------------------------------------------

/**
 * MailKatman v2.0 — Modül 04: 600+ Türkçe & İngilizce Kalıp Sözlüğü,
 * 9 Yapısal Mikro-Regex ve Ek Dosya (Attachment) Sınıflandırıcısı
 */

var MK_PATTERNS = (function () {
  var RAW_KEYWORDS = [
    // =====================================================================
    // 1. ŞÜPHELİ & PHISHING (Acil baskı / sahte askıya alma kalıpları)
    // =====================================================================
    ['hesabiniz askiya alindi', 'PHISHING_SUSPECT', 48],
    ['hesabiniz kapatilacaktir', 'PHISHING_SUSPECT', 52],
    ['hesabiniz bloke edilmistir', 'PHISHING_SUSPECT', 48],
    ['24 saat icinde dogrulayin', 'PHISHING_SUSPECT', 60],
    ['hemen dogrulama yapmazsaniz', 'PHISHING_SUSPECT', 62],
    ['kargonuz gumrukte takildi', 'PHISHING_SUSPECT', 58],
    ['teslimat ucreti odenmedi', 'PHISHING_SUSPECT', 56],
    ['account will be suspended', 'PHISHING_SUSPECT', 54],
    ['account has been suspended', 'PHISHING_SUSPECT', 48],
    ['verify immediately to avoid', 'PHISHING_SUSPECT', 64],
    ['urgent action required', 'PHISHING_SUSPECT', 38],
    ['unclaimed prize', 'PHISHING_SUSPECT', 62],
    ['you have won a', 'PHISHING_SUSPECT', 58],
    ['wire transfer urgent', 'PHISHING_SUSPECT', 58],
    ['click here to verify your bank', 'PHISHING_SUSPECT', 66],
    ['customs fee required', 'PHISHING_SUSPECT', 58],

    // =====================================================================
    // 2. GÜVENLİK & OTP
    // =====================================================================
    ['dogrulama kodu', 'SECURITY_OTP', 74],
    ['dogrulama kodunuz', 'SECURITY_OTP', 78],
    ['onay kodu', 'SECURITY_OTP', 70],
    ['onay kodunuz', 'SECURITY_OTP', 74],
    ['guvenlik kodu', 'SECURITY_OTP', 74],
    ['guvenlik kodunuz', 'SECURITY_OTP', 76],
    ['tek kullanimlik sifre', 'SECURITY_OTP', 80],
    ['tek kullanimlik kod', 'SECURITY_OTP', 80],
    ['tek kullanimlik parola', 'SECURITY_OTP', 80],
    ['giris kodu', 'SECURITY_OTP', 72],
    ['steam guard', 'SECURITY_OTP', 78],
    ['sifre sifirlama', 'SECURITY_OTP', 70],
    ['sifrenizi sifirlayin', 'SECURITY_OTP', 72],
    ['parola sifirlama', 'SECURITY_OTP', 70],
    ['parolanizi degistirin', 'SECURITY_OTP', 66],
    ['yeni cihazdan giris', 'SECURITY_OTP', 68],
    ['yeni oturum acildi', 'SECURITY_OTP', 68],
    ['supheli giris', 'SECURITY_OTP', 72],
    ['guvenlik uyarisi', 'SECURITY_OTP', 68],
    ['iki faktorlu', 'SECURITY_OTP', 66],
    ['iki asamali dogrulama', 'SECURITY_OTP', 68],
    ['hesabiniza giris yapildi', 'SECURITY_OTP', 66],
    ['oturum acma bildirimi', 'SECURITY_OTP', 66],
    ['e-posta adresinizi dogrulayin', 'SECURITY_OTP', 62],
    ['eposta dogrulama', 'SECURITY_OTP', 62],
    ['hesabinizi dogrulayin', 'SECURITY_OTP', 62],
    ['verification code', 'SECURITY_OTP', 78],
    ['security code', 'SECURITY_OTP', 76],
    ['login code', 'SECURITY_OTP', 74],
    ['sign-in code', 'SECURITY_OTP', 74],
    ['signin code', 'SECURITY_OTP', 74],
    ['one-time password', 'SECURITY_OTP', 80],
    ['one-time code', 'SECURITY_OTP', 78],
    ['one time passcode', 'SECURITY_OTP', 78],
    ['passcode', 'SECURITY_OTP', 62],
    ['otp', 'SECURITY_OTP', 60],
    ['2fa', 'SECURITY_OTP', 62],
    ['mfa', 'SECURITY_OTP', 56],
    ['reset your password', 'SECURITY_OTP', 72],
    ['password reset', 'SECURITY_OTP', 70],
    ['forgot password', 'SECURITY_OTP', 66],
    ['security alert', 'SECURITY_OTP', 70],
    ['new sign-in', 'SECURITY_OTP', 68],
    ['new login detected', 'SECURITY_OTP', 72],
    ['unusual sign-in', 'SECURITY_OTP', 72],
    ['verify your device', 'SECURITY_OTP', 70],
    ['confirm your email', 'SECURITY_OTP', 58],
    ['verify your email', 'SECURITY_OTP', 60],
    ['magic link', 'SECURITY_OTP', 60],
    ['recovery code', 'SECURITY_OTP', 68],
    ['kurtarma kodu', 'SECURITY_OTP', 70],

    // =====================================================================
    // 3. RESMİ & DEVLET
    // =====================================================================
    ['e-devlet', 'GOVERNMENT', 70],
    ['tebligat', 'GOVERNMENT', 72],
    ['e-tebligat', 'GOVERNMENT', 78],
    ['uets', 'GOVERNMENT', 68],
    ['uyap', 'GOVERNMENT', 72],
    ['gelir idaresi', 'GOVERNMENT', 70],
    ['vergi dairesi', 'GOVERNMENT', 68],
    ['vergi borcu', 'GOVERNMENT', 66],
    ['motorlu tasitlar vergisi', 'GOVERNMENT', 70],
    ['sosyal guvenlik', 'GOVERNMENT', 64],
    ['sgk', 'GOVERNMENT', 58],
    ['nufus mudurlugu', 'GOVERNMENT', 70],
    ['pasaport randevu', 'GOVERNMENT', 70],
    ['ehliyet randevu', 'GOVERNMENT', 70],
    ['askerlik', 'GOVERNMENT', 58],
    ['belediye', 'GOVERNMENT', 48],
    ['kaymakamlik', 'GOVERNMENT', 62],
    ['valilik', 'GOVERNMENT', 62],
    ['resmi gazete', 'GOVERNMENT', 64],
    ['icra dairesi', 'GOVERNMENT', 74],
    ['mahkeme', 'GOVERNMENT', 56],
    ['noterlik', 'GOVERNMENT', 64],
    ['tapu kadastro', 'GOVERNMENT', 68],
    ['cimer', 'GOVERNMENT', 68],
    ['iskur', 'GOVERNMENT', 62],
    ['turkiye cumhuriyeti', 'GOVERNMENT', 54],

    // =====================================================================
    // 4. SAĞLIK & RANDEVU
    // =====================================================================
    ['mhrs', 'HEALTH_MEDICAL', 74],
    ['e-nabiz', 'HEALTH_MEDICAL', 74],
    ['hastane randevu', 'HEALTH_MEDICAL', 74],
    ['doktor randevu', 'HEALTH_MEDICAL', 74],
    ['muayene randevu', 'HEALTH_MEDICAL', 74],
    ['randevunuz olusturuldu', 'HEALTH_MEDICAL', 54],
    ['tahlil sonuclariniz', 'HEALTH_MEDICAL', 76],
    ['laboratuvar sonucu', 'HEALTH_MEDICAL', 74],
    ['kan tahlili', 'HEALTH_MEDICAL', 70],
    ['radyoloji raporu', 'HEALTH_MEDICAL', 72],
    ['e-recete', 'HEALTH_MEDICAL', 74],
    ['recete kodu', 'HEALTH_MEDICAL', 72],
    ['poliklinik', 'HEALTH_MEDICAL', 66],
    ['dis klinigi', 'HEALTH_MEDICAL', 64],
    ['saglik sigortasi', 'HEALTH_MEDICAL', 62],
    ['tamamlayici saglik', 'HEALTH_MEDICAL', 66],
    ['check-up', 'HEALTH_MEDICAL', 58],
    ['medical appointment', 'HEALTH_MEDICAL', 72],
    ['lab results', 'HEALTH_MEDICAL', 72],
    ['prescription ready', 'HEALTH_MEDICAL', 72],
    ['patient portal', 'HEALTH_MEDICAL', 68],
    ['doctor appointment', 'HEALTH_MEDICAL', 72],

    // =====================================================================
    // 5. FATURA & MAKBUZ
    // =====================================================================
    ['e-arsiv fatura', 'INVOICES_RECEIPTS', 74],
    ['e-fatura', 'INVOICES_RECEIPTS', 72],
    ['earsiv fatura', 'INVOICES_RECEIPTS', 74],
    ['faturaniz hazir', 'INVOICES_RECEIPTS', 74],
    ['faturaniz olusturuldu', 'INVOICES_RECEIPTS', 74],
    ['faturaniz kesildi', 'INVOICES_RECEIPTS', 74],
    ['fatura ozeti', 'INVOICES_RECEIPTS', 68],
    ['fatura bilgilendirme', 'INVOICES_RECEIPTS', 68],
    ['fatura detayi', 'INVOICES_RECEIPTS', 68],
    ['elektrik faturasi', 'INVOICES_RECEIPTS', 74],
    ['dogalgaz faturasi', 'INVOICES_RECEIPTS', 74],
    ['su faturasi', 'INVOICES_RECEIPTS', 74],
    ['internet faturasi', 'INVOICES_RECEIPTS', 74],
    ['fatura', 'INVOICES_RECEIPTS', 46],
    ['odeme makbuzu', 'INVOICES_RECEIPTS', 72],
    ['satin alma makbuzu', 'INVOICES_RECEIPTS', 72],
    ['satinalma makbuzu', 'INVOICES_RECEIPTS', 72],
    ['odeme alindi', 'INVOICES_RECEIPTS', 64],
    ['odemesi alindi', 'INVOICES_RECEIPTS', 64],
    ['odemeniz basarili', 'INVOICES_RECEIPTS', 64],
    ['odeme onayi', 'INVOICES_RECEIPTS', 62],
    ['tahsilat makbuzu', 'INVOICES_RECEIPTS', 72],
    ['serbest meslek makbuzu', 'INVOICES_RECEIPTS', 74],
    ['invoice', 'INVOICES_RECEIPTS', 62],
    ['tax invoice', 'INVOICES_RECEIPTS', 72],
    ['payment receipt', 'INVOICES_RECEIPTS', 72],
    ['receipt for your payment', 'INVOICES_RECEIPTS', 74],
    ['your receipt', 'INVOICES_RECEIPTS', 66],
    ['payment received', 'INVOICES_RECEIPTS', 64],
    ['payment confirmation', 'INVOICES_RECEIPTS', 64],
    ['billing receipt', 'INVOICES_RECEIPTS', 70],
    ['receipt', 'INVOICES_RECEIPTS', 46],
    ['iade tutari', 'INVOICES_RECEIPTS', 58],
    ['refund processed', 'INVOICES_RECEIPTS', 60],

    // =====================================================================
    // 6. KRİPTO & YATIRIM
    // =====================================================================
    ['kripto cekim', 'CRYPTO_INVEST', 72],
    ['kripto yatirma', 'CRYPTO_INVEST', 72],
    ['bitcoin', 'CRYPTO_INVEST', 48],
    ['ethereum', 'CRYPTO_INVEST', 48],
    ['usdt', 'CRYPTO_INVEST', 56],
    ['hisse senedi', 'CRYPTO_INVEST', 66],
    ['halka arz', 'CRYPTO_INVEST', 72],
    ['temettu', 'CRYPTO_INVEST', 68],
    ['portfoy ozeti', 'CRYPTO_INVEST', 66],
    ['borsa istanbul', 'CRYPTO_INVEST', 66],
    ['bist 100', 'CRYPTO_INVEST', 60],
    ['yatirim hesabi', 'CRYPTO_INVEST', 64],
    ['fon alim', 'CRYPTO_INVEST', 64],
    ['emir gerceklesti', 'CRYPTO_INVEST', 68],
    ['limit emir', 'CRYPTO_INVEST', 66],
    ['margin call', 'CRYPTO_INVEST', 72],
    ['withdrawal confirmed', 'CRYPTO_INVEST', 66],
    ['deposit confirmed', 'CRYPTO_INVEST', 64],
    ['order filled', 'CRYPTO_INVEST', 64],
    ['staking reward', 'CRYPTO_INVEST', 68],
    ['dividend paid', 'CRYPTO_INVEST', 68],
    ['trade confirmation', 'CRYPTO_INVEST', 68],
    ['portfolio summary', 'CRYPTO_INVEST', 62],

    // =====================================================================
    // 7. BANKA & HESAP
    // =====================================================================
    ['kredi karti ekstresi', 'FINANCE_BANK', 74],
    ['kredi karti hesap ozeti', 'FINANCE_BANK', 74],
    ['hesap ozeti', 'FINANCE_BANK', 68],
    ['ekstre', 'FINANCE_BANK', 64],
    ['dekont', 'FINANCE_BANK', 68],
    ['havale', 'FINANCE_BANK', 60],
    ['eft', 'FINANCE_BANK', 54],
    ['fast islemi', 'FINANCE_BANK', 66],
    ['para transferi', 'FINANCE_BANK', 66],
    ['iban', 'FINANCE_BANK', 50],
    ['son odeme tarihi', 'FINANCE_BANK', 64],
    ['asgari odeme', 'FINANCE_BANK', 68],
    ['donem borcu', 'FINANCE_BANK', 70],
    ['kart harcama', 'FINANCE_BANK', 66],
    ['hesap hareketleri', 'FINANCE_BANK', 68],
    ['kredi basvurunuz', 'FINANCE_BANK', 66],
    ['kredi taksiti', 'FINANCE_BANK', 66],
    ['bakiye', 'FINANCE_BANK', 44],
    ['bank statement', 'FINANCE_BANK', 70],
    ['billing statement', 'FINANCE_BANK', 64],
    ['credit card statement', 'FINANCE_BANK', 72],
    ['wire transfer', 'FINANCE_BANK', 64],
    ['direct deposit', 'FINANCE_BANK', 64],
    ['account balance', 'FINANCE_BANK', 62],
    ['payout sent', 'FINANCE_BANK', 62],

    // =====================================================================
    // 8. KARGO & TESLİMAT
    // =====================================================================
    ['siparisiniz kargoya verildi', 'CARGO_TRACKING', 78],
    ['kargoya verildi', 'CARGO_TRACKING', 74],
    ['kargonuz yola cikti', 'CARGO_TRACKING', 76],
    ['dagitima cikti', 'CARGO_TRACKING', 76],
    ['kargonuz dagitimda', 'CARGO_TRACKING', 76],
    ['gonderiniz dagitimda', 'CARGO_TRACKING', 76],
    ['subeye ulasti', 'CARGO_TRACKING', 72],
    ['teslimat kodu', 'CARGO_TRACKING', 68],
    ['teslim edildi', 'CARGO_TRACKING', 66],
    ['siparisiniz teslim edildi', 'CARGO_TRACKING', 76],
    ['kargo takip', 'CARGO_TRACKING', 72],
    ['takip numarasi', 'CARGO_TRACKING', 62],
    ['gonderi kodu', 'CARGO_TRACKING', 64],
    ['kurye yolda', 'CARGO_TRACKING', 68],
    ['has shipped', 'CARGO_TRACKING', 74],
    ['order shipped', 'CARGO_TRACKING', 74],
    ['out for delivery', 'CARGO_TRACKING', 76],
    ['package delivered', 'CARGO_TRACKING', 74],
    ['tracking number', 'CARGO_TRACKING', 68],
    ['shipment notification', 'CARGO_TRACKING', 70],
    ['in transit', 'CARGO_TRACKING', 64],
    ['delivery attempted', 'CARGO_TRACKING', 70],
    ['arriving today', 'CARGO_TRACKING', 66],

    // =====================================================================
    // 9. YEMEK & MARKET
    // =====================================================================
    ['yemek siparisiniz', 'FOOD_DELIVERY', 74],
    ['restoran siparisinizi', 'FOOD_DELIVERY', 74],
    ['siparisiniz hazirlaniyor', 'FOOD_DELIVERY', 66],
    ['kurye kapinizda', 'FOOD_DELIVERY', 70],
    ['market siparisiniz', 'FOOD_DELIVERY', 74],
    ['getir yemek', 'FOOD_DELIVERY', 72],
    ['trendyol yemek', 'FOOD_DELIVERY', 74],
    ['trendyol hizli market', 'FOOD_DELIVERY', 74],
    ['migros hemen', 'FOOD_DELIVERY', 72],
    ['yemeksepeti', 'FOOD_DELIVERY', 62],
    ['afiyet olsun', 'FOOD_DELIVERY', 58],
    ['your food order', 'FOOD_DELIVERY', 72],
    ['restaurant is preparing', 'FOOD_DELIVERY', 72],
    ['order from ubereats', 'FOOD_DELIVERY', 74],

    // =====================================================================
    // 10. SİPARİŞ & ALIŞVERİŞ
    // =====================================================================
    ['siparisiniz alindi', 'SHOPPING_ORDERS', 70],
    ['siparisiniz onaylandi', 'SHOPPING_ORDERS', 70],
    ['siparis ozeti', 'SHOPPING_ORDERS', 66],
    ['siparis numarasi', 'SHOPPING_ORDERS', 62],
    ['siparis iptal', 'SHOPPING_ORDERS', 68],
    ['iade talebiniz', 'SHOPPING_ORDERS', 68],
    ['iade kodu', 'SHOPPING_ORDERS', 66],
    ['iade onaylandi', 'SHOPPING_ORDERS', 68],
    ['urun degerlendirme', 'SHOPPING_ORDERS', 54],
    ['urununu degerlendir', 'SHOPPING_ORDERS', 56],
    ['order confirmed', 'SHOPPING_ORDERS', 68],
    ['order confirmation', 'SHOPPING_ORDERS', 68],
    ['thank you for your order', 'SHOPPING_ORDERS', 68],
    ['return label', 'SHOPPING_ORDERS', 64],
    ['return request', 'SHOPPING_ORDERS', 64],
    ['your order', 'SHOPPING_ORDERS', 44],

    // =====================================================================
    // 11. SEYAHAT & ULAŞIM
    // =====================================================================
    ['ucus bilgileri', 'TRAVEL_FLIGHTS', 72],
    ['ucus bileti', 'TRAVEL_FLIGHTS', 74],
    ['elektronik bilet', 'TRAVEL_FLIGHTS', 70],
    ['binis karti', 'TRAVEL_FLIGHTS', 76],
    ['online check-in', 'TRAVEL_FLIGHTS', 74],
    ['check-in acildi', 'TRAVEL_FLIGHTS', 74],
    ['otel rezervasyon', 'TRAVEL_FLIGHTS', 72],
    ['rezervasyon onay', 'TRAVEL_FLIGHTS', 64],
    ['otobus bileti', 'TRAVEL_FLIGHTS', 74],
    ['tren bileti', 'TRAVEL_FLIGHTS', 74],
    ['yht bileti', 'TRAVEL_FLIGHTS', 74],
    ['arac kiralama', 'TRAVEL_FLIGHTS', 66],
    ['yolculuk ozeti', 'TRAVEL_FLIGHTS', 66],
    ['pnr', 'TRAVEL_FLIGHTS', 58],
    ['boarding pass', 'TRAVEL_FLIGHTS', 76],
    ['flight confirmation', 'TRAVEL_FLIGHTS', 74],
    ['flight itinerary', 'TRAVEL_FLIGHTS', 74],
    ['itinerary', 'TRAVEL_FLIGHTS', 64],
    ['hotel booking', 'TRAVEL_FLIGHTS', 70],
    ['reservation confirmed', 'TRAVEL_FLIGHTS', 66],
    ['e-ticket', 'TRAVEL_FLIGHTS', 70],
    ['your trip with uber', 'TRAVEL_FLIGHTS', 72],
    ['check-in', 'TRAVEL_FLIGHTS', 48],

    // =====================================================================
    // 12. ETKİNLİK & BİLET
    // =====================================================================
    ['konser bileti', 'EVENTS_TICKETS', 74],
    ['sinema bileti', 'EVENTS_TICKETS', 74],
    ['tiyatro bileti', 'EVENTS_TICKETS', 74],
    ['mac bileti', 'EVENTS_TICKETS', 74],
    ['etkinlik bileti', 'EVENTS_TICKETS', 74],
    ['etkinlik kaydiniz', 'EVENTS_TICKETS', 70],
    ['konferans kayit', 'EVENTS_TICKETS', 68],
    ['festival bileti', 'EVENTS_TICKETS', 74],
    ['qr bilet', 'EVENTS_TICKETS', 70],
    ['biletiniz hazir', 'EVENTS_TICKETS', 68],
    ['concert ticket', 'EVENTS_TICKETS', 74],
    ['event registration', 'EVENTS_TICKETS', 68],
    ['your tickets', 'EVENTS_TICKETS', 62],
    ['rsvp confirmed', 'EVENTS_TICKETS', 66],
    ['you are registered for', 'EVENTS_TICKETS', 64],

    // =====================================================================
    // 13. DESTEK & TALEP
    // =====================================================================
    ['destek talebiniz', 'SUPPORT_TICKETS', 72],
    ['talep numarasi', 'SUPPORT_TICKETS', 68],
    ['talep no', 'SUPPORT_TICKETS', 64],
    ['destek kaydiniz', 'SUPPORT_TICKETS', 72],
    ['sikayetiniz', 'SUPPORT_TICKETS', 60],
    ['musteri hizmetleri', 'SUPPORT_TICKETS', 54],
    ['talebiniz cozuldu', 'SUPPORT_TICKETS', 70],
    ['talebiniz alindi', 'SUPPORT_TICKETS', 68],
    ['support ticket', 'SUPPORT_TICKETS', 72],
    ['ticket #', 'SUPPORT_TICKETS', 68, false],
    ['request received', 'SUPPORT_TICKETS', 62],
    ['case #', 'SUPPORT_TICKETS', 64, false],
    ['we received your request', 'SUPPORT_TICKETS', 68],
    ['your ticket has been updated', 'SUPPORT_TICKETS', 74],
    ['how did we do', 'SUPPORT_TICKETS', 52],

    // =====================================================================
    // 14. KARİYER & İK
    // =====================================================================
    ['mulakat daveti', 'JOBS_CAREER', 76],
    ['mulakat', 'JOBS_CAREER', 66],
    ['is basvurusu', 'JOBS_CAREER', 70],
    ['basvurunuz alindi', 'JOBS_CAREER', 64],
    ['basvurunuz inceleniyor', 'JOBS_CAREER', 68],
    ['is ilani', 'JOBS_CAREER', 60],
    ['is firsati', 'JOBS_CAREER', 58],
    ['ozgecmis', 'JOBS_CAREER', 58],
    ['insan kaynaklari', 'JOBS_CAREER', 62],
    ['bordro', 'JOBS_CAREER', 68],
    ['maas bordrosu', 'JOBS_CAREER', 74],
    ['teklif mektubu', 'JOBS_CAREER', 70],
    ['job application', 'JOBS_CAREER', 70],
    ['interview invitation', 'JOBS_CAREER', 74],
    ['technical interview', 'JOBS_CAREER', 74],
    ['hiring team', 'JOBS_CAREER', 64],
    ['recruiter', 'JOBS_CAREER', 58],
    ['offer letter', 'JOBS_CAREER', 70],
    ['application status', 'JOBS_CAREER', 66],
    ['thank you for applying', 'JOBS_CAREER', 72],
    ['basvurdugunuz icin tesekkur', 'JOBS_CAREER', 70],

    // =====================================================================
    // 15. İŞ & TOPLANTI
    // =====================================================================
    ['toplanti daveti', 'WORK_MEETINGS', 70],
    ['toplanti notlari', 'WORK_MEETINGS', 66],
    ['davet:', 'WORK_MEETINGS', 54, false],
    ['invitation:', 'WORK_MEETINGS', 56, false],
    ['updated invitation:', 'WORK_MEETINGS', 64, false],
    ['canceled event:', 'WORK_MEETINGS', 64, false],
    ['meeting invite', 'WORK_MEETINGS', 70],
    ['meeting notes', 'WORK_MEETINGS', 64],
    ['assigned to you', 'WORK_MEETINGS', 62],
    ['mentioned you in', 'WORK_MEETINGS', 54],
    ['shared a document', 'WORK_MEETINGS', 60],
    ['shared a folder', 'WORK_MEETINGS', 60],
    ['dokuman paylasti', 'WORK_MEETINGS', 62],
    ['dosya paylasti', 'WORK_MEETINGS', 60],
    ['imza bekliyor', 'WORK_MEETINGS', 64],
    ['please sign', 'WORK_MEETINGS', 60],
    ['sprint', 'WORK_MEETINGS', 38],

    // =====================================================================
    // 16. YAZILIM & DEV
    // =====================================================================
    ['pull request', 'DEV_TECH', 70],
    ['merge request', 'DEV_TECH', 70],
    ['commit', 'DEV_TECH', 46],
    ['build failed', 'DEV_TECH', 74],
    ['build succeeded', 'DEV_TECH', 66],
    ['workflow run', 'DEV_TECH', 68],
    ['github actions', 'DEV_TECH', 72],
    ['deployment failed', 'DEV_TECH', 74],
    ['deployment succeeded', 'DEV_TECH', 66],
    ['production deploy', 'DEV_TECH', 68],
    ['dependabot', 'DEV_TECH', 74],
    ['vulnerability alert', 'DEV_TECH', 68],
    ['ssl certificate', 'DEV_TECH', 68],
    ['ssl sertifikasi', 'DEV_TECH', 68],
    ['domain renewal', 'DEV_TECH', 64],
    ['alan adi yenileme', 'DEV_TECH', 66],
    ['sunucu bakimi', 'DEV_TECH', 64],
    ['webhook', 'DEV_TECH', 60],
    ['stack trace', 'DEV_TECH', 66],
    ['ci/cd', 'DEV_TECH', 64],
    ['repository', 'DEV_TECH', 50],
    ['release v', 'DEV_TECH', 48, false],
    ['dns record', 'DEV_TECH', 62],
    ['downtime alert', 'DEV_TECH', 70],
    ['monitor is down', 'DEV_TECH', 72],

    // =====================================================================
    // 17. BULUT & AI SERVİSLERİ
    // =====================================================================
    ['api usage', 'AI_CLOUD_TOOLS', 64],
    ['api quota', 'AI_CLOUD_TOOLS', 68],
    ['rate limit', 'AI_CLOUD_TOOLS', 60],
    ['token limit', 'AI_CLOUD_TOOLS', 66],
    ['credit balance', 'AI_CLOUD_TOOLS', 60],
    ['api key', 'AI_CLOUD_TOOLS', 56],
    ['openai api', 'AI_CLOUD_TOOLS', 70],
    ['anthropic api', 'AI_CLOUD_TOOLS', 70],
    ['gemini api', 'AI_CLOUD_TOOLS', 70],
    ['fine-tuning', 'AI_CLOUD_TOOLS', 68],
    ['model deprecation', 'AI_CLOUD_TOOLS', 70],
    ['gpu instance', 'AI_CLOUD_TOOLS', 66],
    ['cloud console', 'AI_CLOUD_TOOLS', 62],
    ['quota exceeded', 'AI_CLOUD_TOOLS', 68],
    ['kullanim kotasi', 'AI_CLOUD_TOOLS', 64],

    // =====================================================================
    // 18. EĞİTİM & AKADEMİ
    // =====================================================================
    ['ders programi', 'EDUCATION', 66],
    ['sinav takvimi', 'EDUCATION', 70],
    ['sinav sonucu', 'EDUCATION', 72],
    ['vize sinavi', 'EDUCATION', 70],
    ['final sinavi', 'EDUCATION', 70],
    ['odev teslim', 'EDUCATION', 70],
    ['ogrenci isleri', 'EDUCATION', 72],
    ['ders kaydi', 'EDUCATION', 70],
    ['sertifikaniz hazir', 'EDUCATION', 68],
    ['kursunuzda yeni', 'EDUCATION', 64],
    ['egitim duyurusu', 'EDUCATION', 64],
    ['burs basvurusu', 'EDUCATION', 68],
    ['transkript', 'EDUCATION', 68],
    ['akademik takvim', 'EDUCATION', 70],
    ['tez savunma', 'EDUCATION', 70],
    ['course completed', 'EDUCATION', 66],
    ['certificate of completion', 'EDUCATION', 70],
    ['assignment due', 'EDUCATION', 70],
    ['new grade posted', 'EDUCATION', 72],
    ['lecture notes', 'EDUCATION', 64],
    ['syllabus', 'EDUCATION', 62],
    ['webinar kaydi', 'EDUCATION', 56],
    ['webinar', 'EDUCATION', 44],

    // =====================================================================
    // 19. HUKUK & POLİTİKA
    // =====================================================================
    ['gizlilik politikasi', 'LEGAL_POLICY', 70],
    ['gizlilik politikamiz', 'LEGAL_POLICY', 72],
    ['kullanim kosullari', 'LEGAL_POLICY', 70],
    ['kullanim sartlari', 'LEGAL_POLICY', 70],
    ['hizmet sartlari', 'LEGAL_POLICY', 70],
    ['kvkk', 'LEGAL_POLICY', 68],
    ['aydinlatma metni', 'LEGAL_POLICY', 70],
    ['sozlesme guncellemesi', 'LEGAL_POLICY', 72],
    ['kullanici sozlesmesi', 'LEGAL_POLICY', 68],
    ['privacy policy', 'LEGAL_POLICY', 70],
    ['terms of service', 'LEGAL_POLICY', 70],
    ['terms and conditions', 'LEGAL_POLICY', 68],
    ['updated our terms', 'LEGAL_POLICY', 74],
    ['updates to our privacy', 'LEGAL_POLICY', 74],
    ['user agreement', 'LEGAL_POLICY', 66],
    ['cookie policy', 'LEGAL_POLICY', 62],
    ['gdpr', 'LEGAL_POLICY', 62],

    // =====================================================================
    // 20. ABONELİK & ÜYELİK
    // =====================================================================
    ['aboneliginiz yenilendi', 'SUBSCRIPTIONS', 72],
    ['aboneliginiz yakinda yenilenecek', 'SUBSCRIPTIONS', 74],
    ['aboneliginiz iptal edildi', 'SUBSCRIPTIONS', 72],
    ['abonelik yenileme', 'SUBSCRIPTIONS', 70],
    ['uyeliginiz yenilendi', 'SUBSCRIPTIONS', 72],
    ['uyeliginiz sona eriyor', 'SUBSCRIPTIONS', 72],
    ['deneme sureniz bitiyor', 'SUBSCRIPTIONS', 74],
    ['ucretsiz deneme', 'SUBSCRIPTIONS', 54],
    ['plan degisikligi', 'SUBSCRIPTIONS', 64],
    ['otomatik yenileme', 'SUBSCRIPTIONS', 68],
    ['subscription renewed', 'SUBSCRIPTIONS', 72],
    ['subscription will renew', 'SUBSCRIPTIONS', 74],
    ['subscription canceled', 'SUBSCRIPTIONS', 72],
    ['subscription cancelled', 'SUBSCRIPTIONS', 72],
    ['membership renewal', 'SUBSCRIPTIONS', 70],
    ['your trial ends', 'SUBSCRIPTIONS', 74],
    ['free trial ending', 'SUBSCRIPTIONS', 74],
    ['plan upgraded', 'SUBSCRIPTIONS', 66],
    ['auto-renewal', 'SUBSCRIPTIONS', 66],

    // =====================================================================
    // 21. HABER & BÜLTEN
    // =====================================================================
    ['haftalik bulten', 'NEWS_NEWSLETTER', 68],
    ['gunluk bulten', 'NEWS_NEWSLETTER', 68],
    ['sabah bulteni', 'NEWS_NEWSLETTER', 68],
    ['aksam bulteni', 'NEWS_NEWSLETTER', 68],
    ['haber bulteni', 'NEWS_NEWSLETTER', 68],
    ['bulten', 'NEWS_NEWSLETTER', 50],
    ['haftanin ozeti', 'NEWS_NEWSLETTER', 64],
    ['gunun ozeti', 'NEWS_NEWSLETTER', 64],
    ['gundem ozeti', 'NEWS_NEWSLETTER', 64],
    ['son dakika', 'NEWS_NEWSLETTER', 60],
    ['kose yazisi', 'NEWS_NEWSLETTER', 58],
    ['yeni yazi yayinlandi', 'NEWS_NEWSLETTER', 64],
    ['newsletter', 'NEWS_NEWSLETTER', 58],
    ['weekly digest', 'NEWS_NEWSLETTER', 68],
    ['daily digest', 'NEWS_NEWSLETTER', 68],
    ['morning briefing', 'NEWS_NEWSLETTER', 68],
    ['roundup', 'NEWS_NEWSLETTER', 54],
    ['issue #', 'NEWS_NEWSLETTER', 56, false],
    ['edition #', 'NEWS_NEWSLETTER', 56, false],
    ['breaking news', 'NEWS_NEWSLETTER', 64],
    ['top stories', 'NEWS_NEWSLETTER', 62],
    ['editor picks', 'NEWS_NEWSLETTER', 58],
    ['read on the web', 'NEWS_NEWSLETTER', 52],
    ['tarayicida goruntule', 'NEWS_NEWSLETTER', 46],

    // =====================================================================
    // 22. PROMOSYON & İNDİRİM
    // =====================================================================
    ['buyuk indirim', 'PROMOTIONS', 66],
    ['sezon indirimi', 'PROMOTIONS', 66],
    ['sepette ek indirim', 'PROMOTIONS', 70],
    ['sepetinizde urun', 'PROMOTIONS', 70],
    ['sepetinde unuttun', 'PROMOTIONS', 70],
    ['kupon kodu', 'PROMOTIONS', 68],
    ['indirim kodu', 'PROMOTIONS', 68],
    ['hediye ceki', 'PROMOTIONS', 62],
    ['nakit iade', 'PROMOTIONS', 58],
    ['cashback', 'PROMOTIONS', 58],
    ['son gun', 'PROMOTIONS', 46],
    ['son saatler', 'PROMOTIONS', 56],
    ['kacirma', 'PROMOTIONS', 48],
    ['kacirmayin', 'PROMOTIONS', 52],
    ['sana ozel firsat', 'PROMOTIONS', 66],
    ['size ozel kampanya', 'PROMOTIONS', 68],
    ['super firsat', 'PROMOTIONS', 62],
    ['kara cuma', 'PROMOTIONS', 66],
    ['efsane kasim', 'PROMOTIONS', 68],
    ['ucretsiz kargo', 'PROMOTIONS', 54],
    ['indirim', 'PROMOTIONS', 44],
    ['kampanya', 'PROMOTIONS', 44],
    ['firsat', 'PROMOTIONS', 36],
    ['flash sale', 'PROMOTIONS', 68],
    ['black friday', 'PROMOTIONS', 68],
    ['cyber monday', 'PROMOTIONS', 68],
    ['limited time offer', 'PROMOTIONS', 68],
    ['special offer', 'PROMOTIONS', 62],
    ['exclusive deal', 'PROMOTIONS', 64],
    ['promo code', 'PROMOTIONS', 66],
    ['coupon code', 'PROMOTIONS', 66],
    ['discount', 'PROMOTIONS', 46],
    ['clearance', 'PROMOTIONS', 56],
    ['shop now', 'PROMOTIONS', 48],
    ['save up to', 'PROMOTIONS', 60],
    ['free shipping', 'PROMOTIONS', 50],

    // =====================================================================
    // 23. OYUN & MEDYA
    // =====================================================================
    ['istek listenizdeki', 'GAMING_MEDIA', 58],
    ['wishlist', 'GAMING_MEDIA', 50],
    ['yeni sezon yayinda', 'GAMING_MEDIA', 62],
    ['yeni bolum', 'GAMING_MEDIA', 56],
    ['oyun kutuphanenize', 'GAMING_MEDIA', 66],
    ['steam pazar', 'GAMING_MEDIA', 62],
    ['turnuva', 'GAMING_MEDIA', 48],
    ['yama notlari', 'GAMING_MEDIA', 60],
    ['patch notes', 'GAMING_MEDIA', 58],
    ['now streaming', 'GAMING_MEDIA', 58],
    ['new episode', 'GAMING_MEDIA', 56],
    ['game pass', 'GAMING_MEDIA', 62],
    ['free game', 'GAMING_MEDIA', 58],
    ['ucretsiz oyun', 'GAMING_MEDIA', 60],
    ['new album', 'GAMING_MEDIA', 54],
    ['yeni album', 'GAMING_MEDIA', 54],

    // =====================================================================
    // 24. SOSYAL & TOPLULUK
    // =====================================================================
    ['seni takip etmeye basladi', 'SOCIAL', 68],
    ['yorum yapti', 'SOCIAL', 58],
    ['gonderini begendi', 'SOCIAL', 66],
    ['yanit verdi', 'SOCIAL', 48],
    ['seni etiketledi', 'SOCIAL', 66],
    ['yeni takipci', 'SOCIAL', 66],
    ['arkadaslik istegi', 'SOCIAL', 68],
    ['canli yayin baslatti', 'SOCIAL', 64],
    ['started following you', 'SOCIAL', 68],
    ['commented on your', 'SOCIAL', 64],
    ['replied to your comment', 'SOCIAL', 66],
    ['liked your post', 'SOCIAL', 66],
    ['tagged you', 'SOCIAL', 64],
    ['friend request', 'SOCIAL', 68],
    ['went live', 'SOCIAL', 60],
    ['new subscriber', 'SOCIAL', 56],
    ['upvote', 'SOCIAL', 60],
    ['direct message', 'SOCIAL', 56],

    // =====================================================================
    // 25. KİŞİSEL (Sadece toplu/otomatik sinyal YOKSA sayılır)
    // =====================================================================
    ['naber', 'PERSONAL', 36],
    ['nasilsin', 'PERSONAL', 34],
    ['selam kanka', 'PERSONAL', 48],
    ['selam abi', 'PERSONAL', 44],
    ['selamlar', 'PERSONAL', 24],
    ['gorusuruz', 'PERSONAL', 28],
    ['musait misin', 'PERSONAL', 40],
    ['musaitsen', 'PERSONAL', 38],
    ['aksam goruselim', 'PERSONAL', 44],
    ['haberleselim', 'PERSONAL', 36],
    ['ektedir', 'PERSONAL', 26],
    ['ekte gonderiyorum', 'PERSONAL', 36],
    ['rica etsem', 'PERSONAL', 32],
    ['sevgiler', 'PERSONAL', 26],
    ['iyi aksamlar', 'PERSONAL', 24],
    ['iyi gunler', 'PERSONAL', 18],
    ['how are you', 'PERSONAL', 30],
    ['let me know', 'PERSONAL', 26],
    ['catch up', 'PERSONAL', 28],
    ['attached is', 'PERSONAL', 28],
    ['see you soon', 'PERSONAL', 30],

    // =====================================================================
    // 26. SOĞUK SATIŞ & B2B TEKLİF (COLD_OUTREACH — İnsan gibi görünen satış mailleri!)
    // =====================================================================
    ['quick question', 'COLD_OUTREACH', 46],
    ['15-minute call', 'COLD_OUTREACH', 64],
    ['15 minute call', 'COLD_OUTREACH', 64],
    ['15-min call', 'COLD_OUTREACH', 64],
    ['15 min call', 'COLD_OUTREACH', 64],
    ['15-min chat', 'COLD_OUTREACH', 62],
    ['jump on a quick call', 'COLD_OUTREACH', 64],
    ['hop on a quick call', 'COLD_OUTREACH', 64],
    ['schedule a quick call', 'COLD_OUTREACH', 62],
    ['book a demo', 'COLD_OUTREACH', 62],
    ['calendly.com/', 'COLD_OUTREACH', 52, false],
    ['saw your profile', 'COLD_OUTREACH', 58],
    ['came across your', 'COLD_OUTREACH', 54],
    ['circling back', 'COLD_OUTREACH', 56],
    ['bumping this', 'COLD_OUTREACH', 54],
    ['following up on my', 'COLD_OUTREACH', 52],
    ['reach out regarding', 'COLD_OUTREACH', 54],
    ['reaching out because', 'COLD_OUTREACH', 54],
    ['lead generation', 'COLD_OUTREACH', 64],
    ['link building', 'COLD_OUTREACH', 66],
    ['guest post', 'COLD_OUTREACH', 64],
    ['backlink', 'COLD_OUTREACH', 58],
    ['seo services', 'COLD_OUTREACH', 66],
    ['outbound sales', 'COLD_OUTREACH', 64],
    ['growth agency', 'COLD_OUTREACH', 60],
    ['boost your roi', 'COLD_OUTREACH', 66],
    ['scale your pipeline', 'COLD_OUTREACH', 66],
    ['is birligi teklifi', 'COLD_OUTREACH', 68],
    ['15 dakikalik bir gorusme', 'COLD_OUTREACH', 70],
    ['15 dakikalik gorusme', 'COLD_OUTREACH', 70],
    ['reklam yonetimi', 'COLD_OUTREACH', 64],
    ['dijital pazarlama hizmet', 'COLD_OUTREACH', 68],
    ['tanitim sunumumuz', 'COLD_OUTREACH', 66],
    ['satis temsilcisi', 'COLD_OUTREACH', 58],
    ['size ulasmak istedim', 'COLD_OUTREACH', 60],
    ['gorusme talep ediyoruz', 'COLD_OUTREACH', 64],
    ['randevu talep', 'COLD_OUTREACH', 56],
    ['b2b cozumleri', 'COLD_OUTREACH', 64],
    ['web tasarim teklifi', 'COLD_OUTREACH', 68],
    ['sponsorluk teklifi', 'COLD_OUTREACH', 60],
    ['ortaklik teklifi', 'COLD_OUTREACH', 60],
    ['kurumsal cozumlerimiz', 'COLD_OUTREACH', 64],
    ['fiyat teklifi sunmak', 'COLD_OUTREACH', 62],

    // =====================================================================
    // 27. ÇOK DİLLİ (ALMANCA / FRANSIZCA / İSPANYOLCA) YÜKSEK İSABETLİ KALIPLAR
    // =====================================================================
    // Almanca (DE)
    ['bestatigungscode', 'SECURITY_OTP', 76],
    ['sicherheitscode', 'SECURITY_OTP', 76],
    ['passwort zurucksetzen', 'SECURITY_OTP', 72],
    ['einmalcode', 'SECURITY_OTP', 76],
    ['rechnung nr', 'INVOICES_RECEIPTS', 72],
    ['monatliche rechnung', 'INVOICES_RECEIPTS', 74],
    ['ihre rechnung', 'INVOICES_RECEIPTS', 72],
    ['rechnung', 'INVOICES_RECEIPTS', 54],
    ['zahlungsbestatigung', 'INVOICES_RECEIPTS', 70],
    ['quittung', 'INVOICES_RECEIPTS', 62],
    ['kontoauszug', 'FINANCE_BANK', 70],
    ['uberweisung', 'FINANCE_BANK', 62],
    ['sendungsverfolgung', 'CARGO_TRACKING', 74],
    ['versandbestatigung', 'CARGO_TRACKING', 74],
    ['paket zugestellt', 'CARGO_TRACKING', 74],
    ['bestellbestatigung', 'SHOPPING_ORDERS', 70],
    ['ihre bestellung', 'SHOPPING_ORDERS', 64],
    ['rabattcode', 'PROMOTIONS', 68],
    ['gutscheincode', 'PROMOTIONS', 68],
    ['datenschutzerklarung', 'LEGAL_POLICY', 68],
    ['nutzungsbedingungen', 'LEGAL_POLICY', 68],
    // Fransızca (FR)
    ['code de verification', 'SECURITY_OTP', 78],
    ['code de securite', 'SECURITY_OTP', 76],
    ['reinitialiser votre mot de passe', 'SECURITY_OTP', 74],
    ['votre facture', 'INVOICES_RECEIPTS', 72],
    ['facture', 'INVOICES_RECEIPTS', 54],
    ['recu de paiement', 'INVOICES_RECEIPTS', 72],
    ['releve de compte', 'FINANCE_BANK', 70],
    ['a ete expediee', 'CARGO_TRACKING', 76],
    ['numero de suivi', 'CARGO_TRACKING', 74],
    ['colis livre', 'CARGO_TRACKING', 74],
    ['en cours de livraison', 'CARGO_TRACKING', 74],
    ['commande confirmee', 'SHOPPING_ORDERS', 70],
    ['votre commande', 'SHOPPING_ORDERS', 58],
    ['code promo', 'PROMOTIONS', 66],
    ['politique de confidentialite', 'LEGAL_POLICY', 70],
    ['billet electronique', 'TRAVEL_FLIGHTS', 72],
    // İspanyolca (ES)
    ['codigo de verificacion', 'SECURITY_OTP', 78],
    ['codigo de seguridad', 'SECURITY_OTP', 76],
    ['restablecer tu contrasena', 'SECURITY_OTP', 74],
    ['tu factura', 'INVOICES_RECEIPTS', 72],
    ['factura electronica', 'INVOICES_RECEIPTS', 74],
    ['recibo de pago', 'INVOICES_RECEIPTS', 72],
    ['estado de cuenta', 'FINANCE_BANK', 70],
    ['numero de seguimiento', 'CARGO_TRACKING', 74],
    ['pedido enviado', 'CARGO_TRACKING', 74],
    ['en reparto', 'CARGO_TRACKING', 70],
    ['pedido confirmado', 'SHOPPING_ORDERS', 70],
    ['tu pedido', 'SHOPPING_ORDERS', 56],
    ['codigo de descuento', 'PROMOTIONS', 68],
    ['politica de privacidad', 'LEGAL_POLICY', 70]
  ];

  var entries = [];
  for (var i = 0; i < RAW_KEYWORDS.length; i++) {
    var row = RAW_KEYWORDS[i];
    entries.push({
      pattern: row[0],
      category: row[1],
      weight: row[2],
      wordBoundary: row.length > 3 ? row[3] : true
    });
  }

  var compiledAutomaton = null;
  function getAutomaton() {
    if (!compiledAutomaton) {
      compiledAutomaton = MK_AC.createAutomaton(entries);
    }
    return compiledAutomaton;
  }

  // 9 Hedefli Yapısal Mikro-Regex (BUG #12 düzeltmeleri dahil!)
  var MICRO_REGEXES = {
    // 1. OTP kodu: "kodunuz: 482913", "G-482913", "482913 tek kullanımlık şifreniz"
    otpCode: /\b(?:kod(?:unuz)?|code|otp|pin|passcode|token)\s*[:#\-]?\s*(?:g\-)?(\d{4,8})\b|\b(?:g\-)?(\d{5,8})\b\s*(?:is your|sizin|tek kullanimlik|dogrulama|guvenlik|onay|verification|login|sign[\-\s]?in)/,
    // 2. Yüzde indirim: "%70'e varan", "%50 indirim", "40% off", "2. ürüne %50"
    discountPercent: /(?:%\s?\d{1,2}|\d{1,2}\s?%)\s*(?:'?e\s*varan|indirim|off|discount|kupon|firsat|save|nakit|cashback)|(?:indirim|save|up to|urun(?:de|e)?|sepette)\s*(?:%\s?\d{1,2}|\d{1,2}\s?%)/,
    // 3. Türk IBAN kalıbı (TR + 24 hane veya boşluklu)
    ibanCode: /\btr\d{2}[\s\-]?(?:\d{4}[\s\-]?){5}\d{2}\b/,
    // 4. Para tutarı
    currencyAmount: /(?:tl|try|usd|eur|\$|€|₺)\s?\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})?|\d{1,3}(?:[.,]\d{3})*(?:[.,]\d{2})?\s?(?:tl|try|usd|eur|\$|€|₺)/,
    // 5. PNR / Uçuş rezervasyon kodu
    pnrCode: /\bpnr\s*[:#\-]?\s*[a-z0-9]{5,7}\b/,
    // 6. Kargo takip numarası
    trackingCode: /\b(?:takip\s*(?:no|numarasi)|gonderi\s*(?:no|kodu)|tracking\s*(?:number|id|#))\s*[:#\-]?\s*[a-z0-9\-]{6,26}\b/,
    // 7. Destek talep numarası (Ticket #12345, Talep No: 98123)
    ticketNumber: /\b(?:ticket|talep|case|destek|basvuru)\s*(?:no|numarasi|#)?\s*[:#\-]?\s*#?\d{4,10}\b/,
    // 8. Yanıt / İletim konu öneki
    replyPrefix: /^(?:re|ynt|cevap|aw|sv|fwd|fw|ilt)\s*:/,
    // 9. Altbilgi abonelikten çık (5 dil: TR / EN / DE / FR / ES!), takip pikseli ve UTM
    unsubscribeFooter: /\b(?:abonelikten cik|uyelikten cik|listeden cik|e-posta tercihleri|mail listesinden|unsubscribe|opt[\s\-]?out|manage preferences|email preferences|view in browser|tarayicida goruntule|abmelden|abbestellen|se desabonner|desinscription|darse de baja|cancelar suscripcion)\b/,
    // 10. Bağımsız bülten sayı kalıbı (#14, Sayı 42, Vol. 8)
    issueNumber: /(?:^|\s)(?:#\d{1,4}|sayi\s*\d{1,4}|vol\.?\s*\d{1,3})\b/,
    utmParams: /utm_(?:source|medium|campaign)=/gi,
    trackingPixel: /<img[^>]*(?:width\s*=\s*["']?1["']?|height\s*=\s*["']?1["']?|open\.substack|\/track\/open|\/o\/|pixel)[^>]*>/i
  };

  // Köşeli parantez konu etiketleri ([Security], [Action Required], [Invoice], [GitHub]...) (BLINDSPOT #4 FIX!)
  var BRACKET_TAG_MAP = {
    'security':        { category: 'SECURITY_OTP',      weight: 66 },
    'guvenlik':        { category: 'SECURITY_OTP',      weight: 66 },
    'otp':             { category: 'SECURITY_OTP',      weight: 74 },
    '2fa':             { category: 'SECURITY_OTP',      weight: 70 },
    'action required': { category: 'SECURITY_OTP',      weight: 42 },
    'invoice':         { category: 'INVOICES_RECEIPTS', weight: 68 },
    'receipt':         { category: 'INVOICES_RECEIPTS', weight: 66 },
    'fatura':          { category: 'INVOICES_RECEIPTS', weight: 68 },
    'rechnung':        { category: 'INVOICES_RECEIPTS', weight: 68 },
    'facture':         { category: 'INVOICES_RECEIPTS', weight: 68 },
    'github':          { category: 'DEV_TECH',          weight: 64 },
    'gitlab':          { category: 'DEV_TECH',          weight: 64 },
    'ci':              { category: 'DEV_TECH',          weight: 56 },
    'build':           { category: 'DEV_TECH',          weight: 56 },
    'deploy':          { category: 'DEV_TECH',          weight: 58 },
    'alert':           { category: 'DEV_TECH',          weight: 44 },
    'jira':            { category: 'WORK_MEETINGS',     weight: 62 },
    'linear':          { category: 'WORK_MEETINGS',     weight: 62 },
    'notion':          { category: 'WORK_MEETINGS',     weight: 56 },
    'slack':           { category: 'WORK_MEETINGS',     weight: 56 },
    'ticket':          { category: 'SUPPORT_TICKETS',   weight: 64 },
    'support':         { category: 'SUPPORT_TICKETS',   weight: 60 },
    'destek':          { category: 'SUPPORT_TICKETS',   weight: 60 },
    'newsletter':      { category: 'NEWS_NEWSLETTER',   weight: 64 },
    'digest':          { category: 'NEWS_NEWSLETTER',   weight: 64 },
    'bulten':          { category: 'NEWS_NEWSLETTER',   weight: 64 },
    'promo':           { category: 'PROMOTIONS',        weight: 64 },
    'sale':            { category: 'PROMOTIONS',        weight: 60 },
    'indirim':         { category: 'PROMOTIONS',        weight: 62 },
    'kargo':           { category: 'CARGO_TRACKING',    weight: 66 },
    'shipping':        { category: 'CARGO_TRACKING',    weight: 66 },
    'siparis':         { category: 'SHOPPING_ORDERS',   weight: 62 }
  };

  // Katman 3: Ek dosya uzantısı & MIME tipi sinyalleri (BLINDSPOT #9 FIX!)
  var ATTACHMENT_RULES = {
    dangerousExts: {
      '.exe': true, '.scr': true, '.bat': true, '.cmd': true, '.vbs': true,
      '.js': true, '.jse': true, '.msi': true, '.iso': true, '.img': true,
      '.hta': true, '.ps1': true, '.jar': true, '.com': true, '.pif': true, '.lnk': true
    },
    phishHtmlExts: { '.html': true, '.htm': true, '.svg': true, '.mhtml': true },
    archiveExts:   { '.zip': true, '.rar': true, '.7z': true, '.gz': true, '.tar': true, '.cab': true },
    calendarExts:  { '.ics': true, '.vcs': true },
    passExts:      { '.pkpass': true },
    officeExts:    { '.docx': true, '.doc': true, '.xlsx': true, '.xls': true, '.pptx': true, '.ppt': true, '.csv': true },
    invoiceFilenameRx: /(?:fatura|efatura|earsiv|invoice|receipt|dekont|ekstre|makbuz|bordro|rechnung|facture)/,
    ticketFilenameRx: /(?:bilet|ticket|boarding|binis|voucher|eticket|itinerary|pnr)/
  };

  return {
    getAutomaton: getAutomaton,
    MICRO_REGEXES: MICRO_REGEXES,
    BRACKET_TAG_MAP: BRACKET_TAG_MAP,
    ATTACHMENT_RULES: ATTACHMENT_RULES,
    PATTERN_COUNT: entries.length
  };
})();


// ----------------------------------------------------------------------------
// SOURCE: 05_AhoCorasick.gs
// ----------------------------------------------------------------------------

/**
 * MailKatman v2.1 — Modül 05: Sıfır Bağımlılıklı Aho-Corasick Otomatı,
 * Zero-Width/Unicode Normalizasyonu, HTML Entity ve RFC 2047 Başlık Çözücü
 *
 * - Phishing gizleme hilelerini (\u200B zero-width, soft hyphen, \u00A0 nbsp) temizler (BUG #17 FIX)
 * - Akıllı tırnak/tireleri (\u2019 -> ', \u2013 -> -) ve çoklu boşlukları tek boşluğa indirger
 * - RFC 2047 UTF-8 Base64 & Quoted-Printable başlıklarını (=?UTF-8?B?...?=) çözer (BUG #19 FIX)
 * - Tüm Türkçe + İngilizce kalıpları TEK GEÇİŞTE (O(n)) tarar
 */

var MK_AC = (function () {
  var CHAR_MAP = {
    '\u0130': 'i', // İ
    'I': 'i',
    '\u0131': 'i', // ı
    '\u011e': 'g', // Ğ
    '\u011f': 'g', // ğ
    '\u00dc': 'u', // Ü
    '\u00fc': 'u', // ü
    '\u015e': 's', // Ş
    '\u015f': 's', // ş
    '\u00d6': 'o', // Ö
    '\u00f6': 'o', // ö
    '\u00c7': 'c', // Ç
    '\u00e7': 'c', // ç
    '\u00c2': 'a', '\u00e2': 'a',
    '\u00ce': 'i', '\u00ee': 'i',
    '\u00db': 'u', '\u00fb': 'u',
    '\u00c4': 'a', '\u00e4': 'a', '\u00c0': 'a', '\u00e0': 'a', '\u00c1': 'a', '\u00e1': 'a', '\u00c3': 'a', '\u00e3': 'a',
    '\u00c8': 'e', '\u00e8': 'e', '\u00c9': 'e', '\u00e9': 'e', '\u00ca': 'e', '\u00ea': 'e', '\u00cb': 'e', '\u00eb': 'e',
    '\u00cc': 'i', '\u00ec': 'i', '\u00cd': 'i', '\u00ed': 'i', '\u00cf': 'i', '\u00ef': 'i',
    '\u00d2': 'o', '\u00f2': 'o', '\u00d3': 'o', '\u00f3': 'o', '\u00d4': 'o', '\u00f4': 'o', '\u00d5': 'o', '\u00f5': 'o',
    '\u00d9': 'u', '\u00f9': 'u', '\u00da': 'u', '\u00fa': 'u',
    '\u00d1': 'n', '\u00f1': 'n',
    '\u00df': 's',
    // Kiril & Yunan homoglif (phishing taklit) harf katlaması ("Gаrаnti", "PаyPаl")
    '\u0410': 'a', '\u0430': 'a', // А, а
    '\u0415': 'e', '\u0435': 'e', // Е, е
    '\u041e': 'o', '\u043e': 'o', // О, о
    '\u0420': 'p', '\u0440': 'p', // Р, р
    '\u0421': 'c', '\u0441': 'c', // С, с
    '\u0425': 'x', '\u0445': 'x', // Х, х
    '\u0423': 'y', '\u0443': 'y', // У, у
    '\u0406': 'i', '\u0456': 'i', // І, і
    '\u0405': 's', '\u0455': 's', // Ѕ, ѕ
    '\u041a': 'k', '\u043a': 'k', // К, к
    '\u041c': 'm', '\u043c': 'm', // М, м
    '\u041d': 'h', '\u043d': 'h', // Н, н
    '\u0422': 't', '\u0442': 't', // Т, т
    '\u0391': 'a', '\u03b1': 'a', // Α, α
    '\u039f': 'o', '\u03bf': 'o', // Ο, ο
    '\u0395': 'e', '\u03b5': 'e', // Ε, ε
    '\u2018': "'", '\u2019': "'", '\u02bc': "'", // Akıllı kesme işaretleri
    '\u201c': '"', '\u201d': '"',
    '\u2013': '-', '\u2014': '-', '\u2212': '-', // Tire çeşitleri
    '\u0307': '',  // Birleştirici nokta (JS 'İ'.toLowerCase() artığı)
    '\u00ad': '',  // Soft hyphen (phishing gizleme hilesi)
    '\u200b': '',  // Zero-width space
    '\u200c': '',  // ZWNJ
    '\u200d': '',  // ZWJ
    '\u200e': '',  // LRM
    '\u200f': '',  // RLM
    '\ufeff': ''   // BOM
  };

  var NAMED_ENTITIES = {
    'amp': '&', 'lt': '<', 'gt': '>', 'quot': '"', 'apos': "'", 'nbsp': ' ',
    'ndash': '-', 'mdash': '-', 'rsquo': "'", 'lsquo': "'", 'rdquo': '"', 'ldquo': '"',
    'hellip': '...', 'euro': '€', 'pound': '£', 'copy': '©'
  };

  var B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  /**
   * Saf JS UTF-8 Base64 çözücü (Apps Script, Node.js ve Tarayıcıda sıfır bağımlılıkla çalışır).
   */
  function decodeBase64Utf8(b64) {
    var clean = String(b64).replace(/[^A-Za-z0-9+/=]/g, '');
    var bytes = [];
    for (var i = 0; i < clean.length; i += 4) {
      var c1 = B64_CHARS.indexOf(clean.charAt(i));
      var c2 = B64_CHARS.indexOf(clean.charAt(i + 1));
      var c3 = B64_CHARS.indexOf(clean.charAt(i + 2));
      var c4 = B64_CHARS.indexOf(clean.charAt(i + 3));
      if (c1 < 0 || c2 < 0) break;
      bytes.push((c1 << 2) | (c2 >> 4));
      if (c3 >= 0) bytes.push(((c2 & 15) << 4) | (c3 >> 2));
      if (c4 >= 0) bytes.push(((c3 & 3) << 6) | c4);
    }
    return utf8BytesToString(bytes);
  }

  function utf8BytesToString(bytes) {
    var out = '';
    var i = 0;
    while (i < bytes.length) {
      var b1 = bytes[i++];
      if (b1 < 0x80) {
        out += String.fromCharCode(b1);
      } else if ((b1 & 0xE0) === 0xC0 && i < bytes.length) {
        var b2 = bytes[i++];
        out += String.fromCharCode(((b1 & 0x1F) << 6) | (b2 & 0x3F));
      } else if ((b1 & 0xF0) === 0xE0 && i + 1 < bytes.length) {
        var b2b = bytes[i++];
        var b3 = bytes[i++];
        out += String.fromCharCode(((b1 & 0x0F) << 12) | ((b2b & 0x3F) << 6) | (b3 & 0x3F));
      } else if ((b1 & 0xF8) === 0xF0 && i + 2 < bytes.length) {
        var c2 = bytes[i++], c3 = bytes[i++], c4 = bytes[i++];
        var cp = (((b1 & 0x07) << 18) | ((c2 & 0x3F) << 12) | ((c3 & 0x3F) << 6) | (c4 & 0x3F)) - 0x10000;
        out += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 0x3FF));
      }
    }
    return out;
  }

  /**
   * RFC 2047 kodlu e-posta başlıklarını çözer (=?UTF-8?B?...?= ve =?UTF-8?Q?...?=) (BUG #19 FIX).
   */
  function decodeRfc2047(str) {
    if (!str || str.indexOf('=?') === -1) return str || '';
    return String(str)
      .replace(/\?=\s+=\?/g, '?==?')
      .replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g, function (match, charset, enc, data) {
        try {
          if (enc === 'B' || enc === 'b') {
            return decodeBase64Utf8(data);
          }
          // Q-encoding
          var bytes = [];
          for (var i = 0; i < data.length; i++) {
            var ch = data.charAt(i);
            if (ch === '_') {
              bytes.push(32);
            } else if (ch === '=' && i + 2 < data.length) {
              var hex = parseInt(data.substr(i + 1, 2), 16);
              if (!isNaN(hex)) {
                bytes.push(hex);
                i += 2;
              }
            } else {
              bytes.push(ch.charCodeAt(0));
            }
          }
          return utf8BytesToString(bytes);
        } catch (e) {
          return match;
        }
      });
  }

  function decodeHtmlEntities(str) {
    if (!str || str.indexOf('&') === -1) return str || '';
    return String(str).replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, function (match, body) {
      if (body.charAt(0) === '#') {
        var code = body.charAt(1) === 'x' || body.charAt(1) === 'X'
          ? parseInt(body.substring(2), 16)
          : parseInt(body.substring(1), 10);
        if (!isNaN(code) && code > 0 && code < 65535) {
          return String.fromCharCode(code);
        }
        return match;
      }
      var named = NAMED_ENTITIES[body.toLowerCase()];
      return named !== undefined ? named : match;
    });
  }

  /**
   * Metni hızlı, Türkçe-güvenli ve zero-width saldırılarına dayanıklı biçimde normalize eder.
   */
  function normalizeText(str) {
    if (!str) return '';
    var s = str.indexOf('=?') !== -1 ? decodeRfc2047(str) : String(str);
    if (s.indexOf('&') !== -1) s = decodeHtmlEntities(s);

    var out = '';
    var prevSpace = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      var code = ch.charCodeAt(0);

      // Boşluk çeşitleri (\s ve \u00A0 nbsp) -> tek boşluk
      if (code === 32 || code === 9 || code === 10 || code === 13 || code === 160) {
        if (!prevSpace) {
          out += ' ';
          prevSpace = true;
        }
        continue;
      }

      var mapped = CHAR_MAP[ch];
      if (mapped !== undefined) {
        if (mapped.length > 0) {
          out += mapped;
          prevSpace = false;
        }
      } else if (code >= 65 && code <= 90) {
        out += String.fromCharCode(code + 32);
        prevSpace = false;
      } else {
        out += ch;
        prevSpace = false;
      }
    }
    return out;
  }

  function isWordChar(code) {
    return (code >= 97 && code <= 122) || (code >= 48 && code <= 57);
  }

  function createAutomaton(entries) {
    var nodes = [{ next: Object.create(null), fail: 0, out: null }];

    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      var pat = normalizeText(e.pattern).trim();
      if (!pat) continue;

      var state = 0;
      for (var j = 0; j < pat.length; j++) {
        var c = pat.charAt(j);
        var nextState = nodes[state].next[c];
        if (nextState === undefined) {
          nextState = nodes.length;
          nodes[state].next[c] = nextState;
          nodes.push({ next: Object.create(null), fail: 0, out: null });
        }
        state = nextState;
      }
      if (!nodes[state].out) nodes[state].out = [];
      nodes[state].out.push({
        pattern: pat,
        len: pat.length,
        category: e.category,
        weight: e.weight,
        wordBoundary: e.wordBoundary !== false
      });
    }

    var queue = [];
    var rootNext = nodes[0].next;
    for (var key in rootNext) {
      var child = rootNext[key];
      nodes[child].fail = 0;
      queue.push(child);
    }

    var head = 0;
    while (head < queue.length) {
      var curr = queue[head++];
      var currNext = nodes[curr].next;
      for (var chKey in currNext) {
        var target = currNext[chKey];
        queue.push(target);

        var f = nodes[curr].fail;
        while (f !== 0 && nodes[f].next[chKey] === undefined) {
          f = nodes[f].fail;
        }
        var failTarget = nodes[f].next[chKey] !== undefined ? nodes[f].next[chKey] : 0;
        nodes[target].fail = failTarget;

        var failOut = nodes[failTarget].out;
        if (failOut) {
          if (!nodes[target].out) {
            nodes[target].out = failOut.slice();
          } else {
            for (var k = 0; k < failOut.length; k++) {
              nodes[target].out.push(failOut[k]);
            }
          }
        }
      }
    }

    function scan(rawText, alreadyNormalized) {
      if (!rawText) return [];
      var text = alreadyNormalized ? rawText : normalizeText(rawText);
      var len = text.length;
      var state = 0;
      var matches = [];
      var seen = Object.create(null);

      for (var i = 0; i < len; i++) {
        var ch = text.charAt(i);
        while (state !== 0 && nodes[state].next[ch] === undefined) {
          state = nodes[state].fail;
        }
        if (nodes[state].next[ch] !== undefined) {
          state = nodes[state].next[ch];
        }

        var outs = nodes[state].out;
        if (outs) {
          for (var m = 0; m < outs.length; m++) {
            var item = outs[m];
            var dedupKey = item.category + '|' + item.pattern;
            if (seen[dedupKey]) continue;

            if (item.wordBoundary) {
              var startIdx = i - item.len + 1;
              var endIdx = i + 1;
              if (startIdx > 0 && isWordChar(text.charCodeAt(startIdx - 1))) continue;
              if (endIdx < len && isWordChar(text.charCodeAt(endIdx))) continue;
            }

            seen[dedupKey] = true;
            matches.push(item);
          }
        }
      }

      return matches;
    }

    return { scan: scan, nodeCount: nodes.length };
  }

  /**
   * ROUND-6 FIX (#11 & #12):
   * - Önce RFC 2047 (=?UTF-8?B?...?=) çözer ve zero-width karakterleri (\u200B, \u00AD vb.) temizler!
   * - Yalnızca AYNI KELİME içinde Latin + Kiril/Yunan karıştırılmışsa ("Gаrаnti", "PаyPаl") true döner!
   *   Böylece "β-release v2.0", "Δ latency" veya "Привет Alex" gibi meşru maillerde SIFIR yanlış alarm!
   */
  function hasMixedScriptHomoglyph(str) {
    if (!str) return false;
    var s = String(str);
    if (s.indexOf('=?') !== -1) s = decodeRfc2047(s);

    var hasLatin = false;
    var hasConfusable = false;
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      // Zero-width / soft-hyphen gizleme karakterlerini bellek ayırmadan atla
      if (code === 0x00AD || (code >= 0x200B && code <= 0x200F) || code === 0xFEFF) continue;
      var isLatin = (code >= 65 && code <= 90) || (code >= 97 && code <= 122) ||
                    (code >= 0x00C0 && code <= 0x024F);
      var isConf = (code >= 0x0400 && code <= 0x04FF) || (code >= 0x0370 && code <= 0x03FF);

      if (isLatin) {
        hasLatin = true;
      } else if (isConf) {
        hasConfusable = true;
      } else {
        // Kelime sınırı (boşluk, tire, noktalama vb.) -> yeni kelime için sayaçları sıfırla
        hasLatin = false;
        hasConfusable = false;
        continue;
      }
      if (hasLatin && hasConfusable) return true;
    }
    return false;
  }

  /**
   * Sadece HTML gövdeli maillerde etiketleri ve style/script bloklarını temizleyip düz metin çıkarır.
   */
  function stripHtmlTags(html) {
    if (!html) return '';
    return String(html)
      .replace(/<(?:script|style)[^>]*>[\s\S]*?<\/(?:script|style)>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  return {
    decodeRfc2047: decodeRfc2047,
    decodeHtmlEntities: decodeHtmlEntities,
    normalizeText: normalizeText,
    hasMixedScriptHomoglyph: hasMixedScriptHomoglyph,
    stripHtmlTags: stripHtmlTags,
    createAutomaton: createAutomaton
  };
})();


// ----------------------------------------------------------------------------
// SOURCE: 09_Memory.gs
// ----------------------------------------------------------------------------

/**
 * MailKatman v4.0 — Modül 09: 20x Büyütülmüş Çift Katmanlı (L1 + L2) Dev Hafıza Motoru
 *
 * MİMARİ (v3.0: ~15.000 kayıt -> v4.0: 300.000+ KAYIT = 20 KAT BÜYÜME!):
 *
 *   [L1 SICAK HAFIZA — PropertiesService (54 Shard, ~408 KB, Tek RPC <30 ms)]
 *     - En aktif 15.000 gönderici, kişi, domain, kara delik, screener ve erteleme (snooze) kaydı.
 *     - Tüm sıcak okumalar O(1), kirli yazmalar tek setProperties() RPC'si ile biter.
 *
 *   [L2 DERİN SOĞUK ARŞİV — Google Drive 16 Parçalı Veritabanı (~16 MB = 300.000+ Kayıt!)]
 *     - L1'deki bir shard 7.6 KB sınırına ulaşınca eski kayıtlar SİLİNMEZ -> L2 Drive kovasına taşınır!
 *     - L1'de bulunmayan bir gönderici gerektiğinde L2'deki ilgili kovadan (tek kova = FNV-1a % 16)
 *       okunup anında L1'e terfi ettirilir (Read-Through Promotion)!
 *     - DriveApp yetkisi yoksa veya kapalıysa sıfır hatayla saf L1 54-shard modunda çalışır.
 *
 *   + Snooze (Erteleme) zamanlayıcı deposu: threadId -> wakeEpochMs
 *   + Tek tıkla tüm L1+L2 yedeği (exportSnapshot / importSnapshot)
 */

var MK_MEMORY = (function () {
  var SHARD_MAX_UTF8_BYTES = 7600;
  var L2_BUCKET_COUNT = 16; // 16 kova x ~1 MB = 16 MB -> 300.000+ kayıt kapasitesi!

  var NAMESPACES = {
    contacts:  { prefix: 'MK_M_CT_', shards: 12 }, // email -> dayEpoch
    learned:   { prefix: 'MK_M_LR_', shards: 10 }, // email -> [catCode, dayEpoch]
    domains:   { prefix: 'MK_M_DM_', shards: 6  }, // rootDomain -> [catCode, count, dayEpoch]
    profiles:  { prefix: 'MK_M_PF_', shards: 16 }, // email -> [recvCount, replyCount, lastCatCode, dayEpoch]
    blackhole: { prefix: 'MK_M_BH_', shards: 4  }, // emailOrDomain -> dayEpoch
    screener:  { prefix: 'MK_M_SC_', shards: 4  }, // email -> 1 (approved) | 0 (blocked)
    snooze:    { prefix: 'MK_M_SN_', shards: 2  }, // threadId -> [wakeEpochMs, wfType, origThreadId]
    reminders: { prefix: 'MK_M_RM_', shards: 2  }  // threadId -> [dueEpochMs, wfType, origThreadId, msgCount]
  };

  function todayDay() {
    return Math.floor(Date.now() / 86400000);
  }

  function fnv1a(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return h >>> 0;
  }

  function shardKey(nsName, key) {
    var ns = NAMESPACES[nsName];
    return ns.prefix + (fnv1a(key) % ns.shards);
  }

  function l2BucketId(key) {
    return fnv1a(key) % L2_BUCKET_COUNT;
  }

  function utf8Bytes(str) {
    var bytes = 0;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) bytes += 1;
      else if (c < 0x800) bytes += 2;
      else if (c >= 0xD800 && c <= 0xDBFF) { bytes += 4; i++; }
      else bytes += 3;
    }
    return bytes;
  }

  function extractRecency(nsName, val) {
    if (typeof val === 'number') return val;
    if (Array.isArray(val)) {
      if (nsName === 'profiles') return (val[3] || 0) + (val[1] > 0 ? 500 : 0) + Math.min(val[0] || 0, 50);
      if (nsName === 'learned') return val[1] || 0;
      if (nsName === 'domains') return (val[2] || 0) + (val[1] || 0) * 10;
      if (nsName === 'snooze' || nsName === 'reminders') return val[0] || 0;
    }
    return 0;
  }

  /**
   * Varsayılan Google Drive L2 Derin Hafıza Adaptörü (DriveApp mevcutsa otomatik bağlanır).
   */
  function createDriveL2Adapter() {
    if (!MK_CONFIG.ENABLE_DEEP_DRIVE_MEMORY) return null;
    if (typeof DriveApp === 'undefined' || !DriveApp || !DriveApp.getFoldersByName) return null;

    var folderCache = null;
    function getFolder() {
      if (folderCache) return folderCache;
      var fname = MK_CONFIG.DRIVE_DB_FOLDER_NAME || 'MailKatman_DB';
      var it = DriveApp.getFoldersByName(fname);
      folderCache = it.hasNext() ? it.next() : DriveApp.createFolder(fname);
      return folderCache;
    }

    return {
      readBucket: function (bucketId) {
        try {
          var folder = getFolder();
          var name = 'mk_l2_' + bucketId + '.json';
          var files = folder.getFilesByName(name);
          if (!files.hasNext()) return null;
          var raw = files.next().getBlob().getDataAsString('UTF-8');
          return raw ? JSON.parse(raw) : null;
        } catch (e) {
          return null;
        }
      },
      writeBucket: function (bucketId, dataObj) {
        try {
          var folder = getFolder();
          var name = 'mk_l2_' + bucketId + '.json';
          var content = JSON.stringify(dataObj);
          var files = folder.getFilesByName(name);
          if (files.hasNext()) {
            files.next().setContent(content);
          } else {
            folder.createFile(name, content, 'application/json');
          }
          return true;
        } catch (e) {
          return false;
        }
      },
      listBucketIds: function () {
        var ids = [];
        for (var i = 0; i < L2_BUCKET_COUNT; i++) ids.push(i);
        return ids;
      }
    };
  }

  /**
   * L1 (PropertiesService 54 Shard) + L2 (Google Drive 16 Kova = 300.000+ Kayıt) Hibrit Oturum açar.
   * @param {Object} propsOverride  Testler için sahte PropertiesService
   * @param {Object} l2Override     Testler için sahte L2 Drive adaptörü
   */
  function openSession(propsOverride, l2Override) {
    var props = propsOverride ||
      (typeof PropertiesService !== 'undefined' && PropertiesService && PropertiesService.getScriptProperties
        ? PropertiesService.getScriptProperties()
        : null);

    var l2 = l2Override !== undefined ? l2Override : createDriveL2Adapter();
    var l2Cache = Object.create(null); // bucketId -> { contacts:{}, learned:{}, ... }
    var l2Dirty = Object.create(null); // bucketId -> true
    var l2SpilledCount = 0;
    var l2Hits = 0;

    var rawAll = {};
    if (props) {
      try {
        if (typeof props.getProperties === 'function') rawAll = props.getProperties() || {};
      } catch (e) { rawAll = {}; }
    }

    var shards = Object.create(null);
    var dirty = Object.create(null);
    var flat = Object.create(null);
    for (var initNs in NAMESPACES) {
      flat[initNs] = Object.create(null);
    }

    // L1 tüm 54 shard'ı TEK RPC sonucundan belleğe yükle
    for (var nsName in NAMESPACES) {
      var ns = NAMESPACES[nsName];
      for (var s = 0; s < ns.shards; s++) {
        var sk = ns.prefix + s;
        var raw = rawAll[sk];
        if (!raw && props && typeof props.getProperties !== 'function' && typeof props.getProperty === 'function') {
          raw = props.getProperty(sk);
        }
        if (!raw) continue;
        try {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            shards[sk] = parsed;
            for (var k in parsed) flat[nsName][k] = parsed[k];
          }
        } catch (e) {}
      }
    }

    migrateLegacyIfPresent(rawAll);

    function migrateLegacyIfPresent(allProps) {
      var day = todayDay();
      if (allProps.MK_REPLIED_CONTACTS && Object.keys(flat.contacts).length === 0) {
        try {
          var arr = JSON.parse(allProps.MK_REPLIED_CONTACTS);
          for (var i = 0; i < arr.length; i++) put('contacts', arr[i], day);
        } catch (e) {}
      }
      if (allProps.MK_LEARNED_SENDERS && Object.keys(flat.learned).length === 0) {
        try {
          var obj = JSON.parse(allProps.MK_LEARNED_SENDERS);
          for (var em in obj) {
            if (MK_TAXONOMY.CATEGORIES[obj[em]]) put('learned', em, [MK_TAXONOMY.getCode(obj[em]), day]);
          }
        } catch (e) {}
      }
    }

    function ensureShard(sk) {
      if (!shards[sk]) shards[sk] = Object.create(null);
      return shards[sk];
    }

    function ensureL2Bucket(bid) {
      if (l2Cache[bid] !== undefined) return l2Cache[bid];
      var loaded = l2 ? l2.readBucket(bid) : null;
      if (!loaded || typeof loaded !== 'object') {
        loaded = {};
      }
      l2Cache[bid] = loaded;
      return loaded;
    }

    function spillToL2(nsName, key, val) {
      if (!l2 || nsName === 'snooze' || nsName === 'reminders') return;
      var bid = l2BucketId(key);
      var bucket = ensureL2Bucket(bid);
      if (!bucket[nsName]) bucket[nsName] = {};
      bucket[nsName][key] = val;
      l2Dirty[bid] = true;
      l2SpilledCount++;
    }

    /**
     * L1'de bulunmayan anahtarı L2 Derin Drive Arşivinden arar (Read-Through) ve bulursa L1'e terfi ettirir!
     */
    function lookupDeep(nsName, key) {
      if (!key) return undefined;
      if (flat[nsName][key] !== undefined) return flat[nsName][key];
      if (!l2 || nsName === 'snooze' || nsName === 'reminders') return undefined;

      var bid = l2BucketId(key);
      var bucket = ensureL2Bucket(bid);
      if (bucket && bucket[nsName] && bucket[nsName][key] !== undefined) {
        var found = bucket[nsName][key];
        l2Hits++;
        // L1 sıcak belleğe geri yükle (Read-Through Promotion!)
        flat[nsName][key] = found;
        return found;
      }
      return undefined;
    }

    function serializeShardWithSpill(nsName, obj) {
      var ser = JSON.stringify(obj);
      if (utf8Bytes(ser) <= SHARD_MAX_UTF8_BYTES) return ser;

      var keys = Object.keys(obj);
      keys.sort(function (a, b) {
        return extractRecency(nsName, obj[a]) - extractRecency(nsName, obj[b]);
      });

      var dropped = 0;
      while (utf8Bytes(ser) > SHARD_MAX_UTF8_BYTES && dropped < keys.length - 5) {
        var batch = Math.max(1, Math.floor((keys.length - dropped) * 0.18));
        for (var i = 0; i < batch && dropped < keys.length - 5; i++) {
          var evictKey = keys[dropped++];
          // SİLMEK YERİNE L2 DERİN HAFIZAYA TAŞI (20x KAPASİTE SIRRI!)
          spillToL2(nsName, evictKey, obj[evictKey]);
          delete obj[evictKey];
        }
        ser = JSON.stringify(obj);
      }
      return ser;
    }

    function put(nsName, rawKey, value) {
      if (!rawKey) return;
      var key = String(rawKey).toLowerCase().trim();
      if (!key) return;
      var sk = shardKey(nsName, key);
      var sh = ensureShard(sk);
      sh[key] = value;
      flat[nsName][key] = value;
      dirty[sk] = true;
    }

    /**
     * Doğrudan L2 derin arşive toplu yazma (büyük veri göçleri / 300k kapasite testleri için).
     */
    function putDeep(nsName, rawKey, value) {
      if (!rawKey) return;
      var key = String(rawKey).toLowerCase().trim();
      if (!key) return;
      if (l2) {
        spillToL2(nsName, key, value);
      } else {
        put(nsName, key, value);
      }
    }

    function del(nsName, rawKey) {
      if (!rawKey) return;
      var key = String(rawKey).toLowerCase().trim();
      var sk = shardKey(nsName, key);
      if (shards[sk] && shards[sk][key] !== undefined) {
        delete shards[sk][key];
        delete flat[nsName][key];
        dirty[sk] = true;
      }
      if (l2) {
        var bid = l2BucketId(key);
        var b = ensureL2Bucket(bid);
        if (b && b[nsName] && b[nsName][key] !== undefined) {
          delete b[nsName][key];
          l2Dirty[bid] = true;
        }
      }
    }

    // ---- Yüksek Seviyeli O(1) Erişim API'si (L1 + L2 Şeffaf Birleşik) ----

    function hasRepliedContact(email, baseEmail) {
      return !!(lookupDeep('contacts', email) !== undefined ||
                (baseEmail && baseEmail !== email && lookupDeep('contacts', baseEmail) !== undefined));
    }

    function addRepliedContact(email) {
      if (!email) return;
      var em = email.toLowerCase();
      put('contacts', em, todayDay());
      if (flat.screener[em] !== 1) put('screener', em, 1);
      var p = lookupDeep('profiles', em);
      if (p) put('profiles', em, [p[0] || 0, (p[1] || 0) + 1, p[2] || 'PE', todayDay()]);
    }

    function getLearnedCategory(email, baseEmail) {
      var entry = lookupDeep('learned', email);
      if (entry === undefined && baseEmail && baseEmail !== email) entry = lookupDeep('learned', baseEmail);
      if (!entry) return null;
      var code = Array.isArray(entry) ? entry[0] : entry;
      return MK_TAXONOMY.getIdFromCode(code) || (MK_TAXONOMY.CATEGORIES[code] ? code : null);
    }

    function setLearnedCategory(email, categoryId, rootDomain) {
      if (!email || !MK_TAXONOMY.CATEGORIES[categoryId]) return;
      var em = email.toLowerCase();
      var code = MK_TAXONOMY.getCode(categoryId);
      var day = todayDay();
      put('learned', em, [code, day]);

      if (rootDomain && !MK_DOMAINS.PERSONAL_PROVIDERS[rootDomain]) {
        var dom = lookupDeep('domains', rootDomain);
        if (dom && dom[0] === code) {
          put('domains', rootDomain, [code, Math.min((dom[1] || 1) + 1, 99), day]);
        } else {
          put('domains', rootDomain, [code, 1, day]);
        }
      }
    }

    function getDomainPreference(rootDomain) {
      if (!rootDomain) return null;
      var dom = lookupDeep('domains', rootDomain);
      if (!dom || (dom[1] || 0) < 2) return null;
      return { category: MK_TAXONOMY.getIdFromCode(dom[0]), count: dom[1] };
    }

    function getSenderProfile(email, baseEmail) {
      var raw = lookupDeep('profiles', email);
      if (raw === undefined && baseEmail && baseEmail !== email) raw = lookupDeep('profiles', baseEmail);
      if (!raw || !Array.isArray(raw)) return null;
      return {
        received: raw[0] || 0,
        replied: raw[1] || 0,
        lastCategory: MK_TAXONOMY.getIdFromCode(raw[2]),
        lastDay: raw[3] || 0
      };
    }

    function recordIncoming(email, categoryId) {
      if (!email) return;
      var em = email.toLowerCase();
      var prev = lookupDeep('profiles', em);
      var recv = prev ? ((prev[0] || 0) + 1) : 1;
      var rep = prev ? (prev[1] || 0) : (flat.contacts[em] ? 1 : 0);
      put('profiles', em, [Math.min(recv, 9999), Math.min(rep, 9999), MK_TAXONOMY.getCode(categoryId), todayDay()]);
    }

    function isBlackholed(email, baseEmail, domain, rootDomain) {
      return !!(
        (email && lookupDeep('blackhole', email) !== undefined) ||
        (baseEmail && baseEmail !== email && lookupDeep('blackhole', baseEmail) !== undefined) ||
        (domain && lookupDeep('blackhole', domain) !== undefined) ||
        (rootDomain && rootDomain !== domain && lookupDeep('blackhole', rootDomain) !== undefined)
      );
    }

    function addBlackhole(emailOrDomain) {
      if (!emailOrDomain) return;
      put('blackhole', emailOrDomain.toLowerCase(), todayDay());
    }

    function removeBlackhole(emailOrDomain) {
      if (!emailOrDomain) return;
      del('blackhole', emailOrDomain.toLowerCase());
    }

    function getScreenerStatus(email, baseEmail) {
      var v = lookupDeep('screener', email);
      if (v !== undefined) return v;
      if (baseEmail && baseEmail !== email) {
        var v2 = lookupDeep('screener', baseEmail);
        if (v2 !== undefined) return v2;
      }
      return null;
    }

    function setScreenerStatus(email, approved) {
      if (!email) return;
      put('screener', email.toLowerCase(), approved ? 1 : 0);
    }

    // ---- Superhuman 4-Kademeli Auto-Snooze Depolama API'si ----
    function scheduleSnooze(threadId, wakeEpochMs, wfType) {
      if (!threadId) return;
      var orig = String(threadId).trim();
      put('snooze', orig, [wakeEpochMs, wfType || 'SNOOZE_TOMORROW', orig]);
    }

    function hasSnooze(threadId) {
      if (!threadId) return false;
      var k = String(threadId).toLowerCase().trim();
      return flat.snooze[k] !== undefined;
    }

    function getSnooze(threadId) {
      if (!threadId) return null;
      var k = String(threadId).toLowerCase().trim();
      var val = flat.snooze[k];
      if (!Array.isArray(val)) return null;
      return { threadId: val[2] || k, wakeAt: val[0], wfType: val[1] };
    }

    function getDueSnoozes(nowMs) {
      var now = nowMs || Date.now();
      var due = [];
      for (var tid in flat.snooze) {
        var val = flat.snooze[tid];
        if (Array.isArray(val) && val[0] <= now) {
          due.push({ threadId: val[2] || tid, wakeAt: val[0], wfType: val[1] });
        }
      }
      return due;
    }

    function clearSnooze(threadId) {
      if (!threadId) return;
      del('snooze', String(threadId));
    }

    // ---- Superhuman "Remind Me if No Reply" Depolama API'si ----
    function scheduleReminder(threadId, dueEpochMs, wfType, msgCount) {
      if (!threadId) return;
      var orig = String(threadId).trim();
      put('reminders', orig, [dueEpochMs, wfType || 'REMIND_2D', orig, msgCount || 0]);
    }

    function hasReminder(threadId) {
      if (!threadId) return false;
      var k = String(threadId).toLowerCase().trim();
      return flat.reminders[k] !== undefined;
    }

    function getDueReminders(nowMs) {
      var now = nowMs || Date.now();
      var due = [];
      for (var tid in flat.reminders) {
        var val = flat.reminders[tid];
        if (Array.isArray(val) && val[0] <= now) {
          due.push({ threadId: val[2] || tid, dueAt: val[0], wfType: val[1], msgCount: val[3] || 0 });
        }
      }
      return due;
    }

    function clearReminder(threadId) {
      if (!threadId) return;
      del('reminders', String(threadId));
    }

    function resolveNamespaceFromShardKey(sk) {
      for (var nsName in NAMESPACES) {
        if (sk.indexOf(NAMESPACES[nsName].prefix) === 0) return nsName;
      }
      return null;
    }

    /**
     * L1 kirli shard'ları (taşanları otomatik L2'ye aktararak!) tek RPC ile yazar,
     * ardından sadece değişen L2 Drive kovalarını kaydeder.
     */
    function flush() {
      var l1Flushed = 0;
      if (props) {
        var toWrite = {};
        for (var sk in dirty) {
          var nsName = resolveNamespaceFromShardKey(sk);
          if (!nsName) continue;
          toWrite[sk] = serializeShardWithSpill(nsName, shards[sk] || {});
          l1Flushed++;
        }
        if (l1Flushed > 0) {
          try {
            if (typeof props.setProperties === 'function') {
              props.setProperties(toWrite, false);
            } else {
              for (var k in toWrite) props.setProperty(k, toWrite[k]);
            }
          } catch (e) {
            for (var k2 in toWrite) {
              try { props.setProperty(k2, toWrite[k2]); } catch (err2) {}
            }
          }
        }
        dirty = Object.create(null);
      }

      var l2Flushed = 0;
      if (l2) {
        for (var bid in l2Dirty) {
          if (l2.writeBucket(Number(bid), l2Cache[bid] || {})) {
            l2Flushed++;
          }
        }
        l2Dirty = Object.create(null);
      }

      return l1Flushed + l2Flushed;
    }

    function getStats() {
      var activeShards = 0;
      var l1Bytes = 0;
      for (var sk in shards) {
        var keys = Object.keys(shards[sk]);
        if (keys.length > 0) {
          activeShards++;
          l1Bytes += utf8Bytes(JSON.stringify(shards[sk]));
        }
      }

      var l2Records = 0;
      var l2BucketsActive = 0;
      for (var bid in l2Cache) {
        var b = l2Cache[bid];
        if (!b) continue;
        var hasAny = false;
        for (var ns in b) {
          var c = Object.keys(b[ns] || {}).length;
          if (c > 0) { l2Records += c; hasAny = true; }
        }
        if (hasAny) l2BucketsActive++;
      }

      var l1Total =
        Object.keys(flat.contacts).length +
        Object.keys(flat.learned).length +
        Object.keys(flat.domains).length +
        Object.keys(flat.profiles).length +
        Object.keys(flat.blackhole).length +
        Object.keys(flat.screener).length +
        Object.keys(flat.snooze).length +
        Object.keys(flat.reminders).length;

      return {
        contacts: Object.keys(flat.contacts).length,
        learned: Object.keys(flat.learned).length,
        domains: Object.keys(flat.domains).length,
        profiles: Object.keys(flat.profiles).length,
        blackhole: Object.keys(flat.blackhole).length,
        screener: Object.keys(flat.screener).length,
        snooze: Object.keys(flat.snooze).length,
        reminders: Object.keys(flat.reminders).length,
        l1Records: l1Total,
        l2RecordsLoaded: l2Records,
        l2Enabled: !!l2,
        l2BucketsActive: l2BucketsActive,
        l2SpilledCount: l2SpilledCount,
        l2Hits: l2Hits,
        totalRecords: l1Total + l2Records,
        activeShards: activeShards,
        maxShards: 56,
        maxCapacityEstimate: l2 ? 300000 : 15000,
        usedKb: Number((l1Bytes / 1024).toFixed(1)),
        budgetKb: 500
      };
    }

    function exportSnapshot() {
      var merged = {};
      for (var ns in NAMESPACES) merged[ns] = Object.assign({}, flat[ns]);
      if (l2) {
        var bids = l2.listBucketIds();
        for (var i = 0; i < bids.length; i++) {
          var b = ensureL2Bucket(bids[i]);
          if (!b) continue;
          for (var ns2 in b) {
            if (!merged[ns2]) merged[ns2] = {};
            for (var k in b[ns2]) {
              if (merged[ns2][k] === undefined) merged[ns2][k] = b[ns2][k];
            }
          }
        }
      }
      merged.version = '5.0.0';
      merged.exportedAt = new Date().toISOString();
      return merged;
    }

    function importSnapshot(snap) {
      if (!snap || typeof snap !== 'object') return 0;
      var imported = 0;
      for (var nsName in NAMESPACES) {
        var src = snap[nsName];
        if (!src || typeof src !== 'object') continue;
        for (var k in src) {
          put(nsName, k, src[k]);
          imported++;
        }
      }
      flush();
      return imported;
    }

    return {
      hasRepliedContact: hasRepliedContact,
      addRepliedContact: addRepliedContact,
      getLearnedCategory: getLearnedCategory,
      setLearnedCategory: setLearnedCategory,
      getDomainPreference: getDomainPreference,
      getSenderProfile: getSenderProfile,
      recordIncoming: recordIncoming,
      isBlackholed: isBlackholed,
      addBlackhole: addBlackhole,
      removeBlackhole: removeBlackhole,
      getScreenerStatus: getScreenerStatus,
      setScreenerStatus: setScreenerStatus,
      scheduleSnooze: scheduleSnooze,
      hasSnooze: hasSnooze,
      getSnooze: getSnooze,
      getDueSnoozes: getDueSnoozes,
      clearSnooze: clearSnooze,
      scheduleReminder: scheduleReminder,
      hasReminder: hasReminder,
      getDueReminders: getDueReminders,
      clearReminder: clearReminder,
      putDeep: putDeep,
      flush: flush,
      getStats: getStats,
      exportSnapshot: exportSnapshot,
      importSnapshot: importSnapshot
    };
  }

  return {
    NAMESPACES: NAMESPACES,
    SHARD_MAX_UTF8_BYTES: SHARD_MAX_UTF8_BYTES,
    L2_BUCKET_COUNT: L2_BUCKET_COUNT,
    fnv1a: fnv1a,
    utf8Bytes: utf8Bytes,
    openSession: openSession
  };
})();


// ----------------------------------------------------------------------------
// SOURCE: 06_Engine.gs
// ----------------------------------------------------------------------------

/**
 * MailKatman v5.0 (Superhuman Edition) — Modül 06: 9 Katmanlı, %100 Erken Çıkışlı, Split Inbox + İlişki Dosyalı Sıfır AI Motor
 *
 * Katman 0: Yoksayma, SaneBlackHole, VIP, Custom Rules, Pin, Öğrenilen Gönderici & Domain Tercihi (O(1))
 * Katman 1: Phishing Kalkanı (DMARC/SPF+DKIM, Kiril/Yunan Homoglif, Marka/Domain Taklidi, Punycode) + Feedback-ID + RFC Başlıkları
 * Katman 2: 915+ Domain (O(1)), TLD, Alt Domain, Bileşik Local-Part, Kalabalık CC & Gönderici Davranış Profili
 * Katman 3: Ek Dosya & MIME Parmak İzi (.exe/.js/.html/.zip+TLD, .ics, .pkpass, fatura/bilet .pdf)
 * Katman 4: Köşeli Parantez Etiketleri ([Security]...), 5 Dilli Aho-Corasick (649+ kalıp) + Mikro-Regex Çıkarıcı + Cold Outreach
 * Katman 5: Opsiyonel Alıntı Temizlemeli (stripQuotedText + HTML-only) Tembel Gövde Parmak İzi (STRICT_EARLY_EXIT=false ise)
 * Katman 6: Çakışma Çözücü (VIP > Phishing > Security > Intent > Cold Outreach > Brand) + Screener + Superhuman Split Inbox & İlişki Dosyası
 */

var MK_ENGINE = (function () {
  var MULTI_HEADERS = {
    'dkim-signature': true,
    'authentication-results': true,
    'arc-authentication-results': true,
    'received': true
  };

  function nowMs() {
    return Date.now();
  }

  function normalizeHeaders(rawHeaders) {
    var h = Object.create(null);
    if (!rawHeaders) return h;
    for (var k in rawHeaders) {
      if (rawHeaders[k] !== undefined && rawHeaders[k] !== null && rawHeaders[k] !== '') {
        var key = String(k).toLowerCase();
        var val = String(rawHeaders[k]);
        if (h[key] && MULTI_HEADERS[key]) {
          h[key] += ' | ' + val;
        } else if (!h[key]) {
          h[key] = val;
        }
      }
    }
    return h;
  }

  function createState() {
    var scores = Object.create(null);
    var ids = MK_TAXONOMY.IDS;
    for (var i = 0; i < ids.length; i++) {
      scores[ids[i]] = 0;
    }
    return {
      scores: scores,
      reasons: [],
      matchedPatterns: Object.create(null),
      extracted: {
        otp: null,
        pnr: null,
        tracking: null,
        amount: null,
        hasImportantAttachment: false,
        unsubscribeUrl: null,
        oneClickUnsub: false
      },
      flags: {
        isBulk: false,
        isAutomated: false,
        hasListUnsub: false,
        isReplyThread: false,
        isKnownBrand: false,
        brandCategory: null,
        hasPhishingSignal: false,
        isVip: false,
        isRepliedContact: false,
        hasIntentKeyword: Object.create(null)
      }
    };
  }

  function addScore(state, category, delta, reason) {
    if (state.scores[category] === undefined) return;
    state.scores[category] += delta;
    if (reason) {
      state.reasons.push(reason + ' (' + (delta >= 0 ? '+' : '') + delta + ' ' + category + ')');
    }
  }

  function listContains(arr, val) {
    if (!arr || !val) return false;
    var v = val.toLowerCase();
    for (var i = 0; i < arr.length; i++) {
      if (String(arr[i]).toLowerCase() === v) return true;
    }
    return false;
  }

  function mapLookupCI(obj, key) {
    if (!obj || !key) return null;
    if (obj[key] !== undefined) return obj[key];
    var lower = key.toLowerCase();
    for (var k in obj) {
      if (String(k).toLowerCase() === lower) return obj[k];
    }
    return null;
  }

  function extractUnsubscribeUrl(listUnsubHeader) {
    if (!listUnsubHeader) return '';
    var m = String(listUnsubHeader).match(/<(https?:\/\/[^>]+)>/i);
    if (m) return m[1];
    var m2 = String(listUnsubHeader).match(/(https?:\/\/[^\s,>]+)/i);
    return m2 ? m2[1] : '';
  }

  /**
   * BLINDSPOT #2 FIX: Yanıt veya iletim alıntı zincirini gövdeden ayırır!
   * Böylece arkadaşının bir bültene yazdığı yanıtta altta kalan "Abonelikten çık" satırı
   * kişisel maili yanlışlıkla Haber & Bülten yapmaz.
   */
  function stripQuotedText(plain) {
    if (!plain) return '';
    var lines = String(plain).split(/\r?\n/);
    var kept = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var trimmed = line.trim();
      // Gmail / Outlook / Apple Mail alıntı başlangıç işaretçileri
      if (/^On\s+.+\s+wrote:\s*$/i.test(trimmed)) break;
      if (/^.+\s+tarihinde\s+.+\s+yazd[ıi]:\s*$/i.test(trimmed)) break;
      if (/^-{3,}\s*(?:Original Message|Forwarded message|İletilen ileti|Orijinal İleti)\s*-{3,}$/i.test(trimmed)) break;
      if (/^_{10,}$/.test(trimmed)) break;
      if (/^From:\s+.+@/i.test(trimmed) && i > 0) break;
      if (/^Kimden:\s+.+@/i.test(trimmed) && i > 0) break;
      if (trimmed.charAt(0) === '>') continue;
      kept.push(line);
    }
    return kept.join('\n').trim();
  }

  /**
   * To + Cc alanındaki toplam alıcı sayısını sayar (grup/ekip yazışması tespiti için).
   */
  function countAddresses(headerVal) {
    if (!headerVal) return 0;
    var matches = String(headerVal).match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g);
    return matches ? matches.length : 0;
  }

  /**
   * Feedback-ID yapısal başlığını çözer (BLINDSPOT #8 FIX: campaign:newsletter:..., promo:..., invoice:...).
   */
  function parseFeedbackId(state, feedbackId) {
    var fb = String(feedbackId || '').toLowerCase();
    if (!fb) return;
    if (/(?:newsletter|digest|bulten|editorial|daily|weekly)/.test(fb)) {
      state.flags.isBulk = true;
      addScore(state, 'NEWS_NEWSLETTER', 46, 'L1:FeedbackID-Newsletter');
      addScore(state, 'PERSONAL', -50, 'L1:FeedbackID-Toplu');
    } else if (/(?:promo|marketing|campaign|offer|deal|sale)/.test(fb)) {
      state.flags.isBulk = true;
      addScore(state, 'PROMOTIONS', 42, 'L1:FeedbackID-Promo');
      addScore(state, 'PERSONAL', -50, 'L1:FeedbackID-Toplu');
    } else if (/(?:invoice|billing|receipt|payment|fatura)/.test(fb)) {
      addScore(state, 'INVOICES_RECEIPTS', 46, 'L1:FeedbackID-Billing');
    } else if (/(?:otp|security|auth|verify|2fa)/.test(fb)) {
      addScore(state, 'SECURITY_OTP', 54, 'L1:FeedbackID-Security');
    } else if (/(?:shipping|delivery|tracking|kargo)/.test(fb)) {
      addScore(state, 'CARGO_TRACKING', 46, 'L1:FeedbackID-Shipping');
    }
  }

  /**
   * Köşeli parantez konu etiketlerini tarar: [Security], [Action Required], [Invoice], [GitHub]...
   */
  function parseBracketTags(state, normSubject) {
    if (!normSubject || normSubject.indexOf('[') === -1) return;
    var re = /\[([^\[\]]{2,24})\]/g;
    var m;
    var map = MK_PATTERNS.BRACKET_TAG_MAP;
    while ((m = re.exec(normSubject)) !== null) {
      var tag = m[1].trim();
      var hit = map[tag];
      if (hit && !state.matchedPatterns['BRK|' + tag]) {
        state.matchedPatterns['BRK|' + tag] = true;
        addScore(state, hit.category, hit.weight, 'L4:Etiket[' + tag + ']');
        state.flags.hasIntentKeyword[hit.category] = true;
      }
    }
  }

  function matchCustomRules(email, addr, headers, normSubject, normSnippet, attachments) {
    var rules = MK_CONFIG.CUSTOM_RULES;
    if (!rules || rules.length === 0) return null;

    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (!r || !r.category || !MK_TAXONOMY.CATEGORIES[r.category]) continue;

      var hasCond = false;
      var matched = true;

      if (r.fromContains) {
        hasCond = true;
        var fc = MK_AC.normalizeText(r.fromContains);
        var fromNorm = MK_AC.normalizeText((addr.displayName || '') + ' ' + (addr.email || ''));
        if (fromNorm.indexOf(fc) === -1) matched = false;
      }
      if (matched && r.domainEquals) {
        hasCond = true;
        var de = String(r.domainEquals).toLowerCase();
        if (addr.domain !== de && addr.rootDomain !== de) matched = false;
      }
      if (matched && r.subjectContains) {
        hasCond = true;
        if (normSubject.indexOf(MK_AC.normalizeText(r.subjectContains)) === -1) matched = false;
      }
      if (matched && r.snippetContains) {
        hasCond = true;
        if (normSnippet.indexOf(MK_AC.normalizeText(r.snippetContains)) === -1) matched = false;
      }
      if (matched && r.headerExists) {
        hasCond = true;
        if (!headers[String(r.headerExists).toLowerCase()]) matched = false;
      }
      if (matched && r.attachmentExt) {
        hasCond = true;
        var wantExt = String(r.attachmentExt).toLowerCase();
        if (wantExt.charAt(0) !== '.') wantExt = '.' + wantExt;
        var foundExt = false;
        for (var a = 0; a < attachments.length; a++) {
          var fname = String(attachments[a].filename || '').toLowerCase();
          if (fname.length >= wantExt.length && fname.slice(-wantExt.length) === wantExt) {
            foundExt = true;
            break;
          }
        }
        if (!foundExt) matched = false;
      }

      if (hasCond && matched) return r;
    }
    return null;
  }

  /**
   * KATMAN 0–4: Gövde indirmeden sadece metadata + RFC başlıkları + ek adları + parçalı hafızayla sınıflandırır.
   *
   * @param {Object} email   { from, to, cc, replyTo, subject, snippet, headers, attachments? }
   * @param {Object} context { memory?: MK_MEMORY session, repliedContacts?: Object, learnedSenders?: Object, selfEmail?: string }
   */
  function classify(email, context) {
    var t0 = nowMs();
    var ctx = context || {};
    var mem = ctx.memory || null;
    var addr = MK_DOMAINS.parseAddress(email.from);
    var headers = normalizeHeaders(email.headers);
    var attachments = email.attachments || [];
    var state = createState();
    var normDisplay = MK_AC.normalizeText(addr.displayName || '');
    var normSubject = MK_AC.normalizeText(email.subject || '');
    var normSnippet = MK_AC.normalizeText(email.snippet || '');
    var unsubUrl = extractUnsubscribeUrl(headers['list-unsubscribe']);
    state.extracted.unsubscribeUrl = unsubUrl || null;
    state.extracted.oneClickUnsub = Boolean(headers['list-unsubscribe-post']);

    // =========================================================================
    // KATMAN 0: YOKSAYMA, KARA DELİK (BLACKHOLE), ÖZEL KURALLAR, PİN & HAFIZA
    // =========================================================================
    if (listContains(MK_CONFIG.IGNORE_SENDERS, addr.email) ||
        listContains(MK_CONFIG.IGNORE_SENDERS, addr.baseEmail) ||
        listContains(MK_CONFIG.IGNORE_DOMAINS, addr.domain) ||
        listContains(MK_CONFIG.IGNORE_DOMAINS, addr.rootDomain)) {
      return {
        ignored: true, category: null, label: null, secondaryCategory: null, secondaryLabel: null,
        split: null, splitLabel: null, relationship: 'IGNORED', senderDossier: null,
        workflowLabel: null, score: 0, margin: 0, confidence: 100, urgency: 'LOW', extracted: state.extracted,
        stoppedAtLayer: 0, earlyExit: true, needsBodyInspection: false,
        unsubscribeUrl: unsubUrl, actionOverride: null,
        reasons: ['L0:Yoksayma-Listesi (' + addr.email + ')'],
        scores: state.scores, durationMs: nowMs() - t0, _state: state, _addr: addr, _ctx: ctx
      };
    }

    // SaneBlackHole: Kullanıcı bu göndericiyi daha önce Kara Delik'e attıysa anında sustur!
    if (MK_CONFIG.BLACKHOLE_ENABLED && mem && mem.isBlackholed(addr.email, addr.baseEmail, addr.domain, addr.rootDomain)) {
      var bhSh = computeSuperhumanMeta('SYSTEM_AUTO', state, ctx, addr);
      return {
        ignored: false, category: 'SYSTEM_AUTO',
        label: MK_TAXONOMY.getWorkflowLabelName('BLACKHOLE'),
        secondaryCategory: null, secondaryLabel: null,
        split: bhSh.split, splitLabel: null, relationship: 'BLOCKED', senderDossier: bhSh.senderDossier,
        workflowLabel: 'BLACKHOLE',
        score: 999, margin: 999, confidence: 100, urgency: 'LOW', extracted: state.extracted,
        stoppedAtLayer: 0, earlyExit: true, needsBodyInspection: false,
        unsubscribeUrl: unsubUrl,
        actionOverride: { archive: true, markRead: true, star: false },
        reasons: ['L0:Kara-Delik-Susturuldu (' + addr.email + ')'],
        scores: state.scores, durationMs: nowMs() - t0, _state: state, _addr: addr, _ctx: ctx
      };
    }

    var customHit = matchCustomRules(email, addr, headers, normSubject, normSnippet, attachments);
    if (customHit) {
      var crSh = computeSuperhumanMeta(customHit.category, state, ctx, addr);
      return {
        ignored: false, category: customHit.category,
        label: MK_TAXONOMY.getFullLabelName(customHit.category),
        secondaryCategory: null, secondaryLabel: null, workflowLabel: null,
        split: crSh.split, splitLabel: crSh.splitLabel, relationship: crSh.relationship, senderDossier: crSh.senderDossier,
        score: 999, margin: 999, confidence: 100, urgency: computeUrgency(customHit.category), extracted: state.extracted,
        stoppedAtLayer: 0, earlyExit: true, needsBodyInspection: false,
        unsubscribeUrl: unsubUrl,
        actionOverride: { archive: customHit.archive, markRead: customHit.markRead, star: customHit.star },
        reasons: ['L0:Ozel-Kural (' + (customHit.name || customHit.category) + ')'],
        scores: state.scores, durationMs: nowMs() - t0, _state: state, _addr: addr, _ctx: ctx
      };
    }

    var pinnedCat = mapLookupCI(MK_CONFIG.PINNED_SENDERS, addr.email) ||
                    mapLookupCI(MK_CONFIG.PINNED_SENDERS, addr.baseEmail) ||
                    mapLookupCI(MK_CONFIG.PINNED_DOMAINS, addr.domain) ||
                    mapLookupCI(MK_CONFIG.PINNED_DOMAINS, addr.rootDomain);
    if (pinnedCat && MK_TAXONOMY.CATEGORIES[pinnedCat]) {
      var pinSh = computeSuperhumanMeta(pinnedCat, state, ctx, addr);
      return {
        ignored: false, category: pinnedCat,
        label: MK_TAXONOMY.getFullLabelName(pinnedCat),
        secondaryCategory: null, secondaryLabel: null, workflowLabel: null,
        split: pinSh.split, splitLabel: pinSh.splitLabel, relationship: pinSh.relationship, senderDossier: pinSh.senderDossier,
        score: 999, margin: 999, confidence: 100, urgency: computeUrgency(pinnedCat), extracted: state.extracted,
        stoppedAtLayer: 0, earlyExit: true, needsBodyInspection: false,
        unsubscribeUrl: unsubUrl, actionOverride: null,
        reasons: ['L0:Sabitlenmis-Kural (' + addr.email + ' -> ' + pinnedCat + ')'],
        scores: state.scores, durationMs: nowMs() - t0, _state: state, _addr: addr, _ctx: ctx
      };
    }

    // VIP kontrolü (Kriptografik phishing/zararlı ek kontrolünden geçtikten sonra VIP kazanır!)
    if (listContains(MK_CONFIG.VIP_SENDERS, addr.email) ||
        listContains(MK_CONFIG.VIP_SENDERS, addr.baseEmail) ||
        listContains(MK_CONFIG.VIP_DOMAINS, addr.domain) ||
        listContains(MK_CONFIG.VIP_DOMAINS, addr.rootDomain)) {
      state.flags.isVip = true;
      addScore(state, 'VIP_PRIORITY', 140, 'L0:VIP-Listesi (' + addr.email + ')');
    }

    // Parçalı Hafızadan (veya eski context haritasından) kullanıcı düzeltmesi & domain tercihi
    var learnedCat = (mem && mem.getLearnedCategory(addr.email, addr.baseEmail)) ||
                     (ctx.learnedSenders && (ctx.learnedSenders[addr.email] || ctx.learnedSenders[addr.baseEmail]));
    if (learnedCat && MK_TAXONOMY.CATEGORIES[learnedCat]) {
      addScore(state, learnedCat, 72, 'L0:Kullanici-Duzeltmesinden-Ogrenildi');
    } else if (mem && addr.rootDomain) {
      var domPref = mem.getDomainPreference(addr.rootDomain);
      if (domPref && domPref.category) {
        addScore(state, domPref.category, 58, 'L0:Domain-Hafizasi(' + addr.rootDomain + ', x' + domPref.count + ')');
      }
    }

    // =========================================================================
    // KATMAN 1: PHISHING KALKANI + FEEDBACK-ID + RFC & PLATFORM BAŞLIKLARI
    // =========================================================================
    var isRepliedContact = !!((mem && mem.hasRepliedContact(addr.email, addr.baseEmail)) ||
                              (ctx.repliedContacts && (ctx.repliedContacts[addr.email] || ctx.repliedContacts[addr.baseEmail])));
    state.flags.isRepliedContact = isRepliedContact;

    if (MK_CONFIG.ENABLE_PHISHING_SHIELD) {
      // 1a. Kriptografik SPF/DKIM/DMARC (VIP veya kişi hafızası olsa bile ASLA atlanmaz!)
      var authRes = ((headers['authentication-results'] || '') + ' ' + (headers['arc-authentication-results'] || '')).toLowerCase();
      if (authRes.length > 5) {
        var dmarcFail = /\bdmarc=fail\b/.test(authRes);
        var spfFail = /\bspf=fail\b/.test(authRes);
        var dkimFail = /\bdkim=fail\b/.test(authRes);
        var dkimPass = /\bdkim=pass\b/.test(authRes);
        var dmarcPass = /\bdmarc=pass\b/.test(authRes);

        if (dmarcFail) {
          state.flags.hasPhishingSignal = true;
          addScore(state, 'PHISHING_SUSPECT', 74, 'L1:DMARC-Fail');
        } else if (spfFail && dkimFail && !dmarcPass) {
          state.flags.hasPhishingSignal = true;
          addScore(state, 'PHISHING_SUSPECT', 70, 'L1:SPF+DKIM-Fail');
        } else if (spfFail && !dkimPass && !dmarcPass && MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld]) {
          state.flags.hasPhishingSignal = true;
          addScore(state, 'PHISHING_SUSPECT', 58, 'L1:SPF-Fail+Supheli-TLD');
        }
      }

      // 1b. Punycode IDN Homograph saldırısı (xn--...) + Kiril/Yunan karışık alfabe taklidi!
      if (addr.domain && addr.domain.indexOf('xn--') !== -1) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 62, 'L1:Punycode-Homograph(' + addr.rootDomain + ')');
      }
      if (MK_AC.hasMixedScriptHomoglyph(addr.displayName) || MK_AC.hasMixedScriptHomoglyph(email.subject || '')) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 78, 'L1:Kiril-Yunan-Homoglif-Saldirisi');
        addScore(state, 'PERSONAL', -80, 'L1:Homoglif-Kisisel-Cezasi');
      }

      // 1c. Domain Marka Taklidi / Typosquat Kalkanı (BLINDSPOT #7 FIX: garanti-bbva-destek.com!)
      var spoofedStem = MK_DOMAINS.detectDomainBrandSpoof(addr);
      if (spoofedStem) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 92, 'L1:Sahte-Marka-Domaini("' + spoofedStem + '" in ' + addr.rootDomain + ')');
        addScore(state, 'PERSONAL', -80, 'L1:Phishing-Kisisel-Cezasi');
      }

      // 1d. Görünen Ad (Display Name) Marka Taklidi Kalkanı
      if (!isRepliedContact && !spoofedStem) {
        var impersonated = MK_DOMAINS.detectBrandImpersonation(addr, normDisplay);
        if (impersonated) {
          state.flags.hasPhishingSignal = true;
          addScore(state, 'PHISHING_SUSPECT', 88, 'L1:Marka-Taklidi("' + impersonated + '" != ' + addr.rootDomain + ')');
          addScore(state, 'PERSONAL', -80, 'L1:Phishing-Kisisel-Cezasi');
          if (MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld]) {
            addScore(state, 'PHISHING_SUSPECT', 22, 'L1:Supheli-TLD(' + addr.tld + ')');
          }
        }
      }
    }

    // 1e. RFC Toplu / Otomatik Başlıklar
    if (headers['list-unsubscribe'] || headers['list-unsubscribe-post'] ||
        headers['list-id'] || headers['list-post']) {
      state.flags.hasListUnsub = true;
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'NEWS_NEWSLETTER', 26, 'L1:List-Unsubscribe/List-Id');
      addScore(state, 'PROMOTIONS', 16, 'L1:Toplu-Liste');
      addScore(state, 'PERSONAL', -75, 'L1:Toplu-Gonderim-Cezasi');
    }

    var prec = (headers['precedence'] || '').toLowerCase();
    var autoSub = (headers['auto-submitted'] || '').toLowerCase();
    if (prec.indexOf('bulk') !== -1 || prec.indexOf('list') !== -1 || prec.indexOf('junk') !== -1) {
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'NEWS_NEWSLETTER', 14, 'L1:Precedence-' + prec);
      addScore(state, 'SYSTEM_AUTO', 14, 'L1:Precedence-Bulk');
      addScore(state, 'PERSONAL', -60, 'L1:Precedence-Cezasi');
    }
    if ((autoSub && autoSub !== 'no') || headers['x-auto-response-suppress']) {
      state.flags.isAutomated = true;
      addScore(state, 'SYSTEM_AUTO', 22, 'L1:Auto-Submitted');
      addScore(state, 'PERSONAL', -55, 'L1:Otomatik-Mail-Cezasi');
    }

    // 1f. Platform-Özel Altın Başlıklar
    if (headers['x-github-reason'] || headers['x-github-sender'] ||
        headers['x-gitlab-project'] || headers['x-sentry-project'] ||
        headers['x-vercel-id']) {
      state.flags.isAutomated = true;
      addScore(state, 'DEV_TECH', 76, 'L1:Dev-Platform-Header');
      addScore(state, 'PERSONAL', -60, 'L1:Platform-Bildirimi');
    }
    if (headers['x-substack-id'] || headers['x-beehiiv-id'] || headers['x-ghost-id']) {
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'NEWS_NEWSLETTER', 76, 'L1:Bulten-Platform-Header');
      addScore(state, 'PERSONAL', -75, 'L1:Bulten-Cezasi');
    }
    if (headers['x-klaviyo-campaign-id'] || headers['x-klaviyo-message-id']) {
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'PROMOTIONS', 56, 'L1:Klaviyo-Pazarlama');
      addScore(state, 'PERSONAL', -75, 'L1:Pazarlama-Cezasi');
    }
    if (headers['x-zendesk-ticket-id'] || headers['x-freshdesk-ticket-id'] ||
        headers['x-helpscout-conversation-id'] || headers['x-intercom-conversation-id']) {
      state.flags.isAutomated = true;
      addScore(state, 'SUPPORT_TICKETS', 74, 'L1:Destek-Sistemi-Header');
      state.flags.hasIntentKeyword.SUPPORT_TICKETS = true;
      addScore(state, 'PERSONAL', -55, 'L1:Destek-Sistemi');
    }
    if (headers['x-mc-user'] || headers['x-campaign-id'] || headers['x-campaign']) {
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'NEWS_NEWSLETTER', 22, 'L1:Kampanya-Header');
      addScore(state, 'PROMOTIONS', 22, 'L1:Kampanya-Header');
      addScore(state, 'PERSONAL', -70, 'L1:Kampanya-Cezasi');
    }

    var contentType = (headers['content-type'] || '').toLowerCase();
    if (contentType.indexOf('text/calendar') !== -1 || contentType.indexOf('method=request') !== -1) {
      addScore(state, 'WORK_MEETINGS', 72, 'L1:Takvim-Daveti-ICS');
      state.flags.hasIntentKeyword.WORK_MEETINGS = true;
    }

    if (headers['feedback-id'] || headers['x-sg-eid'] || headers['x-ses-outgoing'] || headers['x-mailgun-sid']) {
      state.flags.isAutomated = true;
      addScore(state, 'PERSONAL', -35, 'L1:ESP-Gonderim-Header');
      if (headers['feedback-id']) parseFeedbackId(state, headers['feedback-id']);
    }

    var espBlob = [
      headers['return-path'] || '',
      headers['dkim-signature'] || '',
      headers['x-mailer'] || '',
      headers['list-id'] || ''
    ].join(' ').toLowerCase();

    if (espBlob.length > 3) {
      var espList = MK_DOMAINS.ESP_MARKERS;
      for (var e = 0; e < espList.length; e++) {
        var esp = espList[e];
        if (espBlob.indexOf(esp.key) !== -1) {
          if (esp.bulk) {
            state.flags.isBulk = true;
            state.flags.isAutomated = true;
            addScore(state, 'PERSONAL', -55, 'L1:ESP-' + esp.key);
          }
          addScore(state, esp.category, esp.weight, 'L1:ESP-' + esp.key);
          break;
        }
      }
    }

    if (headers['in-reply-to'] || headers['references']) {
      state.flags.isReplyThread = true;
    }

    // =========================================================================
    // KATMAN 2: 950+ DOMAİN, TLD, ALT DOMAİN, LOCAL-PART, CC GRUP & DAVRANIŞ PROFİLİ
    // =========================================================================
    var domHit = MK_DOMAINS.lookupDomain(addr.domain, addr.rootDomain);
    if (domHit) {
      state.flags.isKnownBrand = true;
      state.flags.brandCategory = domHit.category;
      addScore(state, domHit.category, domHit.weight, 'L2:Domain-' + addr.rootDomain);
      addScore(state, 'PERSONAL', -42, 'L2:Kurumsal-Servis-Domain');
    } else {
      for (var t = 0; t < MK_DOMAINS.TLD_RULES.length; t++) {
        var tld = MK_DOMAINS.TLD_RULES[t];
        if (addr.domain.length > tld.suffix.length &&
            addr.domain.slice(-tld.suffix.length) === tld.suffix) {
          addScore(state, tld.category, tld.weight, 'L2:TLD-' + tld.suffix);
          state.flags.isKnownBrand = true;
          state.flags.brandCategory = tld.category;
          addScore(state, 'PERSONAL', -35, 'L2:Kurumsal-TLD');
          break;
        }
      }
      // Bilinmeyen domain gövdesinde bülten / ajans ipuçları (BLINDSPOT #1 & #5 FIX!)
      if (!state.flags.isKnownBrand && addr.rootDomain && !MK_DOMAINS.PERSONAL_PROVIDERS[addr.rootDomain]) {
        if (MK_DOMAINS.NEWSLETTER_DOMAIN_HINTS.test(addr.rootDomain)) {
          addScore(state, 'NEWS_NEWSLETTER', 34, 'L2:Bulten-Domain-Ipucu(' + addr.rootDomain + ')');
          addScore(state, 'PERSONAL', -25, 'L2:Bulten-Domain-Cezasi');
        } else if (MK_DOMAINS.OUTREACH_DOMAIN_HINTS.test(addr.rootDomain) && !isRepliedContact) {
          addScore(state, 'COLD_OUTREACH', 26, 'L2:Ajans-Domain-Ipucu(' + addr.rootDomain + ')');
        }
      }
    }

    for (var s = 0; s < MK_DOMAINS.SUBDOMAIN_HINTS.length; s++) {
      var sub = MK_DOMAINS.SUBDOMAIN_HINTS[s];
      if (addr.domain.indexOf(sub.prefix) === 0) {
        state.flags.isAutomated = true;
        addScore(state, sub.category, sub.weight, 'L2:AltDomain-' + sub.prefix);
        addScore(state, 'PERSONAL', -45, 'L2:Otomatik-AltDomain');
        break;
      }
    }

    var lr = MK_DOMAINS.matchLocalPart(addr.local);
    if (lr) {
      if (lr.automated) {
        state.flags.isAutomated = true;
        addScore(state, 'PERSONAL', -55, 'L2:Otomatik-Adres-' + addr.local);
      }
      addScore(state, lr.category, lr.weight, 'L2:Adres-' + addr.local);
    }

    // Kalabalık Alıcı / Sadece CC'de Olma Tespiti (BLINDSPOT #6 FIX!)
    var toLower = String(email.to || '').toLowerCase();
    var ccLower = String(email.cc || '').toLowerCase();
    if (toLower.indexOf('undisclosed-recipients') !== -1) {
      state.flags.isBulk = true;
      addScore(state, 'NEWS_NEWSLETTER', 18, 'L2:Gizli-Alicilar');
      addScore(state, 'PERSONAL', -45, 'L2:Gizli-Alicilar-Cezasi');
    } else {
      var totalRecips = countAddresses(toLower) + countAddresses(ccLower);
      if (totalRecips >= 5 && !state.flags.isBulk && !state.flags.isKnownBrand) {
        addScore(state, 'WORK_MEETINGS', 40, 'L2:Kalabalik-Grup-Maili(' + totalRecips + ' alici)');
        addScore(state, 'PERSONAL', -22, 'L2:Grup-Maili');
      } else if (ctx.selfEmail && ccLower.indexOf(ctx.selfEmail) !== -1 && toLower.indexOf(ctx.selfEmail) === -1 && !state.flags.isBulk) {
        addScore(state, 'WORK_MEETINGS', 30, 'L2:Sadece-CC-Bilgi');
      }
    }

    if (email.replyTo) {
      var replyAddr = MK_DOMAINS.parseAddress(email.replyTo);
      if (replyAddr.rootDomain && addr.rootDomain &&
          replyAddr.rootDomain !== addr.rootDomain &&
          !MK_DOMAINS.PERSONAL_PROVIDERS[addr.rootDomain]) {
        addScore(state, 'PERSONAL', -15, 'L2:ReplyTo-Domain-Farki');
        if (state.flags.hasPhishingSignal || MK_DOMAINS.SUSPICIOUS_TLDS[replyAddr.tld]) {
          addScore(state, 'PHISHING_SUSPECT', 24, 'L2:Supheli-ReplyTo(' + replyAddr.rootDomain + ')');
        }
      }
    }

    // Parçalı Hafıza Gönderici Davranış Profili (BLINDSPOT #5 FIX: Tek yönlü yayın tespiti!)
    if (MK_CONFIG.ENABLE_CADENCE_PROFILING && mem && !isRepliedContact && !state.flags.isVip) {
      var prof = mem.getSenderProfile(addr.email, addr.baseEmail);
      var threshold = MK_CONFIG.ONE_WAY_BROADCAST_THRESHOLD || 4;
      if (prof && prof.received >= threshold && prof.replied === 0) {
        state.flags.isBulk = true;
        addScore(state, 'PERSONAL', -48, 'L2:Tek-Yonlu-Gonderici(' + prof.received + ' gelen / 0 yanit)');
        addScore(state, 'NEWS_NEWSLETTER', 26, 'L2:Hafiza-Tek-Yonlu-Yayin');
        addScore(state, 'PROMOTIONS', 16, 'L2:Hafiza-Tek-Yonlu-Yayin');
      }
    }

    // Kişisel sinyaller + ertelenen In-Reply-To değerlendirmesi
    if (!state.flags.isBulk && !state.flags.isAutomated && !state.flags.hasPhishingSignal) {
      if (state.flags.isReplyThread && !state.flags.isKnownBrand) {
        addScore(state, 'PERSONAL', 48, 'L2:Temiz-Yanit-Zinciri');
      }
      if (!state.flags.isKnownBrand) {
        if (isRepliedContact) {
          addScore(state, 'PERSONAL', 78, 'L2:Daha-Once-Yanitlanan-Kisi');
        } else if (MK_DOMAINS.PERSONAL_PROVIDERS[addr.rootDomain]) {
          addScore(state, 'PERSONAL', 38, 'L2:Kisisel-Saglayici-' + addr.rootDomain);
        } else if (addr.local && /^[a-z][a-z0-9._\-]{1,24}$/.test(addr.local) && !/[0-9a-f]{8,}/.test(addr.local)) {
          addScore(state, 'PERSONAL', 18, 'L2:Insan-Adi-Kalibi');
        }
      } else if (isRepliedContact && state.flags.brandCategory === 'EDUCATION') {
        addScore(state, 'PERSONAL', 95, 'L2:Yanitlanan-Akademik-Kisi');
      }
    }

    // =========================================================================
    // KATMAN 3: EK DOSYA (ATTACHMENT) & MIME PARMAK İZİ
    // =========================================================================
    if (attachments && attachments.length > 0) {
      analyzeAttachments(state, attachments, isRepliedContact, addr);
    }

    // =========================================================================
    // KATMAN 4: KÖŞELİ ETİKETLER + 5 DİLLİ AHO-CORASICK (O(n)) + 10 MİKRO-REGEX
    // =========================================================================
    if (MK_PATTERNS.MICRO_REGEXES.replyPrefix.test(normSubject) &&
        !state.flags.isBulk && !state.flags.isAutomated && !state.flags.isKnownBrand) {
      state.flags.isReplyThread = true;
      addScore(state, 'PERSONAL', 26, 'L4:Konu-Yanit-Oneki');
    }

    parseBracketTags(state, normSubject);

    var automaton = MK_PATTERNS.getAutomaton();
    applyPatternHits(state, automaton.scan(normSubject, true), 1.0, 'L4:Konu');

    if (normDisplay && !state.flags.hasPhishingSignal) {
      applyPatternHits(state, automaton.scan(normDisplay, true), 0.60, 'L4:GonderenAdi');
      // Görünen ad tek başına "Digest" veya "Weekly" ise bülten sinyali
      if (/\b(?:digest|weekly|bulten|newsletter)\b/.test(normDisplay) && !isRepliedContact) {
        addScore(state, 'NEWS_NEWSLETTER', 36, 'L4:Bulten-GonderenAdi');
        addScore(state, 'PERSONAL', -35, 'L4:Bulten-GonderenAdi-Cezasi');
      }
    }

    applyPatternHits(state, automaton.scan(normSnippet, true), 0.65, 'L4:Ozet');

    var combinedMeta = normSubject + ' ' + normSnippet;
    applyMicroRegexes(state, combinedMeta, 'L4', addr, normSubject);

    // Cold Outreach vs Personal Koruyucusu (BLINDSPOT #1 FIX!)
    if (!isRepliedContact && !state.flags.isVip && state.scores.COLD_OUTREACH >= 44) {
      addScore(state, 'PERSONAL', -65, 'L4:Soguk-Satis-Kisisel-Engeli');
    }

    // %100 Erken Çıkış Kişisel Metin Sinyali: Gövde indirmeden temiz kısa insan snippet'ini tanı!
    if (!state.flags.isBulk && !state.flags.isAutomated && !state.flags.isKnownBrand &&
        !state.flags.hasPhishingSignal && state.scores.COLD_OUTREACH < 30 &&
        state.scores.PERSONAL >= 18 && normSnippet.length >= 6 && normSnippet.length <= 360) {
      addScore(state, 'PERSONAL', 24, 'L4:Temiz-Insan-Ozeti');
    }

    // =========================================================================
    // KATMAN 6 (İLK KARAR) + %100 ERKEN ÇIKIŞ, ACİLİYET & GÜVEN SKORU
    // =========================================================================
    var decision = resolveDecision(state, ctx, addr);
    var needsBody = shouldInspectBody(state, decision);
    var sh = computeSuperhumanMeta(decision.category, state, ctx, addr);

    return {
      ignored: false,
      category: decision.category,
      label: decision.workflowLabel
        ? MK_TAXONOMY.getWorkflowLabelName(decision.workflowLabel)
        : MK_TAXONOMY.getFullLabelName(decision.category),
      secondaryCategory: decision.secondaryCategory,
      secondaryLabel: decision.secondaryCategory ? MK_TAXONOMY.getFullLabelName(decision.secondaryCategory) : null,
      split: sh.split,
      splitLabel: sh.splitLabel,
      relationship: sh.relationship,
      senderDossier: sh.senderDossier,
      workflowLabel: decision.workflowLabel || null,
      score: decision.score,
      margin: decision.margin,
      confidence: computeConfidence(decision),
      urgency: computeUrgency(decision.category),
      extracted: state.extracted,
      stoppedAtLayer: 4,
      earlyExit: !needsBody,
      needsBodyInspection: needsBody,
      unsubscribeUrl: unsubUrl,
      actionOverride: null,
      reasons: state.reasons,
      scores: state.scores,
      durationMs: nowMs() - t0,
      _state: state,
      _addr: addr,
      _ctx: ctx
    };
  }

  /**
   * KATMAN 3: Ek dosya uzantısı + .html/.svg/.zip+TLD phishing kalkanı (BLINDSPOT #9 FIX!).
   */
  function analyzeAttachments(state, attachments, isRepliedContact, addr) {
    var ar = MK_PATTERNS.ATTACHMENT_RULES;
    for (var i = 0; i < attachments.length; i++) {
      var att = attachments[i];
      var rawName = String(att.filename || '').trim();
      var mime = String(att.mimeType || '').toLowerCase();
      if (!rawName && !mime) continue;

      var normName = MK_AC.normalizeText(rawName);
      var dot = normName.lastIndexOf('.');
      var ext = dot !== -1 ? normName.substring(dot) : '';

      // 1. Çalıştırılabilir zararlı ek (.exe, .js, .vbs, .scr, .iso, .lnk...)
      if (MK_CONFIG.ENABLE_PHISHING_SHIELD && ar.dangerousExts[ext]) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 88, 'L3:Tehlikeli-Ek(' + ext + ')');
        if (MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld]) {
          addScore(state, 'PHISHING_SUSPECT', 18, 'L3:Tehlikeli-Ek+Supheli-TLD');
        }
        continue;
      }

      // 2. HTML / SVG kimlik avı eki (tanınmayan göndericiden)
      if (MK_CONFIG.ENABLE_PHISHING_SHIELD && !isRepliedContact && !state.flags.isKnownBrand && ar.phishHtmlExts[ext]) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 76, 'L3:Supheli-HTML/SVG-Eki(' + ext + ')');
        continue;
      }

      // 3. Şüpheli TLD'den (.xyz/.top/.click...) veya kimlik doğrulaması başarısız göndericiden gelen .zip/.rar/.7z arşivi
      if (MK_CONFIG.ENABLE_PHISHING_SHIELD && !isRepliedContact && ar.archiveExts[ext] &&
          (MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld] || state.flags.hasPhishingSignal)) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 86, 'L3:Supheli-Arsiv-Eki(' + ext + '+' + (addr.tld || 'auth') + ')');
        continue;
      }

      if (ar.calendarExts[ext] || mime.indexOf('text/calendar') !== -1) {
        state.extracted.hasImportantAttachment = true;
        addScore(state, 'WORK_MEETINGS', 70, 'L3:Takvim-Eki(.ics)');
        state.flags.hasIntentKeyword.WORK_MEETINGS = true;
        continue;
      }

      if (ar.passExts[ext] || mime.indexOf('pkpass') !== -1) {
        state.extracted.hasImportantAttachment = true;
        addScore(state, 'TRAVEL_FLIGHTS', 62, 'L3:Wallet-Bilet-Eki(.pkpass)');
        state.flags.hasIntentKeyword.TRAVEL_FLIGHTS = true;
        continue;
      }

      if ((ext === '.pdf' || ext === '.xml') && ar.invoiceFilenameRx.test(normName)) {
        state.extracted.hasImportantAttachment = true;
        addScore(state, 'INVOICES_RECEIPTS', 58, 'L3:Fatura-Eki(' + rawName.substring(0, 28) + ')');
        state.flags.hasIntentKeyword.INVOICES_RECEIPTS = true;
        continue;
      }

      if (ext === '.pdf' && ar.ticketFilenameRx.test(normName)) {
        state.extracted.hasImportantAttachment = true;
        addScore(state, 'TRAVEL_FLIGHTS', 54, 'L3:Bilet-Eki(' + rawName.substring(0, 28) + ')');
        state.flags.hasIntentKeyword.TRAVEL_FLIGHTS = true;
        continue;
      }

      if (ext === '.pdf' || ar.officeExts[ext]) {
        state.extracted.hasImportantAttachment = true;
        if (ar.officeExts[ext] && !state.flags.isBulk && !state.flags.isAutomated) {
          addScore(state, 'WORK_MEETINGS', 24, 'L3:Ofis-Dokumani(' + ext + ')');
          addScore(state, 'PERSONAL', 16, 'L3:Dokuman-Eki');
        }
      }
    }
  }

  /**
   * KATMAN 5: Alıntı Temizlemeli (stripQuotedText) Tembel Gövde/HTML Parmak İzi!
   */
  function refineWithBody(initialResult, plainBody, htmlBody) {
    if (!initialResult || initialResult.ignored || !initialResult._state) {
      return initialResult;
    }

    var t0 = nowMs();
    var state = initialResult._state;
    var addr = initialResult._addr;
    var ctx = initialResult._ctx || {};

    // BLINDSPOT #2 + ROUND-5 FIX: Alıntıyı temizle; plainBody boşsa HTML'den metin çıkar!
    var rawPlain = String(plainBody || '');
    var html = String(htmlBody || '');
    if (!rawPlain.trim() && html) {
      rawPlain = MK_AC.stripHtmlTags(html.length > 16000 ? html.substring(0, 16000) : html);
    }
    var cleanPlain = state.flags.isReplyThread ? stripQuotedText(rawPlain) : rawPlain;
    if (!cleanPlain && rawPlain) cleanPlain = rawPlain.substring(0, 400);

    var plainHead = cleanPlain.length > 4096 ? cleanPlain.substring(0, 4096) : cleanPlain;
    var plainTail = cleanPlain.length > 1500 ? cleanPlain.substring(cleanPlain.length - 1500) : cleanPlain;
    var htmlSlice = html.length > 12000 ? html.substring(0, 12000) : html;

    var normHead = MK_AC.normalizeText(plainHead);
    var normTail = MK_AC.normalizeText(plainTail);
    var rx = MK_PATTERNS.MICRO_REGEXES;

    // 5a. Altbilgi "abonelikten çık" (temizlenmiş güncel mesajda!)
    if (rx.unsubscribeFooter.test(normTail) || rx.unsubscribeFooter.test(normHead)) {
      state.flags.hasListUnsub = true;
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'NEWS_NEWSLETTER', 32, 'L5:Altbilgi-Abonelikten-Cik');
      addScore(state, 'PROMOTIONS', 18, 'L5:Altbilgi-Toplu-Mail');
      addScore(state, 'PERSONAL', -65, 'L5:Altbilgi-Kisisel-Degil');
    }

    var linkCount = 0;
    var tableCount = 0;

    if (htmlSlice && !state.flags.isReplyThread) {
      if (rx.trackingPixel.test(htmlSlice)) {
        state.flags.isBulk = true;
        addScore(state, 'NEWS_NEWSLETTER', 14, 'L5:Takip-Pikseli');
        addScore(state, 'PROMOTIONS', 14, 'L5:Takip-Pikseli');
        addScore(state, 'PERSONAL', -40, 'L5:Takip-Pikseli-Cezasi');
      }

      var utmMatches = htmlSlice.match(rx.utmParams);
      if (utmMatches && utmMatches.length >= 2) {
        state.flags.isBulk = true;
        addScore(state, 'PROMOTIONS', 22, 'L5:UTM-Link-Yogunlugu(' + utmMatches.length + ')');
        addScore(state, 'NEWS_NEWSLETTER', 16, 'L5:UTM-Link-Yogunlugu');
        addScore(state, 'PERSONAL', -45, 'L5:UTM-Cezasi');
      }

      var tableMatches = htmlSlice.match(/<table\b/gi);
      tableCount = tableMatches ? tableMatches.length : 0;
      if (tableCount >= 5) {
        addScore(state, 'NEWS_NEWSLETTER', 14, 'L5:HTML-Tablo-Sablonu(' + tableCount + ')');
        addScore(state, 'PROMOTIONS', 14, 'L5:HTML-Tablo-Sablonu');
        addScore(state, 'PERSONAL', -30, 'L5:Sablon-Mail-Cezasi');
      }

      var linkMatches = htmlSlice.match(/<a\s+[^>]*href=/gi);
      linkCount = linkMatches ? linkMatches.length : 0;
      if (linkCount >= 10) {
        addScore(state, 'NEWS_NEWSLETTER', 14, 'L5:Yuksek-Link-Sayisi(' + linkCount + ')');
        addScore(state, 'PROMOTIONS', 16, 'L5:Yuksek-Link-Sayisi');
        addScore(state, 'PERSONAL', -35, 'L5:Coklu-Link-Cezasi');
      }
    }

    var bodyScanSlice = normHead.length > 1800 ? normHead.substring(0, 1800) : normHead;
    applyPatternHits(state, MK_PATTERNS.getAutomaton().scan(bodyScanSlice, true), 0.45, 'L5:Govde');
    applyMicroRegexes(state, bodyScanSlice, 'L5', addr, '');

    if (!state.flags.isRepliedContact && !state.flags.isVip && state.scores.COLD_OUTREACH >= 44) {
      addScore(state, 'PERSONAL', -65, 'L5:Soguk-Satis-Engeli');
    }

    if (!state.flags.isBulk && !state.flags.isAutomated && !state.flags.isKnownBrand &&
        !state.flags.hasPhishingSignal && state.scores.COLD_OUTREACH < 30 &&
        cleanPlain.length > 5 && cleanPlain.length < 1800 && linkCount <= 2 && tableCount <= 1) {
      addScore(state, 'PERSONAL', 34, 'L5:Sade-Kisa-Insan-Metni');
    }

    var finalDecision = resolveDecision(state, ctx, addr);
    var sh5 = computeSuperhumanMeta(finalDecision.category, state, ctx, addr);

    return {
      ignored: false,
      category: finalDecision.category,
      label: finalDecision.workflowLabel
        ? MK_TAXONOMY.getWorkflowLabelName(finalDecision.workflowLabel)
        : MK_TAXONOMY.getFullLabelName(finalDecision.category),
      secondaryCategory: finalDecision.secondaryCategory,
      secondaryLabel: finalDecision.secondaryCategory ? MK_TAXONOMY.getFullLabelName(finalDecision.secondaryCategory) : null,
      split: sh5.split,
      splitLabel: sh5.splitLabel,
      relationship: sh5.relationship,
      senderDossier: sh5.senderDossier,
      workflowLabel: finalDecision.workflowLabel || null,
      score: finalDecision.score,
      margin: finalDecision.margin,
      confidence: computeConfidence(finalDecision),
      urgency: computeUrgency(finalDecision.category),
      extracted: state.extracted,
      stoppedAtLayer: 5,
      earlyExit: false,
      needsBodyInspection: false,
      unsubscribeUrl: initialResult.unsubscribeUrl,
      actionOverride: null,
      reasons: state.reasons,
      scores: state.scores,
      durationMs: initialResult.durationMs + (nowMs() - t0),
      _state: state,
      _addr: addr,
      _ctx: ctx
    };
  }

  function applyPatternHits(state, hits, multiplier, layerTag) {
    for (var i = 0; i < hits.length; i++) {
      var hit = hits[i];
      var key = hit.category + '|' + hit.pattern;
      if (state.matchedPatterns[key]) continue;

      if (hit.category === 'PERSONAL' && (state.flags.isBulk || state.flags.isAutomated || state.flags.hasPhishingSignal)) {
        continue;
      }
      if (hit.category === 'PHISHING_SUSPECT' && state.flags.isKnownBrand && !state.flags.hasPhishingSignal) {
        continue;
      }
      if (hit.category === 'COLD_OUTREACH' && (state.flags.isRepliedContact || state.flags.isVip)) {
        continue;
      }

      state.matchedPatterns[key] = true;
      var delta = Math.round(hit.weight * multiplier);
      if (delta <= 0) continue;

      addScore(state, hit.category, delta, layerTag + ':"' + hit.pattern + '"');
      state.flags.hasIntentKeyword[hit.category] = true;
    }
  }

  function applyMicroRegexes(state, normText, layerTag, addr, normSubject) {
    var rx = MK_PATTERNS.MICRO_REGEXES;

    if (!state.matchedPatterns['RX_OTP']) {
      var otpM = rx.otpCode.exec(normText);
      if (otpM) {
        state.matchedPatterns['RX_OTP'] = true;
        state.extracted.otp = otpM[1] || otpM[2] || null;
        addScore(state, 'SECURITY_OTP', 70, layerTag + ':OTP-Kod-Kalibi');
        state.flags.hasIntentKeyword.SECURITY_OTP = true;
      }
    }

    if (!state.matchedPatterns['RX_DISC'] && rx.discountPercent.test(normText)) {
      state.matchedPatterns['RX_DISC'] = true;
      addScore(state, 'PROMOTIONS', 60, layerTag + ':Yuzde-Indirim-Kalibi');
      state.flags.hasIntentKeyword.PROMOTIONS = true;
    }

    if (!state.matchedPatterns['RX_IBAN'] && rx.ibanCode.test(normText)) {
      state.matchedPatterns['RX_IBAN'] = true;
      addScore(state, 'FINANCE_BANK', 58, layerTag + ':IBAN-Kalibi');
      state.flags.hasIntentKeyword.FINANCE_BANK = true;
    }

    if (!state.matchedPatterns['RX_PNR']) {
      var pnrM = rx.pnrCode.exec(normText);
      if (pnrM) {
        state.matchedPatterns['RX_PNR'] = true;
        var pnrParts = pnrM[0].split(/[:#\-\s]+/);
        state.extracted.pnr = pnrParts[pnrParts.length - 1].toUpperCase();
        addScore(state, 'TRAVEL_FLIGHTS', 66, layerTag + ':PNR-Kalibi');
        state.flags.hasIntentKeyword.TRAVEL_FLIGHTS = true;
      }
    }

    if (!state.matchedPatterns['RX_TRACK']) {
      var trkM = rx.trackingCode.exec(normText);
      if (trkM) {
        state.matchedPatterns['RX_TRACK'] = true;
        var trkParts = trkM[0].split(/[:#\-\s]+/);
        state.extracted.tracking = trkParts[trkParts.length - 1].toUpperCase();
        addScore(state, 'CARGO_TRACKING', 66, layerTag + ':Kargo-Takip-Kalibi');
        state.flags.hasIntentKeyword.CARGO_TRACKING = true;
      }
    }

    if (!state.matchedPatterns['RX_TICKET'] && rx.ticketNumber.test(normText)) {
      state.matchedPatterns['RX_TICKET'] = true;
      addScore(state, 'SUPPORT_TICKETS', 58, layerTag + ':Talep-Numarasi-Kalibi');
      state.flags.hasIntentKeyword.SUPPORT_TICKETS = true;
    }

    if (normSubject && !state.matchedPatterns['RX_ISSUE'] && state.scores.NEWS_NEWSLETTER >= 24 && rx.issueNumber.test(normSubject)) {
      state.matchedPatterns['RX_ISSUE'] = true;
      addScore(state, 'NEWS_NEWSLETTER', 28, layerTag + ':Bulten-Sayi-No');
      state.flags.hasIntentKeyword.NEWS_NEWSLETTER = true;
    }

    if (!state.matchedPatterns['RX_CURR']) {
      var currM = rx.currencyAmount.exec(normText);
      if (currM) {
        state.extracted.amount = currM[0].trim().toUpperCase();
        if (state.scores.PROMOTIONS < 40) {
          if (state.scores.INVOICES_RECEIPTS > 0) {
            state.matchedPatterns['RX_CURR'] = true;
            addScore(state, 'INVOICES_RECEIPTS', 18, layerTag + ':Para-Tutari');
          } else if (state.scores.FINANCE_BANK > 0) {
            state.matchedPatterns['RX_CURR'] = true;
            addScore(state, 'FINANCE_BANK', 18, layerTag + ':Para-Tutari');
          }
        }
      }
    }

    if (addr && MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld] && state.scores.PHISHING_SUSPECT >= 45 && !state.matchedPatterns['RX_SUS_TLD']) {
      state.matchedPatterns['RX_SUS_TLD'] = true;
      addScore(state, 'PHISHING_SUSPECT', 24, layerTag + ':Supheli-TLD-Takviyesi');
    }
  }

  function computeConfidence(decision) {
    if (!decision || decision.score <= 0) return 50;
    if (decision.score >= 900) return 100;
    var base = Math.min(99, Math.round(45 + Math.min(decision.score, 120) * 0.35 + Math.min(Math.max(decision.margin, 0), 60) * 0.25));
    return Math.max(50, Math.min(99, base));
  }

  function computeUrgency(catId) {
    if (catId === 'PHISHING_SUSPECT' || catId === 'SECURITY_OTP' || catId === 'VIP_PRIORITY') return 'CRITICAL';
    if (catId === 'GOVERNMENT' || catId === 'HEALTH_MEDICAL' || catId === 'FINANCE_BANK' ||
        catId === 'INVOICES_RECEIPTS' || catId === 'TRAVEL_FLIGHTS' || catId === 'CARGO_TRACKING') return 'HIGH';
    if (catId === 'PERSONAL' || catId === 'WORK_MEETINGS' || catId === 'JOBS_CAREER' ||
        catId === 'DEV_TECH' || catId === 'SUPPORT_TICKETS' || catId === 'FOOD_DELIVERY') return 'NORMAL';
    return 'LOW';
  }

  /**
   * Superhuman Edition: 7 Split Inbox akışı + Sıfır-AI Gönderici İlişki Dosyası (Sender Dossier).
   */
  function computeSuperhumanMeta(catId, state, ctx, addr) {
    var split = MK_TAXONOMY.getSplitForCategory(catId);
    var splitLabel = (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX && split) ? MK_TAXONOMY.getSplitLabelName(split) : null;
    var mem = ctx && ctx.memory;
    var prof = (mem && addr && addr.email) ? mem.getSenderProfile(addr.email, addr.baseEmail) : null;

    var rel = 'FIRST_TIME_HUMAN';
    if (catId === 'PHISHING_SUSPECT') rel = 'THREAT';
    else if (state.flags.isVip || catId === 'VIP_PRIORITY') rel = 'VIP';
    else if (catId === 'COLD_OUTREACH') rel = 'COLD_OUTREACH';
    else if (state.flags.isRepliedContact || (prof && prof.replied >= 2)) rel = 'INNER_CIRCLE';
    else if ((prof && prof.replied >= 1) || state.flags.isReplyThread) rel = 'KNOWN_CONTACT';
    else if (state.flags.isBulk || state.flags.isAutomated || state.flags.isKnownBrand) rel = 'AUTOMATED_BRAND';

    return {
      split: split,
      splitLabel: splitLabel,
      relationship: rel,
      senderDossier: {
        email: (addr && addr.email) || '',
        displayName: (addr && addr.displayName) || '',
        domain: (addr && addr.rootDomain) || '',
        relationship: rel,
        receivedCount: prof ? (prof.received || 0) : 0,
        repliedCount: prof ? (prof.replied || 0) : 0
      }
    };
  }

  function shouldInspectBody(state, decision) {
    // %100 ERKEN ÇIKIŞ MODU: Gövde indirmeyi tamamen kapatıp tüm kararları metadata + snippet + hafızayla bitir!
    if (MK_CONFIG.STRICT_EARLY_EXIT) return false;
    if (decision.category === 'VIP_PRIORITY' && !state.flags.hasPhishingSignal) return false;
    if (decision.category === 'PHISHING_SUSPECT' && decision.score >= 70) return false;
    if (decision.category === 'SECURITY_OTP' && decision.score >= 65) return false;
    if (decision.category === 'GOVERNMENT' && decision.score >= 60) return false;
    if (decision.category === 'COLD_OUTREACH' && decision.score >= 70) return false;
    if (decision.category !== 'SYSTEM_AUTO' &&
        decision.score >= MK_CONFIG.EARLY_EXIT_SCORE &&
        decision.margin >= MK_CONFIG.AMBIGUOUS_MARGIN) {
      return false;
    }
    if (decision.category === 'PERSONAL' && decision.score >= 60 && !state.flags.isBulk) {
      return false;
    }
    return true;
  }

  /**
   * KATMAN 6: Deterministik Çakışma Çözücü (VIP > Phishing > Security > Intent > Brand)
   * + Hey.com Screener Kapısı.
   */
  function resolveDecision(state, ctx, addr) {
    var scores = state.scores;
    var cats = MK_TAXONOMY.CATEGORIES;
    var candidates = [];

    for (var i = 0; i < MK_TAXONOMY.IDS.length; i++) {
      var id = MK_TAXONOMY.IDS[i];
      if (id === 'SYSTEM_AUTO') continue;
      var score = scores[id];
      if (score >= cats[id].minScore) {
        if (id === 'PERSONAL' && (state.flags.isBulk || state.flags.hasPhishingSignal)) continue;
        if (id === 'VIP_PRIORITY' && state.flags.hasPhishingSignal) continue;
        candidates.push({
          id: id,
          score: score,
          priority: cats[id].priority,
          hasIntent: !!state.flags.hasIntentKeyword[id]
        });
      }
    }

    if (candidates.length === 0) {
      if (!state.flags.isBulk && !state.flags.isAutomated && !state.flags.hasPhishingSignal && scores.PERSONAL > 0) {
        return applyScreenerIfNeeded({ category: 'PERSONAL', score: scores.PERSONAL, margin: scores.PERSONAL, secondaryCategory: null }, state, ctx, addr);
      }
      return { category: 'SYSTEM_AUTO', score: Math.max(scores.SYSTEM_AUTO, 10), margin: 0, secondaryCategory: null, workflowLabel: null };
    }

    candidates.sort(function (a, b) {
      var effA = a.score + (a.hasIntent ? a.priority * 0.14 : 0);
      var effB = b.score + (b.hasIntent ? b.priority * 0.14 : 0);
      if (Math.abs(effB - effA) > 0.01) return effB - effA;
      return b.priority - a.priority;
    });

    var winner = candidates[0];
    var runnerUp = candidates.length > 1 ? candidates[1] : null;

    // #0: Kriptografik Phishing/Zararlı Ek her şeyi (VIP dahil!) ezer!
    if (winner.id !== 'PHISHING_SUSPECT' &&
        ((state.flags.hasPhishingSignal && scores.PHISHING_SUSPECT >= 65) || scores.PHISHING_SUSPECT >= 75)) {
      for (var p = 0; p < candidates.length; p++) {
        if (candidates[p].id === 'PHISHING_SUSPECT') {
          runnerUp = winner;
          winner = candidates[p];
          break;
        }
      }
    }

    // #1: Güvenlik & OTP (Phishing ve VIP değilse, marka ne olursa olsun öne geçer)
    if (winner.id !== 'PHISHING_SUSPECT' && winner.id !== 'VIP_PRIORITY' && winner.id !== 'SECURITY_OTP' &&
        scores.SECURITY_OTP >= 60 && state.flags.hasIntentKeyword.SECURITY_OTP) {
      for (var c = 0; c < candidates.length; c++) {
        if (candidates[c].id === 'SECURITY_OTP' && candidates[c].score >= winner.score - 22) {
          runnerUp = winner;
          winner = candidates[c];
          break;
        }
      }
    }

    // #2: Salt marka domain puanı, açık niyet kelimesi taşıyan rakibi ezmesin
    if (runnerUp &&
        winner.id !== 'PHISHING_SUSPECT' && winner.id !== 'VIP_PRIORITY' &&
        state.flags.brandCategory === winner.id &&
        !winner.hasIntent &&
        runnerUp.hasIntent &&
        runnerUp.score >= winner.score - 8) {
      var tmp = winner;
      winner = runnerUp;
      runnerUp = tmp;
    }

    var margin = runnerUp ? (winner.score - runnerUp.score) : winner.score;

    var secondaryCategory = null;
    if (MK_CONFIG.ENABLE_SECONDARY_LABEL && runnerUp &&
        runnerUp.score >= MK_CONFIG.SECONDARY_MIN_SCORE &&
        runnerUp.id !== 'PERSONAL' && runnerUp.id !== 'SYSTEM_AUTO' &&
        winner.id !== 'PHISHING_SUSPECT') {
      secondaryCategory = runnerUp.id;
    }

    return applyScreenerIfNeeded({
      category: winner.id,
      score: winner.score,
      margin: margin,
      secondaryCategory: secondaryCategory,
      workflowLabel: null
    }, state, ctx, addr);
  }

  /**
   * Hey.com Screener Kapısı: SCREENER_ENABLED açıksa, daha önce hiç yazışmadığın ve
   * onaylamadığın ilk kez yazan yabancıyı Kişisel yerine "İlk Kez Yazan (Screener)" etiketine alır.
   */
  function applyScreenerIfNeeded(res, state, ctx, addr) {
    if (!MK_CONFIG.SCREENER_ENABLED || res.category !== 'PERSONAL') return res;
    if (state.flags.isRepliedContact || state.flags.isReplyThread || state.flags.isVip) return res;

    var mem = ctx && ctx.memory;
    if (mem && addr && addr.email) {
      var st = mem.getScreenerStatus(addr.email, addr.baseEmail);
      if (st === 1) return res; // Daha önce onaylanmış
    }

    state.reasons.push('L6:Screener-Ilk-Kez-Yazan-Kapisi');
    res.workflowLabel = 'SCREENER';
    return res;
  }

  return {
    classify: classify,
    refineWithBody: refineWithBody,
    stripQuotedText: stripQuotedText,
    extractUnsubscribeUrl: extractUnsubscribeUrl
  };
})();


// ----------------------------------------------------------------------------
// SOURCE: 07_GmailAdapter.gs
// ----------------------------------------------------------------------------

/**
 * MailKatman v5.0 (Superhuman Edition) — Modül 07: Sıfır-Kayıplı Gmail Adaptörü + 48 Renkli Etiket + Superhuman İş Akışları
 *
 * - 28 kategori + 7 Superhuman Split Inbox + 11 iş akışı + 2 üst klasör = 48 resmi Gmail renkli etiket
 * - Sıfır-Kayıplı Kuyruk (MK_PENDING_QUEUE) + historyId Delta Sync + 429/5xx otomatik yeniden kuyruklama
 * - 20x Çift Katmanlı Dev Hafıza (MK_MEMORY — 56 L1 shard + 16 L2 Drive kovası, ~300.000+ kayıt)
 * - 4-Kademeli Superhuman Snooze (Akşam/Yarın/HaftaSonu/Haftaya) + Yanıtla Otomatik İptal
 * - Superhuman Remind-Me (Hatırlat-2Gün/5Gün) + Otomatik Takip Taslağı (Sıfır AI!)
 * - Inbox Zero Sweep, Abonelik İptal Radarı, Kara Delik, Screener, Drive Yedek & Sheets Log
 */

var MK_GMAIL = (function () {
  var METADATA_HEADERS = [
    'From', 'To', 'Cc', 'Reply-To', 'Subject', 'Date',
    'List-Unsubscribe', 'List-Unsubscribe-Post', 'List-Id', 'List-Post',
    'Precedence', 'Auto-Submitted', 'X-Auto-Response-Suppress',
    'In-Reply-To', 'References', 'Return-Path', 'Content-Type',
    'DKIM-Signature', 'Authentication-Results', 'ARC-Authentication-Results',
    'Feedback-ID', 'X-Mailer',
    'X-GitHub-Reason', 'X-GitHub-Sender', 'X-GitLab-Project', 'X-Sentry-Project', 'X-Vercel-Id',
    'X-Substack-Id', 'X-Beehiiv-Id', 'X-Ghost-Id',
    'X-Klaviyo-Campaign-Id', 'X-Klaviyo-Message-Id', 'X-MC-User', 'X-Campaign-Id', 'X-Campaign',
    'X-Zendesk-Ticket-Id', 'X-Freshdesk-Ticket-Id', 'X-Helpscout-Conversation-Id', 'X-Intercom-Conversation-Id',
    'X-SG-EID', 'X-SES-Outgoing', 'X-Mailgun-Sid'
  ];

  var MULTI_HEADER_KEYS = {
    'dkim-signature': true,
    'authentication-results': true,
    'arc-authentication-results': true,
    'received': true
  };

  var PROP_HISTORY_ID = 'MK_LAST_HISTORY_ID';
  var PROP_PENDING_QUEUE = 'MK_PENDING_QUEUE';
  var PROP_CONTACTS_TS = 'MK_CONTACTS_UPDATED_AT';
  var PROP_STATS = 'MK_STATS_JSON';
  var PROP_DAILY_STATS = 'MK_DAILY_STATS_JSON';
  var CACHE_LABELS_PREFIX = 'MK_LABEL_MAP_V51_';

  function getLabelCacheKey() {
    var splitsOnly = (MK_CONFIG.isSplitsOnlyMode && MK_CONFIG.isSplitsOnlyMode()) ? '1' : '0';
    var wfCount = MK_TAXONOMY.getActiveWorkflowIds ? MK_TAXONOMY.getActiveWorkflowIds().length : 0;
    return CACHE_LABELS_PREFIX + String(MK_CONFIG.PRESET || 'SUPERHUMAN') + '_' +
      String(MK_CONFIG.LANGUAGE || 'tr') + '_' + splitsOnly + '_' +
      (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX ? '1' : '0') + '_' + wfCount;
  }

  var cachedSelfEmail = null;

  function hasAdvancedApi() {
    return typeof Gmail !== 'undefined' && Gmail && Gmail.Users && Gmail.Users.Messages;
  }

  function getSelfEmail() {
    if (cachedSelfEmail !== null) return cachedSelfEmail;
    try {
      if (typeof Session !== 'undefined' && Session && Session.getActiveUser) {
        var e = Session.getActiveUser().getEmail();
        if (e) { cachedSelfEmail = String(e).toLowerCase(); return cachedSelfEmail; }
      }
      if (hasAdvancedApi() && Gmail.Users.getProfile) {
        var p = Gmail.Users.getProfile('me');
        if (p && p.emailAddress) { cachedSelfEmail = String(p.emailAddress).toLowerCase(); return cachedSelfEmail; }
      }
    } catch (err) {}
    cachedSelfEmail = '';
    return '';
  }

  function getCache() {
    return (typeof CacheService !== 'undefined' && CacheService && CacheService.getScriptCache)
      ? CacheService.getScriptCache()
      : null;
  }

  function invalidateLabelCache() {
    try { var c = getCache(); if (c) c.remove(getLabelCacheKey()); } catch (e) {}
  }

  function utf8ByteLength(str) {
    return MK_MEMORY.utf8Bytes(str);
  }

  /**
   * Aktif PRESET'e göre renkli etiketleri oluşturur/yama yapar:
   *   - 'SUPERHUMAN' / 'INBOX_ZERO' -> Sadece 15 temiz etiket (7 Split + Kırmızı Phishing + 5 pratik aksiyon + 2 üst klasör!)
   *   - 'PRO'                       -> Tüm 48 renkli etiket (28 kategori + 7 Split + 11 iş akışı + 2 üst klasör!)
   */
  function ensureAllLabels(forceRefresh, syncColors) {
    var result = { byName: Object.create(null), byId: Object.create(null), ourLabelIds: Object.create(null), patchedColors: 0 };
    var cacheKey = getLabelCacheKey();
    var activeCatIds = MK_TAXONOMY.getActiveCategoryIds ? MK_TAXONOMY.getActiveCategoryIds() : MK_TAXONOMY.IDS;
    var activeWfIds = MK_TAXONOMY.getActiveWorkflowIds ? MK_TAXONOMY.getActiveWorkflowIds() : MK_TAXONOMY.WORKFLOW_IDS;
    var splitsOnly = MK_CONFIG.isSplitsOnlyMode ? MK_CONFIG.isSplitsOnlyMode() : Boolean(MK_CONFIG.SUPERHUMAN_SPLITS_ONLY);

    if (hasAdvancedApi()) {
      var cache = getCache();
      if (!forceRefresh && !syncColors && cache) {
        try {
          var cachedJson = cache.get(cacheKey);
          if (cachedJson) {
            var parsed = JSON.parse(cachedJson);
            if (parsed && parsed.byName && parsed.ourLabelIds) return parsed;
          }
        } catch (e) {}
      }

      var existingResp = Gmail.Users.Labels.list('me');
      var existing = (existingResp && existingResp.labels) ? existingResp.labels : [];
      var existingColorByName = Object.create(null);
      for (var i = 0; i < existing.length; i++) {
        result.byName[existing[i].name] = existing[i].id;
        result.byId[existing[i].id] = existing[i].name;
        if (existing[i].color) existingColorByName[existing[i].name] = existing[i].color;
      }

      function createOrColorApiLabel(fullName, colorObj, markAsOursId, showIfUnreadOnly) {
        if (!result.byName[fullName]) {
          var payload = {
            name: fullName,
            labelListVisibility: showIfUnreadOnly ? 'labelShowIfUnread' : 'labelShow',
            messageListVisibility: 'show',
            color: colorObj
          };
          try {
            var created = Gmail.Users.Labels.create(payload, 'me');
            result.byName[fullName] = created.id;
            result.byId[created.id] = fullName;
          } catch (errColor) {
            delete payload.color;
            var fb = Gmail.Users.Labels.create(payload, 'me');
            result.byName[fullName] = fb.id;
            result.byId[fb.id] = fullName;
          }
        } else if (syncColors && colorObj && Gmail.Users.Labels.patch) {
          var cur = existingColorByName[fullName];
          var needsPatch = !cur || cur.backgroundColor !== colorObj.backgroundColor || cur.textColor !== colorObj.textColor;
          if (needsPatch) {
            try {
              Gmail.Users.Labels.patch({ color: colorObj }, 'me', result.byName[fullName]);
              result.patchedColors++;
            } catch (errPatch) {}
          }
        }
        if (markAsOursId && result.byName[fullName]) {
          result.ourLabelIds[result.byName[fullName]] = markAsOursId;
        }
      }

      var activePrefix = MK_TAXONOMY.getActivePrefix();
      if (activePrefix) {
        createOrColorApiLabel(activePrefix, MK_TAXONOMY.PARENT_COLOR, null, false);
      }

      for (var j = 0; j < activeCatIds.length; j++) {
        var catId = activeCatIds[j];
        var cat = MK_TAXONOMY.CATEGORIES[catId];
        createOrColorApiLabel(MK_TAXONOMY.getFullLabelName(catId), cat.color, catId, catId === 'PHISHING_SUSPECT');
      }

      for (var w = 0; w < activeWfIds.length; w++) {
        var wfId = activeWfIds[w];
        var wf = MK_TAXONOMY.WORKFLOW_LABELS[wfId];
        var markId = (wfId === 'BLACKHOLE' || wfId === 'SCREENER') ? wfId : null;
        createOrColorApiLabel(MK_TAXONOMY.getWorkflowLabelName(wfId), wf.color, markId, wfId === 'FOLLOWUP_DUE');
      }

      // Superhuman Split Inbox: 1 üst klasör + 7 renkli Split akışı (Split/VIP, İnsanlar, Takvim, Docs & Kod...)
      if (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX) {
        var splitPrefix = MK_TAXONOMY.getSplitPrefix();
        if (splitPrefix) {
          createOrColorApiLabel(splitPrefix, MK_TAXONOMY.SPLIT_PARENT_COLOR, null, false);
        }
        for (var sp = 0; sp < MK_TAXONOMY.SPLIT_IDS.length; sp++) {
          var splitId = MK_TAXONOMY.SPLIT_IDS[sp];
          var splitObj = MK_TAXONOMY.SPLITS[splitId];
          var splitMark = splitsOnly ? splitId : null;
          createOrColorApiLabel(MK_TAXONOMY.getSplitLabelName(splitId), splitObj.color, splitMark, false);
        }
      }

      if (cache) {
        try { cache.put(cacheKey, JSON.stringify(result), 21600); } catch (e) {}
      }
      return result;
    }

    // Yedek Mod: Saf GmailApp
    var userLabels = GmailApp.getUserLabels();
    for (var u = 0; u < userLabels.length; u++) {
      result.byName[userLabels[u].getName()] = userLabels[u];
    }

    var fbPrefix = MK_TAXONOMY.getActivePrefix();
    if (fbPrefix && !result.byName[fbPrefix]) {
      result.byName[fbPrefix] = GmailApp.createLabel(fbPrefix);
    }

    for (var k = 0; k < activeCatIds.length; k++) {
      var cid = activeCatIds[k];
      var name = MK_TAXONOMY.getFullLabelName(cid);
      if (!result.byName[name]) result.byName[name] = GmailApp.createLabel(name);
      result.ourLabelIds[name] = cid;
    }

    for (var w2 = 0; w2 < activeWfIds.length; w2++) {
      var wfid2 = activeWfIds[w2];
      var wname = MK_TAXONOMY.getWorkflowLabelName(wfid2);
      if (!result.byName[wname]) result.byName[wname] = GmailApp.createLabel(wname);
      if (wfid2 === 'BLACKHOLE' || wfid2 === 'SCREENER') result.ourLabelIds[wname] = wfid2;
    }

    if (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX) {
      var fbSplitPrefix = MK_TAXONOMY.getSplitPrefix();
      if (fbSplitPrefix && !result.byName[fbSplitPrefix]) {
        result.byName[fbSplitPrefix] = GmailApp.createLabel(fbSplitPrefix);
      }
      for (var sp2 = 0; sp2 < MK_TAXONOMY.SPLIT_IDS.length; sp2++) {
        var sid2 = MK_TAXONOMY.SPLIT_IDS[sp2];
        var sname = MK_TAXONOMY.getSplitLabelName(sid2);
        if (!result.byName[sname]) result.byName[sname] = GmailApp.createLabel(sname);
        if (splitsOnly) result.ourLabelIds[sname] = sid2;
      }
    }
    return result;
  }

  function headersArrayToMap(arr) {
    var map = Object.create(null);
    if (!arr) return map;
    for (var i = 0; i < arr.length; i++) {
      var name = String(arr[i].name || '').toLowerCase();
      var val = arr[i].value || '';
      if (!val) continue;
      if (map[name] && MULTI_HEADER_KEYS[name]) {
        map[name] += ' | ' + val;
      } else if (!map[name]) {
        map[name] = val;
      }
    }
    return map;
  }

  function extractAttachmentsFromPayload(payload, out) {
    if (!payload) return out;
    if (payload.filename && String(payload.filename).length > 0) {
      out.push({ filename: payload.filename, mimeType: payload.mimeType || '' });
    }
    if (payload.parts && payload.parts.length) {
      for (var i = 0; i < payload.parts.length; i++) {
        extractAttachmentsFromPayload(payload.parts[i], out);
      }
    }
    return out;
  }

  function extractApiMetadata(msg) {
    var h = headersArrayToMap(msg.payload && msg.payload.headers);
    return {
      id: msg.id,
      threadId: msg.threadId,
      labelIds: msg.labelIds || [],
      from: h['from'] || '',
      to: h['to'] || '',
      cc: h['cc'] || '',
      replyTo: h['reply-to'] || '',
      subject: h['subject'] || '',
      snippet: msg.snippet || '',
      headers: h,
      attachments: extractAttachmentsFromPayload(msg.payload, [])
    };
  }

  function enrichAttachmentsIfNeeded(meta) {
    if (!meta || !meta.id || !hasAdvancedApi()) return meta;
    if (meta.attachments && meta.attachments.length > 0) return meta;
    var ct = String((meta.headers && meta.headers['content-type']) || '').toLowerCase();
    if (ct.indexOf('multipart/mixed') === -1 && ct.indexOf('multipart/related') === -1) return meta;
    try {
      var slim = Gmail.Users.Messages.get('me', meta.id, {
        format: 'full',
        fields: 'payload(filename,mimeType,parts(filename,mimeType,parts(filename,mimeType)))'
      });
      if (slim && slim.payload) {
        meta.attachments = extractAttachmentsFromPayload(slim.payload, []);
      }
    } catch (e) {}
    return meta;
  }

  function getLatestIncomingMessage(thread) {
    var msgs = thread.getMessages();
    if (!msgs || msgs.length === 0) return null;
    var selfEmail = getSelfEmail();
    if (selfEmail) {
      for (var i = msgs.length - 1; i >= 0; i--) {
        var parsed = MK_DOMAINS.parseAddress(msgs[i].getFrom() || '');
        if (parsed.email && parsed.email !== selfEmail) return msgs[i];
      }
    }
    return msgs[msgs.length - 1];
  }

  function extractFallbackMetadata(msg, thread) {
    var headers = Object.create(null);
    var quickHeaders = [
      'List-Unsubscribe', 'List-Id', 'Precedence', 'Auto-Submitted',
      'In-Reply-To', 'References', 'Return-Path', 'Content-Type',
      'Authentication-Results', 'DKIM-Signature', 'Feedback-ID',
      'X-GitHub-Reason', 'X-Substack-Id', 'X-MC-User', 'X-Klaviyo-Campaign-Id',
      'X-Zendesk-Ticket-Id'
    ];
    for (var i = 0; i < quickHeaders.length; i++) {
      var name = quickHeaders[i];
      try {
        var val = msg.getHeader(name);
        if (val) headers[name.toLowerCase()] = val;
      } catch (e) {}
    }

    var plain = '';
    try { plain = (msg.getPlainBody() || '').substring(0, 360); } catch (e) {}

    var attachments = [];
    try {
      var atts = msg.getAttachments({ includeInlineImages: false, includeAttachments: true });
      for (var a = 0; a < atts.length; a++) {
        attachments.push({ filename: atts[a].getName() || '', mimeType: atts[a].getContentType() || '' });
      }
    } catch (e) {}

    return {
      id: msg.getId(),
      threadId: thread.getId(),
      from: msg.getFrom() || '',
      to: msg.getTo() || '',
      cc: msg.getCc() || '',
      replyTo: msg.getReplyTo() || '',
      subject: msg.getSubject() || '',
      snippet: plain,
      headers: headers,
      attachments: attachments
    };
  }

  function fetchBodyLazy(messageId, fallbackGmailMsg) {
    try {
      var gm = fallbackGmailMsg || GmailApp.getMessageById(messageId);
      if (!gm) return { plain: '', html: '' };
      return { plain: gm.getPlainBody() || '', html: gm.getBody() || '' };
    } catch (e) {
      return { plain: '', html: '' };
    }
  }

  function alreadyLabeledApi(labelIds, ourLabelIds) {
    if (!labelIds) return false;
    for (var i = 0; i < labelIds.length; i++) {
      if (ourLabelIds[labelIds[i]]) return true;
    }
    return false;
  }

  // ===========================================================================
  // SIFIR-KAYIPLI BEKLEYEN KUYRUK + DELTA SYNC
  // ===========================================================================
  function loadPendingQueue() {
    try {
      var raw = PropertiesService.getScriptProperties().getProperty(PROP_PENDING_QUEUE);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function savePendingQueue(queue) {
    var props = PropertiesService.getScriptProperties();
    if (!queue || queue.length === 0) {
      props.deleteProperty(PROP_PENDING_QUEUE);
      return;
    }
    var trimmed = queue.length > 250 ? queue.slice(0, 250) : queue;
    props.setProperty(PROP_PENDING_QUEUE, JSON.stringify(trimmed));
  }

  function fetchNewMessageIdsViaApi(maxCount) {
    var props = PropertiesService.getScriptProperties();
    var lastHistoryId = props.getProperty(PROP_HISTORY_ID);
    var existingQueue = loadPendingQueue();
    var allIds = [];
    var seen = Object.create(null);

    for (var q = 0; q < existingQueue.length; q++) {
      if (!seen[existingQueue[q]]) {
        seen[existingQueue[q]] = true;
        allIds.push(existingQueue[q]);
      }
    }

    var nextHistoryId = lastHistoryId;
    var mode = 'delta';

    if (lastHistoryId) {
      try {
        var pageToken = null;
        var pageGuard = 0;
        do {
          pageGuard++;
          var opts = {
            startHistoryId: lastHistoryId,
            historyTypes: ['messageAdded'],
            labelId: 'INBOX',
            maxResults: 100
          };
          if (pageToken) opts.pageToken = pageToken;

          var resp = Gmail.Users.History.list('me', opts);
          if (resp && resp.historyId) nextHistoryId = String(resp.historyId);

          var histories = (resp && resp.history) ? resp.history : [];
          for (var i = 0; i < histories.length; i++) {
            var added = histories[i].messagesAdded || [];
            for (var j = 0; j < added.length; j++) {
              var m = added[j].message;
              if (m && m.id && !seen[m.id]) {
                seen[m.id] = true;
                allIds.push(m.id);
              }
            }
          }
          pageToken = (resp && pageGuard < 5) ? resp.nextPageToken : null;
        } while (pageToken);

        return {
          messageIds: allIds.slice(0, maxCount),
          overflowIds: allIds.slice(maxCount),
          nextHistoryId: nextHistoryId,
          mode: mode
        };
      } catch (e) {
        Logger.log('MailKatman: historyId yenileniyor (' + e.message + ')');
      }
    }

    mode = 'initial';
    var profile = Gmail.Users.getProfile('me');
    nextHistoryId = profile && profile.historyId ? String(profile.historyId) : null;
    var listResp = Gmail.Users.Messages.list('me', {
      q: 'in:inbox newer_than:2d',
      maxResults: Math.max(maxCount, 50)
    });
    var msgs = (listResp && listResp.messages) ? listResp.messages : [];
    for (var k = 0; k < msgs.length; k++) {
      if (!seen[msgs[k].id]) {
        seen[msgs[k].id] = true;
        allIds.push(msgs[k].id);
      }
    }

    return {
      messageIds: allIds.slice(0, maxCount),
      overflowIds: allIds.slice(maxCount),
      nextHistoryId: nextHistoryId,
      mode: mode
    };
  }

  function isAutoArchiveSplit(splitId) {
    var inboxZero = MK_CONFIG.isInboxZeroMode ? MK_CONFIG.isInboxZeroMode() : Boolean(MK_CONFIG.SUPERHUMAN_INBOX_ZERO_MODE);
    if (!inboxZero || !splitId) return false;
    var arr = MK_CONFIG.SUPERHUMAN_AUTO_ARCHIVE_SPLITS || [];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] === splitId) return true;
    }
    return false;
  }

  function getReplyClearLabelNames() {
    var clearWfs = ['AWAITING_REPLY', 'FOLLOWUP_DUE']
      .concat(MK_TAXONOMY.SNOOZE_IDS || [])
      .concat(MK_TAXONOMY.REMIND_IDS || []);
    var names = [];
    for (var i = 0; i < clearWfs.length; i++) {
      var nm = MK_TAXONOMY.getWorkflowLabelName(clearWfs[i]);
      if (nm) names.push(nm);
    }
    return names;
  }

  function getReplyClearLabelIds(labelRegistry) {
    var names = getReplyClearLabelNames();
    var ids = [];
    for (var i = 0; i < names.length; i++) {
      if (labelRegistry.byName[names[i]]) ids.push(labelRegistry.byName[names[i]]);
    }
    return ids;
  }

  function applyDecisionApi(threadId, decision, labelRegistry, memorySession) {
    if (MK_CONFIG.DRY_RUN || decision.ignored) return;

    var splitsOnly = MK_CONFIG.isSplitsOnlyMode ? MK_CONFIG.isSplitsOnlyMode() : Boolean(MK_CONFIG.SUPERHUMAN_SPLITS_ONLY);
    // ROUND-6 FIX (#1): PHISHING_SUSPECT ve özel workflow'lar sade modda bile HER ZAMAN kırmızı uyarı etiketini alır!
    var needCategoryLabel = !splitsOnly || Boolean(decision.workflowLabel) || decision.category === 'PHISHING_SUSPECT';

    var baseAct = MK_CONFIG.CATEGORY_ACTIONS[decision.category] || {};
    var ov = decision.actionOverride || {};
    var doArchive = ov.archive !== undefined ? ov.archive : (baseAct.archive || isAutoArchiveSplit(decision.split));
    var doMarkRead = ov.markRead !== undefined ? ov.markRead : baseAct.markRead;
    // ROUND-6 FIX (#2): SUPERHUMAN_STAR_VIP yalnızca VIP_PRIORITY maillerini yıldızlar (OTP veya Phishing ASLA yıldızlanmaz!)
    var doStar = ov.star !== undefined ? ov.star :
      (baseAct.star || (MK_CONFIG.SUPERHUMAN_STAR_VIP && decision.category === 'VIP_PRIORITY'));

    function buildModifyBody(reg) {
      var addIds = [];
      var remIds = [];

      if (needCategoryLabel) {
        if (reg.byName[decision.label]) addIds.push(reg.byName[decision.label]);
        if (decision.secondaryLabel && reg.byName[decision.secondaryLabel]) addIds.push(reg.byName[decision.secondaryLabel]);
      }

      if (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX && decision.splitLabel && reg.byName[decision.splitLabel]) {
        addIds.push(reg.byName[decision.splitLabel]);
      }

      if (MK_CONFIG.TAG_IMPORTANT_ATTACHMENTS && decision.extracted && decision.extracted.hasImportantAttachment) {
        var attName = MK_TAXONOMY.getWorkflowLabelName('HAS_ATTACHMENT');
        if (attName && reg.byName[attName]) addIds.push(reg.byName[attName]);
      }

      if (doArchive) remIds.push('INBOX');
      if (doMarkRead) remIds.push('UNREAD');
      if (doStar) addIds.push('STARRED');

      var clearIds = getReplyClearLabelIds(reg);
      for (var c = 0; c < clearIds.length; c++) remIds.push(clearIds[c]);
      return { addLabelIds: addIds, removeLabelIds: remIds };
    }

    if (memorySession && threadId) {
      if (memorySession.hasSnooze && memorySession.hasSnooze(threadId)) memorySession.clearSnooze(threadId);
      if (memorySession.hasReminder && memorySession.hasReminder(threadId)) memorySession.clearReminder(threadId);
    }

    var body = buildModifyBody(labelRegistry);
    if (body.addLabelIds.length === 0 && body.removeLabelIds.length === 0) return;

    try {
      Gmail.Users.Threads.modify(body, 'me', threadId);
    } catch (e) {
      // ROUND-6 FIX (#3): Stale cache yenilemesinde hem addLabelIds hem removeLabelIds taze registry ile yeniden üretilir!
      invalidateLabelCache();
      var refreshed = ensureAllLabels(true);
      var retryBody = buildModifyBody(refreshed);
      if (retryBody.addLabelIds.length > 0 || retryBody.removeLabelIds.length > 0) {
        Gmail.Users.Threads.modify(retryBody, 'me', threadId);
      }
    }
  }

  function applyDecisionFallback(thread, decision, labelRegistry, memorySession) {
    if (MK_CONFIG.DRY_RUN || decision.ignored) return;

    var splitsOnly = MK_CONFIG.isSplitsOnlyMode ? MK_CONFIG.isSplitsOnlyMode() : Boolean(MK_CONFIG.SUPERHUMAN_SPLITS_ONLY);
    var needCategoryLabel = !splitsOnly || Boolean(decision.workflowLabel) || decision.category === 'PHISHING_SUSPECT';

    if (needCategoryLabel) {
      var primaryLbl = labelRegistry.byName[decision.label];
      if (primaryLbl) thread.addLabel(primaryLbl);
      if (decision.secondaryLabel && labelRegistry.byName[decision.secondaryLabel]) {
        thread.addLabel(labelRegistry.byName[decision.secondaryLabel]);
      }
    }

    if (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX && decision.splitLabel && labelRegistry.byName[decision.splitLabel]) {
      thread.addLabel(labelRegistry.byName[decision.splitLabel]);
    }

    if (MK_CONFIG.TAG_IMPORTANT_ATTACHMENTS && decision.extracted && decision.extracted.hasImportantAttachment) {
      var attName = MK_TAXONOMY.getWorkflowLabelName('HAS_ATTACHMENT');
      if (attName && labelRegistry.byName[attName]) thread.addLabel(labelRegistry.byName[attName]);
    }

    var baseAct = MK_CONFIG.CATEGORY_ACTIONS[decision.category] || {};
    var ov = decision.actionOverride || {};
    var doArchive = ov.archive !== undefined ? ov.archive : (baseAct.archive || isAutoArchiveSplit(decision.split));
    var doMarkRead = ov.markRead !== undefined ? ov.markRead : baseAct.markRead;
    var doStar = ov.star !== undefined ? ov.star :
      (baseAct.star || (MK_CONFIG.SUPERHUMAN_STAR_VIP && decision.category === 'VIP_PRIORITY'));

    if (doArchive) thread.moveToArchive();
    if (doMarkRead) thread.markRead();
    if (doStar) {
      var msg = getLatestIncomingMessage(thread);
      if (msg) msg.star();
    }

    // ROUND-6 FIX (#3): Yedek modda da yanıt geldiğinde eski Ertele/Hatırlat/Yanıt Bekleyen etiketlerini temizle!
    var clearNames = getReplyClearLabelNames();
    for (var c = 0; c < clearNames.length; c++) {
      var cLbl = labelRegistry.byName[clearNames[c]];
      if (cLbl && thread.removeLabel) {
        try { thread.removeLabel(cLbl); } catch (e) {}
      }
    }

    if (memorySession && thread.getId) {
      var tid = thread.getId();
      if (memorySession.hasSnooze && memorySession.hasSnooze(tid)) memorySession.clearSnooze(tid);
      if (memorySession.hasReminder && memorySession.hasReminder(tid)) memorySession.clearReminder(tid);
    }
  }

  // ===========================================================================
  // PARÇALI DEV HAFIZA ÖĞRENME MOTORLARI (Sent Kişiler + Geri Bildirim + Kara Delik + Yanıt Takip)
  // ===========================================================================

  /**
   * Gönderilenler (Sent) klasöründen 250 yazışmaya kadar gerçek kişileri tarayıp
   * 12-shard'lı MK_MEMORY içine kaydeder (3.500+ kişi kapasitesi!).
   */
  function refreshRepliedContacts(memorySession) {
    if (!MK_CONFIG.LEARN_REPLIED_CONTACTS) return 0;
    var mem = memorySession || MK_MEMORY.openSession();
    var selfEmail = getSelfEmail();
    var targetThreads = MK_CONFIG.SENT_SCAN_THREADS || 250;
    var added = 0;

    try {
      var offset = 0;
      var pageSize = 50;
      while (offset < targetThreads) {
        var sentThreads = GmailApp.search('in:sent', offset, pageSize);
        if (!sentThreads || sentThreads.length === 0) break;
        offset += sentThreads.length;

        for (var i = 0; i < sentThreads.length; i++) {
          var msgs = sentThreads[i].getMessages();
          for (var j = 0; j < msgs.length; j++) {
            if (selfEmail) {
              var fromParsed = MK_DOMAINS.parseAddress(msgs[j].getFrom() || '');
              if (fromParsed.email && fromParsed.email !== selfEmail) continue;
            }
            var recipients = (msgs[j].getTo() || '') + ',' + (msgs[j].getCc() || '');
            var parts = recipients.split(',');
            for (var p = 0; p < parts.length; p++) {
              var parsed = MK_DOMAINS.parseAddress(parts[p]);
              if (!parsed.email || parsed.email === selfEmail) continue;
              if (MK_DOMAINS.lookupDomain(parsed.domain, parsed.rootDomain)) continue;
              if (/^(noreply|no-reply|donotreply|support|destek|info|bilgi|billing|sales)$/.test(parsed.local)) continue;
              if (!mem.hasRepliedContact(parsed.email, parsed.baseEmail)) added++;
              mem.addRepliedContact(parsed.email);
            }
          }
        }
        if (sentThreads.length < pageSize) break;
      }

      mem.flush();
      PropertiesService.getScriptProperties().setProperty(PROP_CONTACTS_TS, String(Date.now()));
    } catch (e) {
      Logger.log('MailKatman: Kişi hafızası güncellenemedi: ' + e.message);
    }
    return added;
  }

  function ensureContactsFresh(memorySession) {
    if (!MK_CONFIG.LEARN_REPLIED_CONTACTS) return;
    var props = PropertiesService.getScriptProperties();
    var lastTs = Number(props.getProperty(PROP_CONTACTS_TS) || '0');
    var refreshMs = (MK_CONFIG.CONTACTS_REFRESH_HOURS || 12) * 3600 * 1000;
    if (!lastTs || (Date.now() - lastTs) > refreshMs) {
      refreshRepliedContacts(memorySession);
    }
  }

  /**
   * SaneBlackHole: Kullanıcının "Katman/Kara Delik" etiketine sürüklediği yazışmalardaki
   * göndericileri kalıcı Kara Delik hafızasına alır ve yazışmaları arşivleyip okundu yapar!
   */
  function processBlackholeLabel(memorySession) {
    if (!MK_CONFIG.BLACKHOLE_ENABLED) return 0;
    var mem = memorySession || MK_MEMORY.openSession();
    var bhName = MK_TAXONOMY.getWorkflowLabelName('BLACKHOLE');
    var selfEmail = getSelfEmail();
    var silenced = 0;

    try {
      var threads = GmailApp.search('label:"' + bhName + '" (in:inbox OR is:unread)', 0, 50);
      for (var i = 0; i < threads.length; i++) {
        var incoming = getLatestIncomingMessage(threads[i]);
        if (!incoming) continue;
        var addr = MK_DOMAINS.parseAddress(incoming.getFrom() || '');
        if (!addr.email || addr.email === selfEmail) continue;

        if (!mem.isBlackholed(addr.email, addr.baseEmail, '', '')) {
          mem.addBlackhole(addr.email);
          silenced++;
        }
        if (!MK_CONFIG.DRY_RUN) {
          threads[i].markRead();
          threads[i].moveToArchive();
        }
      }
      if (silenced > 0) mem.flush();
    } catch (e) {
      Logger.log('MailKatman Kara Delik Hatası: ' + e.message);
    }
    return silenced;
  }

  /**
   * Kullanıcı Geri Bildirimi & Screener Onayı + Otomatik Domain Terfisi (Sıfır AI!).
   * Kullanıcının son 7 günde el ile değiştirdiği Katman/* etiketlerini parçalı hafızaya işler.
   */
  function learnFromUserCorrections(memorySession) {
    if (!MK_CONFIG.LEARN_FROM_USER_CORRECTIONS) return 0;
    var mem = memorySession || MK_MEMORY.openSession();
    var learnedCount = 0;

    try {
      var threads = GmailApp.search('newer_than:7d', 0, 100);
      for (var i = 0; i < threads.length; i++) {
        var tLabels = threads[i].getLabels();
        var katmanCats = [];
        for (var l = 0; l < tLabels.length; l++) {
          var cid = MK_TAXONOMY.getCategoryIdFromLabelName(tLabels[l].getName());
          if (cid) katmanCats.push(cid);
        }
        if (katmanCats.length !== 1) continue;

        var incoming = getLatestIncomingMessage(threads[i]);
        if (!incoming) continue;
        var addr = MK_DOMAINS.parseAddress(incoming.getFrom() || '');
        if (!addr.email) continue;

        var currentCat = katmanCats[0];
        var prof = mem.getSenderProfile(addr.email, addr.baseEmail);
        var prevLearned = mem.getLearnedCategory(addr.email, addr.baseEmail);

        // Kullanıcı Screener'dan Kişisel'e taşıdıysa Screener onayını kaydet
        if (currentCat === 'PERSONAL' && mem.getScreenerStatus(addr.email, addr.baseEmail) !== 1) {
          mem.setScreenerStatus(addr.email, true);
        }

        if (prof && prof.lastCategory && currentCat !== prof.lastCategory && prevLearned !== currentCat) {
          mem.setLearnedCategory(addr.email, currentCat, addr.rootDomain);
          mem.recordIncoming(addr.email, currentCat);
          learnedCount++;
        }
      }
      if (learnedCount > 0) mem.flush();
    } catch (e) {
      Logger.log('MailKatman Geri Bildirim Hatası: ' + e.message);
    }
    return learnedCount;
  }

  /**
   * SaneNoReplies (Yanıt Bekleyen Takip):
   * Gönderdiğin maile FOLLOW_UP_MIN_DAYS gündür yanıt gelmediyse "Yanıt Bekleyen" etiketler;
   * yanıt geldiyse etiketi otomatik kaldırır!
   */
  function syncAwaitingReplies() {
    if (!MK_CONFIG.FOLLOW_UP_ENABLED) return { tagged: 0, cleared: 0 };
    var selfEmail = getSelfEmail();
    if (!selfEmail) return { tagged: 0, cleared: 0 };

    var awaitName = MK_TAXONOMY.getWorkflowLabelName('AWAITING_REPLY');
    var labelObj = GmailApp.getUserLabelByName(awaitName) || GmailApp.createLabel(awaitName);
    var minDays = MK_CONFIG.FOLLOW_UP_MIN_DAYS || 3;
    var maxDays = MK_CONFIG.FOLLOW_UP_MAX_DAYS || 14;
    var tagged = 0;
    var cleared = 0;

    try {
      // 1) Yeni yanıtsız giden mailleri bul
      var sentThreads = GmailApp.search('in:sent older_than:' + minDays + 'd newer_than:' + maxDays + 'd -label:"' + awaitName + '"', 0, 40);
      for (var i = 0; i < sentThreads.length; i++) {
        var msgs = sentThreads[i].getMessages();
        if (!msgs || msgs.length === 0) continue;
        var last = msgs[msgs.length - 1];
        var lastFrom = MK_DOMAINS.parseAddress(last.getFrom() || '');
        if (lastFrom.email !== selfEmail) continue; // Karşı taraf zaten yanıtlamış

        var lastTo = MK_DOMAINS.parseAddress(last.getTo() || '');
        if (!lastTo.email || lastTo.email === selfEmail) continue;
        if (/^(noreply|no-reply|donotreply)/.test(lastTo.local)) continue;

        if (!MK_CONFIG.DRY_RUN) sentThreads[i].addLabel(labelObj);
        tagged++;
      }

      // 2) Önceden etiketli olup artık yanıt gelmiş yazışmalardan etiketi kaldır
      var existing = GmailApp.search('label:"' + awaitName + '"', 0, 40);
      for (var j = 0; j < existing.length; j++) {
        var emsgs = existing[j].getMessages();
        if (!emsgs || emsgs.length === 0) continue;
        var elast = emsgs[emsgs.length - 1];
        var elastFrom = MK_DOMAINS.parseAddress(elast.getFrom() || '');
        if (elastFrom.email && elastFrom.email !== selfEmail) {
          if (!MK_CONFIG.DRY_RUN) existing[j].removeLabel(labelObj);
          cleared++;
        }
      }
    } catch (e) {
      Logger.log('MailKatman Yanıt Bekleyen Hatası: ' + e.message);
    }
    return { tagged: tagged, cleared: cleared };
  }

  /**
   * Superhuman 4-Kademeli Erteleme (Snooze) uyanma zamanını deterministik olarak hesaplar:
   *   - SNOOZE_EVENING   -> Bugün 18:00 (saat geçtiyse yarın 18:00)
   *   - SNOOZE_TOMORROW  -> Yarın 08:00
   *   - SNOOZE_WEEKEND   -> Yaklaşan Cumartesi 10:00 (Cumartesi 10:00 geçtiyse gelecek Cumartesi)
   *   - SNOOZE_NEXT_WEEK -> Yaklaşan Pazartesi 08:00 (gerçek takvim Pazartesisi!)
   */
  function computeSnoozeWakeTime(wfId, nowMs) {
    var now = new Date(nowMs || Date.now());
    var wakeHour = MK_CONFIG.SNOOZE_WAKE_HOUR !== undefined ? MK_CONFIG.SNOOZE_WAKE_HOUR : 8;
    var eveHour = MK_CONFIG.SNOOZE_EVENING_HOUR !== undefined ? MK_CONFIG.SNOOZE_EVENING_HOUR : 18;
    var wkndHour = MK_CONFIG.SNOOZE_WEEKEND_HOUR !== undefined ? MK_CONFIG.SNOOZE_WEEKEND_HOUR : 10;
    var target = new Date(now.getTime());

    if (wfId === 'SNOOZE_EVENING') {
      target.setHours(eveHour, 0, 0, 0);
      if (target.getTime() <= now.getTime()) {
        target.setDate(target.getDate() + 1);
      }
      return target.getTime();
    }

    if (wfId === 'SNOOZE_WEEKEND') {
      var daysToSat = (6 - target.getDay() + 7) % 7;
      target.setDate(target.getDate() + daysToSat);
      target.setHours(wkndHour, 0, 0, 0);
      if (target.getTime() <= now.getTime()) {
        target.setDate(target.getDate() + 7);
      }
      return target.getTime();
    }

    if (wfId === 'SNOOZE_NEXT_WEEK') {
      var daysToMon = (1 - target.getDay() + 7) % 7;
      if (daysToMon === 0) daysToMon = 7;
      target.setDate(target.getDate() + daysToMon);
      target.setHours(wakeHour, 0, 0, 0);
      return target.getTime();
    }

    // Varsayılan: SNOOZE_TOMORROW -> Yarın sabah 08:00
    target.setDate(target.getDate() + 1);
    target.setHours(wakeHour, 0, 0, 0);
    return target.getTime();
  }

  /**
   * Superhuman 4-Kademeli Auto-Snooze (Akşam / Yarın / HaftaSonu / Haftaya):
   * 1) Ertele-* etiketli gelen kutusu yazışmalarını önce hafızaya yazar (Write-Ahead!), ardından arşivler.
   * 2) Vakti gelen ertelenmiş yazışmaları OKUNMAMIŞ olarak gelen kutusuna geri getirir ve etiketi siler!
   */
  function processSnoozeWorkflow(memorySession, nowMsOverride) {
    if (!MK_CONFIG.SNOOZE_ENABLED) return { snoozed: 0, woken: 0 };
    var mem = memorySession || MK_MEMORY.openSession();
    var nowMs = nowMsOverride || Date.now();
    var snoozed = 0;
    var woken = 0;
    var snoozeIds = MK_TAXONOMY.SNOOZE_IDS || ['SNOOZE_EVENING', 'SNOOZE_TOMORROW', 'SNOOZE_WEEKEND', 'SNOOZE_NEXT_WEEK'];

    try {
      // A) Yeni ertelenenleri kaydet (önce hafıza flush, sonra arşiv!)
      var toArchive = [];
      for (var s = 0; s < snoozeIds.length; s++) {
        var wfId = snoozeIds[s];
        var lblName = MK_TAXONOMY.getWorkflowLabelName(wfId);
        if (!lblName) continue;
        var threads = GmailApp.search('in:inbox label:"' + lblName + '"', 0, 30);
        for (var i = 0; i < threads.length; i++) {
          var tid = threads[i].getId();
          // ROUND-6 FIX (#5): Zaten ertelenmiş bir yazışmanın uyanma vaktini her turda ileri öteleme!
          if (!mem.hasSnooze(tid)) {
            var wakeMs = computeSnoozeWakeTime(wfId, nowMs);
            mem.scheduleSnooze(tid, wakeMs, wfId);
            snoozed++;
          }
          toArchive.push(threads[i]);
        }
      }
      if (snoozed > 0) {
        mem.flush(); // Write-Ahead: çökme olsa bile uyanma zamanı kaydedildi!
      }
      for (var a = 0; a < toArchive.length; a++) {
        if (!MK_CONFIG.DRY_RUN) toArchive[a].moveToArchive();
      }

      // B) Vakti gelenleri uyandır ve gelen kutusuna okunmamış olarak geri koy!
      var due = mem.getDueSnoozes(nowMs);
      for (var d = 0; d < due.length; d++) {
        try {
          var th = GmailApp.getThreadById(due[d].threadId);
          if (th && !MK_CONFIG.DRY_RUN) {
            var wfName = MK_TAXONOMY.getWorkflowLabelName(due[d].wfType);
            var wfLbl = wfName ? GmailApp.getUserLabelByName(wfName) : null;
            if (wfLbl) th.removeLabel(wfLbl);
            th.moveToInbox();
            th.markUnread();
          }
          mem.clearSnooze(due[d].threadId);
          woken++;
        } catch (errWake) {
          // ROUND-6 FIX (#4): 429/5xx geçici hatasında ertelemeyi ASLA silme -> sonraki turda tekrar dene!
          if (!isTransientApiError(errWake)) {
            mem.clearSnooze(due[d].threadId);
          }
        }
      }
      if (woken > 0) mem.flush();
    } catch (e) {
      Logger.log('MailKatman Erteleme (Snooze) Hatası: ' + e.message);
    }
    return { snoozed: snoozed, woken: woken };
  }

  /**
   * Superhuman "Remind Me if No Reply" (Hatırlat-2Gün / Hatırlat-5Gün) + Sıfır-AI Otomatik Takip Taslağı!
   * 1) Yeni etiketlenen Hatırlat-* yazışmalarını hafızaya kaydeder (Write-Ahead!) ve gelen kutusundan temizler.
   * 2) Süresi dolduğunda:
   *    - Karşı taraf yanıtladıysa -> SESSİZCE iptal eder, etiketi siler!
   *    - Hâlâ yanıt yoksa -> "Takip Gerekli" etiketi ekler, Gelen Kutusuna OKUNMADI uyandırır
   *      ve SUPERHUMAN_AUTO_DRAFT_FOLLOWUP açıksa hazır nazik takip taslağı bırakır!
   */
  function processRemindMeWorkflow(memorySession, nowMsOverride) {
    if (!MK_CONFIG.REMIND_ME_ENABLED) return { scheduled: 0, triggered: 0, cancelled: 0, draftsCreated: 0 };
    var mem = memorySession || MK_MEMORY.openSession();
    var nowMs = nowMsOverride || Date.now();
    var selfEmail = getSelfEmail();
    var scheduled = 0;
    var triggered = 0;
    var cancelled = 0;
    var draftsCreated = 0;

    var specs = [
      { wfId: 'REMIND_2D', days: 2 },
      { wfId: 'REMIND_5D', days: 5 }
    ];

    try {
      // A) Yeni Hatırlat-* etiketli yazışmaları kaydet ve Gelen Kutusundan arşivle
      var toArchive = [];
      for (var s = 0; s < specs.length; s++) {
        var lblName = MK_TAXONOMY.getWorkflowLabelName(specs[s].wfId);
        if (!lblName) continue;
        var threads = GmailApp.search('label:"' + lblName + '"', 0, 30);
        for (var i = 0; i < threads.length; i++) {
          var tid = threads[i].getId();
          if (mem.hasReminder(tid)) continue;
          var dueDate = new Date(nowMs + specs[s].days * 86400000);
          var wakeHour = MK_CONFIG.SNOOZE_WAKE_HOUR !== undefined ? MK_CONFIG.SNOOZE_WAKE_HOUR : 8;
          dueDate.setHours(wakeHour, 0, 0, 0);
          var msgs = threads[i].getMessages ? threads[i].getMessages() : [];
          mem.scheduleReminder(tid, dueDate.getTime(), specs[s].wfId, msgs.length);
          if (threads[i].isInInbox ? threads[i].isInInbox() : true) toArchive.push(threads[i]);
          scheduled++;
        }
      }
      if (scheduled > 0) {
        mem.flush();
        for (var a = 0; a < toArchive.length; a++) {
          if (!MK_CONFIG.DRY_RUN && toArchive[a].moveToArchive) toArchive[a].moveToArchive();
        }
      }

      // B) Süresi dolan hatırlatmaları değerlendir
      var due = mem.getDueReminders(nowMs);
      var followUpName = MK_TAXONOMY.getWorkflowLabelName('FOLLOWUP_DUE');
      var followUpLbl = null;
      var awaitName = MK_TAXONOMY.getWorkflowLabelName('AWAITING_REPLY');
      var awaitLbl = awaitName ? GmailApp.getUserLabelByName(awaitName) : null;

      for (var d = 0; d < due.length; d++) {
        try {
          var th = GmailApp.getThreadById(due[d].threadId);
          var rmName = MK_TAXONOMY.getWorkflowLabelName(due[d].wfType);
          var rmLbl = rmName ? GmailApp.getUserLabelByName(rmName) : null;

          if (!th) {
            mem.clearReminder(due[d].threadId);
            continue;
          }

          var tMsgs = th.getMessages ? th.getMessages() : [];
          var nonDraftMsgs = [];
          var alreadyHasDraft = false;
          var hasSelfSent = false;
          for (var m = 0; m < tMsgs.length; m++) {
            if (tMsgs[m].isDraft && tMsgs[m].isDraft()) {
              alreadyHasDraft = true;
            } else {
              nonDraftMsgs.push(tMsgs[m]);
              if (selfEmail) {
                var mf = MK_DOMAINS.parseAddress(tMsgs[m].getFrom ? (tMsgs[m].getFrom() || '') : '');
                if (mf.email === selfEmail) hasSelfSent = true;
              }
            }
          }

          // ROUND-6 FIX (#8): Gelen maile (henüz yanıtlamadığın) Hatırlat-2Gün koyduğunda yanlışlıkla
          // "karşı taraf yanıtlamış" sanıp iptal etme! Yalnızca yeni mesaj geldiyse VEYA gönderdiğin maile yanıt geldiyse iptal et!
          var gotReply = false;
          if (nonDraftMsgs.length > 0 && selfEmail) {
            var lastMsg = nonDraftMsgs[nonDraftMsgs.length - 1];
            var lastFrom = MK_DOMAINS.parseAddress(lastMsg.getFrom ? (lastMsg.getFrom() || '') : '');
            var lastIsOther = Boolean(lastFrom.email && lastFrom.email !== selfEmail);
            var prevCount = due[d].msgCount || 0;
            if (lastIsOther && (nonDraftMsgs.length > prevCount || hasSelfSent)) {
              gotReply = true;
            }
          }

          if (gotReply) {
            // Karşı taraf zaten yanıt vermiş -> Sessizce iptal et!
            if (!MK_CONFIG.DRY_RUN) {
              if (rmLbl) th.removeLabel(rmLbl);
              if (awaitLbl) th.removeLabel(awaitLbl);
            }
            mem.clearReminder(due[d].threadId);
            cancelled++;
          } else {
            // Hâlâ yanıt yok -> Superhuman Takip Gerekli uyandırması + Opsiyonel Hazır Taslak!
            if (!MK_CONFIG.DRY_RUN) {
              if (rmLbl) th.removeLabel(rmLbl);
              if (!followUpLbl && followUpName) {
                followUpLbl = GmailApp.getUserLabelByName(followUpName) || GmailApp.createLabel(followUpName);
              }
              if (followUpLbl) th.addLabel(followUpLbl);
              th.moveToInbox();
              th.markUnread();

              if (MK_CONFIG.SUPERHUMAN_AUTO_DRAFT_FOLLOWUP && !alreadyHasDraft && th.createDraftReply) {
                var draftText = MK_CONFIG.LANGUAGE === 'en'
                  ? 'Hi,\n\nJust bumping this thread to the top of your inbox in case it slipped through. Let me know when you have a moment!\n\nBest,'
                  : 'Merhaba,\n\nÖnceki mesajımla ilgili kısa bir hatırlatma yapmak istedim. Müsait olduğunuzda dönüş yapabilirseniz çok sevinirim.\n\nİyi çalışmalar,';
                try {
                  th.createDraftReply(draftText);
                  draftsCreated++;
                } catch (errDraft) {}
              }
            }
            mem.clearReminder(due[d].threadId);
            triggered++;
          }
        } catch (errRem) {
          // ROUND-6 FIX (#4): Geçici 429/5xx hatasında hatırlatmayı ASLA silme!
          if (!isTransientApiError(errRem)) {
            mem.clearReminder(due[d].threadId);
          }
        }
      }
      if (triggered > 0 || cancelled > 0) mem.flush();
    } catch (e) {
      Logger.log('MailKatman Hatırlatma (Remind-Me) Hatası: ' + e.message);
    }
    return { scheduled: scheduled, triggered: triggered, cancelled: cancelled, draftsCreated: draftsCreated };
  }

  /**
   * Superhuman Sweep (Cmd+K -> Sweep to Inbox Zero!):
   * ROUND-6 FIX (#6): Hem sade Split modunda (Split/Bülten & Pazarlama, Split/Bildirimler) hem PRO modda (Katman/*) eksiksiz çalışır!
   */
  function sweepInboxZero() {
    var cutoff24h = Math.floor((Date.now() - 24 * 3600 * 1000) / 1000);
    var spNews = MK_TAXONOMY.getSplitLabelName('SPLIT_NEWS');
    var spNotif = MK_TAXONOMY.getSplitLabelName('SPLIT_NOTIFICATIONS');
    var rules = [
      { key: 'SECURITY_OTP',  query: 'in:inbox label:"' + MK_TAXONOMY.getFullLabelName('SECURITY_OTP') + '" before:' + cutoff24h },
      { key: 'NEWS_READ',     query: 'in:inbox is:read (label:"' + MK_TAXONOMY.getFullLabelName('NEWS_NEWSLETTER') + '" OR label:"' + spNews + '") older_than:3d' },
      { key: 'PROMOS_OLD',    query: 'in:inbox (label:"' + MK_TAXONOMY.getFullLabelName('PROMOTIONS') + '" OR label:"' + spNews + '") older_than:7d' },
      { key: 'COLD_OUTREACH', query: 'in:inbox label:"' + MK_TAXONOMY.getFullLabelName('COLD_OUTREACH') + '" older_than:3d' },
      { key: 'SOCIAL_READ',   query: 'in:inbox is:read (label:"' + MK_TAXONOMY.getFullLabelName('SOCIAL') + '" OR label:"' + spNotif + '") older_than:3d' },
      { key: 'SYSTEM_READ',   query: 'in:inbox is:read label:"' + MK_TAXONOMY.getFullLabelName('SYSTEM_AUTO') + '" older_than:3d' }
    ];

    var swept = 0;
    var byRule = {};
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      try {
        var threads = GmailApp.search(r.query, 0, 50);
        byRule[r.key] = threads.length;
        for (var j = 0; j < threads.length; j++) {
          if (!MK_CONFIG.DRY_RUN) {
            threads[j].markRead();
            threads[j].moveToArchive();
          }
          swept++;
        }
      } catch (e) {
        byRule[r.key] = 0;
      }
    }
    return { swept: swept, byRule: byRule };
  }

  /**
   * Superhuman Unsubscribe Radar (Cmd+U):
   * Gelen kutusundaki en gürültülü bülten/promosyon göndericilerini RFC List-Unsubscribe + RFC 8058 1-Tık
   * bilgisiyle gruplayıp frekansa göre sıralar (Sade Split & PRO uyumlu!).
   */
  function scanUnsubscribeRadar(maxThreads) {
    var limit = maxThreads || 60;
    var grouped = Object.create(null);
    var spNews = MK_TAXONOMY.getSplitLabelName('SPLIT_NEWS');
    var q = 'in:inbox (label:"' + spNews + '" OR label:"' + MK_TAXONOMY.getFullLabelName('NEWS_NEWSLETTER') +
            '" OR label:"' + MK_TAXONOMY.getFullLabelName('PROMOTIONS') + '" OR unsubscribe)';

    try {
      var threads = GmailApp.search(q, 0, limit);
      for (var i = 0; i < threads.length; i++) {
        var msg = getLatestIncomingMessage(threads[i]);
        if (!msg) continue;
        var listUnsub = '';
        var listUnsubPost = '';
        try {
          listUnsub = msg.getHeader('List-Unsubscribe') || '';
          listUnsubPost = msg.getHeader('List-Unsubscribe-Post') || '';
        } catch (e) {}
        var url = MK_ENGINE.extractUnsubscribeUrl(listUnsub);
        if (!url) continue;

        var addr = MK_DOMAINS.parseAddress(msg.getFrom() || '');
        var key = addr.email || addr.rootDomain || 'unknown';
        if (!grouped[key]) {
          grouped[key] = {
            sender: addr.displayName || addr.rootDomain || key,
            email: key,
            domain: addr.rootDomain || '',
            url: url,
            oneClick: Boolean(listUnsubPost),
            count: 0
          };
        }
        grouped[key].count++;
      }
    } catch (e) {
      Logger.log('MailKatman Abonelik Radarı Hatası: ' + e.message);
    }

    var list = [];
    for (var k in grouped) list.push(grouped[k]);
    list.sort(function (a, b) { return b.count - a.count; });
    return list;
  }

  /**
   * Gmail'i 2 dakikada Superhuman görünümüne çeviren Multiple Inboxes + Klavye Kısayolları HTML Kurulum Kartı!
   */
  function buildSuperhumanSetupHtml() {
    var vip = MK_TAXONOMY.getSplitLabelName('SPLIT_VIP');
    var ppl = MK_TAXONOMY.getSplitLabelName('SPLIT_PEOPLE');
    var cal = MK_TAXONOMY.getSplitLabelName('SPLIT_CALENDAR');
    var doc = MK_TAXONOMY.getSplitLabelName('SPLIT_DOCS_CODE');
    var fin = MK_TAXONOMY.getSplitLabelName('SPLIT_FINANCE');
    var flw = MK_TAXONOMY.getWorkflowLabelName('FOLLOWUP_DUE');

    var rows = [
      ['1. Bölüm (VIP & Kritik)', 'is:inbox label:"' + vip + '"'],
      ['2. Bölüm (Gerçek İnsanlar)', 'is:inbox label:"' + ppl + '"'],
      ['3. Bölüm (Takvim & Docs/Kod)', 'is:inbox (label:"' + cal + '" OR label:"' + doc + '")'],
      ['4. Bölüm (Finans & Kargo)', 'is:inbox label:"' + fin + '"'],
      ['5. Bölüm (Takip Gerekli)', 'label:"' + flw + '"']
    ];

    var tableRows = rows.map(function (r) {
      return '<tr><td style="padding:8px 10px;font-weight:600;">' + r[0] + '</td>' +
             '<td style="padding:8px 10px;font-family:Consolas,monospace;background:#0f172a;color:#38bdf8;border-radius:4px;">' + r[1] + '</td></tr>';
    }).join('');

    return '<div style="font-family:Segoe UI,Arial,sans-serif;max-width:660px;margin:0 auto;color:#1e293b;">' +
      '<h2 style="border-bottom:2px solid #653e9b;padding-bottom:8px;">MailKatman v5.0 — Superhuman Edition Kurulum Kartı</h2>' +
      '<p>48 renkli etiket ve 7/24 sıfır-AI motorun hazır! Gmail arayüzünü <strong>2 dakikada birebir Superhuman Split Inbox</strong> yapmak için şu iki ayarı aç:</p>' +
      '<h3>1) Gmail Ayarlar → Gelen Kutusu → Çoklu Gelen Kutuları (Multiple Inboxes)</h3>' +
      '<table style="width:100%;border-collapse:separate;border-spacing:0 6px;">' + tableRows + '</table>' +
      '<h3>2) Gmail Ayarlar → Genel → Klavye Kısayolları: AÇIK</h3>' +
      '<p style="font-family:Consolas,monospace;background:#f8fafc;padding:12px;border-radius:8px;line-height:1.8;">' +
      '<b>j / k</b>: Hızlı gezin · <b>e</b>: Arşivle (Done!) · <b>l</b>: Etiketle (Ertele / Hatırlat / Kara Delik) · <b>s</b>: Yıldızla · <b>r / a</b>: Yanıtla · <b>g + i</b>: Gelen Kutusu</p>' +
      '<p style="color:#64748b;font-size:12px;margin-top:20px;">Sıfır yapay zeka · 0 TL/ay · 300.000+ 20x L1+L2 hafıza · %100 senin Google hesabında çalışır.</p></div>';
  }

  /**
   * Gmail API geçici kota / hız sınırı (429 / 5xx) hatası mı kontrol eder (ROUND-5 FIX!).
   */
  function isTransientApiError(err) {
    var msg = String((err && err.message) || err || '').toLowerCase();
    return /(?:429|500|502|503|504|rate|limit|quota|timed out|unavailable|backend error|try again)/.test(msg);
  }

  // ===========================================================================
  // GOOGLE DRIVE SINIRSIZ HAFIZA YEDEKLEME & GERİ YÜKLEME
  // ===========================================================================
  function backupMemoryToDrive(memorySession) {
    if (typeof DriveApp === 'undefined') return null;
    var mem = memorySession || MK_MEMORY.openSession();
    var snap = mem.exportSnapshot();
    var fname = MK_CONFIG.DRIVE_BACKUP_FILENAME || 'MailKatman_Hafiza_Yedek.json';
    var content = JSON.stringify(snap);

    var files = DriveApp.getFilesByName(fname);
    if (files.hasNext()) {
      var file = files.next();
      file.setContent(content);
      return file.getUrl();
    }
    var created = DriveApp.createFile(fname, content, 'application/json');
    return created.getUrl();
  }

  function restoreMemoryFromDrive(memorySession) {
    if (typeof DriveApp === 'undefined') return 0;
    var fname = MK_CONFIG.DRIVE_BACKUP_FILENAME || 'MailKatman_Hafiza_Yedek.json';
    var files = DriveApp.getFilesByName(fname);
    if (!files.hasNext()) return 0;
    var raw = files.next().getBlob().getDataAsString('UTF-8');
    var snap = JSON.parse(raw);
    var mem = memorySession || MK_MEMORY.openSession();
    return mem.importSnapshot(snap);
  }

  // ===========================================================================
  // GOOGLE SHEETS CANLI DENETİM TABLOSU & İSTATİSTİK KAYDI
  // ===========================================================================
  function appendAuditRowsToSheet(rows) {
    if (!MK_CONFIG.SHEETS_LOG_SPREADSHEET_ID || !rows || rows.length === 0) return;
    if (typeof SpreadsheetApp === 'undefined') return;
    try {
      var ss = SpreadsheetApp.openById(MK_CONFIG.SHEETS_LOG_SPREADSHEET_ID);
      var sheetName = MK_CONFIG.SHEETS_LOG_SHEET_NAME || 'MailKatmanLog';
      var sheet = ss.getSheetByName(sheetName);
      if (!sheet) {
        sheet = ss.insertSheet(sheetName);
        sheet.appendRow([
          'Tarih', 'Gönderen', 'Konu', 'Kategori', 'İkincil Kategori',
          'Skor', 'Katman', 'Süre (ms)', 'Sebepler', 'Abonelikten Çık Linki'
        ]);
        sheet.setFrozenRows(1);
      }
      var startRow = sheet.getLastRow() + 1;
      sheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows);
    } catch (e) {
      Logger.log('MailKatman Sheets Log Hatası: ' + e.message);
    }
  }

  function recordStats(batchStats) {
    try {
      var props = PropertiesService.getScriptProperties();
      var raw = props.getProperty(PROP_STATS);
      var stats = raw ? JSON.parse(raw) : {
        totalProcessed: 0, earlyExits: 0, bodyInspections: 0, totalEngineMs: 0,
        byCategory: {}, lastRunAt: '', recentDecisions: []
      };

      stats.totalProcessed += batchStats.processed;
      stats.earlyExits += batchStats.earlyExits;
      stats.bodyInspections += batchStats.bodyInspections;
      stats.totalEngineMs += batchStats.engineMs;
      stats.lastRunAt = new Date().toISOString();

      for (var cat in batchStats.byCategory) {
        stats.byCategory[cat] = (stats.byCategory[cat] || 0) + batchStats.byCategory[cat];
      }

      if (batchStats.samples && batchStats.samples.length > 0) {
        stats.recentDecisions = batchStats.samples.concat(stats.recentDecisions || []).slice(0, 15);
      }

      var ser = JSON.stringify(stats);
      while (utf8ByteLength(ser) > 7600 && stats.recentDecisions && stats.recentDecisions.length > 0) {
        stats.recentDecisions.pop();
        ser = JSON.stringify(stats);
      }
      if (utf8ByteLength(ser) <= 8000) props.setProperty(PROP_STATS, ser);

      // Günlük özet istatistiği (+ 1-tıkla Abonelikten Çık link listesi ve Phishing uyarıları!)
      var today = new Date().toISOString().substring(0, 10);
      var dRaw = props.getProperty(PROP_DAILY_STATS);
      var daily = dRaw ? JSON.parse(dRaw) : { date: today, total: 0, phishing: 0, byCategory: {}, unsubs: [], alerts: [] };
      if (daily.date !== today) {
        daily = { date: today, total: 0, phishing: 0, byCategory: {}, unsubs: [], alerts: [] };
      }
      daily.total += batchStats.processed;
      daily.phishing += (batchStats.byCategory.PHISHING_SUSPECT || 0);
      for (var c2 in batchStats.byCategory) {
        daily.byCategory[c2] = (daily.byCategory[c2] || 0) + batchStats.byCategory[c2];
      }
      if (batchStats.unsubs && batchStats.unsubs.length > 0) {
        daily.unsubs = batchStats.unsubs.concat(daily.unsubs || []).slice(0, 20);
      }
      if (batchStats.alerts && batchStats.alerts.length > 0) {
        daily.alerts = batchStats.alerts.concat(daily.alerts || []).slice(0, 10);
      }
      var dSer = JSON.stringify(daily);
      while (utf8ByteLength(dSer) > 7600 && daily.unsubs.length > 0) {
        daily.unsubs.pop();
        dSer = JSON.stringify(daily);
      }
      if (utf8ByteLength(dSer) <= 8000) props.setProperty(PROP_DAILY_STATS, dSer);
    } catch (e) {}
  }

  function getStats() {
    var raw = PropertiesService.getScriptProperties().getProperty(PROP_STATS);
    return raw ? JSON.parse(raw) : null;
  }

  function getDailyStats() {
    var raw = PropertiesService.getScriptProperties().getProperty(PROP_DAILY_STATS);
    return raw ? JSON.parse(raw) : null;
  }

  function saveHistoryId(historyId) {
    if (historyId) PropertiesService.getScriptProperties().setProperty(PROP_HISTORY_ID, String(historyId));
  }

  return {
    METADATA_HEADERS: METADATA_HEADERS,
    hasAdvancedApi: hasAdvancedApi,
    getSelfEmail: getSelfEmail,
    invalidateLabelCache: invalidateLabelCache,
    ensureAllLabels: ensureAllLabels,
    headersArrayToMap: headersArrayToMap,
    extractApiMetadata: extractApiMetadata,
    enrichAttachmentsIfNeeded: enrichAttachmentsIfNeeded,
    utf8ByteLength: utf8ByteLength,
    extractFallbackMetadata: extractFallbackMetadata,
    getLatestIncomingMessage: getLatestIncomingMessage,
    fetchBodyLazy: fetchBodyLazy,
    alreadyLabeledApi: alreadyLabeledApi,
    loadPendingQueue: loadPendingQueue,
    savePendingQueue: savePendingQueue,
    fetchNewMessageIdsViaApi: fetchNewMessageIdsViaApi,
    applyDecisionApi: applyDecisionApi,
    applyDecisionFallback: applyDecisionFallback,
    getReplyClearLabelNames: getReplyClearLabelNames,
    getReplyClearLabelIds: getReplyClearLabelIds,
    refreshRepliedContacts: refreshRepliedContacts,
    ensureContactsFresh: ensureContactsFresh,
    processBlackholeLabel: processBlackholeLabel,
    computeSnoozeWakeTime: computeSnoozeWakeTime,
    processSnoozeWorkflow: processSnoozeWorkflow,
    processRemindMeWorkflow: processRemindMeWorkflow,
    sweepInboxZero: sweepInboxZero,
    scanUnsubscribeRadar: scanUnsubscribeRadar,
    buildSuperhumanSetupHtml: buildSuperhumanSetupHtml,
    isTransientApiError: isTransientApiError,
    learnFromUserCorrections: learnFromUserCorrections,
    syncAwaitingReplies: syncAwaitingReplies,
    backupMemoryToDrive: backupMemoryToDrive,
    restoreMemoryFromDrive: restoreMemoryFromDrive,
    appendAuditRowsToSheet: appendAuditRowsToSheet,
    recordStats: recordStats,
    getStats: getStats,
    getDailyStats: getDailyStats,
    saveHistoryId: saveHistoryId
  };
})();


// ----------------------------------------------------------------------------
// SOURCE: 08_Main.gs
// ----------------------------------------------------------------------------

/**
 * MailKatman v5.1 (Practical Superhuman Edition) — Modül 08: Sade 1-Tık Giriş & 7/24 Kuyruk İşçisi
 *
 * NORMAL KULLANIMDA SADECE BU 3 FONKSİYONU BİLMEN YETERLİ:
 *   1) baslat()        -> TEK TIKLA KURULUM! (15 temiz renkli etiket + 7/24 motor + Gmail Superhuman Kurulum Kartı!)
 *   2) testEt()        -> Son 10 mailini DEĞİŞTİRMEDEN dene, motorun ne karar verdiğini gör.
 *   3) supur()         -> Superhuman Sweep: Eski OTP/bülten/promosyonları tek tıkla güvenle arşive süpür!
 *
 * Ek Araçlar:
 *   abonelikRaporu(), renkleriGuncelle(), gecmisiTara(), durumRaporu(), durdur(), etiketleriTemizle()
 */

var MK_MANAGED_HANDLERS = {
  mailleriAyir: true,
  gunlukBakimYap: true
};

/** TEK TIKLA BAŞLAT (En pratik giriş noktası!) */
function baslat() { superhumanModunuAc(); }

/** GÜVENLİ ÖNİZLEME (Son 10 maili değiştirmeden test eder) */
function testEt() { ornekTestEt(); }

/** TEK TIKLA INBOX ZERO SÜPÜRME (Eski OTP/bülten/promosyonu arşive alır) */
function supur() { return inboxZeroTemizle(); }

/**
 * TEK TIKLA SUPERHUMAN DENEYİMİ:
 * 48 renkli etiketi (7 Split Inbox + 28 Kategori + 11 İş Akışı) kurar, 7/24 motoru başlatır ve
 * sana Gmail Çoklu Gelen Kutusu + Klavye Kısayolları Kurulum Kartı mailini yollar!
 */
function superhumanModunuAc() {
  MK_CONFIG.SUPERHUMAN_SPLIT_INBOX = true;
  MK_CONFIG.REMIND_ME_ENABLED = true;
  MK_CONFIG.SNOOZE_ENABLED = true;
  kurulumYap();

  var selfEmail = MK_GMAIL.getSelfEmail();
  if (selfEmail && !MK_CONFIG.DRY_RUN) {
    try {
      GmailApp.sendEmail(
        selfEmail,
        'MailKatman v5.0 — Superhuman Kurulum Kartın Hazır!',
        'Gmail Ayarlar -> Çoklu Gelen Kutusu ve Klavye Kısayolları rehberin HTML görünümde hazır.',
        { htmlBody: MK_GMAIL.buildSuperhumanSetupHtml() }
      );
      Logger.log('Superhuman Kurulum Kartı kendi mailine (' + selfEmail + ') gönderildi!');
    } catch (e) {
      Logger.log('Superhuman Kurulum Kartı gönderilemedi: ' + e.message);
    }
  }
}

function kurulumYap() {
  var mod = MK_GMAIL.hasAdvancedApi() ? 'Hızlı Mod (Gmail API Delta Sync + 48 Renkli Etiket)' : 'Yedek Mod (GmailApp)';
  Logger.log('=== MailKatman v5.0 (Superhuman Edition) Kurulumu Başlıyor ===');
  Logger.log('Aktif Adaptör: ' + mod);

  MK_GMAIL.ensureAllLabels(true, true);
  Logger.log('1/4 -> ' + MK_TAXONOMY.getTotalColoredLabelCount() + ' renkli etiket (' +
             MK_TAXONOMY.IDS.length + ' kategori + ' +
             (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX ? (MK_TAXONOMY.SPLIT_IDS.length + ' Superhuman Split + ') : '') +
             MK_TAXONOMY.WORKFLOW_IDS.length + ' iş akışı) hazırlandı.');

  var mem = MK_MEMORY.openSession();
  var added = MK_GMAIL.refreshRepliedContacts(mem);
  var mStats = mem.getStats();
  Logger.log('2/4 -> 20x L1+L2 hafıza hazırlandı (' + added + ' yeni kişi, toplam ' + mStats.contacts + ' kişi · ' + mStats.usedKb + ' KB / 500 KB).');

  durdur();

  var interval = MK_CONFIG.TRIGGER_INTERVAL_MINUTES || 1;
  ScriptApp.newTrigger('mailleriAyir')
    .timeBased()
    .everyMinutes(interval)
    .create();

  var digestHour = MK_CONFIG.DAILY_DIGEST_HOUR !== undefined ? MK_CONFIG.DAILY_DIGEST_HOUR : 21;
  ScriptApp.newTrigger('gunlukBakimYap')
    .timeBased()
    .atHour(digestHour)
    .everyDays(1)
    .create();

  Logger.log('3/4 -> 7/24 ana tetikleyici (her ' + interval + ' dk) ve günlük bakım (' + digestHour + ':00) kuruldu.');
  Logger.log('4/4 -> İlk tarama çalıştırılıyor...');
  mailleriAyir();
  Logger.log('=== MailKatman v5.0 (Superhuman Edition) Hazır! Bilgisayarını kapatabilirsin, Google sunucularında 7/24 nöbette. ===');
}

function mailleriAyir() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;

  var runStart = Date.now();
  try {
    if (MK_GMAIL.hasAdvancedApi()) {
      runIncrementalApiWorker(runStart, MK_CONFIG.MAX_MESSAGES_PER_RUN);
    } else {
      runFallbackWorker(runStart, MK_CONFIG.MAX_MESSAGES_PER_RUN, 'in:inbox newer_than:2d');
    }
    // 10 dakikalık hafif Superhuman Snooze & Remind-Me zamanlayıcı kontrolü (Ertele-Akşam 18:00 tam vaktinde uyansın!)
    if (MK_CONFIG.SNOOZE_ENABLED || MK_CONFIG.REMIND_ME_ENABLED) {
      var props = PropertiesService.getScriptProperties();
      var lastSn = Number(props.getProperty('MK_LAST_SNOOZE_CHK') || '0');
      if ((Date.now() - lastSn) > 600000) {
        props.setProperty('MK_LAST_SNOOZE_CHK', String(Date.now()));
        var timerMem = MK_MEMORY.openSession();
        if (MK_CONFIG.SNOOZE_ENABLED) MK_GMAIL.processSnoozeWorkflow(timerMem);
        if (MK_CONFIG.REMIND_ME_ENABLED) MK_GMAIL.processRemindMeWorkflow(timerMem);
      }
    }
  } finally {
    lock.releaseLock();
  }
}

function gunlukBakimYap() {
  var mem = MK_MEMORY.openSession();
  if (MK_CONFIG.BLACKHOLE_ENABLED) {
    var bh = MK_GMAIL.processBlackholeLabel(mem);
    if (bh > 0) Logger.log('MailKatman Bakım: ' + bh + ' gönderici Kara Delik hafızasına eklendi.');
  }
  if (MK_CONFIG.SNOOZE_ENABLED) {
    var sn = MK_GMAIL.processSnoozeWorkflow(mem);
    if (sn.snoozed > 0 || sn.woken > 0) {
      Logger.log('MailKatman Erteleme: ' + sn.snoozed + ' ertelendi, ' + sn.woken + ' uyandırıldı.');
    }
  }
  if (MK_CONFIG.REMIND_ME_ENABLED) {
    var rm = MK_GMAIL.processRemindMeWorkflow(mem);
    if (rm.scheduled > 0 || rm.triggered > 0 || rm.cancelled > 0) {
      Logger.log('MailKatman Remind-Me: +' + rm.scheduled + ' planlandı, ' + rm.triggered + ' uyandırıldı (' + rm.draftsCreated + ' taslak), ' + rm.cancelled + ' yanıtla iptal.');
    }
  }
  if (MK_CONFIG.LEARN_FROM_USER_CORRECTIONS) {
    var learned = MK_GMAIL.learnFromUserCorrections(mem);
    if (learned > 0) Logger.log('MailKatman Bakım: ' + learned + ' yeni gönderici/domain düzeltmesi öğrenildi.');
  }
  if (MK_CONFIG.FOLLOW_UP_ENABLED) {
    var fu = MK_GMAIL.syncAwaitingReplies();
    if (fu.tagged > 0 || fu.cleared > 0) {
      Logger.log('MailKatman Yanıt Takip: +' + fu.tagged + ' işaretlendi, -' + fu.cleared + ' temizlendi.');
    }
  }
  if (MK_CONFIG.AUTO_CLEANUP_ENABLED) {
    eskiMailleriTemizle();
  }
  if (MK_CONFIG.DAILY_DIGEST_ENABLED) {
    gunlukOzetGonder();
  }
}

/**
 * TÜM KATMAN, SPLIT INBOX VE İŞ AKIŞI RENKLERİNİ ANINDA GÜNCELLE (48 Renkli Etiket!):
 */
function renkleriGuncelle() {
  MK_GMAIL.invalidateLabelCache();
  var reg = MK_GMAIL.ensureAllLabels(true, true);
  Logger.log('MailKatman Renkler: Tüm ' + MK_TAXONOMY.getTotalColoredLabelCount() +
             ' etiket doğrulandı (' + (reg.patchedColors || 0) + ' mevcut etiketin rengi güncellendi).');
}

function ertelemeIsle() {
  var res = MK_GMAIL.processSnoozeWorkflow();
  Logger.log('MailKatman Superhuman Snooze: ' + res.snoozed + ' mail ertelendi, ' + res.woken + ' mail gelen kutusuna uyandırıldı.');
}

function hatirlatmaIsle() {
  var res = MK_GMAIL.processRemindMeWorkflow();
  Logger.log('MailKatman Superhuman Remind-Me: ' + res.scheduled + ' planlandı, ' + res.triggered +
             ' takip uyandırıldı (' + res.draftsCreated + ' hazır takip taslağı), ' + res.cancelled + ' yanıt geldiği için iptal edildi.');
}

/**
 * SUPERHUMAN SWEEP (Cmd+K -> Inbox Zero):
 * Eski OTP, okunmuş bülten/bildirim, eski promosyon ve soğuk satışı tek tıkla arşive süpürür (asla silmez!).
 */
function inboxZeroTemizle() {
  var res = MK_GMAIL.sweepInboxZero();
  Logger.log('MailKatman Superhuman Sweep: ' + res.swept + ' yazışma güvenle arşive süpürüldü! ' + JSON.stringify(res.byRule));
  return res;
}

/**
 * SUPERHUMAN ABONELİK İPTAL RADARI (Cmd+U):
 * Gelen kutusundaki en gürültülü bülten/promosyon göndericilerini 1-tıkla çıkış linkleriyle kendi mailine yollar.
 */
function abonelikRaporu() {
  var list = MK_GMAIL.scanUnsubscribeRadar(60);
  if (!list || list.length === 0) {
    Logger.log('MailKatman Abonelik Radarı: Gelen kutusunda abonelik linki içeren toplu gönderici bulunamadı.');
    return [];
  }
  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  var rowsHtml = list.slice(0, 25).map(function (u) {
    var badge = u.oneClick ? ' <span style="background:#dcfce7;color:#166534;padding:2px 6px;border-radius:4px;font-size:11px;">RFC 8058 1-Tık</span>' : '';
    return '<tr><td style="padding:7px 10px;"><strong>' + esc(u.sender) + '</strong><br><span style="color:#64748b;font-size:12px;">' + esc(u.email) + '</span></td>' +
           '<td style="padding:7px 10px;text-align:center;font-weight:700;">' + u.count + '</td>' +
           '<td style="padding:7px 10px;"><a href="' + esc(u.url) + '" style="color:#dc2626;font-weight:600;">Abonelikten Çık</a>' + badge + '</td></tr>';
  }).join('');

  var html = '<div style="font-family:Segoe UI,Arial,sans-serif;max-width:660px;margin:0 auto;color:#1e293b;">' +
    '<h2 style="border-bottom:2px solid #dc2626;padding-bottom:8px;">MailKatman Superhuman Abonelik Radarı (' + list.length + ' Gönderici)</h2>' +
    '<p>Gelen kutunu en çok dolduran toplu göndericiler (frekansa göre sıralı):</p>' +
    '<table style="width:100%;border-collapse:collapse;background:#f8fafc;">' +
    '<tr style="background:#e2e8f0;"><th style="padding:8px;text-align:left;">Gönderici</th><th style="padding:8px;">Mail</th><th style="padding:8px;text-align:left;">Aksiyon</th></tr>' +
    rowsHtml + '</table></div>';

  var selfEmail = MK_GMAIL.getSelfEmail();
  if (selfEmail && !MK_CONFIG.DRY_RUN) {
    try {
      GmailApp.sendEmail(selfEmail, 'MailKatman Abonelik Radarı (' + list.length + ' toplu gönderici)',
        list.slice(0, 15).map(function (u) { return u.sender + ' (' + u.count + '): ' + u.url; }).join('\n'),
        { htmlBody: html });
    } catch (e) {}
  }
  Logger.log('MailKatman Abonelik Radarı: ' + list.length + ' gönderici raporlandı.');
  return list;
}

function geriBildirimOgren() {
  var count = MK_GMAIL.learnFromUserCorrections();
  Logger.log('MailKatman: ' + count + ' gönderici tercihi el ile düzeltmelerinden öğrenildi.');
}

function karaDelikIsle() {
  var count = MK_GMAIL.processBlackholeLabel();
  Logger.log('MailKatman Kara Delik: ' + count + ' yeni gönderici kalıcı olarak susturuldu.');
}

function yanitBekleyenleriTara() {
  var prev = MK_CONFIG.FOLLOW_UP_ENABLED;
  MK_CONFIG.FOLLOW_UP_ENABLED = true;
  var res = MK_GMAIL.syncAwaitingReplies();
  MK_CONFIG.FOLLOW_UP_ENABLED = prev;
  Logger.log('MailKatman Yanıt Bekleyen: +' + res.tagged + ' yeni takip, -' + res.cleared + ' yanıtlanan temizlendi.');
}

function hafizaYedekle() {
  var url = MK_GMAIL.backupMemoryToDrive();
  Logger.log(url ? ('MailKatman Hafıza Google Drive yedeği kaydedildi: ' + url) : 'DriveApp erişilemedi.');
}

function hafizaGeriYukle() {
  var count = MK_GMAIL.restoreMemoryFromDrive();
  Logger.log('MailKatman Hafıza: Google Drive yedeğinden ' + count + ' kayıt geri yüklendi.');
}

function eskiMailleriTemizle() {
  var rules = MK_CONFIG.AUTO_CLEANUP_RULES || {};
  var totalArchived = 0;

  for (var catId in rules) {
    var r = rules[catId];
    if (!r || !MK_TAXONOMY.CATEGORIES[catId]) continue;

    var labelName = MK_TAXONOMY.getFullLabelName(catId);
    var query = 'in:inbox label:"' + labelName + '"';
    if (r.olderThanDays) {
      query += ' older_than:' + r.olderThanDays + 'd';
    } else if (r.olderThanHours) {
      var cutoffEpoch = Math.floor((Date.now() - r.olderThanHours * 3600 * 1000) / 1000);
      query += ' before:' + cutoffEpoch;
    } else {
      continue;
    }

    try {
      var threads = GmailApp.search(query, 0, 50);
      for (var i = 0; i < threads.length; i++) {
        if (!MK_CONFIG.DRY_RUN) {
          if (r.markRead) threads[i].markRead();
          if (r.archive) threads[i].moveToArchive();
        }
        totalArchived++;
      }
    } catch (e) {
      Logger.log('MailKatman Temizlik Hatası (' + catId + '): ' + e.message);
    }
  }
  Logger.log('MailKatman Temizlik: ' + totalArchived + ' eski yazışma düzenlendi.');
}

/**
 * ZENGİN HTML GÜNLÜK ÖZET RAPORU (SaneBox Digest tarzı — 1-tıkla Abonelikten Çık + Phishing uyarıları!)
 */
function gunlukOzetGonder() {
  var daily = MK_GMAIL.getDailyStats();
  var selfEmail = MK_GMAIL.getSelfEmail();
  if (!daily || daily.total === 0 || !selfEmail) return;

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var textLines = [
    'MailKatman v5.0 (Superhuman Edition) Günlük Özet (' + daily.date + ')',
    '===========================================',
    'Toplam Sınıflandırılan Mail: ' + daily.total
  ];
  if (daily.phishing > 0) textLines.push('DİKKAT — Şüpheli/Phishing: ' + daily.phishing);

  var catRowsHtml = '';
  for (var cat in daily.byCategory) {
    var lbl = MK_TAXONOMY.getFullLabelName(cat);
    var col = (MK_TAXONOMY.CATEGORIES[cat] && MK_TAXONOMY.CATEGORIES[cat].color.backgroundColor) || '#4a86e8';
    textLines.push('  • ' + lbl + ': ' + daily.byCategory[cat]);
    catRowsHtml += '<tr><td style="padding:6px 10px;"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + col + ';margin-right:8px;"></span>' + esc(lbl) + '</td><td style="padding:6px 10px;font-weight:bold;text-align:right;">' + daily.byCategory[cat] + '</td></tr>';
  }

  var alertHtml = '';
  if (daily.alerts && daily.alerts.length > 0) {
    alertHtml = '<h3 style="color:#cc3a21;margin-top:18px;">Yakalanan Şüpheli / Phishing Mailler</h3><ul>' +
      daily.alerts.map(function (a) {
        return '<li><a href="https://mail.google.com/mail/u/0/#inbox/' + esc(a.threadId) + '">' + esc(a.subject) + '</a> (' + esc(a.from) + ')</li>';
      }).join('') + '</ul>';
  }

  var unsubHtml = '';
  if (daily.unsubs && daily.unsubs.length > 0) {
    unsubHtml = '<h3 style="margin-top:18px;">Tek Tıkla Abonelikten Çık (Bugünkü Bülten/Promosyonlar)</h3><ul>' +
      daily.unsubs.slice(0, 12).map(function (u) {
        return '<li><strong>' + esc(u.sender) + '</strong> — <a href="' + esc(u.url) + '">Abonelikten Çık</a></li>';
      }).join('') + '</ul>';
  }

  var htmlBody =
    '<div style="font-family:Segoe UI,Arial,sans-serif;max-width:600px;margin:0 auto;color:#1f2937;">' +
    '<h2 style="border-bottom:2px solid #0ea5e9;padding-bottom:8px;">MailKatman v5.0 (Superhuman Edition) Günlük Özet (' + esc(daily.date) + ')</h2>' +
    '<p>Bugün <strong>' + daily.total + '</strong> e-posta sıfır yapay zeka ile otomatik ayrıldı.' +
    (daily.phishing > 0 ? ' <strong style="color:#cc3a21;">(' + daily.phishing + ' şüpheli phishing yakalandı!)</strong>' : '') + '</p>' +
    '<table style="width:100%;border-collapse:collapse;background:#f8fafc;border-radius:8px;">' + catRowsHtml + '</table>' +
    alertHtml + unsubHtml +
    '<p style="color:#64748b;font-size:12px;margin-top:24px;">Sıfır yapay zeka · 20x L1+L2 hafıza (300k+) · 7 Superhuman Split Inbox · %100 Google hesabının içinde çalışır.</p>' +
    '</div>';

  try {
    GmailApp.sendEmail(selfEmail, 'MailKatman Günlük Özet (' + daily.total + ' mail)', textLines.join('\n'), {
      htmlBody: htmlBody
    });
  } catch (e) {
    Logger.log('MailKatman Özet Maili Gönderilemedi: ' + e.message);
  }
}

function gecmisiTara() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) {
    Logger.log('MailKatman şu an zaten çalışıyor, birkaç saniye sonra tekrar dene.');
    return;
  }

  var runStart = Date.now();
  try {
    var batchSize = MK_CONFIG.BACKFILL_BATCH_SIZE || 100;
    if (MK_GMAIL.hasAdvancedApi()) {
      runBackfillApiWorker(runStart, batchSize);
    } else {
      runFallbackWorker(runStart, batchSize, 'in:inbox');
    }
  } finally {
    lock.releaseLock();
  }
}

function ornekTestEt() {
  var mem = MK_MEMORY.openSession();
  var context = { memory: mem, selfEmail: MK_GMAIL.getSelfEmail() };
  var threads = GmailApp.getInboxThreads(0, 10);
  if (!threads || threads.length === 0) {
    Logger.log('MailKatman: Gelen kutun boş görünüyor.');
    return;
  }

  Logger.log('=== MailKatman v5.0 (Superhuman Edition) Canlı Kuru Test (Son ' + threads.length + ' Yazışma — Etiketlere Dokunulmaz) ===');
  for (var i = 0; i < threads.length; i++) {
    var msg = MK_GMAIL.getLatestIncomingMessage(threads[i]);
    if (!msg) continue;

    var meta;
    if (MK_GMAIL.hasAdvancedApi()) {
      var apiMsg = Gmail.Users.Messages.get('me', msg.getId(), {
        format: 'metadata',
        metadataHeaders: MK_GMAIL.METADATA_HEADERS
      });
      meta = MK_GMAIL.enrichAttachmentsIfNeeded(MK_GMAIL.extractApiMetadata(apiMsg));
    } else {
      meta = MK_GMAIL.extractFallbackMetadata(msg, threads[i]);
    }

    var res = MK_ENGINE.classify(meta, context);
    if (res.needsBodyInspection) {
      var body = MK_GMAIL.fetchBodyLazy(meta.id, msg);
      res = MK_ENGINE.refineWithBody(res, body.plain, body.html);
    }

    var ex = res.extracted || {};
    var exLine = [
      ex.otp ? 'OTP=' + ex.otp : '',
      ex.pnr ? 'PNR=' + ex.pnr : '',
      ex.tracking ? 'Takip=' + ex.tracking : '',
      ex.amount ? 'Tutar=' + ex.amount : ''
    ].filter(Boolean).join(' · ');

    Logger.log(
      '[' + (i + 1) + '] ' + (res.ignored ? 'YOKSAYILDI' : res.label) +
      (res.splitLabel ? ' · [' + res.splitLabel + ']' : '') +
      (res.secondaryLabel ? ' + ' + res.secondaryLabel : '') +
      ' (Skor: ' + res.score + ', Güven: %' + (res.confidence || 0) + ', Aciliyet: ' + (res.urgency || '-') +
      ', İlişki: ' + (res.relationship || '-') +
      ', Katman: L' + res.stoppedAtLayer + (res.earlyExit ? ' ERKEN-ÇIKIŞ' : ' GÖVDE') + ', ' + res.durationMs + 'ms)' +
      '\n    Gönderen : ' + meta.from +
      '\n    Konu     : ' + meta.subject +
      (exLine ? '\n    Çıkarım  : ' + exLine : '') +
      '\n    Sebepler : ' + res.reasons.slice(0, 6).join(' | ') +
      (res.unsubscribeUrl ? '\n    Çıkış    : ' + res.unsubscribeUrl : '')
    );
  }
}

function kisileriOgren() {
  var added = MK_GMAIL.refreshRepliedContacts();
  Logger.log('MailKatman: ' + added + ' yeni kişisel kişi parçalı hafızaya eklendi.');
}

function durumRaporu() {
  var stats = MK_GMAIL.getStats();
  var queue = MK_GMAIL.loadPendingQueue();
  var mem = MK_MEMORY.openSession();
  var ms = mem.getStats();
  var triggers = ScriptApp.getProjectTriggers();
  var activeMain = 0;
  var activeDaily = 0;
  for (var i = 0; i < triggers.length; i++) {
    var fn = triggers[i].getHandlerFunction();
    if (fn === 'mailleriAyir') activeMain++;
    if (fn === 'gunlukBakimYap') activeDaily++;
  }

  Logger.log('=== MailKatman v5.1 (' + (MK_CONFIG.PRESET || 'SUPERHUMAN') + ') Durum & 20x Hafıza Raporu ===');
  Logger.log('Aktif Hazır Mod      : ' + (MK_CONFIG.PRESET || 'SUPERHUMAN') + ' (' + MK_TAXONOMY.getTotalColoredLabelCount() + ' renkli etiket · Inbox Zero: ' + (MK_CONFIG.isInboxZeroMode() ? 'AÇIK' : 'KAPALI') + ')');
  Logger.log('7/24 Ana Tetikleyici : ' + (activeMain > 0 ? 'AKTİF (' + activeMain + ')' : 'DURDURULMUŞ'));
  Logger.log('Günlük Bakım         : ' + (activeDaily > 0 ? 'AKTİF' : 'PASİF'));
  Logger.log('Erken Çıkış Modu     : ' + (MK_CONFIG.STRICT_EARLY_EXIT ? '%100 Sıfır-Gövde Erken Çıkış (AÇIK)' : 'Tembel Gövde Yedekli'));
  Logger.log('Adaptör Modu         : ' + (MK_GMAIL.hasAdvancedApi() ? 'Gmail API (Sıfır-Kayıplı Delta Sync + Renkli Etiket)' : 'GmailApp Yedek Mod'));
  Logger.log('Motor Kapasitesi     : ' + MK_TAXONOMY.IDS.length + ' iç kategori -> ' + MK_TAXONOMY.SPLIT_IDS.length + ' Split · ' + MK_DOMAINS.DOMAIN_COUNT + ' domain · ' + MK_PATTERNS.PATTERN_COUNT + ' kalıp');
  Logger.log('20x Çift Katman Hafıza: ' + ms.totalRecords + ' kayıt (L1: ' + ms.l1Records + ' · L2 Drive: ' + (ms.l2Enabled ? 'AKTİF ~300.000+ kapasite' : 'PASİF') + ' · ' + ms.activeShards + '/' + ms.maxShards + ' shard · ' + ms.usedKb + ' KB / ' + ms.budgetKb + ' KB)');
  Logger.log('  └ Kişiler: ' + ms.contacts + ' | Öğrenilen: ' + ms.learned + ' | Domainler: ' + ms.domains + ' | Profiller: ' + ms.profiles + ' | Kara Delik: ' + ms.blackhole + ' | Screener: ' + ms.screener + ' | Erteleme: ' + ms.snooze + ' | Hatırlatma: ' + (ms.reminders || 0));
  Logger.log('Bekleyen Kuyruk      : ' + queue.length + ' mesaj');

  if (!stats) {
    Logger.log('Henüz işlenmiş mail istatistiği yok. Önce kurulumYap() çalıştırabilirsin.');
    return;
  }

  var avgMs = stats.totalProcessed > 0 ? (stats.totalEngineMs / stats.totalProcessed).toFixed(2) : '0';
  var earlyPct = stats.totalProcessed > 0 ? Math.round((stats.earlyExits / stats.totalProcessed) * 100) : 0;

  Logger.log('Son Çalışma          : ' + stats.lastRunAt);
  Logger.log('Toplam İşlenen       : ' + stats.totalProcessed + ' mail');
  Logger.log('Erken Çıkış          : %' + earlyPct + ' (gövde indirmeden çözüldü)');
  Logger.log('Ortalama Motor Hızı  : ' + avgMs + ' ms / mail');
  Logger.log('--- Kategori Dağılımı ---');
  for (var cat in stats.byCategory) {
    Logger.log('  ' + MK_TAXONOMY.getFullLabelName(cat) + ': ' + stats.byCategory[cat]);
  }
}

function durdur() {
  var triggers = ScriptApp.getProjectTriggers();
  var removed = 0;
  for (var i = 0; i < triggers.length; i++) {
    if (MK_MANAGED_HANDLERS[triggers[i].getHandlerFunction()]) {
      ScriptApp.deleteTrigger(triggers[i]);
      removed++;
    }
  }
  if (removed > 0) Logger.log('MailKatman: ' + removed + ' adet tetikleyici durduruldu.');
}

function etiketleriTemizle() {
  var prefix = MK_TAXONOMY.getActivePrefix();
  var splitPrefix = MK_TAXONOMY.getSplitPrefix();
  var labels = GmailApp.getUserLabels();
  var deleted = 0;
  for (var i = 0; i < labels.length; i++) {
    var name = labels[i].getName();
    var isKatman = name === prefix || (prefix && name.indexOf(prefix + '/') === 0);
    var isSplit = splitPrefix && (name === splitPrefix || name.indexOf(splitPrefix + '/') === 0);
    if (isKatman || isSplit) {
      labels[i].deleteLabel();
      deleted++;
    }
  }
  MK_GMAIL.invalidateLabelCache();
  PropertiesService.getScriptProperties().deleteProperty('MK_LAST_HISTORY_ID');
  PropertiesService.getScriptProperties().deleteProperty('MK_PENDING_QUEUE');
  Logger.log('MailKatman: ' + deleted + ' etiket temizlendi (mailler korundu).');
}

// =============================================================================
// İÇ İŞÇİLER (Sıfır-Kayıplı Kuyruk + Parçalı Hafıza + Backfill + Yedek)
// =============================================================================

function runIncrementalApiWorker(runStart, maxCount) {
  var delta = MK_GMAIL.fetchNewMessageIdsViaApi(maxCount);

  if (delta.messageIds.length === 0 && delta.overflowIds.length === 0) {
    MK_GMAIL.saveHistoryId(delta.nextHistoryId);
    return;
  }

  var labels = MK_GMAIL.ensureAllLabels(false);
  var mem = MK_MEMORY.openSession();
  MK_GMAIL.ensureContactsFresh(mem);
  var context = { memory: mem, selfEmail: MK_GMAIL.getSelfEmail() };
  var batchStats = { processed: 0, earlyExits: 0, bodyInspections: 0, engineMs: 0, byCategory: {}, samples: [], unsubs: [], alerts: [] };
  var processedThreads = Object.create(null);
  var auditRows = [];
  var remainingUnprocessed = [];
  var memoryCleared = false;
  var clearWfIds = MK_GMAIL.getReplyClearLabelIds(labels);

  for (var i = 0; i < delta.messageIds.length; i++) {
    if ((Date.now() - runStart) > MK_CONFIG.MAX_EXECUTION_MS) {
      remainingUnprocessed = delta.messageIds.slice(i);
      break;
    }

    var msgId = delta.messageIds[i];
    var apiMsg;
    try {
      apiMsg = Gmail.Users.Messages.get('me', msgId, {
        format: 'metadata',
        metadataHeaders: MK_GMAIL.METADATA_HEADERS
      });
    } catch (e) {
      // ROUND-5 FIX: 429 hız sınırı veya 5xx geçici hatada maili ASLA düşürme -> kuyruğa geri koy ve dur!
      if (MK_GMAIL.isTransientApiError(e)) {
        remainingUnprocessed = delta.messageIds.slice(i);
        Logger.log('MailKatman: Geçici API sınırı (' + e.message + '), ' + remainingUnprocessed.length + ' mail sıradaki dakikaya ertelendi.');
        break;
      }
      continue;
    }

    if (!apiMsg || !apiMsg.threadId || processedThreads[apiMsg.threadId]) continue;

    var lids = apiMsg.labelIds || [];
    if (lids.indexOf('SENT') !== -1 || lids.indexOf('DRAFT') !== -1 ||
        lids.indexOf('TRASH') !== -1 || lids.indexOf('SPAM') !== -1) {
      continue;
    }

    // Superhuman Akıllı Yanıt Temizleyici: Zaten etiketli yazışmaya yeni yanıt geldiyse
    // Yanıt Bekleyen, Takip Gerekli, Hatırlat-* ve Ertele-* etiketleri ile aktif zamanlayıcıları anında iptal et!
    if (MK_CONFIG.SKIP_ALREADY_LABELED && MK_GMAIL.alreadyLabeledApi(lids, labels.ourLabelIds)) {
      var toRemove = [];
      for (var c = 0; c < clearWfIds.length; c++) {
        if (lids.indexOf(clearWfIds[c]) !== -1) toRemove.push(clearWfIds[c]);
      }
      if (toRemove.length > 0 && !MK_CONFIG.DRY_RUN) {
        try {
          Gmail.Users.Threads.modify({ removeLabelIds: toRemove }, 'me', apiMsg.threadId);
        } catch (errClear) {}
      }
      if (mem.hasSnooze(apiMsg.threadId)) { mem.clearSnooze(apiMsg.threadId); memoryCleared = true; }
      if (mem.hasReminder(apiMsg.threadId)) { mem.clearReminder(apiMsg.threadId); memoryCleared = true; }
      continue;
    }

    processedThreads[apiMsg.threadId] = true;
    var meta = MK_GMAIL.enrichAttachmentsIfNeeded(MK_GMAIL.extractApiMetadata(apiMsg));
    var res = MK_ENGINE.classify(meta, context);

    if (res.needsBodyInspection) {
      var body = MK_GMAIL.fetchBodyLazy(meta.id, null);
      res = MK_ENGINE.refineWithBody(res, body.plain, body.html);
      batchStats.bodyInspections++;
    } else if (!res.ignored) {
      batchStats.earlyExits++;
    }

    if (!res.ignored) {
      MK_GMAIL.applyDecisionApi(meta.threadId, res, labels, mem);
      if (res._addr && res._addr.email && res.workflowLabel !== 'BLACKHOLE') {
        mem.recordIncoming(res._addr.email, res.category);
      }
      batchStats.processed++;
      batchStats.engineMs += res.durationMs;
      batchStats.byCategory[res.category] = (batchStats.byCategory[res.category] || 0) + 1;
      if (batchStats.samples.length < 5) {
        batchStats.samples.push(res.label + ' <- ' + meta.subject.substring(0, 48) + ' [' + (res.reasons[0] || '') + ']');
      }
      if (res.unsubscribeUrl && batchStats.unsubs.length < 8) {
        batchStats.unsubs.push({ sender: (res._addr && res._addr.rootDomain) || meta.from, url: res.unsubscribeUrl });
      }
      if (res.category === 'PHISHING_SUSPECT' && batchStats.alerts.length < 5) {
        batchStats.alerts.push({ threadId: meta.threadId, subject: meta.subject, from: meta.from });
      }
      if (MK_CONFIG.SHEETS_LOG_SPREADSHEET_ID) {
        auditRows.push([
          new Date().toISOString(), meta.from, meta.subject, res.label,
          res.secondaryLabel || '', res.score, 'L' + res.stoppedAtLayer,
          res.durationMs, res.reasons.slice(0, 4).join(' | '), res.unsubscribeUrl || ''
        ]);
      }
    }
  }

  var nextQueue = remainingUnprocessed.concat(delta.overflowIds || []);
  MK_GMAIL.savePendingQueue(nextQueue);
  MK_GMAIL.saveHistoryId(delta.nextHistoryId);

  if (batchStats.processed > 0 || memoryCleared) {
    mem.flush(); // Tüm güncellenen shard'ları TEK RPC ile diske yaz!
  }
  if (batchStats.processed > 0) {
    MK_GMAIL.recordStats(batchStats);
    MK_GMAIL.appendAuditRowsToSheet(auditRows);
    Logger.log('MailKatman: ' + batchStats.processed + ' mail ayrıldı (Kuyrukta kalan: ' + nextQueue.length + ', ' + (Date.now() - runStart) + ' ms).');
  }
}

function runBackfillApiWorker(runStart, batchSize) {
  var labels = MK_GMAIL.ensureAllLabels(false);
  var mem = MK_MEMORY.openSession();
  var context = { memory: mem, selfEmail: MK_GMAIL.getSelfEmail() };
  var batchStats = { processed: 0, earlyExits: 0, bodyInspections: 0, engineMs: 0, byCategory: {}, samples: [], unsubs: [], alerts: [] };
  var processedThreads = Object.create(null);
  var auditRows = [];
  var pageToken = null;
  var scanned = 0;

  do {
    if ((Date.now() - runStart) > MK_CONFIG.MAX_EXECUTION_MS || batchStats.processed >= batchSize) break;
    var opts = { q: 'in:inbox', maxResults: 100 };
    if (pageToken) opts.pageToken = pageToken;
    var listResp = Gmail.Users.Messages.list('me', opts);
    var msgs = (listResp && listResp.messages) ? listResp.messages : [];
    pageToken = listResp ? listResp.nextPageToken : null;

    for (var i = 0; i < msgs.length; i++) {
      if ((Date.now() - runStart) > MK_CONFIG.MAX_EXECUTION_MS || batchStats.processed >= batchSize) break;
      scanned++;

      var apiMsg;
      try {
        apiMsg = Gmail.Users.Messages.get('me', msgs[i].id, {
          format: 'metadata',
          metadataHeaders: MK_GMAIL.METADATA_HEADERS
        });
      } catch (e) { continue; }

      if (!apiMsg || processedThreads[apiMsg.threadId]) continue;
      if (MK_CONFIG.SKIP_ALREADY_LABELED && MK_GMAIL.alreadyLabeledApi(apiMsg.labelIds, labels.ourLabelIds)) continue;

      processedThreads[apiMsg.threadId] = true;
      var meta = MK_GMAIL.enrichAttachmentsIfNeeded(MK_GMAIL.extractApiMetadata(apiMsg));
      var res = MK_ENGINE.classify(meta, context);

      if (res.needsBodyInspection) {
        var body = MK_GMAIL.fetchBodyLazy(meta.id, null);
        res = MK_ENGINE.refineWithBody(res, body.plain, body.html);
        batchStats.bodyInspections++;
      } else if (!res.ignored) {
        batchStats.earlyExits++;
      }

      if (!res.ignored) {
        MK_GMAIL.applyDecisionApi(meta.threadId, res, labels, mem);
        if (res._addr && res._addr.email && res.workflowLabel !== 'BLACKHOLE') {
          mem.recordIncoming(res._addr.email, res.category);
        }
        batchStats.processed++;
        batchStats.engineMs += res.durationMs;
        batchStats.byCategory[res.category] = (batchStats.byCategory[res.category] || 0) + 1;
        if (MK_CONFIG.SHEETS_LOG_SPREADSHEET_ID) {
          auditRows.push([
            new Date().toISOString(), meta.from, meta.subject, res.label,
            res.secondaryLabel || '', res.score, 'L' + res.stoppedAtLayer,
            res.durationMs, res.reasons.slice(0, 4).join(' | '), res.unsubscribeUrl || ''
          ]);
        }
      }
    }
  } while (pageToken && scanned < 600);

  if (batchStats.processed > 0) {
    mem.flush();
    MK_GMAIL.recordStats(batchStats);
    MK_GMAIL.appendAuditRowsToSheet(auditRows);
  }
  Logger.log('MailKatman Geçmiş Tarama: ' + batchStats.processed + ' eski yazışma sınıflandırıldı (' + (Date.now() - runStart) + ' ms).');
}

function runFallbackWorker(runStart, maxCount, searchQuery) {
  var labels = MK_GMAIL.ensureAllLabels(false);
  var mem = MK_MEMORY.openSession();
  MK_GMAIL.ensureContactsFresh(mem);
  var context = { memory: mem, selfEmail: MK_GMAIL.getSelfEmail() };
  var batchStats = { processed: 0, earlyExits: 0, bodyInspections: 0, engineMs: 0, byCategory: {}, samples: [], unsubs: [], alerts: [] };
  var offset = 0;
  var pageSize = Math.min(maxCount, 50);
  var memoryCleared = false;
  var clearNames = MK_GMAIL.getReplyClearLabelNames();

  while (batchStats.processed < maxCount && offset < 400) {
    if ((Date.now() - runStart) > MK_CONFIG.MAX_EXECUTION_MS) break;
    var threads = GmailApp.search(searchQuery, offset, pageSize);
    if (!threads || threads.length === 0) break;
    offset += threads.length;

    for (var i = 0; i < threads.length; i++) {
      if ((Date.now() - runStart) > MK_CONFIG.MAX_EXECUTION_MS || batchStats.processed >= maxCount) break;
      var thread = threads[i];

      if (MK_CONFIG.SKIP_ALREADY_LABELED) {
        var tLabels = thread.getLabels();
        var hasOurs = false;
        for (var l = 0; l < tLabels.length; l++) {
          if (labels.ourLabelIds[tLabels[l].getName()]) { hasOurs = true; break; }
        }
        if (hasOurs) {
          // ROUND-6 FIX (#7): Yedek modda da zaten etiketli yazışmaya yeni yanıt gelince eski Ertele/Hatırlat etiketlerini temizle!
          var latestChk = MK_GMAIL.getLatestIncomingMessage(thread);
          if (latestChk) {
            for (var c = 0; c < clearNames.length; c++) {
              var cLbl = labels.byName[clearNames[c]];
              if (cLbl && !MK_CONFIG.DRY_RUN && thread.removeLabel) {
                try { thread.removeLabel(cLbl); } catch (e) {}
              }
            }
            var tidChk = thread.getId ? thread.getId() : '';
            if (tidChk && mem.hasSnooze(tidChk)) { mem.clearSnooze(tidChk); memoryCleared = true; }
            if (tidChk && mem.hasReminder(tidChk)) { mem.clearReminder(tidChk); memoryCleared = true; }
          }
          continue;
        }
      }

      var latestMsg = MK_GMAIL.getLatestIncomingMessage(thread);
      if (!latestMsg) continue;
      var meta = MK_GMAIL.extractFallbackMetadata(latestMsg, thread);
      var res = MK_ENGINE.classify(meta, context);

      if (res.needsBodyInspection) {
        var body = MK_GMAIL.fetchBodyLazy(meta.id, latestMsg);
        res = MK_ENGINE.refineWithBody(res, body.plain, body.html);
        batchStats.bodyInspections++;
      } else if (!res.ignored) {
        batchStats.earlyExits++;
      }

      if (!res.ignored) {
        MK_GMAIL.applyDecisionFallback(thread, res, labels, mem);
        if (res._addr && res._addr.email && res.workflowLabel !== 'BLACKHOLE') {
          mem.recordIncoming(res._addr.email, res.category);
        }
        batchStats.processed++;
        batchStats.engineMs += res.durationMs;
        batchStats.byCategory[res.category] = (batchStats.byCategory[res.category] || 0) + 1;
        if (batchStats.samples.length < 5) {
          batchStats.samples.push(res.label + ' <- ' + meta.subject.substring(0, 48));
        }
      }
    }
    if (threads.length < pageSize) break;
  }

  if (batchStats.processed > 0 || memoryCleared) {
    mem.flush();
  }
  if (batchStats.processed > 0) {
    MK_GMAIL.recordStats(batchStats);
    Logger.log('MailKatman (Yedek Mod): ' + batchStats.processed + ' mail ayrıldı (' + (Date.now() - runStart) + ' ms).');
  }
}

