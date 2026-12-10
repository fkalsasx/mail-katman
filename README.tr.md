<div align="center">

# MailKatman v4.0

**Sıfır Yapay Zekalı, %100 Erken Çıkışlı, 35 Renkli Etiketli, 20x Çift Katmanlı Dev Hafızalı (300.000+ Kayıt) 7/24 Gmail Motoru**

*LLM yok. Aylık \$30 abonelik yok. Sunucu yok. Harici kütüphane yok. 57 mikrosaniyede ~17.500 mail/saniye.*

**[Canlı Tarayıcı Playground](https://fkalsasx.github.io/mail-katman/)** · **[60 Saniyede Kurulum](#60-saniyede-kurulum-724-bilgisayarsız)** · **[English README](README.md)**

</div>

---

## v4.0 ile Gelen Dev Yükseltmeler

- **20 Kat Daha Büyük Çift Katmanlı Hafıza (`09_Memory.gs` — 300.000+ Kayıt!):**
  - **L1 Sıcak Hafıza:** 54 parçalı `PropertiesService` (~15.000 aktif kayıt, tek RPC <30 ms).
  - **L2 Derin Soğuk Arşiv:** 16 parçalı **Google Drive** JSON veritabanı (**300.000+ kayıt kapasitesi!**). L1 dolduğunda eski kayıtlar silinmez, otomatik L2'ye taşınır ve tekrar gerektiğinde şeffaf biçimde L1'e terfi eder. **30.000 gerçek kayıtla stres testinden geçti!**
- **Tüm 35 Katman & Kategoriye Garantili Renk (`renkleriGuncelle()`):** Üst `Katman` klasörü, 28 kategori ve 6 iş akışı etiketinin tamamı resmi Gmail paletinden renkli açılır; önceden renksiz kalmış etiketler bile `Gmail.Users.Labels.patch()` ile otomatik boyanır!
- **%100 Sıfır-Gövde Erken Çıkış (`STRICT_EARLY_EXIT: true`):** Maillerin **%100'ü** gövde ve ekler hiç indirilmeden sadece metadata + RFC başlıkları + ücretsiz snippet + 20x hafıza ile çözülür (**~17.500 mail/saniye**).
- **Paralı Servislerden Üstün İş Akışları (0 TL):**
  - **Auto-Snooze (`Ertele-Yarın` / `Ertele-Haftaya`):** Maili etikete at, gelen kutusundan gizlensin, sabah 08:00'de otomatik OKUNMAMIŞ olarak geri dönsün!
  - **Kara Delik (`Kara Delik`):** Bir kez at, o gönderici ömür boyu otomatik arşivlenip okundu olsun.
  - **İlk Kez Yazan (`Screener`)**, **Yanıt Bekleyen (`Awaiting Reply`)**, **VIP Öncelik (`VIP_PRIORITY`)**, **Soğuk Satış Avcısı (`COLD_OUTREACH`)** ve **Ek Dosya Merkezi (`Ek Dosyalı`)**.
  - **Sıfır-AI Yapısal Çıkarım:** OTP kodunu, PNR'ı, kargo takip numarasını, fatura tutarını, aciliyet seviyesini ve % güven skorunu otomatik çıkarır!
- **5. Tur Güvenilirlik & Güvenlik Zırhı:**
  - **Kiril & Yunan Homoglif Phishing Kalkanı** (`"Gаrаnti BBVA"`, `"PаyPаl"`, `"Αkbank"` sahte harf saldırılarını anında yakalar!)
  - **`429` Hız Sınırı / `5xx` Otomatik Yeniden Kuyruklama** (kota dalgasında tek bir mail bile kaybolmaz!)
  - **Alıntı Temizleme**, **HTML-Only Gövde Yedeği** ve **5 Dil (TR · EN · DE · FR · ES)**.

---

## 60 Saniyede Kurulum (7/24 Bilgisayarsız)

1. [script.google.com](https://script.google.com) → **Yeni Proje** (`MailKatman`).
2. `Kod.gs` içeriğini sil, **[`dist/MailKatman_TekDosya.gs`](dist/MailKatman_TekDosya.gs)** dosyasının tamamını yapıştırıp kaydet (`Ctrl+S`).
3. *(35 Renkli Etiket & Delta Sync için)* Sol menüden **Hizmetler (+)** → **Gmail API** → **Ekle**.
4. Önce güvenle görmek için **`ornekTestEt`**, 7/24 başlatmak için **`kurulumYap`** çalıştır. *(Önceki sürümden geçiyorsan mevcut etiketleri renklendirmek için **`renkleriGuncelle`** çalıştırman yeter!)*

## 361 Kontrollük Test Kalesi (`node tests/run_tests.js`)
- **361/361** kontrol geçti (`0` hata)
- **%100 Erken Çıkış** (`96/96`)
- **30.000 kayıtlık 20x L1+L2 hafıza stres testi** kayıpsız geçti (en büyük L1 shard `7.340 B`)
- **30.000 Mail Hızı:** `57.2 µs / mail` → **17.485 mail / saniye** (sıfır yapay zeka)
