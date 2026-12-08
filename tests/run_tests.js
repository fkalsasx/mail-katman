/**
 * MailKatman v2.0 — Dev Hata Tarama, 26 Kategori, 12 Regresyon, Phishing Kalkanı,
 * Sıfır-Kayıplı Kuyruk, Geri Bildirim Öğrenmesi, Fuzz ve 20.000 Mail Hız Testi
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { performance } = require('perf_hooks');

const SRC_DIR = path.resolve(__dirname, '..', 'src');
const FILES = [
  '01_Config.gs',
  '02_Taxonomy.gs',
  '03_Domains.gs',
  '04_Patterns.gs',
  '05_AhoCorasick.gs',
  '06_Engine.gs',
  '07_GmailAdapter.gs',
  '08_Main.gs'
];

function createSandbox(mocks = {}) {
  const sandbox = {
    console, Date, Math, JSON, Object, Array, String, Number, RegExp, Error, parseInt, isNaN,
    Logger: { logs: [], log(msg) { this.logs.push(String(msg)); } },
    ...mocks
  };
  vm.createContext(sandbox);
  for (const file of FILES) {
    const code = fs.readFileSync(path.join(SRC_DIR, file), 'utf8');
    vm.runInContext(code, sandbox, { filename: file });
  }
  return sandbox;
}

const sb = createSandbox();
const { MK_ENGINE, MK_CONFIG, MK_PATTERNS, MK_DOMAINS, MK_TAXONOMY, MK_AC } = sb;

// Katman 0 test ayarları (büyük/küçük harf duyarsızlığını da kanıtlamak için karışık harfle!)
MK_CONFIG.PINNED_SENDERS['Ozel-Patron@Rastgele.IO'] = 'WORK_MEETINGS';
MK_CONFIG.PINNED_DOMAINS['Sirketim.COM'] = 'WORK_MEETINGS';
MK_CONFIG.IGNORE_DOMAINS.push('Yoksay-Beni.TEST');
MK_CONFIG.CUSTOM_RULES.push({
  name: 'Acil Etiket Kuralı',
  subjectContains: '[ACİL-PROJE]',
  category: 'WORK_MEETINGS',
  star: true
});

const repliedContacts = {
  'mert.kaya@gmail.com': true,
  'zeynep@arkadasdomain.com': true,
  'prof.ahmet@itu.edu.tr': true
};
const learnedSenders = {
  'ozel-bulten@ogrenilen.io': 'DEV_TECH'
};

// ============================================================================
// 1. 90 SENARYOLUK SINIFLANDIRMA, ÇAKIŞMA, PHISHING, EK DOSYA VE REGRESYON TESTİ
// ============================================================================
const TEST_CASES = [
  // --- KATMAN 0: ÖZEL KURALLAR, BÜYÜK/KÜÇÜK HARF & PLUS-ADDRESSING ---
  { name: 'L0: Büyük/küçük harf duyarsız PINNED_SENDERS (BUG #5 FIX)', email: { from: 'ozel-patron@rastgele.io', subject: 'Selam', snippet: '', headers: {} }, expected: 'WORK_MEETINGS', expectLayer: 0 },
  { name: 'L0: Plus-addressing ile PINNED_SENDERS eşleşmesi (BUG #10 FIX)', email: { from: 'ozel-patron+tag@rastgele.io', subject: 'Test', snippet: '', headers: {} }, expected: 'WORK_MEETINGS', expectLayer: 0 },
  { name: 'L0: Büyük/küçük harf duyarsız PINNED_DOMAINS', email: { from: 'ali@mail.sirketim.com', subject: 'Rapor', snippet: '', headers: {} }, expected: 'WORK_MEETINGS', expectLayer: 0 },
  { name: 'L0: Yoksayma listesi', email: { from: 'bot@yoksay-beni.test', subject: 'Önemli', snippet: '', headers: {} }, expectedIgnored: true, expectLayer: 0 },
  { name: 'L0: CUSTOM_RULES konu eşleşmesi + aksiyon geçersiz kılma', email: { from: 'x@bilinmeyen.com', subject: '[ACİL-PROJE] Sunucu', snippet: '', headers: {} }, expected: 'WORK_MEETINGS', expectLayer: 0 },
  { name: 'L0: Kullanıcı düzeltmesinden öğrenilen gönderici (Zero-AI Feedback)', email: { from: 'ozel-bulten@ogrenilen.io', subject: 'Yeni notlar', snippet: 'Haftalık paylaşım', headers: {} }, expected: 'DEV_TECH' },

  // --- PHISHING & GÜVENLİK KALKANI + YANLIŞ ALARM KORUMASI ---
  {
    name: 'PHISHING: Garanti BBVA marka taklidi (.xyz sahte domain)',
    email: { from: '"Garanti BBVA Güvenlik" <alert@garanti-onay.xyz>', subject: 'Hesabınız askıya alındı! 24 saat içinde doğrulayın', snippet: 'Hemen doğrulama yapmazsanız bloke edilecektir.', headers: {} },
    expected: 'PHISHING_SUSPECT'
  },
  {
    name: 'PHISHING: e-Devlet marka taklidi (kişisel Gmail üzerinden!)',
    email: { from: 'e-Devlet Kapısı <edevlet.destek99@gmail.com>', subject: 'Vergi iadeniz hazır - Hemen onaylayın', snippet: 'e-Devlet hesabınızı doğrulayın', headers: {} },
    expected: 'PHISHING_SUSPECT'
  },
  {
    name: 'PHISHING: PayPal marka taklidi (.top domain)',
    email: { from: 'PayPal Support <verify@paypal-billing-check.top>', subject: 'Account will be suspended', snippet: 'Verify immediately to avoid suspension.', headers: {} },
    expected: 'PHISHING_SUSPECT'
  },
  {
    name: 'PHISHING: DMARC=FAIL + acil askıya alma',
    email: { from: 'Billing <alert@random-unknown-site.net>', subject: 'Urgent action required: account has been suspended', snippet: 'Verify immediately to avoid lock.', headers: { 'authentication-results': 'mx.google.com; spf=fail; dmarc=fail' } },
    expected: 'PHISHING_SUSPECT'
  },
  {
    name: 'PHISHING: Tehlikeli .exe eki (Katman 3)',
    email: { from: 'Muhasebe <fatura@bilinmeyen-firma.xyz>', subject: 'Faturanız ektedir', snippet: 'Lütfen inceleyin', headers: {}, attachments: [{ filename: 'fatura_2026.exe', mimeType: 'application/octet-stream' }] },
    expected: 'PHISHING_SUSPECT'
  },
  {
    name: 'PHISHING: Tehlikeli .js eki (Katman 3)',
    email: { from: 'Kargo <info@random-kargo.top>', subject: 'Kargo belgesi', snippet: '', headers: {}, attachments: [{ filename: 'takip.js', mimeType: 'text/javascript' }] },
    expected: 'PHISHING_SUSPECT'
  },
  {
    name: 'PHISHING YANLIŞ ALARM KORUMASI #1: Gerçek bültende sadece SPF=fail ama DKIM=pass -> HABER & BÜLTEN kalmalı!',
    email: { from: 'Aposto <bulten@aposto.com>', subject: 'Sabah Bülteni', snippet: 'Günün özeti', headers: { 'list-unsubscribe': '<https://aposto.com/u>', 'authentication-results': 'mx.google.com; spf=fail; dkim=pass; dmarc=pass' } },
    expected: 'NEWS_NEWSLETTER'
  },
  {
    name: 'PHISHING YANLIŞ ALARM KORUMASI #2: Resmi Garanti BBVA alt domaini -> BANKA & HESAP!',
    email: { from: 'Garanti BBVA <ekstre@mail.garantibbva.com.tr>', subject: 'Kredi kartı ekstreniz hazır', snippet: 'Dönem borcu 8.500 TL', headers: {} },
    expected: 'FINANCE_BANK'
  },

  // --- GÜVENLİK & OTP (ÇAKIŞMALAR + BUG #12 DÜZELTMELERİ) ---
  { name: 'ÇAKIŞMA: Steam Guard OTP -> SECURITY_OTP', email: { from: 'Steam <noreply@steampowered.com>', subject: 'Steam Guard doğrulama kodunuz', snippet: 'Kodunuz: 482913', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'ÇAKIŞMA: Garanti 2FA -> SECURITY_OTP', email: { from: 'Garanti BBVA <bilgi@garantibbva.com.tr>', subject: 'Tek kullanımlık şifre', snippet: '739104 tek kullanımlık şifreniz', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'ÇAKIŞMA: GitHub 2FA -> SECURITY_OTP', email: { from: 'GitHub <noreply@github.com>', subject: '[GitHub] Verify your device', snippet: 'Verification code: 918273', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'ÇAKIŞMA: e-Devlet OTP -> SECURITY_OTP', email: { from: 'e-Devlet <bilgi@turkiye.gov.tr>', subject: 'e-Devlet İki Aşamalı Doğrulama Kodu', snippet: 'Onay kodunuz: 551829', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'ÇAKIŞMA: Binance Security Code -> SECURITY_OTP', email: { from: 'Binance <do-not-reply@binance.com>', subject: 'Login verification code', snippet: 'Your security code: 882190', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'OTP BUG #12 FIX: Google G-482913 formatı', email: { from: 'Google <no-reply@accounts.google.com>', subject: 'G-482913 is your verification code', snippet: 'Use G-482913 to sign in', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'OTP: Türkçe BÜYÜK HARF ŞİFRE SIFIRLAMA (İ/Ş katlama testi)', email: { from: 'Servis <auth@biruygulama.com>', subject: 'ŞİFRENİZİ SIFIRLAYIN - GÜVENLİK UYARISI', snippet: 'PAROLA SIFIRLAMA TALEBİ', headers: {} }, expected: 'SECURITY_OTP' },

  // --- RESMİ & DEVLET ---
  { name: 'Devlet: UYAP e-Tebligat', email: { from: 'UYAP <bilgi@uyap.gov.tr>', subject: 'Yeni e-Tebligat bildirimi', snippet: 'UETS sisteminde yeni tebligat.', headers: {} }, expected: 'GOVERNMENT' },
  { name: 'Devlet: GİB Vergi Dairesi', email: { from: 'GİB <bilgi@gib.gov.tr>', subject: 'Motorlu Taşıtlar Vergisi bilgilendirme', snippet: 'Gelir İdaresi Başkanlığı', headers: {} }, expected: 'GOVERNMENT' },
  { name: 'Devlet: Belediye (.bel.tr)', email: { from: 'Kadıköy Belediyesi <bilgi@kadikoy.bel.tr>', subject: 'Belediye hizmet duyurusu', snippet: '', headers: {} }, expected: 'GOVERNMENT' },
  { name: 'Devlet: CİMER Başvuru', email: { from: 'CİMER <no-reply@iletisim.gov.tr>', subject: 'CİMER başvurunuz yanıtlandı', snippet: 'Türkiye Cumhuriyeti', headers: {} }, expected: 'GOVERNMENT' },

  // --- SAĞLIK & RANDEVU (YENİ KATEGORİ!) ---
  { name: 'ÇAKIŞMA: MHRS (.gov.tr) -> Devlet DEĞİL Sağlık & Randevu!', email: { from: 'MHRS <bilgi@mhrs.gov.tr>', subject: 'Hastane randevu hatırlatma', snippet: 'Poliklinik muayene randevunuz oluşturuldu.', headers: {} }, expected: 'HEALTH_MEDICAL' },
  { name: 'ÇAKIŞMA: e-Nabız (.gov.tr) Tahlil Sonucu -> Sağlık & Randevu!', email: { from: 'e-Nabız <bildirim@enabiz.gov.tr>', subject: 'Tahlil sonuçlarınız hazır - Laboratuvar sonucu', snippet: 'Kan tahlili raporunuz e-Nabız üzerinde.', headers: {} }, expected: 'HEALTH_MEDICAL' },
  { name: 'Sağlık: Acıbadem Doktor Randevusu', email: { from: 'Acıbadem <randevu@acibadem.com.tr>', subject: 'Doktor randevu onayınız ve check-up bilgilendirmesi', snippet: 'Radyoloji raporu ve e-reçete detayları.', headers: {} }, expected: 'HEALTH_MEDICAL' },
  { name: 'Sağlık: İngilizce Lab Results', email: { from: 'Clinic <portal@mychart.com>', subject: 'Your lab results are ready', snippet: 'View your medical appointment on patient portal.', headers: {} }, expected: 'HEALTH_MEDICAL' },

  // --- FATURA & MAKBUZ (YENİ AYRI KATEGORİ + ÇAKIŞMALAR!) ---
  { name: 'ÇAKIŞMA: Trendyol e-Arşiv Fatura -> Sipariş DEĞİL Fatura & Makbuz!', email: { from: 'Trendyol <e-fatura@trendyol.com>', subject: 'e-Arşiv Faturanız Oluşturuldu', snippet: 'Fatura tutarı 849,90 TL', headers: {} }, expected: 'INVOICES_RECEIPTS' },
  { name: 'ÇAKIŞMA: Steam Satın Alma Makbuzu -> Oyun DEĞİL Fatura & Makbuz!', email: { from: 'Steam <noreply@steampowered.com>', subject: 'Steam satın alma makbuzu - Payment receipt', snippet: 'Your receipt for $29.99', headers: {} }, expected: 'INVOICES_RECEIPTS' },
  { name: 'ÇAKIŞMA: OpenAI Invoice -> AI DEĞİL Fatura & Makbuz!', email: { from: 'OpenAI <billing@openai.com>', subject: 'Your receipt from OpenAI (#INV-9182)', snippet: 'Payment received: $20.00 USD tax invoice.', headers: {} }, expected: 'INVOICES_RECEIPTS' },
  { name: 'ÇAKIŞMA: İSKİ (.gov.tr) Su Faturası -> Devlet DEĞİL Fatura & Makbuz!', email: { from: 'İSKİ <fatura@iski.gov.tr>', subject: 'Su faturası bilgilendirme - Faturanız hazır', snippet: 'Tutar: 315,00 TL', headers: {} }, expected: 'INVOICES_RECEIPTS' },
  { name: 'Fatura: Turkcell Aylık Fatura', email: { from: 'Turkcell <fatura@turkcell.com.tr>', subject: 'Faturanız hazır', snippet: 'Ödeme makbuzu ve fatura özeti 420 TL', headers: {} }, expected: 'INVOICES_RECEIPTS' },
  { name: 'Fatura Katman 3 Ek Dosya: Bilinmeyen firmadan fatura_2026.pdf eki!', email: { from: 'ABC Ltd <info@abcltd-firma.com>', subject: 'Aralık ayı belgeniz', snippet: 'Ekte bulabilirsiniz', headers: {}, attachments: [{ filename: 'eArsiv_Fatura_2026.pdf', mimeType: 'application/pdf' }] }, expected: 'INVOICES_RECEIPTS' },
  { name: 'Fatura BUG #9 FIX: Bileşik local-part (firma-efatura@)', email: { from: 'Firma <firma-efatura@rastgele-sirket.com>', subject: 'Belgeniz hazır', snippet: 'Tutar 1.200 TL', headers: {} }, expected: 'INVOICES_RECEIPTS' },

  // --- KRİPTO & YATIRIM (YENİ KATEGORİ!) ---
  { name: 'Kripto: Binance Withdrawal Confirmed', email: { from: 'Binance <do-not-reply@binance.com>', subject: 'Withdrawal confirmed: 500 USDT', snippet: 'Crypto withdrawal completed.', headers: {} }, expected: 'CRYPTO_INVEST' },
  { name: 'Yatırım: Midas Hisse / Temettü', email: { from: 'Midas <bilgi@getmidas.com>', subject: 'Temettü ödemeniz ve portföy özeti', snippet: 'Hisse senedi emir gerçekleşti.', headers: {} }, expected: 'CRYPTO_INVEST' },
  { name: 'Kripto: BtcTurk Kripto Yatırma', email: { from: 'BtcTurk <bildirim@btcturk.com>', subject: 'Kripto yatırma işleminiz onaylandı', snippet: 'Bitcoin transferi tamamlandı.', headers: {} }, expected: 'CRYPTO_INVEST' },
  { name: 'Yatırım: Halka Arz Talebi', email: { from: 'İş Yatırım <bilgi@isyatirim.com.tr>', subject: 'Halka arz talebiniz gerçekleşti - Borsa İstanbul', snippet: 'Yatırım hesabı portföy özeti.', headers: {} }, expected: 'CRYPTO_INVEST' },

  // --- BANKA & HESAP ---
  { name: 'Banka: Papara FAST Dekont + IBAN Regex', email: { from: 'Papara <bilgi@papara.com>', subject: 'FAST işlemi dekontunuz', snippet: 'TR33 0006 1005 1978 6457 8413 26 hesabına para transferi.', headers: {} }, expected: 'FINANCE_BANK' },
  { name: 'Banka: İş Bankası Kredi Kartı Ekstresi', email: { from: 'İş Bankası <ekstre@isbank.com.tr>', subject: 'Kredi kartı hesap özeti ve dönem borcu', snippet: 'Asgari ödeme 3.200 TL, son ödeme tarihi.', headers: {} }, expected: 'FINANCE_BANK' },
  { name: 'Banka: Bilinmeyen bankadan IBAN içeren EFT dekontu', email: { from: 'Banka <dekont@yeni-banka.com>', subject: 'Havale dekontu', snippet: 'TR120001000200030004000506 numaralı hesaba 5.000 TL', headers: {} }, expected: 'FINANCE_BANK' },

  // --- KARGO & TESLİMAT (AYRI KATEGORİ + ÇAKIŞMALAR!) ---
  { name: 'ÇAKIŞMA: Trendyol Kargoya Verildi -> Sipariş DEĞİL Kargo & Teslimat!', email: { from: 'Trendyol <siparis@trendyol.com>', subject: 'Siparişiniz kargoya verildi!', snippet: 'Kargo takip numarası: TY9283746152', headers: {} }, expected: 'CARGO_TRACKING' },
  { name: 'Kargo: Yurtiçi Kargo Dağıtımda', email: { from: 'Yurtiçi Kargo <bildirim@yurticikargo.com>', subject: 'Kargonuz dağıtımda - Teslimat kodu', snippet: 'Gönderi kodu 882194012 şubeye ulaştı.', headers: {} }, expected: 'CARGO_TRACKING' },
  { name: 'ÇAKIŞMA: PTT Kargo (.gov.tr) -> Devlet DEĞİL Kargo & Teslimat!', email: { from: 'PTT Kargo <kargo@pttkargo.gov.tr>', subject: 'Gönderiniz dağıtımda', snippet: 'Takip numarası: KP04829173829', headers: {} }, expected: 'CARGO_TRACKING' },
  { name: 'Kargo: Amazon Out for Delivery', email: { from: 'Amazon <shipment-tracking@amazon.com>', subject: 'Your order has shipped - Out for delivery', snippet: 'Tracking number: 1Z999AA10123456784', headers: {} }, expected: 'CARGO_TRACKING' },

  // --- YEMEK & MARKET (YENİ KATEGORİ!) ---
  { name: 'Yemek: Yemeksepeti Siparişi', email: { from: 'Yemeksepeti <siparis@yemeksepeti.com>', subject: 'Yemek siparişiniz hazırlanıyor - Afiyet olsun!', snippet: 'Restoran siparişinizi onayladı.', headers: {} }, expected: 'FOOD_DELIVERY' },
  { name: 'Market: Getir Siparişi', email: { from: 'Getir <bilgi@getir.com>', subject: 'Market siparişiniz yola çıktı', snippet: 'Kurye kapınızda!', headers: {} }, expected: 'FOOD_DELIVERY' },
  { name: 'ÇAKIŞMA: Trendyol Yemek -> Alışveriş DEĞİL Yemek & Market!', email: { from: 'Trendyol <siparis@trendyol.com>', subject: 'Trendyol Yemek siparişiniz hazırlanıyor', snippet: 'Afiyet olsun, yemek siparişiniz yolda.', headers: {} }, expected: 'FOOD_DELIVERY' },
  { name: 'Yemek: Migros Hemen', email: { from: 'Migros <bilgi@migroshemen.com>', subject: 'Migros Hemen market siparişiniz alındı', snippet: 'Siparişiniz hazırlanıyor.', headers: {} }, expected: 'FOOD_DELIVERY' },

  // --- SİPARİŞ & ALIŞVERİŞ ---
  { name: 'Alışveriş: Trendyol Sipariş Onayı (henüz kargolanmamış)', email: { from: 'Trendyol <siparis@trendyol.com>', subject: 'Siparişiniz alındı - Sipariş özeti', snippet: 'Sipariş numarası #9812345 onaylandı.', headers: {} }, expected: 'SHOPPING_ORDERS' },
  { name: 'Alışveriş: Hepsiburada İade Onaylandı', email: { from: 'Hepsiburada <siparis@hepsiburada.com>', subject: 'İade talebiniz onaylandı - İade kodu', snippet: 'İade işleminiz tamamlandı.', headers: {} }, expected: 'SHOPPING_ORDERS' },
  { name: 'Alışveriş: Amazon Order Confirmation', email: { from: 'Amazon <auto-confirm@amazon.com>', subject: 'Thank you for your order - Order confirmed', snippet: 'Order confirmation summary.', headers: {} }, expected: 'SHOPPING_ORDERS' },

  // --- SEYAHAT & ULAŞIM ---
  { name: 'Seyahat: THY PNR ve Biniş Kartı', email: { from: 'Turkish Airlines <info@thy.com>', subject: 'Uçuş bilgileri ve elektronik bilet - PNR: TK8X9P', snippet: 'Online check-in açıldı, biniş kartı hazır.', headers: {} }, expected: 'TRAVEL_FLIGHTS' },
  { name: 'Seyahat: Booking.com Otel Rezervasyonu', email: { from: 'Booking.com <noreply@booking.com>', subject: 'Hotel booking reservation confirmed', snippet: 'Check-in details and itinerary.', headers: {} }, expected: 'TRAVEL_FLIGHTS' },
  { name: 'Seyahat: Obilet Otobüs Bileti', email: { from: 'Obilet <bilet@obilet.com>', subject: 'Otobüs biletiniz hazır - PNR: OB9281', snippet: 'Yolculuk özeti aşağıdadır.', headers: {} }, expected: 'TRAVEL_FLIGHTS' },
  { name: 'Seyahat Katman 3 Ek Dosya: .pkpass Wallet Biniş Kartı', email: { from: 'Airline <info@someairline.aero>', subject: 'Your trip tomorrow', snippet: 'Ready for departure', headers: {}, attachments: [{ filename: 'boarding.pkpass', mimeType: 'application/vnd.apple.pkpass' }] }, expected: 'TRAVEL_FLIGHTS' },

  // --- ETKİNLİK & BİLET (YENİ AYRI KATEGORİ!) ---
  { name: 'Etkinlik: Biletix Konser Bileti', email: { from: 'Biletix <bilet@biletix.com>', subject: 'Konser biletiniz hazır - QR bilet', snippet: 'Etkinlik bileti detayları.', headers: {} }, expected: 'EVENTS_TICKETS' },
  { name: 'Etkinlik: Passo Maç Bileti', email: { from: 'Passo <bilgi@passo.com.tr>', subject: 'Maç bileti satın alma - Biletiniz hazır', snippet: 'QR biletiniz hesabınızda.', headers: {} }, expected: 'EVENTS_TICKETS' },
  { name: 'Etkinlik: Luma Konferans RSVP', email: { from: 'Luma <events@lu.ma>', subject: 'You are registered for Rust Istanbul Meetup!', snippet: 'RSVP confirmed - event registration.', headers: {} }, expected: 'EVENTS_TICKETS' },

  // --- DESTEK & TALEP (YENİ KATEGORİ!) ---
  { name: 'Destek: Zendesk Header ile Destek Talebi', email: { from: 'Support <support@birsaas.com>', subject: 'Re: Giriş sorunu hakkında', snippet: 'Talebiniz alındı.', headers: { 'x-zendesk-ticket-id': '44912', 'in-reply-to': '<t@birsaas.com>' } }, expected: 'SUPPORT_TICKETS' },
  { name: 'Destek: Talep Numarası Kalıbı (Ticket #)', email: { from: 'Müşteri Hizmetleri <destek@birfirma.com.tr>', subject: 'Destek talebiniz güncellendi (Talep No: 892145)', snippet: 'Talebiniz çözüldü, değerlendirin.', headers: {} }, expected: 'SUPPORT_TICKETS' },

  // --- KARİYER & İK (AYRI KATEGORİ!) ---
  { name: 'Kariyer: Kariyer.net Mülakat Daveti', email: { from: 'Kariyer.net <kariyer@kariyer.net>', subject: 'Mülakat daveti - İş başvurunuz inceleniyor', snippet: 'İnsan kaynakları ekibi sizinle görüşmek istiyor.', headers: {} }, expected: 'JOBS_CAREER' },
  { name: 'Kariyer: Greenhouse Technical Interview', email: { from: 'Recruiting <no-reply@greenhouse.io>', subject: 'Technical interview invitation - Offer letter next', snippet: 'Thank you for applying, hiring team update.', headers: {} }, expected: 'JOBS_CAREER' },
  { name: 'Kariyer: Maaş Bordrosu', email: { from: 'İK <ik@sirketimiz.com>', subject: 'Aralık 2026 Maaş Bordrosu', snippet: 'Bordro belgeniz ektedir.', headers: {} }, expected: 'JOBS_CAREER' },

  // --- İŞ & TOPLANTI ---
  { name: 'İş: Takvim Daveti (.ics Content-Type)', email: { from: 'Ayşe <ayse@techcorp.com>', subject: 'Invitation: Sprint Planlama @ Salı 10:00', snippet: 'Toplantı daveti', headers: { 'content-type': 'text/calendar; method=REQUEST' } }, expected: 'WORK_MEETINGS' },
  { name: 'İş: .ics Ek Dosyası (Katman 3)', email: { from: 'Emre <emre@ajans.co>', subject: 'Haftalık senkron', snippet: 'Saat 14:00 uygun mu?', headers: {}, attachments: [{ filename: 'invite.ics', mimeType: 'text/calendar' }] }, expected: 'WORK_MEETINGS' },
  { name: 'İş: Jira / Notion Mention', email: { from: 'Linear <notifications@linear.app>', subject: 'Assigned to you: SAB-142 Kernel panic fix', snippet: 'Emre mentioned you in sprint board.', headers: {} }, expected: 'WORK_MEETINGS' },

  // --- YAZILIM & DEV ---
  { name: 'Yazılım: GitHub PR + In-Reply-To BUG #4 FIX (Kişisel OLMAMALI!)', email: { from: 'dependabot[bot] <notifications@github.com>', subject: 'Re: [lo/SabioOS] Pull request #42', snippet: 'Merge commit in repository.', headers: { 'x-github-reason': 'subscribed', 'in-reply-to': '<pr42@github.com>' } }, expected: 'DEV_TECH' },
  { name: 'Yazılım: Vercel Deployment Failed', email: { from: 'Vercel <notifications@vercel.com>', subject: 'Deployment failed for reporay', snippet: 'Build failed on main. View stack trace.', headers: { 'x-vercel-id': 'fra1::123' } }, expected: 'DEV_TECH' },
  { name: 'Yazılım: Cloudflare SSL & DNS', email: { from: 'Cloudflare <noreply@cloudflare.com>', subject: 'SSL certificate and DNS record alert', snippet: 'Monitor is down / downtime alert.', headers: {} }, expected: 'DEV_TECH' },

  // --- BULUT & AI SERVİSLERİ (YENİ KATEGORİ!) ---
  { name: 'AI & Bulut: OpenAI API Quota Uyarısı', email: { from: 'OpenAI <noreply@openai.com>', subject: 'OpenAI API usage approaching quota exceeded', snippet: 'Token limit and rate limit notice for your API key.', headers: {} }, expected: 'AI_CLOUD_TOOLS' },
  { name: 'AI & Bulut: Anthropic Claude API Güncellemesi', email: { from: 'Anthropic <noreply@anthropic.com>', subject: 'Anthropic API model deprecation notice', snippet: 'Fine-tuning and credit balance overview.', headers: {} }, expected: 'AI_CLOUD_TOOLS' },
  { name: 'AI & Bulut: Cursor / HuggingFace', email: { from: 'Hugging Face <noreply@huggingface.co>', subject: 'Your GPU instance usage report', snippet: 'API quota and model deployment.', headers: {} }, expected: 'AI_CLOUD_TOOLS' },

  // --- EĞİTİM & AKADEMİ ---
  { name: 'Eğitim: İTÜ (.edu.tr) Sınav Takvimi', email: { from: 'Öğrenci İşleri <ogrenci@itu.edu.tr>', subject: 'Vize sınavı ve final sınavı takvimi', snippet: 'Ders kaydı ve ödev teslim duyurusu.', headers: {} }, expected: 'EDUCATION' },
  { name: 'ÇAKIŞMA: BTK Akademi (.gov.tr) -> Devlet DEĞİL Eğitim!', email: { from: 'BTK Akademi <bilgi@btkakademi.gov.tr>', subject: 'Sertifikanız hazır - Eğitim duyurusu', snippet: 'Kursunuzda yeni içerik eklendi.', headers: {} }, expected: 'EDUCATION' },
  { name: 'Eğitim: Coursera Grade Posted', email: { from: 'Coursera <no-reply@coursera.org>', subject: 'New grade posted: Assignment due', snippet: 'Certificate of completion available.', headers: {} }, expected: 'EDUCATION' },

  // --- HUKUK & POLİTİKA ---
  { name: 'ÇAKIŞMA: Spotify Privacy Policy -> Oyun DEĞİL Hukuk & Politika!', email: { from: 'Spotify Legal <legal@spotify.com>', subject: 'Updates to our Privacy Policy and Terms of Service', snippet: 'Gizlilik politikamız ve KVKK aydınlatma metni güncellendi.', headers: {} }, expected: 'LEGAL_POLICY' },
  { name: 'Hukuk: KVKK Sözleşme Güncellemesi', email: { from: 'Hukuk <kvkk@birsirket.com.tr>', subject: 'Kullanıcı sözleşmesi ve KVKK aydınlatma metni', snippet: 'Sözleşme güncellemesi hakkında.', headers: {} }, expected: 'LEGAL_POLICY' },

  // --- ABONELİK & ÜYELİK ---
  { name: 'ÇAKIŞMA: Netflix Abonelik Yenileme -> Oyun/Medya DEĞİL Abonelik!', email: { from: 'Netflix <info@netflix.com>', subject: 'Aboneliğiniz yakında yenilenecek - Otomatik yenileme', snippet: 'Plan değişikliği için hesabınızı ziyaret edin.', headers: {} }, expected: 'SUBSCRIPTIONS' },
  { name: 'Abonelik: Free Trial Ending', email: { from: 'SaaS App <hello@someapp.io>', subject: 'Your trial ends in 2 days - Auto-renewal', snippet: 'Subscription will renew automatically.', headers: {} }, expected: 'SUBSCRIPTIONS' },

  // --- HABER & BÜLTEN (BUG #3, #10 DAHİL!) ---
  { name: 'Haber: Substack Çoklu DKIM (BUG #3 FIX)', email: { from: 'Yazar <yazar@kendi-domaini.com>', subject: 'Issue #88: Derin Analiz', snippet: 'Read on the web', headers: { 'list-unsubscribe': '<https://x.com/u>', 'dkim-signature': 'v=1; d=kendi-domaini.com | v=1; d=substack.com' } }, expected: 'NEWS_NEWSLETTER' },
  { name: 'Haber: Anonim ESP ama DisplayName "Haftalık Bülten" (BUG #10 FIX)', email: { from: '"Teknoloji Haftalık Bülten" <mail@em4829.sendgrid.net>', subject: 'Sayı 42 Yayında', snippet: 'Günün özeti burada.', headers: { 'list-unsubscribe': '<https://x.com/u>' } }, expected: 'NEWS_NEWSLETTER' },
  { name: 'Haber: Bilinmeyen domain bülteni Katman 5 Gövde/HTML ile yakalanır', email: { from: 'Editör <merhaba@yeni-bagimsiz.org>', subject: 'Pazar Notları', snippet: 'Bu hafta neler oldu?', headers: {} }, body: { plain: 'Bu hafta dünyada yaşananlar...\n\nTarayıcıda görüntüle | Abonelikten çık', html: '<table><tr><td><table><tr><td><table><tr><td><table><tr><td><table><tr><td><img width="1" height="1" src="https://x.com/o"><a href="https://a.com?utm_source=n&utm_campaign=1">1</a><a href="https://b.com?utm_source=n&utm_campaign=1">2</a></td></tr></table></td></tr></table></td></tr></table></td></tr></table></td></tr></table>' }, expected: 'NEWS_NEWSLETTER' },

  // --- PROMOSYON & İNDİRİM (BUG #11 & #12 DAHİL!) ---
  { name: 'ÇAKIŞMA: Trendyol %70 Kampanya -> Alışveriş DEĞİL Promosyon!', email: { from: 'Trendyol <trendyol-kampanya@trendyol.com>', subject: "Efsane Kasım! %70'e varan fiyatlarla!", snippet: 'Sana özel fırsat, son saatler kaçırma!', headers: { 'list-unsubscribe': '<https://trendyol.com/u>' } }, expected: 'PROMOTIONS' },
  { name: 'ÇAKIŞMA: Garanti %30 Kampanya -> Banka DEĞİL Promosyon!', email: { from: 'Garanti BBVA <kampanya@garantibbva.com.tr>', subject: 'Tüm harcamalarda %30 nakit iade ve süper fırsat!', snippet: 'Son gün kaçırmayın, kupon kodu.', headers: { 'list-unsubscribe': '<https://garanti.com.tr/u>' } }, expected: 'PROMOTIONS' },
  { name: 'Promosyon BUG #11 FIX: HTML-entity encoded snippet (&#39;, &amp;)', email: { from: 'Shop <deals@brand.shop>', subject: 'Weekend drop!', snippet: 'Don&#39;t miss 40% off &amp; limited time offer + free shipping!', headers: { 'list-unsubscribe': '<https://brand.shop/u>' } }, expected: 'PROMOTIONS' },
  { name: 'Promosyon BUG #12 FIX: Standalone "%60\'a varan" Türkçe indirim', email: { from: 'Moda <no.reply@modamarka.com>', subject: "2. ürüne %50 ve %60'e varan fırsat!", snippet: 'Sepette ek indirim seni bekliyor.', headers: { 'list-unsubscribe': '<https://modamarka.com/u>' } }, expected: 'PROMOTIONS' },

  // --- OYUN & MEDYA ---
  { name: 'Oyun: Epic Games Ücretsiz Oyun', email: { from: 'Epic Games <help@epicgames.com>', subject: 'Bu haftanın ücretsiz oyunu kütüphanenize hazır!', snippet: 'Free game + patch notes.', headers: { 'list-unsubscribe': '<https://epicgames.com/u>' } }, expected: 'GAMING_MEDIA' },
  { name: 'Medya: Netflix Yeni Sezon', email: { from: 'Netflix <info@mailer.netflix.com>', subject: 'Yeni sezon yayında! Hemen izle', snippet: 'Yeni bölüm now streaming.', headers: { 'list-unsubscribe': '<https://netflix.com/u>' } }, expected: 'GAMING_MEDIA' },

  // --- SOSYAL & TOPLULUK ---
  { name: 'Sosyal: Instagram Yeni Takipçi', email: { from: 'Instagram <no-reply@mail.instagram.com>', subject: 'emre_dev seni takip etmeye başladı', snippet: 'Yeni takipçi ve gönderini beğendi.', headers: {} }, expected: 'SOCIAL' },
  { name: 'Sosyal: Reddit Reply', email: { from: 'Reddit <noreply@redditmail.com>', subject: 'u/rustacean replied to your comment', snippet: 'See upvote on Reddit.', headers: {} }, expected: 'SOCIAL' },

  // --- KİŞİSEL ---
  { name: 'Kişisel: Daha önce yanıtlanan kişi', email: { from: 'Mert Kaya <mert.kaya@gmail.com>', subject: 'Cumartesi', snippet: 'Kanka akşam görüşelim mi?', headers: {} }, expected: 'PERSONAL' },
  { name: 'Kişisel: Temiz In-Reply-To insan yazışması', email: { from: 'Selin <selin@tasarim.co>', subject: 'Ynt: Taslaklar', snippet: 'Ekte gönderiyorum haberleşelim', headers: { 'in-reply-to': '<m1@gmail.com>' } }, expected: 'PERSONAL' },
  { name: 'Kişisel: Tanımadığımız insandan kısa sade mail (Katman 5)', email: { from: 'Caner <caner@kucukajans.org>', subject: 'Yarınki kahve', snippet: 'Selam', headers: {} }, body: { plain: 'Selam, yarın öğleden sonra 3 gibi müsait misin? Görüşürüz!', html: '<div>Selam, yarın müsait misin?</div>' }, expected: 'PERSONAL' },

  // --- OTOMATİK & SİSTEM ---
  { name: 'Sistem: Bilinmeyen no.reply bot bildirimi (BUG #9 FIX)', email: { from: 'Bot <no.reply@unknown-xyz.io>', subject: 'Heartbeat #9921', snippet: 'Routine check done.', headers: { 'auto-submitted': 'auto-generated' } }, expected: 'SYSTEM_AUTO' },

  // --- TUR 2 ACIMASIZ HATA TARAMA REGRESYONLARI (BUG #16–#23) ---
  {
    name: 'BUG #16 FIX: Yanıtladığımız arkadaş adresi DMARC=fail ile taklit edilirse PHISHING yakalanmalı!',
    email: { from: 'Mert <mert.kaya@gmail.com>', subject: 'Acil para lazım', snippet: 'Hemen gönder', headers: { 'authentication-results': 'mx.google.com; spf=fail; dmarc=fail' } },
    expected: 'PHISHING_SUSPECT'
  },
  {
    name: 'BUG #16 FIX: Yanıtladığımız arkadaştan .exe zararlı eki gelirse PHISHING yakalanmalı!',
    email: { from: 'Mert <mert.kaya@gmail.com>', subject: 'Şuna bak', snippet: 'Fotoğraflar ekte', headers: {}, attachments: [{ filename: 'fotolar.exe', mimeType: 'application/octet-stream' }] },
    expected: 'PHISHING_SUSPECT'
  },
  {
    name: 'BUG #17 FIX: Zero-width (\\u200B) ve soft-hyphen (\\u00AD) phishing gizleme saldırısı engellenmeli!',
    email: { from: 'Garanti BBVA <alert@sahte-g.xyz>', subject: 'Hesa\u200Bbınız askıya al\u00ADındı!', snippet: '24\u00A0saat\n\tiçinde doğrulayın', headers: {} },
    expected: 'PHISHING_SUSPECT'
  },
  {
    name: 'BUG #17 FIX: Akıllı kesme işareti (%70\\u2019e varan) + \\u00A0 nbsp Promosyon yakalanmalı!',
    email: { from: 'Mağaza <no-reply@butik.com>', subject: 'Büyük fırsat! %70\u2019e\u00A0varan fiyatlar', snippet: 'Sepette ek indirim', headers: { 'list-unsubscribe': '<https://butik.com/u>' } },
    expected: 'PROMOTIONS'
  },
  {
    name: 'BUG #18 FIX: Punycode IDN Homograph saldırısı (xn--...) -> PHISHING_SUSPECT!',
    email: { from: 'Destek <alert@xn--garantbbva-x2a.com>', subject: 'Hesabınız bloke edilmiştir', snippet: 'Hemen doğrulama yapmazsanız kapanır', headers: {} },
    expected: 'PHISHING_SUSPECT'
  },
  {
    name: 'BUG #19 FIX: RFC 2047 UTF-8 Base64 kodlu sahte Garanti BBVA başlığı çözülüp PHISHING yakalanmalı!',
    email: { from: '=?UTF-8?B?R2FyYW50aSBCQlZBIEd1dmVubGlr?= <alert@fake-bank.xyz>', subject: '=?UTF-8?Q?Hesab=C4=B1n=C4=B1z_ask=C4=B1ya_al=C4=B1nd=C4=B1?=', snippet: 'Acil doğrulayın', headers: {} },
    expected: 'PHISHING_SUSPECT'
  },
  {
    name: 'BUG #22 FIX: 1 seviye üst alt-domain (mail.gelecegiyazanlar.turkcell.com.tr -> EDUCATION)',
    email: { from: 'Geleceği Yazanlar <bilgi@mail.gelecegiyazanlar.turkcell.com.tr>', subject: 'Yeni eğitim modülü açıldı', snippet: 'Eğitim duyurusu', headers: {} },
    expected: 'EDUCATION'
  },
  {
    name: 'BUG #23 FIX: Daha önce yanıtladığımız üniversite hocasından (.edu.tr) sohbet maili -> PERSONAL!',
    email: { from: 'Prof. Ahmet <prof.ahmet@itu.edu.tr>', subject: 'Yarınki görüşme', snippet: 'Selam, yarın 14:00 müsait misin, odamda görüşelim?', headers: {} },
    expected: 'PERSONAL'
  }
];

console.log('=== 1. SINIFLANDIRMA, ÇAKIŞMA, PHISHING VE REGRESYON TESTLERİ (' + TEST_CASES.length + ' senaryo) ===');
let passed = 0;
let failed = 0;
let earlyExits = 0;

for (const tc of TEST_CASES) {
  let res = MK_ENGINE.classify(tc.email, { repliedContacts, learnedSenders });
  if (res.needsBodyInspection && tc.body) {
    res = MK_ENGINE.refineWithBody(res, tc.body.plain, tc.body.html);
  }
  if (res.earlyExit) earlyExits++;

  const ok = tc.expectedIgnored ? res.ignored === true : (!res.ignored && res.category === tc.expected);
  const layerOk = tc.expectLayer === undefined || res.stoppedAtLayer === tc.expectLayer;

  if (ok && layerOk) {
    passed++;
  } else {
    failed++;
    console.error(`  [HATA] ${tc.name}`);
    console.error(`     Beklenen: ${tc.expectedIgnored ? 'IGNORED' : tc.expected} | Gelen: ${res.ignored ? 'IGNORED' : res.category} (Skor: ${res.score}, L${res.stoppedAtLayer})`);
    console.error(`     Sebepler: ${res.reasons.join(' | ')}`);
  }
}

console.log(`Sonuç: ${passed}/${TEST_CASES.length} BAŞARILI, ${failed} BAŞARISIZ`);
console.log(`Erken Çıkış: ${earlyExits}/${TEST_CASES.length} (%${Math.round((earlyExits / TEST_CASES.length) * 100)})`);
console.log(`Kapasite: ${MK_TAXONOMY.IDS.length} kategori · ${MK_DOMAINS.DOMAIN_COUNT} domain · ${MK_PATTERNS.PATTERN_COUNT} kalıp (${MK_PATTERNS.getAutomaton().nodeCount} Aho-Corasick düğümü)`);

// ============================================================================
// 2. FUZZ / BOZUK GİRDİ DAYANIKLILIK TESTLERİ
// ============================================================================
console.log('\n=== 2. FUZZ & BOZUK GİRDİ DAYANIKLILIK TESTLERİ ===');
let fuzzFailed = 0;
const hugeHtml = '<div>' + '<table><tr><td><a href="https://x.com?utm_source=a">link</a></td></tr></table>'.repeat(2000) + '</div>';
const fuzzInputs = [
  { name: 'Tamamen boş obje', email: {} },
  { name: 'Null alanlar', email: { from: null, to: null, subject: null, snippet: null, headers: null, attachments: null } },
  { name: 'Bozuk From (@ yok)', email: { from: '<<<bozuk adres>>>', subject: 'test', snippet: '', headers: {} } },
  { name: 'Emoji + Unicode bombardımanı', email: { from: '🔥 <test@gmail.com>', subject: '🎉🚀💰 İİİ ŞŞŞ ĞĞĞ ÜÜÜ ÖÖÖ ÇÇÇ', snippet: '&#9999999; &unknown; &amp;', headers: {} } },
  { name: '160 KB dev HTML gövde (Katman 5 dilimleme koruması)', email: { from: 'a@b.org', subject: 'Test', snippet: 'x', headers: {} }, body: { plain: 'A'.repeat(100000) + ' abonelikten çık', html: hugeHtml } }
];

for (const fz of fuzzInputs) {
  try {
    const t0 = performance.now();
    let r = MK_ENGINE.classify(fz.email, {});
    if (fz.body) r = MK_ENGINE.refineWithBody(r, fz.body.plain, fz.body.html);
    const dt = performance.now() - t0;
    const ok = r && typeof r.category === 'string' && dt < 50;
    console.log(`  [${ok ? 'OK' : 'HATA'}] ${fz.name} -> ${r.category} (${dt.toFixed(2)} ms)`);
    if (!ok) fuzzFailed++;
  } catch (err) {
    fuzzFailed++;
    console.error(`  [ÇÖKTÜ] ${fz.name}: ${err.message}`);
  }
}

// ============================================================================
// 3. SIFIR-KAYIPLI KUYRUK, CACHE, SELF-EMAIL, GERİ BİLDİRİM & SHEETS E2E TESTİ
// ============================================================================
console.log('\n=== 3. UÇTAN UCA MOCK APPS SCRIPT (KUYRUK, CACHE, FEEDBACK, SHEETS, OTP TEMİZLİK) ===');

const mockStore = Object.create(null);
const mockCacheStore = Object.create(null);
const mockLabels = [];
const mockTriggers = [];
const mockModifies = [];
const mockSheetRows = [];
const mockSentEmails = [];
let labelsListCalls = 0;

// 7 mesajlık burst oluştur, ama MAX_MESSAGES_PER_RUN = 3 yap -> 3 turda SIFIR KAYIP!
const burstMessages = {};
for (let i = 1; i <= 7; i++) {
  burstMessages['bm' + i] = {
    id: 'bm' + i,
    threadId: 'bt' + i,
    labelIds: ['INBOX', 'UNREAD'],
    snippet: 'Sabah bülteni sayı ' + i,
    payload: {
      headers: [
        { name: 'From', value: 'Aposto <bulten@aposto.com>' },
        { name: 'Subject', value: 'Sabah Bülteni #' + i },
        { name: 'List-Unsubscribe', value: '<https://aposto.com/unsub/' + i + '>' }
      ]
    }
  };
}
let historyServed = false;

const gasSb = createSandbox({
  Session: { getActiveUser: () => ({ getEmail: () => 'ben@gmail.com' }) },
  CacheService: {
    getScriptCache: () => ({
      get: (k) => mockCacheStore[k] || null,
      put: (k, v) => { mockCacheStore[k] = String(v); },
      remove: (k) => { delete mockCacheStore[k]; }
    })
  },
  PropertiesService: {
    getScriptProperties: () => ({
      getProperty: (k) => (k in mockStore ? mockStore[k] : null),
      setProperty: (k, v) => { mockStore[k] = String(v); },
      deleteProperty: (k) => { delete mockStore[k]; }
    })
  },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
  ScriptApp: {
    getProjectTriggers: () => mockTriggers.slice(),
    deleteTrigger: (tr) => { const idx = mockTriggers.indexOf(tr); if (idx !== -1) mockTriggers.splice(idx, 1); },
    newTrigger: (fn) => ({
      timeBased: () => ({
        everyMinutes: (m) => ({ create: () => { const tr = { getHandlerFunction: () => fn, m }; mockTriggers.push(tr); return tr; } }),
        atHour: (h) => ({ everyDays: (d) => ({ create: () => { const tr = { getHandlerFunction: () => fn, h, d }; mockTriggers.push(tr); return tr; } }) })
      })
    })
  },
  SpreadsheetApp: {
    openById: () => ({
      getSheetByName: () => ({
        getLastRow: () => mockSheetRows.length + 1,
        getRange: () => ({ setValues: (rows) => { mockSheetRows.push(...rows); } })
      })
    })
  },
  GmailApp: {
    search: (q) => {
      if (q === 'in:sent') {
        return [{
          getMessages: () => [
            // Gelen mesaj (From != ben@gmail.com -> To'daki ben@gmail.com ÖĞRENİLMEMELİ! BUG #7 FIX)
            { getFrom: () => 'Mert <mert@gmail.com>', getTo: () => 'ben@gmail.com', getCc: () => '' },
            // Kullanıcının gönderdiği mesaj -> sadece mert@gmail.com öğrenilmeli!
            { getFrom: () => 'ben@gmail.com', getTo: () => 'Mert <mert@gmail.com>, ben@gmail.com', getCc: () => '' }
          ]
        }];
      }
      if (q === 'newer_than:7d') {
        // Kullanıcı Aposto bültenini elle "Katman/Yazılım & Dev" etiketine taşımış simülasyonu!
        return [{
          getLabels: () => [{ getName: () => 'Katman/Yazılım & Dev' }],
          getMessages: () => [
            { getFrom: () => 'Aposto <bulten@aposto.com>' },
            { getFrom: () => 'ben@gmail.com' } // Son mesaj kullanıcının kendi yanıtı -> BUG #8 FIX ile atlanmalı!
          ]
        }];
      }
      if (q.indexOf('label:"Katman/Güvenlik & OTP"') !== -1) {
        return [{ markRead: () => {}, moveToArchive: () => {} }];
      }
      return [];
    },
    sendEmail: (to, subj, body) => { mockSentEmails.push({ to, subj, body }); },
    getMessageById: () => ({ getPlainBody: () => '', getBody: () => '' })
  },
  Gmail: {
    Users: {
      getProfile: () => ({ historyId: '50000', emailAddress: 'ben@gmail.com' }),
      Labels: {
        list: () => { labelsListCalls++; return { labels: mockLabels }; },
        create: (payload) => { const o = { id: 'L_' + (mockLabels.length + 1), name: payload.name, color: payload.color }; mockLabels.push(o); return o; }
      },
      History: {
        list: () => {
          if (!historyServed) {
            historyServed = true;
            return {
              historyId: '50099',
              history: [{ messagesAdded: Object.keys(burstMessages).map(id => ({ message: { id } })) }]
            };
          }
          return { historyId: '50099', history: [] };
        }
      },
      Messages: {
        list: () => ({ messages: [] }),
        get: (u, id) => burstMessages[id]
      },
      Threads: {
        modify: (body, u, threadId) => {
          mockModifies.push({ threadId, ...body });
          for (const id of Object.keys(burstMessages)) {
            if (burstMessages[id].threadId === threadId) {
              burstMessages[id].labelIds = burstMessages[id].labelIds.concat(body.addLabelIds || []);
            }
          }
        }
      }
    }
  }
});

gasSb.MK_CONFIG.MAX_MESSAGES_PER_RUN = 3;
gasSb.MK_CONFIG.SHEETS_LOG_SPREADSHEET_ID = 'FAKE_SHEET_123';
gasSb.MK_CONFIG.AUTO_CLEANUP_ENABLED = true;
gasSb.MK_CONFIG.DAILY_DIGEST_ENABLED = true;

gasSb.kurulumYap();           // Kurulum (initial = 0 mail, historyId = 50000)
gasSb.mailleriAyir();         // Tick 1: 7 mail gelir -> 3 işler, 4 kuyrukta!
const queueAfterTick1 = JSON.parse(mockStore.MK_PENDING_QUEUE || '[]').length;
gasSb.mailleriAyir();         // Tick 2: 3 işler, 1 kuyrukta!
gasSb.mailleriAyir();         // Tick 3: 1 işler, kuyruk 0!
const queueAfterTick3 = JSON.parse(mockStore.MK_PENDING_QUEUE || '[]').length;

// Günlük bakım: Geri bildirim öğrenme + OTP temizlik + Günlük özet maili!
gasSb.gunlukBakimYap();
gasSb.durumRaporu();

const learnedMap = JSON.parse(mockStore.MK_LEARNED_SENDERS || '{}');
const contactsArr = JSON.parse(mockStore.MK_REPLIED_CONTACTS || '[]');

// BUG #14 & #15 & Çift Dil (EN/TR) Ek Doğrulamaları
const prevLang = MK_CONFIG.LANGUAGE;
const prevPrefix = MK_CONFIG.LABEL_PREFIX;
MK_CONFIG.LANGUAGE = 'en';
MK_CONFIG.LABEL_PREFIX = 'Katman';
const enLabelPhish = MK_TAXONOMY.getFullLabelName('PHISHING_SUSPECT');
const enReverse = MK_TAXONOMY.getCategoryIdFromLabelName('Layer/News & Newsletters');
MK_CONFIG.LANGUAGE = prevLang;
MK_CONFIG.LABEL_PREFIX = prevPrefix;

// BUG #15 FIX testi: multipart/mixed metadata yanıtından sıfır-gövde alan maskesiyle .exe eki çekme
let fieldsRequested = '';
const mpSb = createSandbox({
  Gmail: {
    Users: {
      Messages: {
        get: (u, id, opts) => {
          fieldsRequested = opts && opts.fields ? opts.fields : '';
          return {
            payload: {
              mimeType: 'multipart/mixed',
              parts: [
                { mimeType: 'text/plain', filename: '' },
                { mimeType: 'application/octet-stream', filename: 'fatura_2026.exe' }
              ]
            }
          };
        }
      }
    }
  }
});
const mpMeta = mpSb.MK_GMAIL.enrichAttachmentsIfNeeded({
  id: 'mp1',
  from: 'Fake <a@bilinmeyen.xyz>',
  subject: 'Faturaniz',
  snippet: '',
  headers: { 'content-type': 'multipart/mixed; boundary="abc"' },
  attachments: []
});
const mpRes = mpSb.MK_ENGINE.classify(mpMeta, {});

// BUG #14 FIX testi: Türkçe 2-bayt karakterlerle UTF-8 bayt ölçümü
const trUtf8Bytes = mpSb.MK_GMAIL.utf8ByteLength('ŞĞÜÖÇİı'); // 7 karakter = 14 UTF-8 bayt!

const e2eChecks = [
  ['27 etiket (1 üst klasör + 26 kategori) oluşturuldu', mockLabels.length === 27],
  ['26 kategori etiketinin tamamı renkli oluşturuldu', mockLabels.filter(l => l.color).length === 26],
  ['2 tetikleyici kuruldu (7/24 ana + günlük bakım)', mockTriggers.length === 2],
  ['BUG #1/#2 FIX: 7 maillik burst 3-3-1 şeklinde SIFIR KAYIPLA işlendi', mockModifies.length === 7 && queueAfterTick1 === 4 && queueAfterTick3 === 0],
  ['BUG #6 FIX: Etiket önbelleği çalıştı (Labels.list sadece 1 kez çağrıldı!)', labelsListCalls === 1],
  ['BUG #7 FIX: Sent öğrenmesinde kendi adresimiz (ben@gmail.com) hariç tutuldu', contactsArr.includes('mert@gmail.com') && !contactsArr.includes('ben@gmail.com')],
  ['BUG #8 FIX + Feedback: Kullanıcının son yanıtı atlandı ve Aposto -> DEV_TECH öğrenildi', learnedMap['bulten@aposto.com'] === 'DEV_TECH'],
  ['BUG #14 FIX: UTF-8 bayt ölçümü Türkçe 2-bayt karakterleri doğru sayıyor (7 harf = 14 bayt)', trUtf8Bytes === 14],
  ['BUG #15 FIX: Gmail API multipart/mixed ek dosyası sıfır-gövde alan maskesiyle çekilip PHISHING yakalandı', fieldsRequested.includes('parts(filename,mimeType') && mpRes.category === 'PHISHING_SUSPECT'],
  ['Çift Dil (EN): LANGUAGE="en" iken "Layer/Phishing Suspect" ve ters eşleme doğru çalışıyor', enLabelPhish === 'Layer/Phishing Suspect' && enReverse === 'NEWS_NEWSLETTER'],
  ['Google Sheets denetim tablosuna 7 satır + Unsubscribe URL yazıldı', mockSheetRows.length === 7 && mockSheetRows[0][9].includes('aposto.com/unsub')],
  ['Günlük özet maili kendine gönderildi', mockSentEmails.length === 1 && mockSentEmails[0].to === 'ben@gmail.com']
];

let e2eFailed = 0;
for (const [desc, cond] of e2eChecks) {
  console.log(`  [${cond ? 'OK' : 'HATA'}] ${desc}`);
  if (!cond) e2eFailed++;
}

// ============================================================================
// 4. HIZ ÖLÇÜMÜ (20.000 MAİL BENCHMARK — 26 KATEGORİ, 8 KATMAN, SIFIR AI!)
// ============================================================================
console.log('\n=== 4. HIZ ÖLÇÜMÜ (20.000 MAİL — 26 KATEGORİ, 8 KATMAN, SIFIR AI) ===');
const benchSamples = TEST_CASES.filter(t => !t.expectedIgnored).map(t => t.email);
const TOTAL_RUNS = 20000;

for (let i = 0; i < 300; i++) {
  MK_ENGINE.classify(benchSamples[i % benchSamples.length], { repliedContacts, learnedSenders });
}

const tStart = performance.now();
for (let i = 0; i < TOTAL_RUNS; i++) {
  MK_ENGINE.classify(benchSamples[i % benchSamples.length], { repliedContacts, learnedSenders });
}
const elapsedMs = performance.now() - tStart;
const avgUs = (elapsedMs * 1000) / TOTAL_RUNS;
const perSec = Math.round(TOTAL_RUNS / (elapsedMs / 1000));

console.log(`Toplam süre  : ${elapsedMs.toFixed(1)} ms (${TOTAL_RUNS} mail)`);
console.log(`Mail başına  : ${avgUs.toFixed(1)} mikrosaniye (${(avgUs / 1000).toFixed(4)} ms)`);
console.log(`İşlem hızı   : ${perSec.toLocaleString('tr-TR')} mail / saniye`);

if (failed > 0 || fuzzFailed > 0 || e2eFailed > 0) {
  process.exit(1);
}
