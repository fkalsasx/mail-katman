<div align="center">

# MailKatman v3.0

**Sıfır Yapay Zekalı, 9 Katmanlı, 28 Kategorili, 54-Shard Dev Hafızalı ve SaneBox/Hey/Superhuman Özellikli 7/24 Gmail Motoru**

*LLM yok. Aylık abonelik yok. Sunucu yok. Harici kütüphane yok. 5 dilde saniyede ~7.900 mail.*

**[Canlı Tarayıcı Playground](https://fkalsasx.github.io/mail-katman/)** · **[60 Saniyede Kurulum](#60-saniyede-kurulum-724-bilgisayarsız)** · **[English README](README.md)**

</div>

---

## v3.0 ile Gelen Dev Yükseltmeler

- **22 Kat Daha Büyük Parçalı Hafıza (`09_Memory.gs`):** 54 FNV-1a parçası (shard) ile ~450 kayıttan **15.000+ kayıt** kapasitesine çıktı! Tek RPC ile okur, tek RPC ile yazar, 2+ düzeltmede kurumsal domainleri otomatik hafızaya terfi ettirir, gönderici frekans/yanıt profilini tutar (`4+ gelen / 0 yanıt = tek yönlü toplu yayın`) ve `hafizaYedekle()` / `hafizaGeriYukle()` ile **Google Drive'a sınırsız JSON yedek** alır.
- **Aylık $20'lık Servis Özellikleri 0 TL İçinde:**
  - **Kara Delik (`Katman/Kara Delik`):** Sizi bunaltan bir maili bir kez Kara Delik etiketine atın; o göndericiden gelecek tüm mailler ömür boyu otomatik arşivlenip okundu olur.
  - **İlk Kez Yazan Kapısı (`Katman/İlk Kez Yazan` — Hey.com Screener):** Açıldığında (`SCREENER_ENABLED: true`), daha önce hiç yazışmadığınız yabancıları Kişisel yerine Screener kapısında bekletir; yanıtlayınca otomatik onaylanır.
  - **Yanıt Bekleyen (`Katman/Yanıt Bekleyen` — SaneNoReplies):** Açıldığında (`FOLLOW_UP_ENABLED: true`), gönderdiğiniz maile 3 gündür yanıt gelmediyse otomatik etiketler, yanıt geldiği an etiketi kaldırır.
  - **VIP & Öncelikli (`VIP_PRIORITY`):** En önemli kişi/domainler yıldızlanıp en üste çıkar (yine de kriptografik DMARC/zararlı ek kalkanından geçer!).
  - **Soğuk Satış Avcısı (`COLD_OUTREACH`):** İnsan gibi görünen B2B satış, *"15 dakikalık görüşme"*, `calendly.com` ve *"iş birliği teklifi"* ajans maillerini `Kişisel`'e bulaştırmadan ayırır.
  - **Zengin HTML Günlük Özet:** Günün kategori dökümünü, yakalanan phishing linklerini ve o gün gelen bültenlerin **tek tıkla Abonelikten Çık** linklerini akşam mail olarak yollar.
- **Çok Daha Güçlü Ayırt Etme (5 Dil: TR · EN · DE · FR · ES):**
  - **Alıntı Temizleme (`stripQuotedText`):** Arkadaşının bir bültene yazdığı yanıtta altta kalan eski *"Abonelikten çık"* satırı artık kişisel maili bozmaz.
  - **915 Türk & Global Domain (`O(1)`)** + **649 Aho-Corasick Kalıbı (7.085 düğüm)** + **Köşeli Parantez Etiketleri (`[Security]`, `[Action Required]`, `[Invoice]`)** + **`Feedback-ID` Ayrıştırıcısı** + **Sahte Banka Domaini Kalkanı (`garanti-bbva-destek.com`)** + **`.zip`/`.html`/`.svg` Phishing Ek Koruması** + **Kalabalık CC Grup Tespiti**.

---

## 60 Saniyede Kurulum (7/24 Bilgisayarsız)

1. [script.google.com](https://script.google.com) → **Yeni Proje** (`MailKatman`).
2. `Kod.gs` içeriğini sil, **[`dist/MailKatman_TekDosya.gs`](dist/MailKatman_TekDosya.gs)** dosyasının tamamını yapıştırıp kaydet (`Ctrl+S`).
3. *(Önerilen)* Sol menüden **Hizmetler (+)** → **Gmail API** → **Ekle**.
4. Önce etiketlere dokunmadan denemek için **`ornekTestEt`**, 7/24 başlatmak için **`kurulumYap`** çalıştır.

## Doğrulama (`node tests/run_tests.js`)
- **125/125** sınıflandırma, çakışma, phishing, 5 dil & regresyon testi geçti (**%93 erken çıkış**)
- **5/5** fuzz & 160 KB dev HTML dayanıklılık testi geçti
- **17/17** Mock Apps Script E2E + **4.640 kayıtlık 54-shard hafıza stres testi** & yedekleme/geri yükleme geçti
- **20.000 Mail Hızı:** `127.2 µs / mail` (**7.859 mail / saniye**, sıfır yapay zeka)
