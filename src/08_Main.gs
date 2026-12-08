/**
 * MailKatman v2.0 — Modül 08: Ana Giriş Noktaları, 7/24 Kuyruk İşçisi ve Yaşam Döngüsü Otomasyonu
 *
 * Apps Script üst menüsünden doğrudan çalıştırabileceğin fonksiyonlar:
 *   1) kurulumYap()           -> Tek tıkla kurulum: 26 renkli etiket, kişi öğrenme, 7/24 tetikleyici + bakım!
 *   2) mailleriAyir()         -> 7/24 arka plan ana işçisi (sıfır-kayıplı kuyruk + delta sync).
 *   3) ornekTestEt()          -> Son 10 gelen maili DEĞİŞTİRMEDEN test eder, 8 katman dökümünü yazar.
 *   4) gecmisiTara()          -> Gelen kutusundaki eski mailleri parti parti sınıflandırır.
 *   5) geriBildirimOgren()    -> Gmail'de elinle düzelttiğin etiketlerden göndericileri O(1) hafızaya alır.
 *   6) eskiMailleriTemizle()  -> (Opsiyonel) 24 saatlik eski OTP kodlarını & eski promosyonları arşivler.
 *   7) gunlukOzetGonder()     -> (Opsiyonel) Günün kategori ve phishing özetini kendine mail atar.
 *   8) kisileriOgren()        -> Gönderilenler klasöründen kişisel rehber önbelleğini yeniler.
 *   9) durumRaporu()          -> Toplam işlenen, kategori dağılımı, erken çıkış, kuyruk & hız raporu.
 *  10) durdur()               -> Tüm MailKatman tetikleyicilerini temizce durdurur.
 *  11) etiketleriTemizle()    -> Sadece Katman/* etiketlerini kaldırır (maillerine dokunmaz).
 */

var MK_MANAGED_HANDLERS = {
  mailleriAyir: true,
  gunlukBakimYap: true
};

/**
 * TEK TIKLA KURULUM (v2.0):
 * - 26 renkli Katman/* etiketini oluşturur
 * - Gönderilenler'den kişisel kişileri öğrenir
 * - 7/24 dakika bazlı ana tetikleyici + günlük bakım tetikleyicisi kurar
 * - İlk taramayı hemen çalıştırır
 */
function kurulumYap() {
  var mod = MK_GMAIL.hasAdvancedApi() ? 'Hızlı Mod (Gmail API Delta Sync + Renkli Etiket)' : 'Yedek Mod (GmailApp)';
  Logger.log('=== MailKatman v2.0 Kurulumu Başlıyor ===');
  Logger.log('Aktif Adaptör: ' + mod);

  MK_GMAIL.ensureAllLabels(true);
  Logger.log('1/4 -> ' + MK_TAXONOMY.IDS.length + ' renkli kategori etiketi (' + MK_TAXONOMY.getActivePrefix() + '/*) hazırlandı.');

  var contacts = MK_GMAIL.refreshRepliedContacts();
  Logger.log('2/4 -> Gönderilenler klasöründen ' + Object.keys(contacts).length + ' kişisel kişi öğrenildi.');

  durdur();

  var interval = MK_CONFIG.TRIGGER_INTERVAL_MINUTES || 1;
  ScriptApp.newTrigger('mailleriAyir')
    .timeBased()
    .everyMinutes(interval)
    .create();

  // Günlük bakım tetikleyicisi (geri bildirim öğrenme + opsiyonel OTP temizlik + opsiyonel günlük özet)
  var digestHour = MK_CONFIG.DAILY_DIGEST_HOUR !== undefined ? MK_CONFIG.DAILY_DIGEST_HOUR : 21;
  ScriptApp.newTrigger('gunlukBakimYap')
    .timeBased()
    .atHour(digestHour)
    .everyDays(1)
    .create();

  Logger.log('3/4 -> 7/24 ana tetikleyici (her ' + interval + ' dk) ve günlük bakım (' + digestHour + ':00) kuruldu.');

  Logger.log('4/4 -> İlk tarama çalıştırılıyor...');
  mailleriAyir();
  Logger.log('=== MailKatman v2.0 Hazır! Bilgisayarını kapatabilirsin, Google sunucularında 7/24 nöbette. ===');
}

/**
 * 7/24 ARKA PLAN ANA İŞÇİ (Her 1 dakikada bir otomatik uyanır).
 */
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
  } finally {
    lock.releaseLock();
  }
}

