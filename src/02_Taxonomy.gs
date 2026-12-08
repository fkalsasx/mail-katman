/**
 * MailKatman v2.1 — Modül 02: 26 Kategorili Çift Dilli (TR / EN) Taksonomi, Renkler ve Öncelik Matrisi
 *
 * Tüm renk kodları Google Gmail API'nin resmi izinli renk paletinden seçilmiştir.
 * MK_CONFIG.LANGUAGE = 'tr' veya 'en' ile tüm Gmail etiketleri anında dil değiştirir.
 */

var MK_TAXONOMY = {
  CATEGORIES: {
    PHISHING_SUSPECT: {
      id: 'PHISHING_SUSPECT',
      label: 'Şüpheli & Phishing',
      labelEn: 'Phishing Suspect',
      description: 'SPF/DKIM/DMARC hatası, marka taklidi, punycode veya tehlikeli ek uyarısı',
      descriptionEn: 'SPF/DKIM/DMARC failure, brand impersonation, punycode, or dangerous attachment',
      priority: 110,
      minScore: 60,
      color: { backgroundColor: '#fb4c2f', textColor: '#ffffff' }
    },
    SECURITY_OTP: {
      id: 'SECURITY_OTP',
      label: 'Güvenlik & OTP',
      labelEn: 'Security & OTP',
      description: 'Tek kullanımlık doğrulama kodları, 2FA, yeni oturum ve şifre sıfırlama',
      descriptionEn: 'One-time passcodes, 2FA login alerts, and password resets',
      priority: 100,
      minScore: 40,
      color: { backgroundColor: '#cc3a21', textColor: '#ffffff' }
    },
    GOVERNMENT: {
      id: 'GOVERNMENT',
      label: 'Resmi & Devlet',
      labelEn: 'Government & Official',
      description: 'e-Devlet, UYAP, GİB, SGK, noter, belediye ve kamu kurumları',
      descriptionEn: 'Government agencies, tax notices, legal summons, and municipalities',
      priority: 94,
      minScore: 40,
      color: { backgroundColor: '#822111', textColor: '#ffffff' }
    },
    HEALTH_MEDICAL: {
      id: 'HEALTH_MEDICAL',
      label: 'Sağlık & Randevu',
      labelEn: 'Health & Medical',
      description: 'MHRS, e-Nabız, hastane randevusu, tahlil sonucu, reçete ve sağlık sigortası',
      descriptionEn: 'Hospital appointments, lab results, prescriptions, and health portals',
      priority: 90,
      minScore: 36,
      color: { backgroundColor: '#149e60', textColor: '#ffffff' }
    },
    INVOICES_RECEIPTS: {
      id: 'INVOICES_RECEIPTS',
      label: 'Fatura & Makbuz',
      labelEn: 'Invoices & Receipts',
      description: 'e-Arşiv/e-Fatura, ödeme makbuzları, elektrik/su/internet/GSM faturaları',
      descriptionEn: 'Invoices, payment receipts, utility bills, and tax documents',
      priority: 88,
      minScore: 36,
      color: { backgroundColor: '#076239', textColor: '#ffffff' }
    },
    CRYPTO_INVEST: {
      id: 'CRYPTO_INVEST',
      label: 'Kripto & Yatırım',
      labelEn: 'Crypto & Investing',
      description: 'Borsa, hisse, halka arz, temettü, kripto borsaları ve portföy hareketleri',
      descriptionEn: 'Stock trades, dividends, crypto exchanges, and portfolio alerts',
      priority: 86,
      minScore: 36,
      color: { backgroundColor: '#a46a21', textColor: '#ffffff' }
    },
    FINANCE_BANK: {
      id: 'FINANCE_BANK',
      label: 'Banka & Hesap',
      labelEn: 'Finance & Banking',
      description: 'Banka hareketleri, EFT/FAST/havale, kredi kartı ekstresi, IBAN ve bakiye',
      descriptionEn: 'Bank statements, wire transfers, card alerts, and account balances',
      priority: 84,
      minScore: 35,
      color: { backgroundColor: '#0b804b', textColor: '#ffffff' }
    },
    CARGO_TRACKING: {
      id: 'CARGO_TRACKING',
      label: 'Kargo & Teslimat',
      labelEn: 'Shipping & Tracking',
      description: 'Kargoya verildi, dağıtıma çıktı, şubede, takip kodu ve teslim edildi bildirimleri',
      descriptionEn: 'Shipment tracking, out-for-delivery alerts, and parcel deliveries',
      priority: 82,
      minScore: 36,
      color: { backgroundColor: '#ff7537', textColor: '#ffffff' }
    },
    FOOD_DELIVERY: {
      id: 'FOOD_DELIVERY',
      label: 'Yemek & Market',
      labelEn: 'Food & Grocery',
      description: 'Yemeksepeti, Getir, Migros Hemen, Trendyol Yemek ve hızlı market siparişleri',
      descriptionEn: 'Restaurant delivery and rapid grocery orders',
      priority: 80,
      minScore: 36,
      color: { backgroundColor: '#e66550', textColor: '#ffffff' }
    },
    TRAVEL_FLIGHTS: {
      id: 'TRAVEL_FLIGHTS',
      label: 'Seyahat & Ulaşım',
      labelEn: 'Travel & Flights',
      description: 'Uçuş, PNR, biniş kartı, online check-in, otel, otobüs/tren ve Uber/taksi',
      descriptionEn: 'Flights, PNR itineraries, boarding passes, hotels, and rides',
      priority: 79,
      minScore: 35,
      color: { backgroundColor: '#1a764d', textColor: '#ffffff' }
    },
    EVENTS_TICKETS: {
      id: 'EVENTS_TICKETS',
      label: 'Etkinlik & Bilet',
      labelEn: 'Events & Tickets',
      description: 'Konser, sinema, tiyatro, maç bileti, konferans, seminer ve meetup kayıtları',
      descriptionEn: 'Concerts, cinema, sports tickets, conferences, and RSVPs',
      priority: 77,
      minScore: 36,
      color: { backgroundColor: '#2a9c68', textColor: '#ffffff' }
    },
    SHOPPING_ORDERS: {
      id: 'SHOPPING_ORDERS',
      label: 'Sipariş & Alışveriş',
      labelEn: 'Shopping & Orders',
      description: 'E-ticaret sipariş onayı, iptal/iade talebi ve ürün değerlendirme mailleri',
      descriptionEn: 'Order confirmations, returns, and e-commerce updates',
      priority: 75,
      minScore: 34,
      color: { backgroundColor: '#cf8933', textColor: '#ffffff' }
    },
    SUPPORT_TICKETS: {
      id: 'SUPPORT_TICKETS',
      label: 'Destek & Talep',
      labelEn: 'Support & Tickets',
      description: 'Müşteri hizmetleri talep numarası, Zendesk/Freshdesk/Intercom destek yazışmaları',
      descriptionEn: 'Customer support tickets, helpdesk threads, and case updates',
      priority: 74,
      minScore: 36,
      color: { backgroundColor: '#4a86e8', textColor: '#ffffff' }
    },
    JOBS_CAREER: {
      id: 'JOBS_CAREER',
      label: 'Kariyer & İK',
      labelEn: 'Jobs & Career',
      description: 'İş başvurusu, mülakat daveti, teklif mektubu, özgeçmiş ve bordro',
      descriptionEn: 'Job applications, interview invites, recruiters, and payroll',
      priority: 73,
      minScore: 34,
      color: { backgroundColor: '#0d3472', textColor: '#ffffff' }
    },
    WORK_MEETINGS: {
      id: 'WORK_MEETINGS',
      label: 'İş & Toplantı',
      labelEn: 'Work & Meetings',
      description: 'Takvim davetleri (.ics), ekip araçları (Slack/Jira/Notion/Figma) ve belge paylaşımı',
      descriptionEn: 'Calendar invites (.ics), team collaboration tools, and shared docs',
      priority: 71,
      minScore: 32,
      color: { backgroundColor: '#1c4587', textColor: '#ffffff' }
    },
    DEV_TECH: {
      id: 'DEV_TECH',
      label: 'Yazılım & Dev',
      labelEn: 'Dev & Infrastructure',
      description: 'GitHub, GitLab, CI/CD, Vercel, Cloudflare, AWS, Docker, Sentry, domain/SSL',
      descriptionEn: 'Pull requests, CI/CD builds, cloud alerts, SSL, and developer tools',
      priority: 70,
      minScore: 32,
      color: { backgroundColor: '#653e9b', textColor: '#ffffff' }
    },
    AI_CLOUD_TOOLS: {
      id: 'AI_CLOUD_TOOLS',
      label: 'Bulut & AI Servisleri',
      labelEn: 'AI & Cloud Tools',
      description: 'OpenAI, Anthropic, Gemini, Cursor, HuggingFace, API kota ve bulut araç bildirimleri',
      descriptionEn: 'AI platforms, API quotas, model updates, and cloud tooling',
      priority: 69,
      minScore: 34,
      color: { backgroundColor: '#41236d', textColor: '#ffffff' }
    },
    EDUCATION: {
      id: 'EDUCATION',
      label: 'Eğitim & Akademi',
      labelEn: 'Education & Courses',
      description: 'Üniversite (.edu.tr), BTK Akademi, Udemy/Coursera, sınav/ödev/sertifika ve makaleler',
      descriptionEn: 'Universities, online courses, exams, assignments, and academic papers',
      priority: 68,
      minScore: 32,
      color: { backgroundColor: '#2da2bb', textColor: '#ffffff' }
    },
    LEGAL_POLICY: {
      id: 'LEGAL_POLICY',
      label: 'Hukuk & Politika',
      labelEn: 'Legal & Policies',
      description: 'KVKK, GDPR, gizlilik politikası, kullanım koşulları ve sözleşme güncellemeleri',
      descriptionEn: 'Privacy policies, Terms of Service, GDPR/KVKK, and legal notices',
      priority: 64,
      minScore: 38,
      color: { backgroundColor: '#666666', textColor: '#ffffff' }
    },
    SUBSCRIPTIONS: {
      id: 'SUBSCRIPTIONS',
      label: 'Abonelik & Üyelik',
      labelEn: 'Subscriptions',
      description: 'Üyelik yenileme, deneme süresi bitişi, plan değişikliği ve otomatik tahsilat uyarısı',
      descriptionEn: 'Membership renewals, trial endings, and plan changes',
      priority: 62,
      minScore: 36,
      color: { backgroundColor: '#eaa041', textColor: '#ffffff' }
    },
    NEWS_NEWSLETTER: {
      id: 'NEWS_NEWSLETTER',
      label: 'Haber & Bülten',
      labelEn: 'News & Newsletters',
      description: 'Haber siteleri, Substack/Beehiiv/Aposto/TLDR, günlük ve haftalık bültenler',
      descriptionEn: 'News outlets, Substack/Beehiiv digests, and curated newsletters',
      priority: 56,
      minScore: 30,
      color: { backgroundColor: '#3c78d8', textColor: '#ffffff' }
    },
    PROMOTIONS: {
      id: 'PROMOTIONS',
      label: 'Promosyon & İndirim',
      labelEn: 'Promotions & Deals',
      description: '% indirim, kupon kodu, kampanya, sepette kalan ürün ve pazarlama teklifleri',
      descriptionEn: 'Discounts, promo codes, flash sales, and marketing offers',
      priority: 54,
      minScore: 30,
      color: { backgroundColor: '#e07798', textColor: '#ffffff' }
    },
    GAMING_MEDIA: {
      id: 'GAMING_MEDIA',
      label: 'Oyun & Medya',
      labelEn: 'Gaming & Streaming',
      description: 'Steam, Epic, Riot, PlayStation, Xbox, Spotify, Netflix, Disney+, BluTV',
      descriptionEn: 'Gaming platforms, wishlists, music, and video streaming updates',
      priority: 50,
      minScore: 30,
      color: { backgroundColor: '#3d188e', textColor: '#ffffff' }
    },
    SOCIAL: {
      id: 'SOCIAL',
      label: 'Sosyal & Topluluk',
      labelEn: 'Social & Community',
      description: 'Instagram, X, YouTube, Reddit, Discord, Ekşi Sözlük, yorum ve takipçi bildirimleri',
      descriptionEn: 'Social media mentions, followers, comments, and forum replies',
      priority: 48,
      minScore: 30,
      color: { backgroundColor: '#8e63ce', textColor: '#ffffff' }
    },
    PERSONAL: {
      id: 'PERSONAL',
      label: 'Kişisel',
      labelEn: 'Personal',
      description: 'Gerçek insanlardan gelen doğrudan yazışmalar ve sohbet zincirleri',
      descriptionEn: 'Direct human-to-human conversations and personal threads',
      priority: 40,
      minScore: 22,
      color: { backgroundColor: '#16a766', textColor: '#ffffff' }
    },
    SYSTEM_AUTO: {
      id: 'SYSTEM_AUTO',
      label: 'Otomatik & Sistem',
      labelEn: 'Automated & System',
      description: 'Diğer sınıflara girmeyen genel noreply ve otomatik sistem bildirimleri',
      descriptionEn: 'Uncategorized noreply bots and low-priority automated pings',
      priority: 10,
      minScore: 1,
      color: { backgroundColor: '#999999', textColor: '#ffffff' }
    }
  },

  IDS: [
    'PHISHING_SUSPECT',
    'SECURITY_OTP',
    'GOVERNMENT',
    'HEALTH_MEDICAL',
    'INVOICES_RECEIPTS',
    'CRYPTO_INVEST',
    'FINANCE_BANK',
    'CARGO_TRACKING',
    'FOOD_DELIVERY',
    'TRAVEL_FLIGHTS',
    'EVENTS_TICKETS',
    'SHOPPING_ORDERS',
    'SUPPORT_TICKETS',
    'JOBS_CAREER',
    'WORK_MEETINGS',
    'DEV_TECH',
    'AI_CLOUD_TOOLS',
    'EDUCATION',
    'LEGAL_POLICY',
    'SUBSCRIPTIONS',
    'NEWS_NEWSLETTER',
    'PROMOTIONS',
    'GAMING_MEDIA',
    'SOCIAL',
    'PERSONAL',
    'SYSTEM_AUTO'
  ],

  getActivePrefix: function () {
    if (MK_CONFIG.LABEL_PREFIX) {
      // Kullanıcı dili 'en' yapıp varsayılan 'Katman'ı değiştirmediyse otomatik 'Layer' kullan
      if (MK_CONFIG.LANGUAGE === 'en' && MK_CONFIG.LABEL_PREFIX === 'Katman') return 'Layer';
      return MK_CONFIG.LABEL_PREFIX;
    }
    return MK_CONFIG.LANGUAGE === 'en' ? 'Layer' : 'Katman';
  },

  getCategoryDisplayLabel: function (categoryId) {
    var cat = this.CATEGORIES[categoryId] || this.CATEGORIES.SYSTEM_AUTO;
    return MK_CONFIG.LANGUAGE === 'en' ? (cat.labelEn || cat.label) : cat.label;
  },

  getFullLabelName: function (categoryId) {
    var prefix = this.getActivePrefix();
    var name = this.getCategoryDisplayLabel(categoryId);
    return prefix ? (prefix + '/' + name) : name;
  },

  /**
   * Hem Türkçe hem İngilizce etiket adından kategori ID'sini bulur.
   */
  getCategoryIdFromLabelName: function (fullName) {
    if (!fullName) return null;
    for (var i = 0; i < this.IDS.length; i++) {
      var id = this.IDS[i];
      var cat = this.CATEGORIES[id];
      if (this.getFullLabelName(id) === fullName) return id;
      if ('Katman/' + cat.label === fullName || 'Layer/' + cat.labelEn === fullName) return id;
    }
    return null;
  }
};
