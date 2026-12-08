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
    ['see you soon', 'PERSONAL', 30]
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
    // 9. Altbilgi abonelikten çık, takip pikseli ve UTM (Katman 5 için)
    unsubscribeFooter: /\b(?:abonelikten cik|uyelikten cik|listeden cik|e-posta tercihleri|mail listesinden|unsubscribe|opt[\s\-]?out|manage preferences|email preferences|view in browser|tarayicida goruntule)\b/,
    utmParams: /utm_(?:source|medium|campaign)=/gi,
    trackingPixel: /<img[^>]*(?:width\s*=\s*["']?1["']?|height\s*=\s*["']?1["']?|open\.substack|\/track\/open|\/o\/|pixel)[^>]*>/i
  };

  // Katman 3: Ek dosya uzantısı & MIME tipi sinyalleri
  var ATTACHMENT_RULES = {
    dangerousExts: {
      '.exe': true, '.scr': true, '.bat': true, '.cmd': true, '.vbs': true,
      '.js': true, '.jse': true, '.msi': true, '.iso': true, '.img': true,
      '.hta': true, '.ps1': true, '.jar': true, '.com': true, '.pif': true
    },
    calendarExts: { '.ics': true, '.vcs': true },
    passExts: { '.pkpass': true },
    officeExts: { '.docx': true, '.doc': true, '.xlsx': true, '.xls': true, '.pptx': true, '.ppt': true, '.csv': true },
    invoiceFilenameRx: /(?:fatura|efatura|earsiv|invoice|receipt|dekont|ekstre|makbuz|bordro)/,
    ticketFilenameRx: /(?:bilet|ticket|boarding|binis|voucher|eticket|itinerary|pnr)/
  };

  return {
    getAutomaton: getAutomaton,
    MICRO_REGEXES: MICRO_REGEXES,
    ATTACHMENT_RULES: ATTACHMENT_RULES,
    PATTERN_COUNT: entries.length
  };
})();