/**
 * GÜNLÜK BAKIM GÖREVİ (Günde 1 kez otomatik çalışır):
 * 1) Kullanıcının el ile yaptığı etiket düzeltmelerini öğrenir
 * 2) AUTO_CLEANUP_ENABLED açıksa eski OTP / Promosyonları temizler
 * 3) DAILY_DIGEST_ENABLED açıksa günlük özet maili gönderir
 */
function gunlukBakimYap() {
  if (MK_CONFIG.LEARN_FROM_USER_CORRECTIONS) {
    var learned = MK_GMAIL.learnFromUserCorrections();
    if (learned > 0) {
      Logger.log('MailKatman Bakım: ' + learned + ' yeni gönderici tercihi düzeltmelerinden öğrenildi.');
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
 * KULLANICI DÜZELTMELERİNDEN ÖĞRENME (Sıfır AI):
 * Elle başka Katman/* etiketine taşıdığın göndericileri kalıcı olarak öğrenir.
 */
function geriBildirimOgren() {
  var count = MK_GMAIL.learnFromUserCorrections();
  Logger.log('MailKatman: ' + count + ' gönderici tercihi el ile düzeltmelerinden öğrenildi.');
}

/**
 * ESKİ OTP & PROMOSYON YAŞAM DÖNGÜSÜ TEMİZLİĞİ (Opsiyonel):
 * MK_CONFIG.AUTO_CLEANUP_RULES kurallarına göre süresi dolmuş OTP/promosyonları gelen kutusundan arşivler.
 */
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
 * GÜNLÜK ÖZET RAPORU MAİLİ (Opsiyonel):
 * Kendi adresine günün kategori dökümünü ve yakalanan şüpheli phishing sayısını yollar.
 */
function gunlukOzetGonder() {
  var daily = MK_GMAIL.getDailyStats();
  var selfEmail = MK_GMAIL.getSelfEmail();
  if (!daily || daily.total === 0 || !selfEmail) return;

  var lines = [
    'MailKatman Günlük Özet (' + daily.date + ')',
    '========================================',
    'Toplam Sınıflandırılan Mail: ' + daily.total
  ];
  if (daily.phishing > 0) {
    lines.push('DIKKAT — Yakalanan Şüpheli/Phishing: ' + daily.phishing);
  }
  lines.push('', 'Kategori Dağılımı:');
  for (var cat in daily.byCategory) {
    lines.push('  • ' + MK_TAXONOMY.getFullLabelName(cat) + ': ' + daily.byCategory[cat]);
  }
  lines.push('', 'Sıfır yapay zeka · %100 deterministik · Google Apps Script');

  try {
    GmailApp.sendEmail(selfEmail, 'MailKatman Günlük Özet (' + daily.total + ' mail)', lines.join('\n'));
  } catch (e) {
    Logger.log('MailKatman Özet Maili Gönderilemedi: ' + e.message);
  }
}

/**
 * ESKİ MAİLLERİ TOPLUCA SINIFLANDIRMA (Sayfalamalı, zaman aşımına dayanıklı).
 */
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

/**
 * GÜVENLİ CANLI KURU TEST (Son 10 gelen maili DEĞİŞTİRMEDEN test eder — BUG #8 FIX dahil!).
 */
function ornekTestEt() {
  var context = {
    repliedContacts: MK_GMAIL.loadRepliedContacts(),
    learnedSenders: MK_GMAIL.loadLearnedSenders()
  };
  var threads = GmailApp.getInboxThreads(0, 10);
  if (!threads || threads.length === 0) {
    Logger.log('MailKatman: Gelen kutun boş görünüyor.');
    return;
  }

  Logger.log('=== MailKatman v2.0 Canlı Kuru Test (Son ' + threads.length + ' Yazışma — Etiketlere Dokunulmaz) ===');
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

    Logger.log(
      '[' + (i + 1) + '] ' + (res.ignored ? 'YOKSAYILDI' : res.label) +
      (res.secondaryLabel ? ' + ' + res.secondaryLabel : '') +
      ' (Skor: ' + res.score + ', Katman: L' + res.stoppedAtLayer +
      (res.earlyExit ? ' ERKEN-ÇIKIŞ' : ' GÖVDE') + ', ' + res.durationMs + 'ms)' +
      '\n    Gönderen : ' + meta.from +
      '\n    Konu     : ' + meta.subject +
      '\n    Sebepler : ' + res.reasons.slice(0, 6).join(' | ') +
      (res.unsubscribeUrl ? '\n    Çıkış    : ' + res.unsubscribeUrl : '')
    );
  }
}

function kisileriOgren() {
  var contacts = MK_GMAIL.refreshRepliedContacts();
  Logger.log('MailKatman: ' + Object.keys(contacts).length + ' kişisel kişi güncellendi.');
}

function durumRaporu() {
  var stats = MK_GMAIL.getStats();
  var queue = MK_GMAIL.loadPendingQueue();
  var learned = MK_GMAIL.loadLearnedSenders();
  var triggers = ScriptApp.getProjectTriggers();
  var activeMain = 0;
  var activeDaily = 0;
  for (var i = 0; i < triggers.length; i++) {
    var fn = triggers[i].getHandlerFunction();
    if (fn === 'mailleriAyir') activeMain++;
    if (fn === 'gunlukBakimYap') activeDaily++;
  }

  Logger.log('=== MailKatman v2.0 Durum Raporu ===');
  Logger.log('7/24 Ana Tetikleyici : ' + (activeMain > 0 ? 'AKTİF (' + activeMain + ')' : 'DURDURULMUŞ'));
  Logger.log('Günlük Bakım         : ' + (activeDaily > 0 ? 'AKTİF' : 'PASİF'));
  Logger.log('Adaptör Modu         : ' + (MK_GMAIL.hasAdvancedApi() ? 'Gmail API (Sıfır-Kayıplı Delta Sync + Renkli Etiket)' : 'GmailApp Yedek Mod'));
  Logger.log('Motor Kapasitesi     : ' + MK_TAXONOMY.IDS.length + ' kategori · ' + MK_DOMAINS.DOMAIN_COUNT + ' domain · ' + MK_PATTERNS.PATTERN_COUNT + ' kalıp');
  Logger.log('Bekleyen Kuyruk      : ' + queue.length + ' mesaj');
  Logger.log('Öğrenilen Tercih     : ' + Object.keys(learned).length + ' gönderici');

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
  if (stats.recentDecisions && stats.recentDecisions.length > 0) {
    Logger.log('--- Son Kararlar ---');
    for (var r = 0; r < stats.recentDecisions.length; r++) {
      Logger.log('  • ' + stats.recentDecisions[r]);
    }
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
  if (removed > 0) {
    Logger.log('MailKatman: ' + removed + ' adet tetikleyici durduruldu.');
  }
}

function etiketleriTemizle() {
  var prefix = MK_TAXONOMY.getActivePrefix();
  var labels = GmailApp.getUserLabels();
  var deleted = 0;
  for (var i = 0; i < labels.length; i++) {
    var name = labels[i].getName();
    if (name === prefix || (prefix && name.indexOf(prefix + '/') === 0)) {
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
// İÇ İŞÇİLER (Sıfır-Kayıplı Kuyruk + Delta Sync + Sheets Log + Backfill + Yedek)
// =============================================================================

function runIncrementalApiWorker(runStart, maxCount) {
  var delta = MK_GMAIL.fetchNewMessageIdsViaApi(maxCount);

  if (delta.messageIds.length === 0 && delta.overflowIds.length === 0) {
    MK_GMAIL.saveHistoryId(delta.nextHistoryId);
    return;
  }

  var labels = MK_GMAIL.ensureAllLabels(false);
  var context = {
    repliedContacts: MK_GMAIL.loadRepliedContacts(),
    learnedSenders: MK_GMAIL.loadLearnedSenders()
  };
  var batchStats = { processed: 0, earlyExits: 0, bodyInspections: 0, engineMs: 0, byCategory: {}, samples: [] };
  var processedThreads = Object.create(null);
  var senderUpdates = Object.create(null);
  var auditRows = [];
  var remainingUnprocessed = [];

  for (var i = 0; i < delta.messageIds.length; i++) {
    if ((Date.now() - runStart) > MK_CONFIG.MAX_EXECUTION_MS) {
      // BUG #2 FIX: Zaman aşımına yaklaşınca kalan mesajları kuyruğa aktar — ZERO LOSS!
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
      continue;
    }

    if (!apiMsg || !apiMsg.threadId || processedThreads[apiMsg.threadId]) continue;

    var lids = apiMsg.labelIds || [];
    if (lids.indexOf('SENT') !== -1 || lids.indexOf('DRAFT') !== -1 ||
        lids.indexOf('TRASH') !== -1 || lids.indexOf('SPAM') !== -1) {
      continue;
    }

    if (MK_CONFIG.SKIP_ALREADY_LABELED && MK_GMAIL.alreadyLabeledApi(lids, labels.ourLabelIds)) {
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
      MK_GMAIL.applyDecisionApi(meta.threadId, res, labels);
      batchStats.processed++;
      batchStats.engineMs += res.durationMs;
      batchStats.byCategory[res.category] = (batchStats.byCategory[res.category] || 0) + 1;
      if (res._addr && res._addr.email) {
        senderUpdates[res._addr.email] = res.category;
      }
      if (batchStats.samples.length < 5) {
        batchStats.samples.push(res.label + ' <- ' + meta.subject.substring(0, 48) + ' [' + (res.reasons[0] || '') + ']');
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

  // Taşan + zaman aşımından kalan mesajları kuyruğa kaydet, historyId'yi güvenle ilerlet!
  var nextQueue = remainingUnprocessed.concat(delta.overflowIds || []);
  MK_GMAIL.savePendingQueue(nextQueue);
  MK_GMAIL.saveHistoryId(delta.nextHistoryId);

  if (batchStats.processed > 0) {
    MK_GMAIL.saveSenderAssignments(senderUpdates);
    MK_GMAIL.recordStats(batchStats);
    MK_GMAIL.appendAuditRowsToSheet(auditRows);
    Logger.log('MailKatman: ' + batchStats.processed + ' mail ayrıldı (Kuyrukta kalan: ' + nextQueue.length + ', ' + (Date.now() - runStart) + ' ms).');
  }
}

function runBackfillApiWorker(runStart, batchSize) {
  var labels = MK_GMAIL.ensureAllLabels(false);
  var context = {
    repliedContacts: MK_GMAIL.loadRepliedContacts(),
    learnedSenders: MK_GMAIL.loadLearnedSenders()
  };
  var batchStats = { processed: 0, earlyExits: 0, bodyInspections: 0, engineMs: 0, byCategory: {}, samples: [] };
  var processedThreads = Object.create(null);
  var senderUpdates = Object.create(null);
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
      } catch (e) {
        continue;
      }

      if (!apiMsg || processedThreads[apiMsg.threadId]) continue;
      if (MK_CONFIG.SKIP_ALREADY_LABELED && MK_GMAIL.alreadyLabeledApi(apiMsg.labelIds, labels.ourLabelIds)) {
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
        MK_GMAIL.applyDecisionApi(meta.threadId, res, labels);
        batchStats.processed++;
        batchStats.engineMs += res.durationMs;
        batchStats.byCategory[res.category] = (batchStats.byCategory[res.category] || 0) + 1;
        if (res._addr && res._addr.email) senderUpdates[res._addr.email] = res.category;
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
    MK_GMAIL.saveSenderAssignments(senderUpdates);
    MK_GMAIL.recordStats(batchStats);
    MK_GMAIL.appendAuditRowsToSheet(auditRows);
  }
  Logger.log('MailKatman Geçmiş Tarama: ' + batchStats.processed + ' eski yazışma sınıflandırıldı (' + (Date.now() - runStart) + ' ms).');
}

function runFallbackWorker(runStart, maxCount, searchQuery) {
  var labels = MK_GMAIL.ensureAllLabels(false);
  var context = {
    repliedContacts: MK_GMAIL.loadRepliedContacts(),
    learnedSenders: MK_GMAIL.loadLearnedSenders()
  };
  var batchStats = { processed: 0, earlyExits: 0, bodyInspections: 0, engineMs: 0, byCategory: {}, samples: [] };
  var senderUpdates = Object.create(null);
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
          if (labels.ourLabelIds[tLabels[l].getName()]) {
            hasOurs = true;
            break;
          }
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
        MK_GMAIL.applyDecisionFallback(thread, res, labels);
        batchStats.processed++;
        batchStats.engineMs += res.durationMs;
        batchStats.byCategory[res.category] = (batchStats.byCategory[res.category] || 0) + 1;
        if (res._addr && res._addr.email) senderUpdates[res._addr.email] = res.category;
        if (batchStats.samples.length < 5) {
          batchStats.samples.push(res.label + ' <- ' + meta.subject.substring(0, 48));
        }
      }
    }

    if (threads.length < pageSize) break;
  }

  if (batchStats.processed > 0) {
    MK_GMAIL.saveSenderAssignments(senderUpdates);
    MK_GMAIL.recordStats(batchStats);
    Logger.log('MailKatman (Yedek Mod): ' + batchStats.processed + ' mail ayrıldı (' + (Date.now() - runStart) + ' ms).');
  }
}
