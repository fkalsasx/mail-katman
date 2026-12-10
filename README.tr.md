<div align="center">

# MailKatman v5.0 — Superhuman Edition

**Gmail İçin Sıfır Yapay Zekalı Superhuman Alternatifi (~17.900 mail/sn) — 7 Renkli Split Inbox, 48 Renkli Etiket, 4-Kademeli Snooze, Remind-Me + Otomatik Takip Taslağı, Inbox Zero Sweep & 300.000+ 20x Hafıza — Google Apps Script'te 7/24 Ücretsiz**

*LLM yok. Aylık $30 abonelik yok. Sunucu yok. Harici kütüphane yok. %100 kendi Google hesabında 56 mikrosaniyede çalışır.*

**[Canlı `Cmd+K` Superhuman Playground](https://fkalsasx.github.io/mail-katman/)** · **[60 Saniyede Kurulum](#60-saniyede-kurulum-724-bilgisayarsız)** · **[English README](README.md)**

</div>

---

## v5.0 (Superhuman Edition) ile Neler Geldi?

- **7 Renkli Superhuman Split Inbox + Tek Tık `superhumanModunuAc()`:**
  - Her mail 28 detay kategorisine ek olarak 7 tertemiz Superhuman akışına ayrılır: **`Split/VIP`**, **`Split/İnsanlar`**, **`Split/Takvim`**, **`Split/Docs & Kod`**, **`Split/Finans & Takip`**, **`Split/Bülten & Pazarlama`**, **`Split/Bildirimler`**.
  - `SUPERHUMAN_INBOX_ZERO_MODE: true` ile Bülten ve Bildirimler Gelen Kutusundan otomatik arşivlenir; `SUPERHUMAN_SPLITS_ONLY: true` ile ultra minimalist sadece 7 Split görünümü açılabilir.
  - **`superhumanModunuAc()`** çalıştırdığında 48 renkli etiket kurulur, 7/24 motor başlar ve Gmail'i 2 dakikada Superhuman ekranına çeviren **Çoklu Gelen Kutusu (Multiple Inboxes) + Klavye Kısayolları Kurulum Kartı** mailine gönderilir!
- **4-Kademeli Akıllı Erteleme (Snooze) + Yanıt Gelirse Otomatik İptal:**
  - `Ertele-Akşam (18:00)`, `Ertele-Yarın (08:00)`, `Ertele-HaftaSonu (Cumartesi 10:00)`, `Ertele-Haftaya (Pazartesi 08:00)`.
  - Karşı taraf erteleme bitmeden yanıt verirse erteleme etiketi ve zamanlayıcısı anında otomatik iptal edilir!
- **Remind Me if No Reply (`Hatırlat-2Gün` / `Hatırlat-5Gün`) + Sıfır-AI Otomatik Takip Taslağı:**
  - Karşı taraf süre dolmadan yanıtladıysa **sessizce iptal eder**; yanıt gelmediyse yazışmayı **`Katman/Takip Gerekli`** etiketiyle Gelen Kutusuna `OKUNMADI` uyandırır ve gönderime hazır nazik bir takip taslağı bırakır!
- **Superhuman Sweep (`inboxZeroTemizle()`) & Abonelik İptal Radarı (`abonelikRaporu()`):**
  - Eski OTP (>24s), okunmuş eski bülten/bildirim (>3g), eski promosyon (>7g) ve soğuk satışı tek tıkla güvenle arşive süpürür (hiç silmez).
  - Gelen kutunu en çok dolduran toplu göndericileri frekansa göre sıralayıp **RFC 8058 1-Tık** çıkış linkleriyle mailine yollar.
- **Gönderici İlişki Dosyası + 20x Çift Katmanlı Hafıza (300.000+ Kayıt):**
  - 56 sıcak L1 shard (`PropertiesService`) + 16 soğuk L2 Google Drive JSON kovası ile her göndericinin ilişki düzeyini (`VIP`, `INNER_CIRCLE`, `KNOWN_CONTACT`, `FIRST_TIME_HUMAN`, `COLD_OUTREACH`, `THREAT`) anında çıkarır.
- **48 Garantili Canlı Gmail Rengi (`renkleriGuncelle()`):** Üst klasörler, 7 Split, 28 kategori ve 11 iş akışı etiketinin tamamı resmi Gmail API renk paletinden boyanır ve renksiz mevcut etiketler otomatik yamalanır.
- **Canlı Superhuman Playground (`docs/index.html`):** Gerçek **`Cmd+K` / `Ctrl+K` Komut Paleti**, 7 Split Inbox sekmesi, `j / k / e / h / r / u / z` klavye kısayolları, Inbox Zero kutlaması ve tarayıcı içi `.eml` sürükle-bırak analizi!

---

## 60 Saniyede Kurulum (7/24 Bilgisayarsız)

1. [script.google.com](https://script.google.com) → **Yeni Proje** (`MailKatman`).
2. `Kod.gs` içeriğini sil, **[`dist/MailKatman_TekDosya.gs`](dist/MailKatman_TekDosya.gs)** dosyasının tamamını yapıştırıp kaydet (`Ctrl+S`).
3. *(48 Renkli Etiket & Delta Sync için)* Sol menüden **Hizmetler (+)** → **Gmail API** → **Ekle**.
4. Tek tıkla Superhuman deneyimi için **`superhumanModunuAc`** çalıştır! *(Önceki sürümden geçiyorsan mevcut etiketleri renklendirmek için **`renkleriGuncelle`** çalıştırman yeter!)*

## 420 Kontrollük Test Kalesi (`node tests/run_tests.js`)
- **420 / 420** kontrol geçti (`0` hata)
- **%100 Sıfır-Gövde Erken Çıkış** (`96/96`)
- **30.000 kayıtlık 20x L1+L2 hafıza stres testi** kayıpsız geçti (en büyük L1 shard `7.340 B`)
- **30.000 Mail Hızı:** `55.6 µs / mail` → **17.977 mail / saniye** (sıfır yapay zeka)
