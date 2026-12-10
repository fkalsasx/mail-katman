/**
 * MailKatman v5.0 (Superhuman Edition) — Modül 08: Ana Giriş Noktaları, 7/24 Kuyruk İşçisi & Superhuman Otomasyonları
 *
 * Apps Script üst menüsünden doğrudan çalıştırabileceğin fonksiyonlar:
 *   1) superhumanModunuAc()   -> 1-Tık SUPERHUMAN KURULUMU: 48 renkli etiket (7 Split + 28 Kategori + 11 İş Akışı),
 *                                7/24 tetikleyici + Gmail Çoklu Gelen Kutusu & Klavye Kısayolu Kurulum Kartı maili!
 *   2) kurulumYap()           -> Standart 1-tık kurulum: 48 renkli etiket, 20x L1+L2 hafıza & 7/24 tetikleyici.
 *   3) mailleriAyir()         -> 7/24 arka plan ana işçisi (sıfır-kayıplı kuyruk + delta sync + 10dk Snooze/Remind-Me).
 *   4) ornekTestEt()          -> Son 10 gelen maili DEĞİŞTİRMEDEN test eder (Split, İlişki, Güven, Aciliyet, Çıkarım).
 *   5) inboxZeroTemizle()     -> Superhuman Sweep (Cmd+K): Eski OTP/bülten/promosyon/soğuk satışı arşive süpürür!
 *   6) abonelikRaporu()       -> Superhuman Abonelik Radarı (Cmd+U): En gürültülü göndericiler + 1-Tık çıkış panosu!
 *   7) hatirlatmaIsle()       -> Superhuman Remind-Me (Hatırlat-2Gün/5Gün) + otomatik nazik takip taslağı!
 *   8) ertelemeIsle()         -> Superhuman 4-Kademeli Snooze (Akşam / Yarın / HaftaSonu / Haftaya)!
 *   9) renkleriGuncelle()     -> Tüm 48 etiketin resmi Gmail renklerini anında uygular/düzeltir.
 *  10) gecmisiTara()          -> Gelen kutusundaki eski mailleri parti parti sınıflandırır.
 *  11) geriBildirimOgren()    -> Gmail'de elinle değiştirdiğin etiketlerden göndericileri & domainleri öğrenir.
 *  12) karaDelikIsle()        -> "Katman/Kara Delik" etiketine attığın göndericileri ömür boyu susturur.
 *  13) yanitBekleyenleriTara()-> Yanıt gelmeyen giden maillerini "Yanıt Bekleyen" olarak işaretler.
 *  14) eskiMailleriTemizle()  -> Eski OTP, promosyon ve soğuk satış maillerini arşivler.
 *  15) gunlukOzetGonder()     -> Zengin HTML günlük özet + 1-tıkla Abonelikten Çık listesi yollar.
 *  16) hafizaYedekle()        -> Tüm L1+L2 (300.000+) hafızanı Google Drive'a JSON olarak yedekler.
 *  17) hafizaGeriYukle()      -> Google Drive yedeğinden tüm hafızayı geri yükler.
 *  18) durumRaporu()          -> Toplam işlenen, Split/Hafıza doluluğu, Snooze/Remind-Me & hız raporu.
 *  19) durdur()               -> Tüm MailKatman tetikleyicilerini temizce durdurur.
 *  20) etiketleriTemizle()    -> Sadece Katman/* ve Split/* etiketlerini kaldırır (maillerine dokunmaz).
 */

var MK_MANAGED_HANDLERS = {
  mailleriAyir: true,
  gunlukBakimYap: true
};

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

  Logger.log('=== MailKatman v5.0 (Superhuman Edition) Durum & 20x Hafıza Raporu ===');
  Logger.log('7/24 Ana Tetikleyici : ' + (activeMain > 0 ? 'AKTİF (' + activeMain + ')' : 'DURDURULMUŞ'));
  Logger.log('Günlük Bakım         : ' + (activeDaily > 0 ? 'AKTİF' : 'PASİF'));
  Logger.log('Superhuman Split     : ' + (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX ? 'AÇIK (7 Split Akışı · Inbox Zero: ' + (MK_CONFIG.SUPERHUMAN_INBOX_ZERO_MODE ? 'AÇIK' : 'KAPALI') + ')' : 'KAPALI'));
  Logger.log('Erken Çıkış Modu     : ' + (MK_CONFIG.STRICT_EARLY_EXIT ? '%100 Sıfır-Gövde Erken Çıkış (AÇIK)' : 'Tembel Gövde Yedekli'));
  Logger.log('Adaptör Modu         : ' + (MK_GMAIL.hasAdvancedApi() ? 'Gmail API (Sıfır-Kayıplı Delta Sync + ' + MK_TAXONOMY.getTotalColoredLabelCount() + ' Renkli Etiket)' : 'GmailApp Yedek Mod'));
  Logger.log('Motor Kapasitesi     : ' + MK_TAXONOMY.IDS.length + ' kategori + ' + MK_TAXONOMY.SPLIT_IDS.length + ' Split + ' + MK_TAXONOMY.WORKFLOW_IDS.length + ' iş akışı · ' + MK_DOMAINS.DOMAIN_COUNT + ' domain · ' + MK_PATTERNS.PATTERN_COUNT + ' kalıp');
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
        if (hasOurs) continue;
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

  if (batchStats.processed > 0) {
    mem.flush();
    MK_GMAIL.recordStats(batchStats);
    Logger.log('MailKatman (Yedek Mod): ' + batchStats.processed + ' mail ayrıldı (' + (Date.now() - runStart) + ' ms).');
  }
}
