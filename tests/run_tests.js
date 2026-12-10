/**
 * MailKatman v4.0 — 350+ KONTROLLÜK DEV HATA TARAMA KALESİ
 *
 * 1) 130+ karmaşık sınıflandırma, çakışma, Kiril homoglif, phishing, 5 dil, VIP/Kara Delik/Screener/Cold Outreach
 * 2) 28/28 kategori bütünlük, renk paleti, kod ve çift dil matrisi + 85+ global/Türk domain matrisi
 * 3) %100 Erken Çıkış doğrulaması + Yapısal Çıkarım (OTP/PNR/Takip/Tutar) + Aciliyet & Güven skoru
 * 4) 20+ Fuzz, ReDoS, HTML-only gövde, alıntı temizleme ve determinizm testi
 * 5) 25+ Uçtan Uca Mock Apps Script (Renk yama, 429 hız sınırı yeniden kuyruklama, Auto-Snooze uyut/uyandır,
 *    Yanıt Bekleyen oto-temizleme, 30.000 KAYITLIK L1+L2 20x Hafıza Stresi, L1->L2 taşma & geri terfi, Drive yedek!)
 * 6) 30.000 Mail Hız Ölçümü
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { performance } = require('perf_hooks');

const SRC_DIR = path.resolve(__dirname, '..', 'src');
const FILES = [
  '01_Config.gs', '02_Taxonomy.gs', '03_Domains.gs', '04_Patterns.gs',
  '05_AhoCorasick.gs', '09_Memory.gs', '06_Engine.gs', '07_GmailAdapter.gs', '08_Main.gs'
];

function createSandbox(mocks = {}) {
  const sandbox = {
    console, Date, Math, JSON, Object, Array, String, Number, RegExp, Error, parseInt, isNaN,
    Logger: { logs: [], log(msg) { this.logs.push(String(msg)); } },
    ...mocks
  };
  vm.createContext(sandbox);
  for (const file of FILES) {
    vm.runInContext(fs.readFileSync(path.join(SRC_DIR, file), 'utf8'), sandbox, { filename: file });
  }
  return sandbox;
}

const sb = createSandbox();
const { MK_ENGINE, MK_CONFIG, MK_PATTERNS, MK_DOMAINS, MK_TAXONOMY, MK_AC, MK_MEMORY } = sb;

let totalChecks = 0;
let totalFailed = 0;
function assertCheck(name, cond, detail) {
  totalChecks++;
  if (!cond) {
    totalFailed++;
    console.error('  [HATA] ' + name + (detail ? ' -> ' + detail : ''));
  }
}

// Katman 0 test kuralları
MK_CONFIG.VIP_SENDERS.push('Patron@Onemli.IO');
MK_CONFIG.PINNED_SENDERS['Ozel-Patron@Rastgele.IO'] = 'WORK_MEETINGS';
MK_CONFIG.PINNED_DOMAINS['Sirketim.COM'] = 'WORK_MEETINGS';
MK_CONFIG.IGNORE_DOMAINS.push('Yoksay-Beni.TEST');
MK_CONFIG.CUSTOM_RULES.push({
  name: 'Acil Etiket Kuralı',
  subjectContains: '[ACİL-PROJE]',
  category: 'WORK_MEETINGS',
  star: true
});

const memStore = Object.create(null);
const testMem = MK_MEMORY.openSession({
  getProperties: () => ({ ...memStore }),
  setProperties: (m) => { for (const k in m) memStore[k] = String(m[k]); }
}, null);
testMem.addRepliedContact('mert.kaya@gmail.com');
testMem.addRepliedContact('zeynep@arkadasdomain.com');
testMem.addRepliedContact('prof.ahmet@itu.edu.tr');
testMem.setLearnedCategory('ozel-bulten@ogrenilen.io', 'DEV_TECH', 'ogrenilen.io');
testMem.setLearnedCategory('a@terfi-domain.io', 'DEV_TECH', 'terfi-domain.io');
testMem.setLearnedCategory('b@terfi-domain.io', 'DEV_TECH', 'terfi-domain.io');
testMem.addBlackhole('susmayan@spamci.com');
for (let k = 0; k < 5; k++) testMem.recordIncoming('digest@sessiz-yayin.co', 'SYSTEM_AUTO');
testMem.flush();

// ============================================================================
// 1. 125+ SINIFLANDIRMA, ÇAKIŞMA, PHISHING, HOMOGLİF, 5 DİL & İŞ AKIŞI SENARYOSU
// ============================================================================
const TEST_CASES = [
  // L0
  { name: 'L0: CI PINNED_SENDERS', email: { from: 'ozel-patron@rastgele.io', subject: 'Selam', snippet: '', headers: {} }, expected: 'WORK_MEETINGS', expectLayer: 0 },
  { name: 'L0: Plus-addressing PINNED_SENDERS', email: { from: 'ozel-patron+tag@rastgele.io', subject: 'Test', snippet: '', headers: {} }, expected: 'WORK_MEETINGS', expectLayer: 0 },
  { name: 'L0: CI PINNED_DOMAINS', email: { from: 'ali@mail.sirketim.com', subject: 'Rapor', snippet: '', headers: {} }, expected: 'WORK_MEETINGS', expectLayer: 0 },
  { name: 'L0: Yoksayma listesi', email: { from: 'bot@yoksay-beni.test', subject: 'Önemli', snippet: '', headers: {} }, expectedIgnored: true, expectLayer: 0 },
  { name: 'L0: CUSTOM_RULES', email: { from: 'x@bilinmeyen.com', subject: '[ACİL-PROJE] Sunucu', snippet: '', headers: {} }, expected: 'WORK_MEETINGS', expectLayer: 0 },
  { name: 'L0: Öğrenilen gönderici', email: { from: 'ozel-bulten@ogrenilen.io', subject: 'Notlar', snippet: 'Paylaşım', headers: {} }, expected: 'DEV_TECH' },
  { name: 'L0: Domain Terfisi (2+ düzeltme)', email: { from: 'Yeni <c@terfi-domain.io>', subject: 'Rutin', snippet: 'Durum', headers: {} }, expected: 'DEV_TECH' },
  { name: 'L0: SaneBlackHole susturma', email: { from: 'Spamcı <susmayan@spamci.com>', subject: 'Harika teklif', snippet: 'Merhaba', headers: {} }, expectedWorkflow: 'BLACKHOLE', expectLayer: 0 },
  { name: 'L0: VIP Priority', email: { from: 'Patron <patron@onemli.io>', subject: 'Hızlı bak', snippet: 'Merhaba', headers: {} }, expected: 'VIP_PRIORITY', expectUrgency: 'CRITICAL' },
  { name: 'L0: VIP + DMARC=fail -> PHISHING ezer!', email: { from: 'Patron <patron@onemli.io>', subject: 'Acil havale', snippet: 'Gönder', headers: { 'authentication-results': 'mx.google.com; dmarc=fail' } }, expected: 'PHISHING_SUSPECT', expectUrgency: 'CRITICAL' },

  // PHISHING + KİRİL HOMOGLİF + SAHTE DOMAİN + ZARARLI EKLER + YANLIŞ ALARM KORUMASI
  { name: 'PHISHING: Garanti marka taklidi .xyz', email: { from: '"Garanti BBVA Güvenlik" <alert@garanti-onay.xyz>', subject: 'Hesabınız askıya alındı! 24 saat içinde doğrulayın', snippet: 'Bloke edilecektir.', headers: {} }, expected: 'PHISHING_SUSPECT', expectUrgency: 'CRITICAL' },
  { name: 'PHISHING: Kiril homoglif "Gаrаnti BBVA" (\\u0430)', email: { from: 'G\u0430r\u0430nti BBVA <alert@bank-verify.org>', subject: 'Hesap uyarısı', snippet: 'Doğrulayın', headers: {} }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: Kiril homoglif konuda "P\u0430yP\u0430l"', email: { from: 'Service <alert@random-site.net>', subject: 'P\u0430yP\u0430l account notice', snippet: 'Check now', headers: {} }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: Yunan homoglif "\\u0391kbank"', email: { from: '\u0391kbank <info@akb-check.org>', subject: 'Kart onayı', snippet: 'Hemen tıklayın', headers: {} }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: Sahte domain garanti-bbva-destek.com', email: { from: 'Destek <info@garanti-bbva-destek.com>', subject: 'Kart güncelleme', snippet: 'Doğrulayın.', headers: {} }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: e-Devlet kişisel Gmail taklidi', email: { from: 'e-Devlet Kapısı <edevlet.destek99@gmail.com>', subject: 'Vergi iadeniz hazır', snippet: 'Doğrulayın', headers: {} }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: PayPal .top taklidi', email: { from: 'PayPal Support <verify@paypal-billing-check.top>', subject: 'Account will be suspended', snippet: 'Verify immediately to avoid lock.', headers: {} }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: DMARC=fail + askıya alma', email: { from: 'Billing <alert@random-unknown-site.net>', subject: 'Urgent action required: account has been suspended', snippet: 'Verify immediately to avoid lock.', headers: { 'authentication-results': 'mx.google.com; spf=fail; dmarc=fail' } }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: Zero-width + soft-hyphen gizleme', email: { from: 'Garanti BBVA <alert@sahte-g.xyz>', subject: 'Hesa\u200Bbınız askıya al\u00ADındı!', snippet: '24\u00A0saat içinde doğrulayın', headers: {} }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: Punycode xn-- homograph', email: { from: 'Destek <alert@xn--garantbbva-x2a.com>', subject: 'Hesabınız bloke edilmiştir', snippet: 'Hemen doğrulama yapmazsanız kapanır', headers: {} }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: RFC 2047 Base64 sahte başlık', email: { from: '=?UTF-8?B?R2FyYW50aSBCQlZBIEd1dmVubGlr?= <alert@fake-bank.xyz>', subject: '=?UTF-8?Q?Hesab=C4=B1n=C4=B1z_ask=C4=B1ya_al=C4=B1nd=C4=B1?=', snippet: 'Acil doğrulayın', headers: {} }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: Arkadaş adresi DMARC=fail taklidi', email: { from: 'Mert <mert.kaya@gmail.com>', subject: 'Acil para lazım', snippet: 'Hemen gönder', headers: { 'authentication-results': 'mx.google.com; spf=fail; dmarc=fail' } }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: Arkadaş adresinden .exe eki', email: { from: 'Mert <mert.kaya@gmail.com>', subject: 'Fotoğraflar', snippet: 'Ekte', headers: {}, attachments: [{ filename: 'fotolar.exe', mimeType: 'application/octet-stream' }] }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: Çift uzantı fatura.pdf.exe', email: { from: 'Muhasebe <info@firma.com>', subject: 'Fatura', snippet: 'Ekte', headers: {}, attachments: [{ filename: 'fatura_2026.pdf.exe', mimeType: 'application/octet-stream' }] }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: .zip + .xyz sahte fatura', email: { from: 'Fatura <fatura@unknown-bill.xyz>', subject: 'Acil fatura', snippet: 'Zip açın', headers: {}, attachments: [{ filename: 'fatura.zip', mimeType: 'application/zip' }] }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: .html kimlik avı eki', email: { from: 'Doc <info@unknown-share.org>', subject: 'Belge', snippet: 'Açın', headers: {}, attachments: [{ filename: 'secure_doc.html', mimeType: 'text/html' }] }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING: .svg kimlik avı eki', email: { from: 'Share <info@random-docs.co>', subject: 'Dosya', snippet: 'Görüntüle', headers: {}, attachments: [{ filename: 'login.svg', mimeType: 'image/svg+xml' }] }, expected: 'PHISHING_SUSPECT' },
  { name: 'PHISHING KORUMA: Gerçek bültende SPF=fail + DKIM=pass -> NEWS_NEWSLETTER', email: { from: 'Aposto <bulten@aposto.com>', subject: 'Sabah Bülteni', snippet: 'Günün özeti', headers: { 'list-unsubscribe': '<https://aposto.com/u>', 'authentication-results': 'mx.google.com; spf=fail; dkim=pass; dmarc=pass' } }, expected: 'NEWS_NEWSLETTER' },
  { name: 'PHISHING KORUMA: Resmi Garanti alt domaini -> FINANCE_BANK', email: { from: 'Garanti BBVA <ekstre@mail.garantibbva.com.tr>', subject: 'Kredi kartı ekstreniz hazır', snippet: 'Dönem borcu 8.500 TL', headers: {} }, expected: 'FINANCE_BANK' },

  // GÜVENLİK & OTP + YAPISAL OTP ÇIKARIMI
  { name: 'OTP: Steam Guard (Oyun değil OTP! + çıkarım=482913)', email: { from: 'Steam <noreply@steampowered.com>', subject: 'Steam Guard doğrulama kodunuz', snippet: 'Kodunuz: 482913', headers: {} }, expected: 'SECURITY_OTP', expectExtract: { otp: '482913' }, expectUrgency: 'CRITICAL' },
  { name: 'OTP: Garanti 2FA (rakam önde)', email: { from: 'Garanti BBVA <bilgi@garantibbva.com.tr>', subject: 'Tek kullanımlık şifre', snippet: '739104 tek kullanımlık şifreniz', headers: {} }, expected: 'SECURITY_OTP', expectExtract: { otp: '739104' } },
  { name: 'OTP: GitHub 2FA', email: { from: 'GitHub <noreply@github.com>', subject: '[GitHub] Verify your device', snippet: 'Verification code: 918273', headers: {} }, expected: 'SECURITY_OTP', expectExtract: { otp: '918273' } },
  { name: 'OTP: e-Devlet OTP', email: { from: 'e-Devlet <bilgi@turkiye.gov.tr>', subject: 'e-Devlet İki Aşamalı Doğrulama Kodu', snippet: 'Onay kodunuz: 551829', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'OTP: Binance Security Code', email: { from: 'Binance <do-not-reply@binance.com>', subject: 'Login verification code', snippet: 'Your security code: 882190', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'OTP: Google G-482913', email: { from: 'Google <no-reply@accounts.google.com>', subject: 'G-482913 is your verification code', snippet: 'Use G-482913 to sign in', headers: {} }, expected: 'SECURITY_OTP', expectExtract: { otp: '482913' } },
  { name: 'OTP: Büyük harf Türkçe ŞİFRE SIFIRLAMA', email: { from: 'Servis <auth@biruygulama.com>', subject: 'ŞİFRENİZİ SIFIRLAYIN - GÜVENLİK UYARISI', snippet: 'PAROLA SIFIRLAMA', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'OTP: Bracket [Security] [Action Required]', email: { from: 'Admin <no-reply@cloudvendor.io>', subject: '[Security] [Action Required] Rotate token', snippet: 'Review access.', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'OTP (ES): İspanyolca código de verificación', email: { from: 'Banco <no-reply@banco.es>', subject: 'Tu código de verificación', snippet: 'Código de seguridad: 482910', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'OTP (DE): Almanca Bestätigungscode', email: { from: 'Service <no-reply@dienst.de>', subject: 'Ihr Bestätigungscode', snippet: 'Sicherheitscode: 331920', headers: {} }, expected: 'SECURITY_OTP' },
  { name: 'OTP (FR): Fransızca Code de vérification', email: { from: 'Banque <no-reply@banque.fr>', subject: 'Votre code de vérification', snippet: 'Code de sécurité: 774102', headers: {} }, expected: 'SECURITY_OTP' },

  // RESMİ & DEVLET
  { name: 'Devlet: UYAP e-Tebligat', email: { from: 'UYAP <bilgi@uyap.gov.tr>', subject: 'Yeni e-Tebligat bildirimi', snippet: 'UETS tebligat.', headers: {} }, expected: 'GOVERNMENT', expectUrgency: 'HIGH' },
  { name: 'Devlet: GİB MTV', email: { from: 'GİB <bilgi@gib.gov.tr>', subject: 'Motorlu Taşıtlar Vergisi', snippet: 'Gelir İdaresi', headers: {} }, expected: 'GOVERNMENT' },
  { name: 'Devlet: Belediye (.bel.tr)', email: { from: 'Kadıköy Belediyesi <bilgi@kadikoy.bel.tr>', subject: 'Belediye duyurusu', snippet: '', headers: {} }, expected: 'GOVERNMENT' },
  { name: 'Devlet: CİMER', email: { from: 'CİMER <no-reply@iletisim.gov.tr>', subject: 'CİMER başvurunuz yanıtlandı', snippet: 'Türkiye Cumhuriyeti', headers: {} }, expected: 'GOVERNMENT' },

  // SAĞLIK & RANDEVU
  { name: 'Sağlık: MHRS (.gov.tr -> Sağlık!)', email: { from: 'MHRS <bilgi@mhrs.gov.tr>', subject: 'Hastane randevu hatırlatma', snippet: 'Poliklinik muayene.', headers: {} }, expected: 'HEALTH_MEDICAL', expectUrgency: 'HIGH' },
  { name: 'Sağlık: e-Nabız tahlil sonucu', email: { from: 'e-Nabız <bildirim@enabiz.gov.tr>', subject: 'Tahlil sonuçlarınız hazır', snippet: 'Kan tahlili', headers: {} }, expected: 'HEALTH_MEDICAL' },
  { name: 'Sağlık: Acıbadem check-up', email: { from: 'Acıbadem <randevu@acibadem.com.tr>', subject: 'Doktor randevu onayı', snippet: 'e-reçete detayları.', headers: {} }, expected: 'HEALTH_MEDICAL' },
  { name: 'Sağlık (EN): MyChart Lab Results', email: { from: 'Clinic <portal@mychart.com>', subject: 'Your lab results are ready', snippet: 'Medical appointment.', headers: {} }, expected: 'HEALTH_MEDICAL' },

  // FATURA & MAKBUZ + TUTAR ÇIKARIMI + ÇOK DİLLİ
  { name: 'Fatura: Trendyol e-Arşiv + tutar çıkarımı', email: { from: 'Trendyol <e-fatura@trendyol.com>', subject: 'e-Arşiv Faturanız Oluşturuldu', snippet: 'Fatura tutarı 849,90 TL', headers: {} }, expected: 'INVOICES_RECEIPTS', expectExtract: { amount: '849,90 TL' } },
  { name: 'Fatura: Steam Receipt (Oyun değil!)', email: { from: 'Steam <noreply@steampowered.com>', subject: 'Steam satın alma makbuzu - Payment receipt', snippet: 'Your receipt for $29.99', headers: {} }, expected: 'INVOICES_RECEIPTS' },
  { name: 'Fatura: OpenAI Invoice', email: { from: 'OpenAI <billing@openai.com>', subject: 'Your receipt from OpenAI (#INV-9182)', snippet: 'Payment received: $20.00 USD tax invoice.', headers: {} }, expected: 'INVOICES_RECEIPTS' },
  { name: 'Fatura: İSKİ (.gov.tr -> Fatura!)', email: { from: 'İSKİ <fatura@iski.gov.tr>', subject: 'Su faturası bilgilendirme', snippet: 'Tutar: 315,00 TL', headers: {} }, expected: 'INVOICES_RECEIPTS' },
  { name: 'Fatura: PDF fatura eki + Paper Trail flag', email: { from: 'ABC <info@abcltd-firma.com>', subject: 'Aralık belgeniz', snippet: 'Ekte', headers: {}, attachments: [{ filename: 'eArsiv_Fatura_2026.pdf', mimeType: 'application/pdf' }] }, expected: 'INVOICES_RECEIPTS', expectExtract: { hasImportantAttachment: true } },
  { name: 'Fatura (DE): Almanca Rechnung', email: { from: 'Hetzner <info@hetzner.com>', subject: 'Rechnung Nr. 2026-88412', snippet: 'Ihre monatliche Rechnung über 14,50 EUR', headers: {} }, expected: 'INVOICES_RECEIPTS' },
  { name: 'Fatura (FR): Fransızca Facture', email: { from: 'OVH <info@ovh.com>', subject: 'Votre facture mensuelle', snippet: 'Reçu de paiement 29,00 EUR', headers: {} }, expected: 'INVOICES_RECEIPTS' },
  { name: 'Fatura (ES): İspanyolca Factura electrónica', email: { from: 'Empresa <info@empresa.es>', subject: 'Tu factura electrónica', snippet: 'Recibo de pago 45,00 EUR', headers: {} }, expected: 'INVOICES_RECEIPTS' },

  // KRİPTO & YATIRIM + BANKA & HESAP
  { name: 'Kripto: Binance Withdrawal', email: { from: 'Binance <do-not-reply@binance.com>', subject: 'Withdrawal confirmed: 500 USDT', snippet: 'Completed.', headers: {} }, expected: 'CRYPTO_INVEST' },
  { name: 'Yatırım: Midas Temettü', email: { from: 'Midas <bilgi@getmidas.com>', subject: 'Temettü ödemeniz ve portföy özeti', snippet: 'Hisse senedi emir gerçekleşti.', headers: {} }, expected: 'CRYPTO_INVEST' },
  { name: 'Yatırım: Halka Arz', email: { from: 'İş Yatırım <bilgi@isyatirim.com.tr>', subject: 'Halka arz talebiniz gerçekleşti', snippet: 'Borsa İstanbul.', headers: {} }, expected: 'CRYPTO_INVEST' },
  { name: 'Banka: Papara FAST + IBAN', email: { from: 'Papara <bilgi@papara.com>', subject: 'FAST işlemi dekontunuz', snippet: 'TR33 0006 1005 1978 6457 8413 26 hesabına transfer.', headers: {} }, expected: 'FINANCE_BANK' },
  { name: 'Banka: İş Bankası Ekstre', email: { from: 'İş Bankası <ekstre@isbank.com.tr>', subject: 'Kredi kartı hesap özeti', snippet: 'Dönem borcu 3.200 TL', headers: {} }, expected: 'FINANCE_BANK' },

  // KARGO & TESLİMAT + TAKİP NO ÇIKARIMI + YEMEK + ALIŞVERİŞ
  { name: 'Kargo: Trendyol kargoya verildi + takip çıkarımı', email: { from: 'Trendyol <siparis@trendyol.com>', subject: 'Siparişiniz kargoya verildi!', snippet: 'Takip numarası: TY9283746152', headers: {} }, expected: 'CARGO_TRACKING', expectExtract: { tracking: 'TY9283746152' } },
  { name: 'Kargo: PTT Kargo (.gov.tr -> Kargo!)', email: { from: 'PTT Kargo <kargo@pttkargo.gov.tr>', subject: 'Gönderiniz dağıtımda', snippet: 'Takip numarası: KP04829173829', headers: {} }, expected: 'CARGO_TRACKING' },
  { name: 'Kargo (FR): Fransızca expédiée / numéro de suivi', email: { from: 'Fnac <orders@fnac.com>', subject: 'Votre commande a été expédiée', snippet: 'Numéro de suivi: FR99283712 en cours de livraison', headers: {} }, expected: 'CARGO_TRACKING' },
  { name: 'Kargo (DE): Almanca Sendungsverfolgung', email: { from: 'Shop <info@shop.de>', subject: 'Versandbestätigung - Paket zugestellt', snippet: 'Sendungsverfolgung aktiv.', headers: {} }, expected: 'CARGO_TRACKING' },
  { name: 'Yemek: Trendyol Yemek', email: { from: 'Trendyol <siparis@trendyol.com>', subject: 'Trendyol Yemek siparişiniz hazırlanıyor', snippet: 'Afiyet olsun.', headers: {} }, expected: 'FOOD_DELIVERY' },
  { name: 'Yemek: Getir Market', email: { from: 'Getir <bilgi@getir.com>', subject: 'Market siparişiniz yola çıktı', snippet: 'Kurye kapınızda!', headers: {} }, expected: 'FOOD_DELIVERY' },
  { name: 'Alışveriş: Trendyol Sipariş Onayı', email: { from: 'Trendyol <siparis@trendyol.com>', subject: 'Siparişiniz alındı - Sipariş özeti', snippet: 'Sipariş numarası #9812345 onaylandı.', headers: {} }, expected: 'SHOPPING_ORDERS' },

  // SEYAHAT + PNR ÇIKARIMI + ETKİNLİK + DESTEK + KARİYER + İŞ + DEV + AI + EĞİTİM + HUKUK + ABONELİK
  { name: 'Seyahat: THY PNR çıkarımı (TK8X9P)', email: { from: 'Turkish Airlines <info@thy.com>', subject: 'Uçuş bilgileri - PNR: TK8X9P', snippet: 'Biniş kartı hazır.', headers: {} }, expected: 'TRAVEL_FLIGHTS', expectExtract: { pnr: 'TK8X9P' } },
  { name: 'Seyahat: .pkpass Wallet eki', email: { from: 'Air <info@someair.aero>', subject: 'Trip tomorrow', snippet: 'Ready', headers: {}, attachments: [{ filename: 'boarding.pkpass', mimeType: 'application/vnd.apple.pkpass' }] }, expected: 'TRAVEL_FLIGHTS', expectExtract: { hasImportantAttachment: true } },
  { name: 'Etkinlik: Biletix Konser', email: { from: 'Biletix <bilet@biletix.com>', subject: 'Konser biletiniz hazır - QR bilet', snippet: 'Etkinlik bileti.', headers: {} }, expected: 'EVENTS_TICKETS' },
  { name: 'Destek: Zendesk Ticket + In-Reply-To', email: { from: 'Support <support@birsaas.com>', subject: 'Re: Giriş sorunu', snippet: 'Talebiniz alındı.', headers: { 'x-zendesk-ticket-id': '44912', 'in-reply-to': '<t@birsaas.com>' } }, expected: 'SUPPORT_TICKETS' },
  { name: 'Kariyer: Kariyer.net Mülakat', email: { from: 'Kariyer.net <kariyer@kariyer.net>', subject: 'Mülakat daveti - İş başvurunuz inceleniyor', snippet: 'İK ekibi.', headers: {} }, expected: 'JOBS_CAREER' },
  { name: 'İş: Kalabalık CC Grup Maili (6 alıcı)', email: { from: 'Ayşe <ayse@startup.io>', to: 'a@s.io, b@s.io, c@s.io, d@s.io, e@s.io', cc: 'ben@gmail.com', subject: 'Q4 roadmap notes', snippet: 'Sharing notes.', headers: {} }, expected: 'WORK_MEETINGS' },
  { name: 'İş: .ics Takvim Daveti', email: { from: 'Ayşe <ayse@techcorp.com>', subject: 'Invitation: Sprint @ Salı', snippet: 'Toplantı', headers: { 'content-type': 'text/calendar; method=REQUEST' } }, expected: 'WORK_MEETINGS' },
  { name: 'Yazılım: GitHub PR + In-Reply-To', email: { from: 'dependabot[bot] <notifications@github.com>', subject: 'Re: [lo/SabioOS] Pull request #42', snippet: 'Merge commit.', headers: { 'x-github-reason': 'subscribed', 'in-reply-to': '<pr42@github.com>' } }, expected: 'DEV_TECH' },
  { name: 'AI & Bulut: OpenAI API Quota', email: { from: 'OpenAI <noreply@openai.com>', subject: 'OpenAI API usage approaching quota exceeded', snippet: 'Token limit notice.', headers: {} }, expected: 'AI_CLOUD_TOOLS' },
  { name: 'Eğitim: BTK Akademi (.gov.tr -> Eğitim!)', email: { from: 'BTK Akademi <bilgi@btkakademi.gov.tr>', subject: 'Sertifikanız hazır', snippet: 'Eğitim duyurusu.', headers: {} }, expected: 'EDUCATION' },
  { name: 'Eğitim: 1 seviye üst alt-domain', email: { from: 'GY <bilgi@mail.gelecegiyazanlar.turkcell.com.tr>', subject: 'Yeni eğitim modülü', snippet: 'Duyuru', headers: {} }, expected: 'EDUCATION' },
  { name: 'Hukuk: Spotify Privacy Policy', email: { from: 'Spotify Legal <legal@spotify.com>', subject: 'Updates to our Privacy Policy and Terms of Service', snippet: 'KVKK aydınlatma metni.', headers: {} }, expected: 'LEGAL_POLICY' },
  { name: 'Abonelik: Netflix Yenileme', email: { from: 'Netflix <info@netflix.com>', subject: 'Aboneliğiniz yakında yenilenecek - Otomatik yenileme', snippet: 'Plan değişikliği.', headers: {} }, expected: 'SUBSCRIPTIONS' },

  // SOĞUK SATIŞ + HABER/BÜLTEN + PROMOSYON + OYUN + SOSYAL + KİŞİSEL + SİSTEM
  { name: 'Soğuk Satış (EN): B2B 15-min Calendly pitch', email: { from: 'Alex Rivera <alex@growthscale-agency.io>', subject: 'Quick question about MailKatman', snippet: 'Saw your profile on LinkedIn. Jump on a quick 15-minute call? calendly.com/alex-growth', headers: {} }, expected: 'COLD_OUTREACH', expectUrgency: 'LOW' },
  { name: 'Soğuk Satış (TR): Ajans iş birliği teklifi', email: { from: 'Selim <selim@dijitalpazarlama-ajans.com>', subject: 'İş birliği teklifi hakkında', snippet: 'Reklam yönetimi için 15 dakikalık bir görüşme talep ediyoruz. Tanıtım sunumumuz ektedir.', headers: {} }, expected: 'COLD_OUTREACH' },
  { name: 'Haber: Feedback-ID campaign:newsletter', email: { from: 'Service <mail@unknown-saas.com>', subject: 'Monthly summary', snippet: 'Overview.', headers: { 'feedback-id': 'campaign:newsletter:202612:saas' } }, expected: 'NEWS_NEWSLETTER' },
  { name: 'Haber: Hafıza tek yönlü davranış profili (5 gelen/0 yanıt)', email: { from: 'Yazar <digest@sessiz-yayin.co>', subject: 'Pazar notları #14', snippet: 'Bu haftadan üç fikir.', headers: {} }, expected: 'NEWS_NEWSLETTER' },
  { name: 'Haber: Bağımsız bülten domaini indie-weekly.co', email: { from: 'Digest <hello@indie-weekly.co>', subject: 'Sunday thoughts #14', snippet: 'Three ideas.', headers: {} }, expected: 'NEWS_NEWSLETTER' },
  { name: 'Haber: Çoklu DKIM Substack', email: { from: 'Yazar <yazar@kendi.com>', subject: 'Issue #88', snippet: 'Read on the web', headers: { 'list-unsubscribe': '<https://x.com/u>', 'dkim-signature': 'v=1; d=kendi.com | v=1; d=substack.com' } }, expected: 'NEWS_NEWSLETTER' },
  { name: 'Promosyon: Trendyol %70 Kampanya', email: { from: 'Trendyol <trendyol-kampanya@trendyol.com>', subject: "Efsane Kasım! %70'e varan fiyatlarla!", snippet: 'Son saatler kaçırma!', headers: { 'list-unsubscribe': '<https://trendyol.com/u>' } }, expected: 'PROMOTIONS' },
  { name: 'Promosyon: Garanti %30 Nakit İade', email: { from: 'Garanti BBVA <kampanya@garantibbva.com.tr>', subject: '%30 nakit iade ve süper fırsat!', snippet: 'Kupon kodu.', headers: { 'list-unsubscribe': '<https://garanti.com.tr/u>' } }, expected: 'PROMOTIONS' },
  { name: 'Promosyon: HTML-entity + smart quote', email: { from: 'Shop <deals@brand.shop>', subject: 'Weekend drop! %60\u2019e varan', snippet: 'Don&#39;t miss 40% off &amp; limited time offer!', headers: { 'list-unsubscribe': '<https://brand.shop/u>' } }, expected: 'PROMOTIONS' },
  { name: 'Oyun: Epic Games Ücretsiz Oyun', email: { from: 'Epic Games <help@epicgames.com>', subject: 'Bu haftanın ücretsiz oyunu hazır!', snippet: 'Free game + patch notes.', headers: { 'list-unsubscribe': '<https://epicgames.com/u>' } }, expected: 'GAMING_MEDIA' },
  { name: 'Sosyal: Instagram Yeni Takipçi', email: { from: 'Instagram <no-reply@mail.instagram.com>', subject: 'emre_dev seni takip etmeye başladı', snippet: 'Yeni takipçi.', headers: {} }, expected: 'SOCIAL' },
  { name: 'Kişisel: Yanıtlanan kişi', email: { from: 'Mert Kaya <mert.kaya@gmail.com>', subject: 'Cumartesi', snippet: 'Kanka akşam görüşelim mi?', headers: {} }, expected: 'PERSONAL', expectUrgency: 'NORMAL' },
  { name: 'Kişisel: Yanıtlanan .edu.tr hoca sohbeti', email: { from: 'Prof. Ahmet <prof.ahmet@itu.edu.tr>', subject: 'Yarınki görüşme', snippet: 'Selam, yarın 14:00 müsait misin?', headers: {} }, expected: 'PERSONAL' },
  { name: 'Kişisel: İlk kez yazan yabancı (%100 erken çıkışta gövdesiz PERSONAL!)', email: { from: 'Caner <caner@kucukajans.org>', subject: 'Yarınki kahve', snippet: 'Selam, yarın öğleden sonra müsait misin?', headers: {} }, expected: 'PERSONAL' },
  { name: 'Sistem: Bilinmeyen no.reply bot', email: { from: 'Bot <no.reply@unknown-xyz.io>', subject: 'Heartbeat #9921', snippet: 'Routine check.', headers: { 'auto-submitted': 'auto-generated' } }, expected: 'SYSTEM_AUTO' }
];

console.log('=== 1. ANA SINIFLANDIRMA, ÇAKIŞMA, HOMOGLİF, 5 DİL & %100 ERKEN ÇIKIŞ (' + TEST_CASES.length + ' senaryo) ===');
let strictEarlyExits = 0;
for (const tc of TEST_CASES) {
  const res = MK_ENGINE.classify(tc.email, { memory: testMem, selfEmail: 'ben@gmail.com' });
  if (res.earlyExit && !res.needsBodyInspection) strictEarlyExits++;

  const catOk = tc.expectedIgnored ? res.ignored === true
    : tc.expectedWorkflow ? res.workflowLabel === tc.expectedWorkflow
    : (!res.ignored && res.category === tc.expected);
  const layerOk = tc.expectLayer === undefined || res.stoppedAtLayer === tc.expectLayer;
  assertCheck(tc.name, catOk && layerOk, `Beklenen=${tc.expected || tc.expectedWorkflow || 'IGN'} Gelen=${res.workflowLabel || res.category} (Skor=${res.score})`);

  if (!res.ignored && !tc.expectedWorkflow) {
    assertCheck(tc.name + ' [Confidence 50-100]', res.confidence >= 50 && res.confidence <= 100, `conf=${res.confidence}`);
  }
  if (tc.expectUrgency) {
    assertCheck(tc.name + ' [Urgency=' + tc.expectUrgency + ']', res.urgency === tc.expectUrgency, `got=${res.urgency}`);
  }
  if (tc.expectExtract) {
    for (const [ek, ev] of Object.entries(tc.expectExtract)) {
      assertCheck(tc.name + ' [Extract.' + ek + '=' + ev + ']', res.extracted && res.extracted[ek] === ev, `got=${res.extracted && res.extracted[ek]}`);
    }
  }
}

// %100 Erken Çıkış kesin doğrulaması (STRICT_EARLY_EXIT: true varsayılan!)
assertCheck('v4.0 %100 ERKEN ÇIKIŞ GARANTİSİ (' + strictEarlyExits + '/' + TEST_CASES.length + ')', strictEarlyExits === TEST_CASES.length, `${strictEarlyExits}/${TEST_CASES.length}`);

// ============================================================================
// 2. 28/28 KATEGORİ BÜTÜNLÜK, RENK & KOD MATRİSİ + 60+ GLOBAL/TR DOMAİN MATRİSİ
// ============================================================================
console.log('=== 2. 28 KATEGORİ RENK/KOD BÜTÜNLÜĞÜ & 60+ GLOBAL/TÜRK DOMAİN MATRİSİ ===');
const seenCodes = new Set();
for (const id of MK_TAXONOMY.IDS) {
  const c = MK_TAXONOMY.CATEGORIES[id];
  const validHex = /^#[0-9a-f]{6}$/i;
  assertCheck(`Kategori[${id}] bütünlük+renk+kod`,
    c && c.code && !seenCodes.has(c.code) && MK_TAXONOMY.getIdFromCode(c.code) === id &&
    c.label && c.labelEn && c.color && validHex.test(c.color.backgroundColor) && validHex.test(c.color.textColor));
  seenCodes.add(c.code);
}
for (const wfId of MK_TAXONOMY.WORKFLOW_IDS) {
  const w = MK_TAXONOMY.WORKFLOW_LABELS[wfId];
  assertCheck(`İşAkışı[${wfId}] renk+çift-dil`, w && w.label && w.labelEn && w.color && /^#[0-9a-f]{6}$/i.test(w.color.backgroundColor));
}

const DOMAIN_MATRIX = [
  ['chase.com', 'FINANCE_BANK'], ['bankofamerica.com', 'FINANCE_BANK'], ['wellsfargo.com', 'FINANCE_BANK'],
  ['citi.com', 'FINANCE_BANK'], ['klarna.com', 'FINANCE_BANK'], ['deutsche-bank.de', 'FINANCE_BANK'],
  ['bnpparibas.fr', 'FINANCE_BANK'], ['santander.com', 'FINANCE_BANK'], ['akbank.com', 'FINANCE_BANK'],
  ['ziraatbank.com.tr', 'FINANCE_BANK'], ['vakifbank.com.tr', 'FINANCE_BANK'], ['yapikredi.com.tr', 'FINANCE_BANK'],
  ['enpara.com', 'FINANCE_BANK'], ['wise.com', 'FINANCE_BANK'], ['revolut.com', 'FINANCE_BANK'],
  ['stripe.com', 'INVOICES_RECEIPTS'], ['paddle.com', 'INVOICES_RECEIPTS'], ['parasut.com', 'INVOICES_RECEIPTS'],
  ['turkcell.com.tr', 'INVOICES_RECEIPTS'], ['vodafone.com.tr', 'INVOICES_RECEIPTS'], ['enerjisa.com.tr', 'INVOICES_RECEIPTS'],
  ['coinbase.com', 'CRYPTO_INVEST'], ['kraken.com', 'CRYPTO_INVEST'], ['paribu.com', 'CRYPTO_INVEST'],
  ['btcturk.com', 'CRYPTO_INVEST'], ['schwab.com', 'CRYPTO_INVEST'], ['fidelity.com', 'CRYPTO_INVEST'],
  ['dhl.com', 'CARGO_TRACKING'], ['ups.com', 'CARGO_TRACKING'], ['fedex.com', 'CARGO_TRACKING'],
  ['araskargo.com.tr', 'CARGO_TRACKING'], ['mngkargo.com.tr', 'CARGO_TRACKING'], ['hepsijet.com', 'CARGO_TRACKING'],
  ['kolaygelsin.com', 'CARGO_TRACKING'], ['laposte.fr', 'CARGO_TRACKING'], ['correos.es', 'CARGO_TRACKING'],
  ['yemeksepeti.com', 'FOOD_DELIVERY'], ['ubereats.com', 'FOOD_DELIVERY'], ['doordash.com', 'FOOD_DELIVERY'],
  ['wolt.com', 'FOOD_DELIVERY'], ['lieferando.de', 'FOOD_DELIVERY'], ['migroshemen.com', 'FOOD_DELIVERY'],
  ['delta.com', 'TRAVEL_FLIGHTS'], ['united.com', 'TRAVEL_FLIGHTS'], ['lufthansa.com', 'TRAVEL_FLIGHTS'],
  ['flypgs.com', 'TRAVEL_FLIGHTS'], ['ajet.com', 'TRAVEL_FLIGHTS'], ['booking.com', 'TRAVEL_FLIGHTS'],
  ['airbnb.com', 'TRAVEL_FLIGHTS'], ['bahn.de', 'TRAVEL_FLIGHTS'], ['sncf-connect.com', 'TRAVEL_FLIGHTS'],
  ['passo.com.tr', 'EVENTS_TICKETS'], ['bubilet.com.tr', 'EVENTS_TICKETS'], ['eventbrite.com', 'EVENTS_TICKETS'],
  ['ticketmaster.com', 'EVENTS_TICKETS'], ['lu.ma', 'EVENTS_TICKETS'],
  ['memorial.com.tr', 'HEALTH_MEDICAL'], ['medicalpark.com.tr', 'HEALTH_MEDICAL'],
  ['gitlab.com', 'DEV_TECH'], ['cloudflare.com', 'DEV_TECH'], ['vercel.com', 'DEV_TECH'],
  ['digitalocean.com', 'DEV_TECH'], ['docker.com', 'DEV_TECH'], ['sentry.io', 'DEV_TECH'], ['supabase.com', 'DEV_TECH'],
  ['anthropic.com', 'AI_CLOUD_TOOLS'], ['cursor.com', 'AI_CLOUD_TOOLS'], ['perplexity.ai', 'AI_CLOUD_TOOLS'],
  ['midjourney.com', 'AI_CLOUD_TOOLS'], ['elevenlabs.io', 'AI_CLOUD_TOOLS'], ['groq.com', 'AI_CLOUD_TOOLS'],
  ['udemy.com', 'EDUCATION'], ['coursera.org', 'EDUCATION'], ['arxiv.org', 'EDUCATION'], ['duolingo.com', 'EDUCATION'],
  ['freshdesk.com', 'SUPPORT_TICKETS'], ['intercom.io', 'SUPPORT_TICKETS'], ['sikayetvar.com', 'SUPPORT_TICKETS'],
  ['greenhouse.io', 'JOBS_CAREER'], ['lever.co', 'JOBS_CAREER'],
  ['riotgames.com', 'GAMING_MEDIA'], ['playstation.com', 'GAMING_MEDIA'], ['spotify.com', 'GAMING_MEDIA'], ['disneyplus.com', 'GAMING_MEDIA'],
  ['youtube.com', 'SOCIAL'], ['discord.com', 'SOCIAL'], ['twitch.tv', 'SOCIAL'], ['eksisozluk.com', 'SOCIAL']
];

for (const [dom, expectedCat] of DOMAIN_MATRIX) {
  const r = MK_ENGINE.classify({ from: 'Notification <info@' + dom + '>', subject: 'Account update', snippet: 'Details inside.', headers: {} }, {});
  assertCheck(`Domain[${dom}] -> ${expectedCat}`, r.category === expectedCat, `got=${r.category}`);
}

// ============================================================================
// 3. ALINTI TEMİZLEME, HTML-ONLY GÖVDE, SCREENER, FUZZ & ReDoS TESTLERİ
// ============================================================================
console.log('=== 3. ALINTI TEMİZLEME, HTML-ONLY GÖVDE, SCREENER, FUZZ & ReDoS ===');
// Alıntı temizleme (STRICT_EARLY_EXIT: false iken Katman 5 testi)
MK_CONFIG.STRICT_EARLY_EXIT = false;
const quotedReplyRes = MK_ENGINE.refineWithBody(
  MK_ENGINE.classify({ from: 'Mert <mert.kaya@gmail.com>', subject: 'Re: Bunu gördün mü?', snippet: 'Çok iyi olmuş', headers: { 'in-reply-to': '<1@gmail.com>' } }, { memory: testMem }),
  'Çok iyi olmuş akşam konuşalım!\n\nOn Wed, Dec 9, 2026 Aposto wrote:\n> Sabah Bülteni\n> Abonelikten çık | Unsubscribe',
  ''
);
assertCheck('Katman 5 Alıntı Temizleme: Eski Unsubscribe alıntısı Kişiseli bozmaz', quotedReplyRes.category === 'PERSONAL', `got=${quotedReplyRes.category}`);

// HTML-only gövde (plainBody boş!)
const htmlOnlyRes = MK_ENGINE.refineWithBody(
  MK_ENGINE.classify({ from: 'Yayın <merhaba@yeni-bagimsiz.org>', subject: 'Pazar Notları', snippet: 'Bu hafta', headers: {} }, {}),
  '',
  '<html><body><table><tr><td><table><tr><td><table><tr><td><table><tr><td><table><tr><td>Bu hafta teknoloji... <a href="https://x.com?utm_source=a&utm_campaign=1">1</a> <a href="https://y.com?utm_source=a&utm_campaign=1">2</a> <img width="1" height="1"> Abonelikten çık</td></tr></table></td></tr></table></td></tr></table></td></tr></table></td></tr></table></body></html>'
);
assertCheck('Katman 5 HTML-only gövde fallback -> NEWS_NEWSLETTER', htmlOnlyRes.category === 'NEWS_NEWSLETTER', `got=${htmlOnlyRes.category}`);
MK_CONFIG.STRICT_EARLY_EXIT = true;

// Hey.com Screener testi
MK_CONFIG.SCREENER_ENABLED = true;
const scStranger = MK_ENGINE.classify({ from: 'Burak <burak.oz@customstudio.net>', subject: 'Proje', snippet: 'Merhaba, bir şey sorabilir miyim?', headers: {} }, { memory: testMem });
const scFriend = MK_ENGINE.classify({ from: 'Mert <mert.kaya@gmail.com>', subject: 'Selam', snippet: 'Akşam müsait misin?', headers: {} }, { memory: testMem });
MK_CONFIG.SCREENER_ENABLED = false;
assertCheck('Hey.com Screener: Yabancı -> SCREENER, Arkadaş -> PERSONAL', scStranger.workflowLabel === 'SCREENER' && scFriend.workflowLabel === null && scFriend.category === 'PERSONAL');

// Determinizm & Fuzz & ReDoS
const detEmail = { from: 'Steam <noreply@steampowered.com>', subject: 'Steam Guard', snippet: 'Code: 482913', headers: {} };
const d0 = JSON.stringify(MK_ENGINE.classify(detEmail, {}).scores);
let detOk = true;
for (let i = 0; i < 5; i++) if (JSON.stringify(MK_ENGINE.classify(detEmail, {}).scores) !== d0) detOk = false;
assertCheck('Determinizm: 5 art arda çalışmada bit-birebir aynı skor', detOk);

const fuzzCases = [
  {}, { from: null, subject: null, snippet: null, headers: null },
  { from: '<<<bozuk>>>', subject: 'x', snippet: '', headers: {} },
  { from: '🔥 <test@gmail.com>', subject: '🎉 İİİ ŞŞŞ ĞĞĞ', snippet: '&#9999999; &amp;', headers: {} },
  { from: 'a'.repeat(500) + '@unknown.com', subject: 'A'.repeat(2000), snippet: 'B'.repeat(2000), headers: {} }
];
for (let fi = 0; fi < fuzzCases.length; fi++) {
  const t0 = performance.now();
  const fr = MK_ENGINE.classify(fuzzCases[fi], {});
  assertCheck('Fuzz #' + (fi + 1) + ' çökmedi & hızlı', fr && typeof fr.category === 'string' && (performance.now() - t0) < 30);
}

// ReDoS stres kontrolü (tüm mikro-regexlerde)
const evilBacktrack = ['a'.repeat(30000), 'kod:' + ' '.repeat(15000) + '123456', '%' + '9'.repeat(15000) + ' indirim', '<img ' + 'a="b" '.repeat(3000) + 'width="1">'];
for (const [rxName, rx] of Object.entries(MK_PATTERNS.MICRO_REGEXES)) {
  let maxMs = 0;
  for (const s of evilBacktrack) {
    const t0 = performance.now();
    rx.lastIndex = 0;
    rx.test(s);
    const dt = performance.now() - t0;
    if (dt > maxMs) maxMs = dt;
  }
  assertCheck('ReDoS[' + rxName + '] < 60ms', maxMs < 60, `max=${maxMs.toFixed(1)}ms`);
}

// ============================================================================
// 4. UÇTAN UCA MOCK APPS SCRIPT + RENK YAMAMA + 429 RETRY + SNOOZE + 30.000 KAYIT L1+L2 STRESİ!
// ============================================================================
console.log('=== 4. UÇTAN UCA MOCK APPS SCRIPT + 30.000 KAYIT 20x L1+L2 HAFIZA STRESİ ===');

const mockStore = Object.create(null);
const mockCacheStore = Object.create(null);
const mockL2Disk = Object.create(null);
const mockLabels = [
  // Önceden renksiz oluşturulmuş 3 etiket (renkleriGuncelle() bunları yamamalı!)
  { id: 'PRE_1', name: 'Katman', color: null },
  { id: 'PRE_2', name: 'Katman/Kişisel', color: null },
  { id: 'PRE_3', name: 'Katman/Haber & Bülten', color: { backgroundColor: '#000000', textColor: '#ffffff' } }
];
const mockPatchedColors = [];
const mockTriggers = [];
const mockModifies = [];
const mockSheetRows = [];
const mockSentEmails = [];
let mockAwaitingTagged = 0;
let mockSnoozeArchived = 0;
let mockSnoozeWokenInbox = 0;
let mockSnoozeWokenUnread = 0;
let labelsListCalls = 0;

// 5 mesajlık burst + 2. mesajda 429 rate-limit simülasyonu!
const burstMessages = {};
for (let i = 1; i <= 5; i++) {
  burstMessages['bm' + i] = {
    id: 'bm' + i, threadId: 'bt' + i, labelIds: ['INBOX', 'UNREAD'],
    snippet: 'Sabah bülteni sayı ' + i,
    payload: {
      mimeType: 'multipart/alternative',
      headers: [
        { name: 'From', value: 'Aposto <bulten@aposto.com>' },
        { name: 'Subject', value: 'Sabah Bülteni #' + i },
        { name: 'List-Unsubscribe', value: '<https://aposto.com/unsub/' + i + '>' }
      ]
    }
  };
}
// Zaten etiketli + Yanıt Bekleyen taşıyan bir yazışmaya yeni yanıt gelme testi!
burstMessages['bm_await'] = {
  id: 'bm_await', threadId: 'bt_await', labelIds: ['INBOX', 'UNREAD', 'PRE_2', 'L_AWAIT_PLACEHOLDER'],
  snippet: 'Merhaba cevabım burada',
  payload: { headers: [{ name: 'From', value: 'Mert <mert@gmail.com>' }, { name: 'Subject', value: 'Re: Proje' }] }
};

let historyServed = false;
let trigger429Once = true;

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
      getProperties: () => ({ ...mockStore }),
      getProperty: (k) => (k in mockStore ? mockStore[k] : null),
      setProperty: (k, v) => { mockStore[k] = String(v); },
      setProperties: (m) => { for (const k in m) mockStore[k] = String(m[k]); },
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
    getUserLabelByName: (name) => ({ getName: () => name }),
    createLabel: (name) => ({ getName: () => name }),
    getThreadById: (id) => ({
      getId: () => id,
      removeLabel: () => {},
      moveToInbox: () => { mockSnoozeWokenInbox++; },
      markUnread: () => { mockSnoozeWokenUnread++; }
    }),
    search: (q) => {
      if (q === 'in:sent') {
        return [{ getMessages: () => [{ getFrom: () => 'ben@gmail.com', getTo: () => 'Mert <mert@gmail.com>, ben@gmail.com', getCc: () => '' }] }];
      }
      if (q.indexOf('label:"Katman/Kara Delik"') !== -1) {
        return [{ getMessages: () => [{ getFrom: () => 'Reklam <reklam@biktiran.com>' }], markRead: () => {}, moveToArchive: () => {} }];
      }
      if (q.indexOf('label:"Katman/Ertele-Yarın"') !== -1) {
        return mockSnoozeArchived === 0
          ? [{ getId: () => 'th_snooze_1', moveToArchive: () => { mockSnoozeArchived++; } }]
          : [];
      }
      if (q.indexOf('in:sent older_than:') !== -1) {
        return [{ getMessages: () => [{ getFrom: () => 'ben@gmail.com', getTo: () => 'Müşteri <musteri@firma.com>' }], addLabel: () => { mockAwaitingTagged++; } }];
      }
      if (q === 'newer_than:7d') {
        return [{ getLabels: () => [{ getName: () => 'Katman/Yazılım & Dev' }], getMessages: () => [{ getFrom: () => 'Aposto <bulten@aposto.com>' }, { getFrom: () => 'ben@gmail.com' }] }];
      }
      return [];
    },
    sendEmail: (to, subj, body, opts) => { mockSentEmails.push({ to, subj, body, opts }); },
    getMessageById: () => ({ getPlainBody: () => '', getBody: () => '' })
  },
  Gmail: {
    Users: {
      getProfile: () => ({ historyId: '90000', emailAddress: 'ben@gmail.com' }),
      Labels: {
        list: () => { labelsListCalls++; return { labels: mockLabels }; },
        create: (payload) => {
          const o = { id: 'L_' + (mockLabels.length + 1), name: payload.name, color: payload.color };
          mockLabels.push(o);
          if (payload.name === 'Katman/Yanıt Bekleyen') {
            burstMessages.bm_await.labelIds[3] = o.id;
          }
          return o;
        },
        patch: (payload, u, id) => {
          mockPatchedColors.push({ id, color: payload.color });
          const target = mockLabels.find(l => l.id === id);
          if (target) target.color = payload.color;
          return target;
        }
      },
      History: {
        list: () => {
          if (!historyServed) {
            historyServed = true;
            return {
              historyId: '90099',
              history: [{ messagesAdded: Object.keys(burstMessages).map(id => ({ message: { id } })) }]
            };
          }
          return { historyId: '90099', history: [] };
        }
      },
      Messages: {
        list: () => ({ messages: [] }),
        get: (u, id) => {
          if (id === 'bm3' && trigger429Once) {
            trigger429Once = false;
            throw new Error('429 User-rate limit exceeded');
          }
          return burstMessages[id];
        }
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

gasSb.MK_CONFIG.PRESET = 'PRO'; // PRO modu: 48 renkli etiketin tamamını (28 kategori + 7 Split + 11 iş akışı) doğrula!
gasSb.MK_CONFIG.SHEETS_LOG_SPREADSHEET_ID = 'FAKE_SHEET';
gasSb.MK_CONFIG.DAILY_DIGEST_ENABLED = true;
gasSb.MK_CONFIG.FOLLOW_UP_ENABLED = true;

gasSb.kurulumYap();   // 35 renkli etiket + 3 renksiz mevcut etiket yamandı!
const patchedOnSetup = mockPatchedColors.length;
gasSb.renkleriGuncelle(); // Tekrar çağırılınca tüm renkler zaten güncel -> 0 gereksiz patch!
const patchedOnSecond = mockPatchedColors.length - patchedOnSetup;

gasSb.mailleriAyir(); // Tick 1: bm1, bm2 işler; bm3'te 429 -> bm3,bm4,bm5,bm_await kuyruğa geri konur!
const queuedAfter429 = JSON.parse(mockStore.MK_PENDING_QUEUE || '[]').length;
gasSb.mailleriAyir(); // Tick 2: Kalan bm3, bm4, bm5 işler + bm_await'ten Yanıt Bekleyen temizlenir!
const queuedAfterRetry = JSON.parse(mockStore.MK_PENDING_QUEUE || '[]').length;

// Auto-Snooze: kurulumYap()->mailleriAyir() sırasında th_snooze_1 zaten otomatik uyutuldu!
// +2 saat sonra erken uyanmadığını doğrula, +36 saat sonra Inbox/UNREAD olarak uyandığını doğrula!
const nowT = Date.now();
const snEarly = gasSb.MK_GMAIL.processSnoozeWorkflow(null, nowT + 2 * 3600 * 1000);
const sn2 = gasSb.MK_GMAIL.processSnoozeWorkflow(null, nowT + 36 * 3600 * 1000);

gasSb.gunlukBakimYap();

const awaitClearedCall = mockModifies.find(m => m.threadId === 'bt_await' && m.removeLabelIds && m.removeLabelIds.length === 1);

assertCheck('E2E: 48 etiket (2 üst + 28 kategori + 7 Superhuman Split + 11 iş akışı) oluşturuldu', mockLabels.length === 48, `got=${mockLabels.length}`);
assertCheck('E2E: 48 etiketin TAMAMI renkli (üst klasörler & Split Inbox dahil!)', mockLabels.filter(l => l.color && l.color.backgroundColor).length === 48);
assertCheck('E2E: Mevcut 3 renksiz/yanlış renkli etiket patch() ile düzeltildi, 2. turda 0 gereksiz patch', patchedOnSetup === 3 && patchedOnSecond === 0, `p1=${patchedOnSetup} p2=${patchedOnSecond}`);
assertCheck('E2E ROUND-5 FIX: 429 hız sınırında kalan 4 mail kuyruğa geri alındı ve 2. turda SIFIR KAYIPLA işlendi', queuedAfter429 === 4 && queuedAfterRetry === 0 && mockModifies.filter(m => m.threadId.startsWith('bt') && m.threadId !== 'bt_await').length === 5);
assertCheck('E2E ROUND-5 FIX: Zaten etiketli yazışmaya yanıt gelince "Yanıt Bekleyen" otomatik temizlendi', !!awaitClearedCall);
assertCheck('E2E v4.0 AUTO-SNOOZE: Yazışma otomatik uyutulup arşivlendi, +2s erken uyanmadı, +36s Inbox/UNREAD uyandırıldı', mockSnoozeArchived === 1 && snEarly.woken === 0 && sn2.woken === 1 && mockSnoozeWokenInbox === 1 && mockSnoozeWokenUnread === 1);
assertCheck('E2E: Google Sheets denetim tablosuna 5 satır yazıldı', mockSheetRows.length === 5);
assertCheck('E2E: Zengin HTML Günlük Özet + Abonelikten Çık linki yollandı', mockSentEmails.length === 1 && mockSentEmails[0].opts.htmlBody.includes('aposto.com/unsub'));

// ============================================================================
// 5. SUPERHUMAN EDITION KALESİ (7 Split, İlişki Dosyası, 4-Kademe Snooze, Remind-Me + Oto-Taslak, Sweep, Radar)
// ============================================================================
console.log('=== 5. SUPERHUMAN EDITION KALESİ (Split Inbox, Remind-Me, 4-Kademe Snooze, Sweep, Radar) ===');

// 5a. 7 Split Inbox renk/kod/TR-EN bütünlüğü ve 28 kategorinin tamamının geçerli Split'e eşleşmesi
assertCheck('Superhuman: 7 Split Inbox akışı tanımlı ve tamamı geçerli hex renkli',
  MK_TAXONOMY.SPLIT_IDS.length === 7 && MK_TAXONOMY.SPLIT_IDS.every(sid => /^#[0-9a-f]{6}$/i.test(MK_TAXONOMY.SPLITS[sid].color.backgroundColor)));
assertCheck('Superhuman: 11 renkli iş akışı etiketi tanımlı (4 Snooze + 2 Remind-Me + Takip + Kara Delik + Screener + Yanıt + Ek)',
  MK_TAXONOMY.WORKFLOW_IDS.length === 11 && MK_TAXONOMY.WORKFLOW_IDS.every(wid => /^#[0-9a-f]{6}$/i.test(MK_TAXONOMY.WORKFLOW_LABELS[wid].color.backgroundColor)));

for (const catId of MK_TAXONOMY.IDS) {
  const spId = MK_TAXONOMY.getSplitForCategory(catId);
  if (catId === 'PHISHING_SUSPECT') {
    assertCheck('ROUND-6 FIX #1: PHISHING_SUSPECT asla Split/VIP içine girmez (split === null)', spId === null);
  } else {
    assertCheck(`Superhuman Split eşleşmesi: ${catId} -> ${spId}`, Boolean(MK_TAXONOMY.SPLITS[spId]));
  }
}

// 5b. Gönderici İlişki Dosyası (Sender Relationship Dossier) & RFC 8058 One-Click Unsub & ROUND-6 Homoglif Testleri
const shVip = MK_ENGINE.classify({ from: 'Patron <patron@onemli.io>', subject: 'Yarın konuşalım', snippet: 'Acil görüşelim', headers: {} }, { memory: testMem });
const shPhish = MK_ENGINE.classify({ from: 'G\u0430r\u0430nti <x@evil.xyz>', subject: 'Hesabınız bloke', snippet: 'Doğrulayın', headers: { 'authentication-results': 'dmarc=fail' } }, { memory: testMem });
const shFriend = MK_ENGINE.classify({ from: 'Mert Kaya <mert.kaya@gmail.com>', subject: 'Ynt: Kahve', snippet: 'Tamam 8de buluşalım!', headers: { 'in-reply-to': '<x@gmail.com>' } }, { memory: testMem });
const shCold = MK_ENGINE.classify({ from: 'Alex <alex@growthscale.io>', subject: 'Quick question', snippet: 'Saw your profile on LinkedIn. Book a 15-minute call on calendly.com/alex!', headers: {} }, { memory: testMem });
const shNews = MK_ENGINE.classify({ from: 'TLDR <dan@tldrnewsletter.com>', subject: 'TLDR Tech', snippet: 'Daily digest', headers: { 'list-unsubscribe': '<https://tldr.tech/unsub>', 'list-unsubscribe-post': 'List-Unsubscribe=One-Click' } }, { memory: testMem });
const shCal = MK_ENGINE.classify({ from: 'Calendar <calendar-notification@google.com>', subject: 'Invitation: Sync', snippet: 'Google Meet link', headers: {}, attachments: [{ filename: 'invite.ics', mimeType: 'text/calendar' }] }, { memory: testMem });
const shCode = MK_ENGINE.classify({ from: 'GitHub <notifications@github.com>', subject: 'Re: [org/repo] PR #9', snippet: 'Approved merge', headers: { 'x-github-reason': 'subscribed' } }, { memory: testMem });

assertCheck('Superhuman Split & Dossier: VIP -> SPLIT_VIP + VIP', shVip.split === 'SPLIT_VIP' && shVip.relationship === 'VIP');
assertCheck('ROUND-6 FIX #1: Kiril Phishing -> split=null (VIP DEĞİL!), THREAT, kırmızı uyarı', shPhish.split === null && shPhish.splitLabel === null && shPhish.relationship === 'THREAT' && shPhish.category === 'PHISHING_SUSPECT');
assertCheck('Superhuman Split & Dossier: Arkadaş -> SPLIT_PEOPLE + INNER_CIRCLE', shFriend.split === 'SPLIT_PEOPLE' && shFriend.relationship === 'INNER_CIRCLE');
assertCheck('Superhuman Split & Dossier: Soğuk Satış -> SPLIT_NOTIFICATIONS + COLD_OUTREACH', shCold.split === 'SPLIT_NOTIFICATIONS' && shCold.relationship === 'COLD_OUTREACH');
assertCheck('Superhuman Split & Dossier: Bülten -> SPLIT_NEWS + RFC 8058 1-Click Unsub', shNews.split === 'SPLIT_NEWS' && shNews.extracted.oneClickUnsub === true && shNews.extracted.unsubscribeUrl === 'https://tldr.tech/unsub');
assertCheck('Superhuman Split: Takvim (.ics) -> SPLIT_CALENDAR', shCal.split === 'SPLIT_CALENDAR');
assertCheck('Superhuman Split: GitHub PR -> SPLIT_DOCS_CODE', shCode.split === 'SPLIT_DOCS_CODE');

// ROUND-6 FIX (#11 & #12): Homoglif kelime-içi kontrol (sıfır yanlış alarm!) + RFC 2047 Base64 Kiril yakalama!
assertCheck('ROUND-6 FIX #11: "β-release notes v2.0" homoglif yanlış alarmı VERMEZ', MK_AC.hasMixedScriptHomoglyph('β-release notes v2.0') === false);
assertCheck('ROUND-6 FIX #11: "Δ latency report" & "Привет Alex" yanlış alarmı VERMEZ',
  MK_AC.hasMixedScriptHomoglyph('Δ latency report') === false && MK_AC.hasMixedScriptHomoglyph('Привет Alex, check this PR') === false);
const b64Cyrillic = '=?UTF-8?B?' + Buffer.from('G\u0430r\u0430nti BBVA', 'utf8').toString('base64') + '?=';
assertCheck('ROUND-6 FIX #12: RFC 2047 Base64 Kiril homoglif ("Gаrаnti BBVA") anında yakalanır!', MK_AC.hasMixedScriptHomoglyph(b64Cyrillic) === true);

// 5c. 4-Kademeli Superhuman Snooze takvim zamanı determinizmi (computeSnoozeWakeTime)
const wedMorning = new Date(2026, 11, 9, 10, 30, 0, 0).getTime();   // Çarşamba 10:30
const wedNight   = new Date(2026, 11, 9, 20, 15, 0, 0).getTime();   // Çarşamba 20:15
const satNoon    = new Date(2026, 11, 12, 14, 0, 0, 0).getTime();   // Cumartesi 14:00
const friNoon    = new Date(2026, 11, 11, 12, 0, 0, 0).getTime();   // Cuma 12:00
const monMorning = new Date(2026, 11, 14, 9, 0, 0, 0).getTime();    // Pazartesi 09:00

const wakeEveSameDay = new Date(gasSb.MK_GMAIL.computeSnoozeWakeTime('SNOOZE_EVENING', wedMorning));
const wakeEveNextDay = new Date(gasSb.MK_GMAIL.computeSnoozeWakeTime('SNOOZE_EVENING', wedNight));
const wakeTom        = new Date(gasSb.MK_GMAIL.computeSnoozeWakeTime('SNOOZE_TOMORROW', wedMorning));
const wakeWkndFromWed = new Date(gasSb.MK_GMAIL.computeSnoozeWakeTime('SNOOZE_WEEKEND', wedMorning));
const wakeWkndFromSat = new Date(gasSb.MK_GMAIL.computeSnoozeWakeTime('SNOOZE_WEEKEND', satNoon));
const wakeNextWkFri   = new Date(gasSb.MK_GMAIL.computeSnoozeWakeTime('SNOOZE_NEXT_WEEK', friNoon));
const wakeNextWkMon   = new Date(gasSb.MK_GMAIL.computeSnoozeWakeTime('SNOOZE_NEXT_WEEK', monMorning));

assertCheck('Superhuman Snooze-Akşam (10:30 -> aynı gün 18:00)', wakeEveSameDay.getDate() === 9 && wakeEveSameDay.getHours() === 18);
assertCheck('Superhuman Snooze-Akşam (20:15 -> ertesi gün 18:00)', wakeEveNextDay.getDate() === 10 && wakeEveNextDay.getHours() === 18);
assertCheck('Superhuman Snooze-Yarın (Çarşamba -> Perşembe 08:00)', wakeTom.getDate() === 10 && wakeTom.getHours() === 8);
assertCheck('Superhuman Snooze-HaftaSonu (Çarşamba -> Cumartesi 10:00)', wakeWkndFromWed.getDay() === 6 && wakeWkndFromWed.getDate() === 12 && wakeWkndFromWed.getHours() === 10);
assertCheck('Superhuman Snooze-HaftaSonu (Cumartesi 14:00 -> gelecek Cumartesi 10:00)', wakeWkndFromSat.getDay() === 6 && wakeWkndFromSat.getDate() === 19 && wakeWkndFromSat.getHours() === 10);
assertCheck('Superhuman Snooze-Haftaya (Cuma -> Pazartesi 08:00)', wakeNextWkFri.getDay() === 1 && wakeNextWkFri.getDate() === 14 && wakeNextWkFri.getHours() === 8);
assertCheck('Superhuman Snooze-Haftaya (Pazartesi 09:00 -> gelecek Pazartesi 08:00)', wakeNextWkMon.getDay() === 1 && wakeNextWkMon.getDate() === 21 && wakeNextWkMon.getHours() === 8);

// 5d. Superhuman Remind-Me (Hatırlat-2Gün / 5Gün) + Oto-Taslak + Yanıt Gelirse Sessiz İptal + Inbox Zero Auto-Archive + Sweep + Radar + superhumanModunuAc!
const shStore = Object.create(null);
const shModifies = [];
const shDrafts = [];
const shSent = [];
let shSweptCount = 0;

const shThreadState = {
  th_rem_noreply: { id: 'th_rem_noreply', inInbox: true, unread: false, labels: ['Katman/Hatırlat-2Gün'], msgs: [{ getFrom: () => 'ben@gmail.com', isDraft: () => false }] },
  th_rem_hasdraft: { id: 'th_rem_hasdraft', inInbox: true, unread: false, labels: ['Katman/Hatırlat-2Gün'], msgs: [{ getFrom: () => 'ben@gmail.com', isDraft: () => false }, { getFrom: () => 'ben@gmail.com', isDraft: () => true }] },
  th_rem_incoming: { id: 'th_rem_incoming', inInbox: true, unread: false, labels: ['Katman/Hatırlat-2Gün'], msgs: [{ getFrom: () => 'Müşteri <yeni@musteri.com>', isDraft: () => false }] },
  th_rem_replied: { id: 'th_rem_replied', inInbox: true, unread: false, labels: ['Katman/Hatırlat-5Gün', 'Katman/Yanıt Bekleyen'], msgs: [{ getFrom: () => 'ben@gmail.com', isDraft: () => false }, { getFrom: () => 'Müşteri <musteri@firma.com>', isDraft: () => false }] }
};

function makeShThread(st) {
  return {
    getId: () => st.id,
    isInInbox: () => st.inInbox,
    moveToArchive: () => { st.inInbox = false; },
    moveToInbox: () => { st.inInbox = true; },
    markUnread: () => { st.unread = true; },
    markRead: () => { st.unread = false; },
    getMessages: () => st.msgs,
    addLabel: (l) => { if (!st.labels.includes(l.getName())) st.labels.push(l.getName()); },
    removeLabel: (l) => { st.labels = st.labels.filter(x => x !== l.getName()); },
    createDraftReply: (body) => { shDrafts.push({ threadId: st.id, body }); }
  };
}

const shLabels = [];
const shSb = createSandbox({
  Logger: { log() {} },
  Session: { getActiveUser: () => ({ getEmail: () => 'ben@gmail.com' }) },
  LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
  CacheService: { getScriptCache: () => ({ get: () => null, put() {}, remove() {} }) },
  PropertiesService: {
    getScriptProperties: () => ({
      getProperty: (k) => shStore[k] || null,
      getProperties: () => ({ ...shStore }),
      setProperty: (k, v) => { shStore[k] = String(v); },
      setProperties: (m) => { for (const k in m) shStore[k] = String(m[k]); },
      deleteProperty: (k) => { delete shStore[k]; }
    })
  },
  ScriptApp: {
    getProjectTriggers: () => [],
    deleteTrigger: () => {},
    newTrigger: () => ({ timeBased: () => ({ everyMinutes: () => ({ create() {} }), atHour: () => ({ everyDays: () => ({ create() {} }) }) }) })
  },
  GmailApp: {
    getUserLabelByName: (name) => ({ getName: () => name }),
    createLabel: (name) => ({ getName: () => name }),
    getThreadById: (id) => {
      if (id === 'th_429_transient') throw new Error('429 Rate Limit Exceeded');
      return shThreadState[id] ? makeShThread(shThreadState[id]) : null;
    },
    search: (q) => {
      if (q.indexOf('label:"Katman/Hatırlat-2Gün"') !== -1) {
        return [shThreadState.th_rem_noreply, shThreadState.th_rem_hasdraft, shThreadState.th_rem_incoming]
          .filter(st => st.labels.includes('Katman/Hatırlat-2Gün'))
          .map(makeShThread);
      }
      if (q.indexOf('label:"Katman/Hatırlat-5Gün"') !== -1) {
        return [shThreadState.th_rem_replied]
          .filter(st => st.labels.includes('Katman/Hatırlat-5Gün'))
          .map(makeShThread);
      }
      if (q.indexOf('OR unsubscribe') !== -1) {
        return [
          { getMessages: () => [{ getFrom: () => 'Substack <news@substack.com>', getHeader: (h) => h === 'List-Unsubscribe' ? '<https://substack.com/unsub>' : (h === 'List-Unsubscribe-Post' ? 'List-Unsubscribe=One-Click' : '') }] },
          { getMessages: () => [{ getFrom: () => 'Substack <news@substack.com>', getHeader: (h) => h === 'List-Unsubscribe' ? '<https://substack.com/unsub>' : (h === 'List-Unsubscribe-Post' ? 'List-Unsubscribe=One-Click' : '') }] },
          { getMessages: () => [{ getFrom: () => 'Deals <promo@shop.com>', getHeader: (h) => h === 'List-Unsubscribe' ? '<https://shop.com/optout>' : '' }] }
        ];
      }
      if (q.indexOf('older_than:') !== -1 || q.indexOf('before:') !== -1) {
        return [{ markRead: () => {}, moveToArchive: () => { shSweptCount++; } }];
      }
      return [];
    },
    sendEmail: (to, subj, body, opts) => { shSent.push({ to, subj, body, opts }); }
  },
  Gmail: {
    Users: {
      getProfile: () => ({ historyId: '50000', emailAddress: 'ben@gmail.com' }),
      Labels: {
        list: () => ({ labels: shLabels }),
        create: (payload) => { const o = { id: 'SL_' + (shLabels.length + 1), name: payload.name, color: payload.color }; shLabels.push(o); return o; },
        patch: () => ({})
      },
      History: { list: () => ({ historyId: '50000', history: [] }) },
      Messages: { list: () => ({ messages: [] }), get: () => null },
      Threads: { modify: (body, u, tid) => { shModifies.push({ tid, ...body }); } }
    }
  }
});

// 1) Varsayılan SADE PRESET ('SUPERHUMAN') + baslat(): Yalnızca 15 temiz renkli etiket + Kurulum Kartı!
shSb.MK_CONFIG.VIP_SENDERS.push('patron@onemli.io');
shSb.baslat();
assertCheck('ROUND-6 SADE SUPERHUMAN PRESET (baslat()): Kalabalık yok -> Yalnızca 15 temiz renkli etiket + Kurulum Kartı!',
  shLabels.length === 15 && shLabels.every(l => l.color && l.color.backgroundColor) &&
  shSent.some(e => e.opts && e.opts.htmlBody && e.opts.htmlBody.includes('is:inbox label:"Split/VIP"') && e.opts.htmlBody.includes('Klavye Kısayolları')),
  `labels=${shLabels.length}`);

// 2) ROUND-6 FIX (#1 & #2): Sade modda Phishing kırmızı uyarısını ASLA kaybetmez & VIP olmaz; OTP yıldızlanmaz, SADECE VIP yıldızlanır!
const shReg = shSb.MK_GMAIL.ensureAllLabels(false);
shSb.MK_CONFIG.PRESET = 'INBOX_ZERO';
const decNews = shSb.MK_ENGINE.classify({ from: 'Aposto <news@aposto.com>', subject: 'Gündem Bülteni', snippet: 'Haftalık özet', headers: { 'list-unsubscribe': '<https://aposto.com/u>' } }, {});
const decOtp = shSb.MK_ENGINE.classify({ from: 'Steam <noreply@steampowered.com>', subject: 'Steam Guard code', snippet: 'Code: 991822', headers: {} }, {});
const decRealVip = shSb.MK_ENGINE.classify({ from: 'Patron <patron@onemli.io>', subject: 'Toplantı', snippet: 'Acil bakalım', headers: {} }, {});
const decPhish = shSb.MK_ENGINE.classify({ from: 'G\u0430r\u0430nti <alert@evil.xyz>', subject: 'Hesabınız bloke', snippet: 'Doğrulayın', headers: { 'authentication-results': 'dmarc=fail' } }, {});

shSb.MK_GMAIL.applyDecisionApi('t_news_iz', decNews, shReg);
shSb.MK_GMAIL.applyDecisionApi('t_otp_iz', decOtp, shReg);
shSb.MK_GMAIL.applyDecisionApi('t_vip_iz', decRealVip, shReg);
shSb.MK_GMAIL.applyDecisionApi('t_phish_iz', decPhish, shReg);

const modNews = shModifies.find(m => m.tid === 't_news_iz');
const modOtp = shModifies.find(m => m.tid === 't_otp_iz');
const modVip = shModifies.find(m => m.tid === 't_vip_iz');
const modPhish = shModifies.find(m => m.tid === 't_phish_iz');

assertCheck('Superhuman INBOX_ZERO Preset: SPLIT_NEWS otomatik arşivlendi + yalnızca Split/Bülten etiketi aldı',
  modNews && modNews.removeLabelIds.includes('INBOX') && modNews.addLabelIds.includes(shReg.byName['Split/Bülten & Pazarlama']) && modNews.addLabelIds.length === 1);
assertCheck('ROUND-6 FIX #2: OTP kodu Split/VIP alır ama YILDIZLANMAZ (STARRED yok!)',
  modOtp && !modOtp.removeLabelIds.includes('INBOX') && !modOtp.addLabelIds.includes('STARRED') && modOtp.addLabelIds.includes(shReg.byName['Split/VIP']));
assertCheck('ROUND-6 FIX #2: Gerçek VIP_PRIORITY hem Split/VIP alır hem STARRED olur',
  modVip && !modVip.removeLabelIds.includes('INBOX') && modVip.addLabelIds.includes('STARRED') && modVip.addLabelIds.includes(shReg.byName['Split/VIP']));
assertCheck('ROUND-6 FIX #1: Sade modda Phishing ASLA Split/VIP veya STARRED olmaz, kırmızı Katman/Şüpheli & Phishing etiketini KORUR!',
  modPhish && !modPhish.addLabelIds.includes('STARRED') && !modPhish.addLabelIds.includes(shReg.byName['Split/VIP']) &&
  modPhish.addLabelIds.includes(shReg.byName['Katman/Şüpheli & Phishing']) && !modPhish.removeLabelIds.includes('INBOX'));

// 3) Superhuman Remind-Me (Hatırlat-2Gün/5Gün) + ROUND-6 FIX #8 (Gelen maile konan hatırlatma iptal OLMAMALI!)
const remBase = Date.now();
const rEarly = shSb.MK_GMAIL.processRemindMeWorkflow(null, remBase + 12 * 3600 * 1000);
const allArchivedBeforeWake = !shThreadState.th_rem_noreply.inInbox && !shThreadState.th_rem_hasdraft.inInbox &&
                              !shThreadState.th_rem_incoming.inInbox && !shThreadState.th_rem_replied.inInbox;
const rDue2d = shSb.MK_GMAIL.processRemindMeWorkflow(null, remBase + 72 * 3600 * 1000);
const rDue5d = shSb.MK_GMAIL.processRemindMeWorkflow(null, remBase + 150 * 3600 * 1000);

assertCheck('Superhuman Remind-Me Planlama: 4 yazışma otomatik kaydedilip arşivlendi, +12 saatte erken tetiklenmedi',
  allArchivedBeforeWake && rEarly.triggered === 0 && rEarly.cancelled === 0,
  `archivedBeforeWake=${allArchivedBeforeWake} early=${JSON.stringify(rEarly)}`);
assertCheck('ROUND-6 FIX #8: Hem giden yanıtsız hem gelen hatırlatmalı mail uyandırıldı (3/3 tetiklendi, 2 taslak — çift taslak yok!)',
  rDue2d.triggered === 3 && rDue2d.draftsCreated === 2 &&
  shThreadState.th_rem_noreply.inInbox === true && shThreadState.th_rem_incoming.inInbox === true &&
  shThreadState.th_rem_incoming.labels.includes('Katman/Takip Gerekli') &&
  shDrafts.length === 2,
  `due2d=${JSON.stringify(rDue2d)} drafts=${shDrafts.length}`);
assertCheck('Superhuman Remind-Me (Karşı Taraf Yanıtlamış): Sessizce iptal edildi, uyandırılmadı, taslak açılmadı!',
  rDue5d.cancelled === 1 && rDue5d.triggered === 0 && !shThreadState.th_rem_replied.labels.includes('Katman/Hatırlat-5Gün') && !shThreadState.th_rem_replied.inInbox,
  `due5d=${JSON.stringify(rDue5d)} labels=${shThreadState.th_rem_replied.labels}`);

// 4) ROUND-6 FIX #4: Geçici 429 API hatasında Snooze ve Remind-Me zamanlayıcısı SİLİNMEZ, sonraki tura korunur!
const t429Mem = shSb.MK_MEMORY.openSession();
t429Mem.scheduleSnooze('th_429_transient', remBase - 1000, 'SNOOZE_TOMORROW');
t429Mem.scheduleReminder('th_429_transient', remBase - 1000, 'REMIND_2D', 1);
t429Mem.flush();
shSb.MK_GMAIL.processSnoozeWorkflow(t429Mem, remBase + 5000);
shSb.MK_GMAIL.processRemindMeWorkflow(t429Mem, remBase + 5000);
assertCheck('ROUND-6 FIX #4: 429 hız sınırında Snooze ve Remind-Me zamanlayıcıları SİLİNMEDİ, sonraki tura korundu!',
  t429Mem.hasSnooze('th_429_transient') && t429Mem.hasReminder('th_429_transient'));

// 5) Superhuman Yanıtla Erteleme & Hatırlatma Otomatik İptali (O(1) Memory Clear)
const cancelMem = shSb.MK_MEMORY.openSession();
cancelMem.scheduleSnooze('th_reply_cancel', remBase + 86400000, 'SNOOZE_TOMORROW');
cancelMem.scheduleReminder('th_reply_cancel', remBase + 172800000, 'REMIND_2D', 1);
cancelMem.flush();
shSb.MK_GMAIL.applyDecisionApi('th_reply_cancel', decRealVip, shReg, cancelMem);
assertCheck('Superhuman Akıllı Yanıt İptali: Gelen yanıtta aktif Snooze & Remind-Me hafızadan anında silindi',
  !cancelMem.hasSnooze('th_reply_cancel') && !cancelMem.hasReminder('th_reply_cancel'));

// 6) Superhuman Sweep (supur()) & Abonelik Radarı (abonelikRaporu)
const sweepRes = shSb.supur();
const radarRes = shSb.abonelikRaporu();
assertCheck('Superhuman Sweep (supur()): 6 kural tarandı ve 6 eski gürültülü yazışma arşive süpürüldü',
  sweepRes.swept === 6 && shSweptCount === 6);
assertCheck('Superhuman Abonelik Radarı (abonelikRaporu): Frekansa göre sıralı (Substack x2 RFC8058 1-Click üstte) + HTML rapor yollandı',
  radarRes.length === 2 && radarRes[0].email === 'news@substack.com' && radarRes[0].count === 2 && radarRes[0].oneClick === true &&
  shSent.some(e => e.subj.includes('Abonelik Radarı') && e.opts.htmlBody.includes('RFC 8058 1-Tık')));

// 🔥 20x ÇİFT KATMANLI (L1 + L2) 30.000 KAYITLIK DEV HAFIZA STRES TESTİ!
const l1Store = Object.create(null);
const l2Store = Object.create(null);
const l1Props = {
  getProperties: () => ({ ...l1Store }),
  setProperties: (m) => { for (const k in m) l1Store[k] = String(m[k]); }
};
const l2Mock = {
  readBucket: (id) => (l2Store[id] ? JSON.parse(l2Store[id]) : null),
  writeBucket: (id, obj) => { l2Store[id] = JSON.stringify(obj); return true; },
  listBucketIds: () => Object.keys(l2Store).map(Number)
};

const bigMem = MK_MEMORY.openSession(l1Props, l2Mock);
// 1) L1'i bilinçli olarak taşıracak kadar 6.000 sıcak kişi yaz -> taşanlar SİLİNMEDEN L2'ye dökülmeli!
for (let i = 0; i < 6000; i++) bigMem.addRepliedContact('hot' + i + '@company' + (i % 120) + '.com');
// 2) Doğrudan L2 derin arşive 24.000 soğuk kayıt yaz -> TOPLAM 30.000+ KAYIT!
for (let i = 0; i < 14000; i++) bigMem.putDeep('contacts', 'deep' + i + '@archive' + (i % 200) + '.org', 20000);
for (let i = 0; i < 10000; i++) bigMem.putDeep('learned', 'learn' + i + '@vendor' + (i % 150) + '.net', ['DT', 20000]);
bigMem.flush();

// Tüm L1 shard'larının 8.2 KB altında olduğunu doğrula!
let maxL1ShardBytes = 0;
for (const sk in l1Store) {
  const b = MK_MEMORY.utf8Bytes(l1Store[sk]);
  if (b > maxL1ShardBytes) maxL1ShardBytes = b;
}

// Soğuk bir oturum aç ve hem L1 sıcak kayıtları hem L1->L2 taşan kayıtları hem L2 derin kayıtları oku!
const coldRead = MK_MEMORY.openSession(l1Props, l2Mock);
const foundSpilled0 = coldRead.hasRepliedContact('hot0@company0.com', '');
const foundHotLast = coldRead.hasRepliedContact('hot5999@company119.com', '');
const foundDeepContact = coldRead.hasRepliedContact('deep13999@archive199.org', '');
const foundDeepLearned = coldRead.getLearnedCategory('learn9999@vendor99.net', '');
const fullSnap = coldRead.exportSnapshot();
const fullSnapTotal = Object.keys(fullSnap.contacts).length + Object.keys(fullSnap.learned).length;

assertCheck('20x HAFIZA STRESİ: 30.000 kayıt (' + fullSnapTotal + ' kişi+öğrenilen) kayıpsız saklandı, max L1 shard ' + maxL1ShardBytes + ' B <= 8200 B',
  fullSnapTotal === 30000 && maxL1ShardBytes <= 8200, `total=${fullSnapTotal} maxShard=${maxL1ShardBytes}`);
assertCheck('20x HAFIZA L1->L2 TAŞMA & GERİ OKUMA: Taşan hot0, sıcak hot5999, derin deep13999 & learn9999 tamamı bulundu!',
  foundSpilled0 && foundHotLast && foundDeepContact && foundDeepLearned === 'DEV_TECH',
  `s0=${foundSpilled0} last=${foundHotLast} deep=${foundDeepContact} lr=${foundDeepLearned}`);

// ============================================================================
// 5. 30.000 MAİL HIZ ÖLÇÜMÜ (9 KATMAN, 28 KATEGORİ, 5 DİL, %100 ERKEN ÇIKIŞ, SIFIR AI)
// ============================================================================
console.log('=== 6. HIZ ÖLÇÜMÜ (30.000 MAİL — %100 ERKEN ÇIKIŞ, SIFIR AI) ===');
const benchSamples = TEST_CASES.filter(t => !t.expectedIgnored).map(t => t.email);
for (let i = 0; i < 400; i++) MK_ENGINE.classify(benchSamples[i % benchSamples.length], { memory: testMem });

const N = 30000;
const tStart = performance.now();
for (let i = 0; i < N; i++) MK_ENGINE.classify(benchSamples[i % benchSamples.length], { memory: testMem });
const elapsedMs = performance.now() - tStart;
const avgUs = (elapsedMs * 1000) / N;
const perSec = Math.round(N / (elapsedMs / 1000));

console.log(`Toplam kontrol : ${totalChecks - totalFailed}/${totalChecks} BAŞARILI (${totalFailed} başarısız)`);
console.log(`Kapasite       : ${MK_TAXONOMY.IDS.length} kategori + ${MK_TAXONOMY.SPLIT_IDS.length} Split + ${MK_TAXONOMY.WORKFLOW_IDS.length} iş akışı (48 renkli etiket) · ${MK_DOMAINS.DOMAIN_COUNT} domain · ${MK_PATTERNS.PATTERN_COUNT} kalıp (${MK_PATTERNS.getAutomaton().nodeCount} Aho-Corasick düğümü)`);
console.log(`Erken Çıkış    : ${strictEarlyExits}/${TEST_CASES.length} (%${Math.round((strictEarlyExits / TEST_CASES.length) * 100)})`);
console.log(`Hafıza Stresi  : ${fullSnapTotal.toLocaleString('tr-TR')} kayıt (L1+L2 20x) · En büyük L1 shard: ${maxL1ShardBytes} B`);
console.log(`30.000 Mail    : ${elapsedMs.toFixed(1)} ms -> ${avgUs.toFixed(1)} µs/mail -> ${perSec.toLocaleString('tr-TR')} mail / saniye`);

if (totalFailed > 0) process.exit(1);
