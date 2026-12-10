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
