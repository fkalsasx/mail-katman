<div align="center">

# MailKatman v2.1

**Sıfır Yapay Zekalı, 8 Katmanlı, 26 Kategorili, 7/24 Google Sunucularında Ücretsiz Çalışan Gmail Sınıflandırıcı**

*LLM yok. API ücreti yok. Sunucu yok. Harici kütüphane yok. Saf deterministik JavaScript ile saniyede ~7.800 mail.*

**[Canlı Tarayıcı Playground](https://fkalsasx.github.io/mail-katman/)** · **[60 Saniyede Kurulum](#60-saniyede-kurulum-724-bilgisayarsız)** · **[English README](README.md)**

</div>

---

## Neden Sıfır Yapay Zeka?

Bir mailin haber bülteni mi, OTP kodu mu, banka ekstresi mi, sahte phishing mi yoksa arkadaşından gelen gerçek bir mesaj mı olduğunu anlamak için özel maillerini üçüncü parti yapay zeka API'lerine yollamana gerek yok. E-posta protokolleri (`RFC 5322`, `RFC 2369`, `SPF/DKIM/DMARC`, MIME yapısı) bunu **mikrosaniyeler** içinde zaten söylüyor.

- **0 TL & 7/24 Bilgisayarsız:** Doğrudan Google Apps Script üzerinde her dakika sessizce uyanır, sadece yeni gelen mailleri (`historyId` Delta Sync) ayırır ve geri uyur.
- **%100 Gizlilik:** Kodda tek bir dış HTTP çağrısı yoktur; maillerin asla Google hesabının dışına çıkmaz.
- **%93 Erken Çıkış:** Maillerin %93'ü gövde ve ekler hiç indirilmeden sadece RFC başlıklarıyla çözülür.
- **Sıfır-AI Phishing Kalkanı:** `DMARC=fail`, `SPF+DKIM=fail`, Punycode (`xn--`) sahte domain, 26 korunan marka için **Marka Taklidi Dedektörü**, zero-width (`\u200B`) gizleme engeli, RFC 2047 kodlu başlık çözücü ve tehlikeli `.exe`/`.js`/`.vbs` ek tespiti.
- **Akıllı Çakışma Çözücü (`Intent > Brand`):** Steam Guard kodunu *Oyun* yerine **Güvenlik & OTP**'ye, Trendyol e-Arşiv faturasını **Fatura & Makbuz**'a, Trendyol %70 kampanyasını **Promosyon & İndirim**'e, PTT Kargo'yu (`.gov.tr`) **Kargo & Teslimat**'a, MHRS'yi (`.gov.tr`) **Sağlık & Randevu**'ya ayırır.
- **Sıfır-AI Kendi Kendini Öğrenme (`geriBildirimOgren`):** Gmail'de elinle başka bir `Katman/*` etiketine taşıdığın göndericileri öğrenip bir dahaki sefere Katman 0'da `O(1)` hızla hep senin seçtiğin yere koyar.
- **Sıfır-Kayıplı Kuyruk (`MK_PENDING_QUEUE`):** Aynı dakikada onlarca mail yağsa veya zaman aşımı koruyucusu devreye girse bile tek bir mail bile atlanmaz.
- **Çift Dil Desteği:** `MK_CONFIG.LANGUAGE = 'tr'` (`Katman/*`) veya `'en'` (`Layer/*`).

---

## 60 Saniyede Kurulum (7/24 Bilgisayarsız)

1. [script.google.com](https://script.google.com) adresine gir ve **Yeni Proje** oluştur (`MailKatman`).
2. `Kod.gs` içeriğini sil, **[`dist/MailKatman_TekDosya.gs`](dist/MailKatman_TekDosya.gs)** dosyasının tamamını yapıştırıp kaydet (`Ctrl+S`).
3. *(Önerilen — Hızlı Delta Sync & 26 Renkli Etiket için)* Sol menüden **Hizmetler (+)** → **Gmail API** → **Ekle**. *(Eklemezsen bile otomatik `GmailApp` yedek modunda sorunsuz çalışır.)*
4. Önce etiketlere hiç dokunmadan görmek için üst menüden **`ornekTestEt`** seçip **Çalıştır** de (ilk seferde *"Gelişmiş → MailKatman sayfasına git → İzin ver"*).
5. 7/24 başlatmak için **`kurulumYap`** seçip **Çalıştır** de. Bilgisayarını kapatabilirsin!

---

## Kullanışlı Fonksiyonlar

| Fonksiyon | Ne Yapar? |
|---|---|
| `kurulumYap()` | 26 renkli etiketi açar, yanıtladığın kişileri öğrenir, 7/24 tetikleyici + günlük bakımı başlatır |
| `ornekTestEt()` | Gelen kutusundaki son 10 maili **değiştirmeden** 8 katmanlı dökümle test eder |
| `gecmisiTara()` | Eski mailleri zaman sınırına takılmadan parti parti sınıflandırır |
| `geriBildirimOgren()` | Elinle değiştirdiğin `Katman/*` etiketlerinden gönderici tercihini öğrenir |
| `eskiMailleriTemizle()` | *(Opsiyonel)* 24 saati geçen OTP kodlarını ve 14 günlük promosyonları arşivler |
| `gunlukOzetGonder()` | *(Opsiyonel)* Günün kategori ve phishing özetini kendi adresine mail atar |
| `durumRaporu()` | Toplam işlenen, erken çıkış oranı, kuyruk durumu ve kategori dağılımını gösterir |
| `durdur()` | Tüm 7/24 tetikleyicileri durdurur |
| `etiketleriTemizle()` | Sadece `Katman/*` etiketlerini kaldırır (maillerine dokunmaz) |

---

## Canlı Tarayıcı Playground

Kurulum yapmadan anında denemek için **[Canlı Playground](https://fkalsasx.github.io/mail-katman/)** sayfasını açabilirsin:
- Herhangi bir `.eml` dosyasını sürükle-bırak ile **%100 yerel RAM'de** test et
- 10 hazır zorlu çakışma ve phishing örneğini canlı incele
- Tek tıkla kendi işlemcinde **10.000 mail hız testini** çalıştır

## Yerel Test & Derleme

```bash
node tests/run_tests.js   # 105 senaryo + 5 fuzz + 12 Mock Apps Script E2E + 20.000 mail hız testi
node scripts/build.js     # dist/MailKatman_TekDosya.gs ve docs/engine.js üretir
```
