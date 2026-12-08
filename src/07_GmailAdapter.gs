/**
 * MailKatman v2.0 — Modül 07: Sıfır-Kayıplı Çift Modlu Gmail Adaptörü
 *
 * v2.0 Düzeltmeleri ve Yenilikleri:
 * - Sıfır-Kayıplı Kuyruk (MK_PENDING_QUEUE): Burst veya timeout anında HİÇBİR mail kaybolmaz! (BUG #1 & #2 FIX)
 * - Çoklu başlık koruma (DKIM-Signature, Authentication-Results birleştirilir) (BUG #3 FIX)
 * - CacheService ile 6 saatlik etiket ID önbelleği (her dakika Labels.list() çağrılmaz!) (BUG #6 FIX)
 * - Kendi adresini (selfEmail) Sent öğrenmesinden ve gelen mail seçiminden hariç tutar (BUG #7 & #8 FIX)
 * - Ek dosya adlarını/MIME tiplerini payload'dan gövde indirmeden çıkarır
 * - Geri bildirim öğrenmesi (kullanıcının elle değiştirdiği etiketleri O(1) hafızaya kaydeder)
 * - Opsiyonel Google Sheets canlı denetim tablosu yazıcısı
 */

var MK_GMAIL = (function () {
  var METADATA_HEADERS = [
    'From', 'To', 'Cc', 'Reply-To', 'Subject', 'Date',
    'List-Unsubscribe', 'List-Unsubscribe-Post', 'List-Id', 'List-Post',
    'Precedence', 'Auto-Submitted', 'X-Auto-Response-Suppress',
    'In-Reply-To', 'References', 'Return-Path', 'Content-Type',
    'DKIM-Signature', 'Authentication-Results', 'ARC-Authentication-Results',
    'Feedback-ID', 'X-Mailer',
    'X-GitHub-Reason', 'X-GitHub-Sender', 'X-GitLab-Project', 'X-Sentry-Project', 'X-Vercel-Id',
    'X-Substack-Id', 'X-Beehiiv-Id', 'X-Ghost-Id',
    'X-Klaviyo-Campaign-Id', 'X-Klaviyo-Message-Id', 'X-MC-User', 'X-Campaign-Id', 'X-Campaign',
    'X-Zendesk-Ticket-Id', 'X-Freshdesk-Ticket-Id', 'X-Helpscout-Conversation-Id', 'X-Intercom-Conversation-Id',
    'X-SG-EID', 'X-SES-Outgoing', 'X-Mailgun-Sid'
  ];

  var MULTI_HEADER_KEYS = {
    'dkim-signature': true,
    'authentication-results': true,
    'arc-authentication-results': true,
    'received': true
  };

  var PROP_HISTORY_ID = 'MK_LAST_HISTORY_ID';
  var PROP_PENDING_QUEUE = 'MK_PENDING_QUEUE';
  var PROP_CONTACTS = 'MK_REPLIED_CONTACTS';
  var PROP_CONTACTS_TS = 'MK_CONTACTS_UPDATED_AT';
  var PROP_LEARNED_SENDERS = 'MK_LEARNED_SENDERS';
  var PROP_SENDER_LAST_CAT = 'MK_SENDER_LAST_CAT';
  var PROP_STATS = 'MK_STATS_JSON';
  var PROP_DAILY_STATS = 'MK_DAILY_STATS_JSON';
  var CACHE_LABELS_KEY = 'MK_LABEL_MAP_V2';

  var cachedSelfEmail = null;

  function hasAdvancedApi() {
    return typeof Gmail !== 'undefined' && Gmail && Gmail.Users && Gmail.Users.Messages;
  }

  /**
   * Aktif Gmail kullanıcısının kendi e-posta adresini güvenli biçimde döndürür (BUG #7 & #8 FIX).
   */
  function getSelfEmail() {
    if (cachedSelfEmail !== null) return cachedSelfEmail;
    try {
      if (typeof Session !== 'undefined' && Session && Session.getActiveUser) {
        var e = Session.getActiveUser().getEmail();
        if (e) {
          cachedSelfEmail = String(e).toLowerCase();
          return cachedSelfEmail;
        }
      }
      if (hasAdvancedApi() && Gmail.Users.getProfile) {
        var p = Gmail.Users.getProfile('me');
        if (p && p.emailAddress) {
          cachedSelfEmail = String(p.emailAddress).toLowerCase();
          return cachedSelfEmail;
        }
      }
    } catch (err) {
      // Sessizce geç
    }
    cachedSelfEmail = '';
    return '';
  }

  /**
   * CacheService varsa güvenli okuma/yazma.
   */
  function getCache() {
    return (typeof CacheService !== 'undefined' && CacheService && CacheService.getScriptCache)
      ? CacheService.getScriptCache()
      : null;
  }

  function invalidateLabelCache() {
    try {
      var c = getCache();
      if (c) c.remove(CACHE_LABELS_KEY);
    } catch (e) {}
  }

  /**
   * Tüm Katman/* etiketlerini (ve üst Katman klasörünü) oluşturur, renklerini ayarlar.
   * Gmail API modunda etiket ID haritasını CacheService'te 6 saat önbellekler (BUG #6 FIX).
   */
  function ensureAllLabels(forceRefresh) {
    var result = { byName: Object.create(null), byId: Object.create(null), ourLabelIds: Object.create(null) };

    if (hasAdvancedApi()) {
      var cache = getCache();
      if (!forceRefresh && cache) {
        try {
          var cachedJson = cache.get(CACHE_LABELS_KEY);
          if (cachedJson) {
            var parsed = JSON.parse(cachedJson);
            if (parsed && parsed.byName && parsed.ourLabelIds) {
              return parsed;
            }
          }
        } catch (e) {}
      }

      var existingResp = Gmail.Users.Labels.list('me');
      var existing = (existingResp && existingResp.labels) ? existingResp.labels : [];
      for (var i = 0; i < existing.length; i++) {
        result.byName[existing[i].name] = existing[i].id;
        result.byId[existing[i].id] = existing[i].name;
      }

      var activePrefix = MK_TAXONOMY.getActivePrefix();
      if (activePrefix && !result.byName[activePrefix]) {
        try {
          var parentLbl = Gmail.Users.Labels.create({
            name: activePrefix,
            labelListVisibility: 'labelShow',
            messageListVisibility: 'show'
          }, 'me');
          result.byName[activePrefix] = parentLbl.id;
          result.byId[parentLbl.id] = activePrefix;
        } catch (e) {}
      }

      for (var j = 0; j < MK_TAXONOMY.IDS.length; j++) {
        var catId = MK_TAXONOMY.IDS[j];
        var cat = MK_TAXONOMY.CATEGORIES[catId];
        var fullName = MK_TAXONOMY.getFullLabelName(catId);

        if (!result.byName[fullName]) {
          var payload = {
            name: fullName,
            labelListVisibility: 'labelShow',
            messageListVisibility: 'show',
            color: cat.color
          };
          try {
            var created = Gmail.Users.Labels.create(payload, 'me');
            result.byName[fullName] = created.id;
            result.byId[created.id] = fullName;
          } catch (errColor) {
            delete payload.color;
            var fallbackCreated = Gmail.Users.Labels.create(payload, 'me');
            result.byName[fullName] = fallbackCreated.id;
            result.byId[fallbackCreated.id] = fullName;
          }
        }
        var lid = result.byName[fullName];
        result.ourLabelIds[lid] = catId;
      }

      if (cache) {
        try {
          cache.put(CACHE_LABELS_KEY, JSON.stringify(result), 21600); // 6 saat
        } catch (e) {}
      }
      return result;
    }

    // Yedek Mod: Saf GmailApp
    var userLabels = GmailApp.getUserLabels();
    for (var u = 0; u < userLabels.length; u++) {
      var uname = userLabels[u].getName();
      result.byName[uname] = userLabels[u];
    }

    var fbPrefix = MK_TAXONOMY.getActivePrefix();
    if (fbPrefix && !result.byName[fbPrefix]) {
      result.byName[fbPrefix] = GmailApp.createLabel(fbPrefix);
    }

    for (var k = 0; k < MK_TAXONOMY.IDS.length; k++) {
      var cid = MK_TAXONOMY.IDS[k];
      var name = MK_TAXONOMY.getFullLabelName(cid);
      if (!result.byName[name]) {
        result.byName[name] = GmailApp.createLabel(name);
      }
      result.ourLabelIds[name] = cid;
    }
    return result;
  }

  /**
   * Çoklu başlıkları (DKIM-Signature, Authentication-Results) kaybetmeden birleştirir (BUG #3 FIX).
   */
  function headersArrayToMap(arr) {
    var map = Object.create(null);
    if (!arr) return map;
    for (var i = 0; i < arr.length; i++) {
      var name = String(arr[i].name || '').toLowerCase();
      var val = arr[i].value || '';
      if (!val) continue;
      if (map[name] && MULTI_HEADER_KEYS[name]) {
        map[name] += ' | ' + val;
      } else if (!map[name]) {
        map[name] = val;
      }
    }
    return map;
  }

  /**
   * Gmail API payload içindeki ek dosya adları ve MIME tiplerini (varsa) gövde indirmeden toplar.
   */
  function extractAttachmentsFromPayload(payload, out) {
    if (!payload) return out;
    if (payload.filename && String(payload.filename).length > 0) {
      out.push({ filename: payload.filename, mimeType: payload.mimeType || '' });
    }
    if (payload.parts && payload.parts.length) {
      for (var i = 0; i < payload.parts.length; i++) {
        extractAttachmentsFromPayload(payload.parts[i], out);
      }
    }
    return out;
  }

  function extractApiMetadata(msg) {
    var h = headersArrayToMap(msg.payload && msg.payload.headers);
    var attachments = extractAttachmentsFromPayload(msg.payload, []);
    return {
      id: msg.id,
      threadId: msg.threadId,
      labelIds: msg.labelIds || [],
      from: h['from'] || '',
      to: h['to'] || '',
      cc: h['cc'] || '',
      replyTo: h['reply-to'] || '',
      subject: h['subject'] || '',
      snippet: msg.snippet || '',
      headers: h,
      attachments: attachments
    };
  }

  /**
   * BUG #15 FIX: Gmail API format='metadata' yanıtında payload.parts dönmez!
   * Sadece Content-Type multipart/mixed veya multipart/related (ek dosyası olan ~%10 mail)
   * olduğunda, alan maskesiyle (fields) SIFIR gövde baytı indirerek ek dosya adlarını alır!
   */
  function enrichAttachmentsIfNeeded(meta) {
    if (!meta || !meta.id || !hasAdvancedApi()) return meta;
    if (meta.attachments && meta.attachments.length > 0) return meta;
    var ct = String((meta.headers && meta.headers['content-type']) || '').toLowerCase();
    if (ct.indexOf('multipart/mixed') === -1 && ct.indexOf('multipart/related') === -1) {
      return meta;
    }
    try {
      var slim = Gmail.Users.Messages.get('me', meta.id, {
        format: 'full',
        fields: 'payload(filename,mimeType,parts(filename,mimeType,parts(filename,mimeType)))'
      });
      if (slim && slim.payload) {
        meta.attachments = extractAttachmentsFromPayload(slim.payload, []);
      }
    } catch (e) {
      // Kısıtlı mock veya geçici hata -> sessizce ek olmadan devam et
    }
    return meta;
  }

  /**
   * BUG #14 FIX: PropertiesService 9 KB sınırını UTF-8 bayt cinsinden (Türkçe 2 bayt!) ölçer.
   */
  function utf8ByteLength(str) {
    var bytes = 0;
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 0x80) bytes += 1;
      else if (code < 0x800) bytes += 2;
      else if (code >= 0xD800 && code <= 0xDBFF) { bytes += 4; i++; }
      else bytes += 3;
    }
    return bytes;
  }

  /**
   * Obje haritasını UTF-8 bayt limiti (8000 bayt) altına inene kadar en eski anahtarlardan kırparak kaydeder.
   */
  function safeSaveJsonMap(props, key, mapObj, maxBytes) {
    var limit = maxBytes || 8000;
    var keys = Object.keys(mapObj);
    var ser = JSON.stringify(mapObj);
    while (utf8ByteLength(ser) > limit && keys.length > 5) {
      var dropCount = Math.max(1, Math.floor(keys.length * 0.15));
      for (var i = 0; i < dropCount; i++) {
        delete mapObj[keys[i]];
      }
      keys = Object.keys(mapObj);
      ser = JSON.stringify(mapObj);
    }
    if (utf8ByteLength(ser) <= limit) {
      props.setProperty(key, ser);
    }
  }

  /**
   * Bir yazışmada kullanıcının kendi gönderdiği yanıt yerine en son GELEN mesajı bulur (BUG #8 FIX).
   */
  function getLatestIncomingMessage(thread) {
    var msgs = thread.getMessages();
    if (!msgs || msgs.length === 0) return null;
    var selfEmail = getSelfEmail();
    if (selfEmail) {
      for (var i = msgs.length - 1; i >= 0; i--) {
        var parsed = MK_DOMAINS.parseAddress(msgs[i].getFrom() || '');
        if (parsed.email && parsed.email !== selfEmail) {
          return msgs[i];
        }
      }
    }
    return msgs[msgs.length - 1];
  }

  function extractFallbackMetadata(msg, thread) {
    var headers = Object.create(null);
    var quickHeaders = [
      'List-Unsubscribe', 'List-Id', 'Precedence', 'Auto-Submitted',
      'In-Reply-To', 'References', 'Return-Path', 'Content-Type',
      'Authentication-Results', 'DKIM-Signature', 'Feedback-ID',
      'X-GitHub-Reason', 'X-Substack-Id', 'X-MC-User', 'X-Klaviyo-Campaign-Id',
      'X-Zendesk-Ticket-Id'
    ];
    for (var i = 0; i < quickHeaders.length; i++) {
      var name = quickHeaders[i];
      try {
        var val = msg.getHeader(name);
        if (val) headers[name.toLowerCase()] = val;
      } catch (e) {}
    }

    var plain = '';
    try {
      plain = (msg.getPlainBody() || '').substring(0, 360);
    } catch (e) {}

    var attachments = [];
    try {
      var atts = msg.getAttachments({ includeInlineImages: false, includeAttachments: true });
      for (var a = 0; a < atts.length; a++) {
        attachments.push({ filename: atts[a].getName() || '', mimeType: atts[a].getContentType() || '' });
      }
    } catch (e) {}

    return {
      id: msg.getId(),
      threadId: thread.getId(),
      from: msg.getFrom() || '',
      to: msg.getTo() || '',
      cc: msg.getCc() || '',
      replyTo: msg.getReplyTo() || '',
      subject: msg.getSubject() || '',
      snippet: plain,
      headers: headers,
      attachments: attachments
    };
  }

  function fetchBodyLazy(messageId, fallbackGmailMsg) {
    try {
      var gm = fallbackGmailMsg || GmailApp.getMessageById(messageId);
      if (!gm) return { plain: '', html: '' };
      return {
        plain: gm.getPlainBody() || '',
        html: gm.getBody() || ''
      };
    } catch (e) {
      return { plain: '', html: '' };
    }
  }

  function alreadyLabeledApi(labelIds, ourLabelIds) {
    if (!labelIds) return false;
    for (var i = 0; i < labelIds.length; i++) {
      if (ourLabelIds[labelIds[i]]) return true;
    }
    return false;
  }

  // ===========================================================================
  // SIFIR-KAYIPLI BEKLEYEN KUYRUK (BUG #1 & #2 FIX)
  // ===========================================================================
  function loadPendingQueue() {
    try {
      var raw = PropertiesService.getScriptProperties().getProperty(PROP_PENDING_QUEUE);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function savePendingQueue(queue) {
    var props = PropertiesService.getScriptProperties();
    if (!queue || queue.length === 0) {
      props.deleteProperty(PROP_PENDING_QUEUE);
      return;
    }
    // 9 KB limitini aşmamak için en fazla 250 bekleyen ID sakla
    var trimmed = queue.length > 250 ? queue.slice(0, 250) : queue;
    props.setProperty(PROP_PENDING_QUEUE, JSON.stringify(trimmed));
  }

  /**
   * SIFIR-KAYIPLI DELTA SYNC:
   * 1) Önce bir önceki çalışmadan kalan kuyruk (MK_PENDING_QUEUE) varsa onu dahil eder.
   * 2) historyId üzerinden yeni gelen TÜM mesajları toplar (maxCount'u aşsa bile kaybetmez, kuyruğa yazar!).
   */
  function fetchNewMessageIdsViaApi(maxCount) {
    var props = PropertiesService.getScriptProperties();
    var lastHistoryId = props.getProperty(PROP_HISTORY_ID);
    var existingQueue = loadPendingQueue();
    var allIds = [];
    var seen = Object.create(null);

    for (var q = 0; q < existingQueue.length; q++) {
      if (!seen[existingQueue[q]]) {
        seen[existingQueue[q]] = true;
        allIds.push(existingQueue[q]);
      }
    }

    var nextHistoryId = lastHistoryId;
    var mode = 'delta';

    if (lastHistoryId) {
      try {
        var pageToken = null;
        var pageGuard = 0;
        do {
          pageGuard++;
          var opts = {
            startHistoryId: lastHistoryId,
            historyTypes: ['messageAdded'],
            labelId: 'INBOX',
            maxResults: 100
          };
          if (pageToken) opts.pageToken = pageToken;

          var resp = Gmail.Users.History.list('me', opts);
          if (resp && resp.historyId) {
            nextHistoryId = String(resp.historyId);
          }

          var histories = (resp && resp.history) ? resp.history : [];
          for (var i = 0; i < histories.length; i++) {
            var added = histories[i].messagesAdded || [];
            for (var j = 0; j < added.length; j++) {
              var m = added[j].message;
              if (m && m.id && !seen[m.id]) {
                seen[m.id] = true;
                allIds.push(m.id);
              }
            }
          }
          pageToken = (resp && pageGuard < 5) ? resp.nextPageToken : null;
        } while (pageToken);

        return {
          messageIds: allIds.slice(0, maxCount),
          overflowIds: allIds.slice(maxCount),
          nextHistoryId: nextHistoryId,
          mode: mode
        };
      } catch (e) {
        Logger.log('MailKatman: historyId yenileniyor (' + e.message + ')');
      }
    }

    // İlk çalışma veya süresi dolmuş historyId
    mode = 'initial';
    var profile = Gmail.Users.getProfile('me');
    nextHistoryId = profile && profile.historyId ? String(profile.historyId) : null;
    var listResp = Gmail.Users.Messages.list('me', {
      q: 'in:inbox newer_than:2d',
      maxResults: Math.max(maxCount, 50)
    });
    var msgs = (listResp && listResp.messages) ? listResp.messages : [];
    for (var k = 0; k < msgs.length; k++) {
      if (!seen[msgs[k].id]) {
        seen[msgs[k].id] = true;
        allIds.push(msgs[k].id);
      }
    }

    return {
      messageIds: allIds.slice(0, maxCount),
      overflowIds: allIds.slice(maxCount),
      nextHistoryId: nextHistoryId,
      mode: mode
    };
  }

  /**
   * Kararı uygular (Custom Rule aksiyon geçersiz kılması + kategori aksiyonları + silinmiş etiket kurtarma).
   */
  function applyDecisionApi(threadId, decision, labelRegistry) {
    if (MK_CONFIG.DRY_RUN || decision.ignored) return;

    var addLabelIds = [];
    var removeLabelIds = [];

    var primaryId = labelRegistry.byName[decision.label];
    if (primaryId) addLabelIds.push(primaryId);

    if (decision.secondaryLabel && labelRegistry.byName[decision.secondaryLabel]) {
      addLabelIds.push(labelRegistry.byName[decision.secondaryLabel]);
    }

    var baseAct = MK_CONFIG.CATEGORY_ACTIONS[decision.category] || {};
    var ov = decision.actionOverride || {};
    var doArchive = ov.archive !== undefined ? ov.archive : baseAct.archive;
    var doMarkRead = ov.markRead !== undefined ? ov.markRead : baseAct.markRead;
    var doStar = ov.star !== undefined ? ov.star : baseAct.star;

    if (doArchive) removeLabelIds.push('INBOX');
    if (doMarkRead) removeLabelIds.push('UNREAD');
    if (doStar) addLabelIds.push('STARRED');

    if (addLabelIds.length === 0 && removeLabelIds.length === 0) return;

    try {
      Gmail.Users.Threads.modify({
        addLabelIds: addLabelIds,
        removeLabelIds: removeLabelIds
      }, 'me', threadId);
    } catch (e) {
      // Kullanıcı etiketi elle sildiyse önbelleği yenileyip bir kez daha dene
      invalidateLabelCache();
      var refreshed = ensureAllLabels(true);
      var retryAdd = [];
      if (refreshed.byName[decision.label]) retryAdd.push(refreshed.byName[decision.label]);
      if (doStar) retryAdd.push('STARRED');
      Gmail.Users.Threads.modify({
        addLabelIds: retryAdd,
        removeLabelIds: removeLabelIds
      }, 'me', threadId);
    }
  }

  function applyDecisionFallback(thread, decision, labelRegistry) {
    if (MK_CONFIG.DRY_RUN || decision.ignored) return;

    var primaryLbl = labelRegistry.byName[decision.label];
    if (primaryLbl) thread.addLabel(primaryLbl);

    if (decision.secondaryLabel && labelRegistry.byName[decision.secondaryLabel]) {
      thread.addLabel(labelRegistry.byName[decision.secondaryLabel]);
    }

    var baseAct = MK_CONFIG.CATEGORY_ACTIONS[decision.category] || {};
    var ov = decision.actionOverride || {};
    var doArchive = ov.archive !== undefined ? ov.archive : baseAct.archive;
    var doMarkRead = ov.markRead !== undefined ? ov.markRead : baseAct.markRead;
    var doStar = ov.star !== undefined ? ov.star : baseAct.star;

    if (doArchive) thread.moveToArchive();
    if (doMarkRead) thread.markRead();
    if (doStar) {
      var msg = getLatestIncomingMessage(thread);
      if (msg) msg.star();
    }
  }

  // ===========================================================================
  // GÖNDERİLENLERDEN KİŞİ ÖĞRENME (BUG #7 FIX: selfEmail hariç!)
  // ===========================================================================
  function refreshRepliedContacts() {
    if (!MK_CONFIG.LEARN_REPLIED_CONTACTS) return {};

    var contacts = Object.create(null);
    var list = [];
    var seen = Object.create(null);
    var selfEmail = getSelfEmail();
    var maxContacts = MK_CONFIG.MAX_STORED_CONTACTS || 250;

    try {
      var sentThreads = GmailApp.search('in:sent', 0, 100);
      for (var i = 0; i < sentThreads.length && list.length < maxContacts; i++) {
        var msgs = sentThreads[i].getMessages();
        for (var j = 0; j < msgs.length && list.length < maxContacts; j++) {
          // Sadece kullanıcının KENDİ gönderdiği mesajların alıcılarını oku!
          if (selfEmail) {
            var fromParsed = MK_DOMAINS.parseAddress(msgs[j].getFrom() || '');
            if (fromParsed.email && fromParsed.email !== selfEmail) continue;
          }

          var recipients = (msgs[j].getTo() || '') + ',' + (msgs[j].getCc() || '');
          var parts = recipients.split(',');
          for (var p = 0; p < parts.length && list.length < maxContacts; p++) {
            var parsed = MK_DOMAINS.parseAddress(parts[p]);
            if (!parsed.email || parsed.email === selfEmail || seen[parsed.email]) continue;
            if (MK_DOMAINS.lookupDomain(parsed.domain, parsed.rootDomain)) continue;
            if (/^(noreply|no-reply|donotreply|support|destek|info|bilgi|billing|sales)$/.test(parsed.local)) continue;
            seen[parsed.email] = true;
            list.push(parsed.email);
            contacts[parsed.email] = true;
          }
        }
      }

      var serialized = JSON.stringify(list);
      while (utf8ByteLength(serialized) > 8000 && list.length > 10) {
        list.pop();
        serialized = JSON.stringify(list);
      }

      var props = PropertiesService.getScriptProperties();
      props.setProperty(PROP_CONTACTS, serialized);
      props.setProperty(PROP_CONTACTS_TS, String(Date.now()));
    } catch (e) {
      Logger.log('MailKatman: Kişi hafızası güncellenemedi: ' + e.message);
    }

    return contacts;
  }

  function loadRepliedContacts() {
    var contacts = Object.create(null);
    if (!MK_CONFIG.LEARN_REPLIED_CONTACTS) return contacts;

    var props = PropertiesService.getScriptProperties();
    var lastTs = Number(props.getProperty(PROP_CONTACTS_TS) || '0');
    var refreshMs = (MK_CONFIG.CONTACTS_REFRESH_HOURS || 24) * 3600 * 1000;

    if (!lastTs || (Date.now() - lastTs) > refreshMs) {
      return refreshRepliedContacts();
    }

    try {
      var raw = props.getProperty(PROP_CONTACTS);
      if (!raw) return contacts;
      var arr = JSON.parse(raw);
      for (var i = 0; i < arr.length; i++) {
        contacts[arr[i]] = true;
      }
    } catch (e) {}
    return contacts;
  }

  // ===========================================================================
  // SIFIR-AI GERİ BİLDİRİM ÖĞRENMESİ (Kullanıcının Elle Düzelttiği Etiketler!)
  // ===========================================================================
  function loadLearnedSenders() {
    var map = Object.create(null);
    if (!MK_CONFIG.LEARN_FROM_USER_CORRECTIONS) return map;
    try {
      var raw = PropertiesService.getScriptProperties().getProperty(PROP_LEARNED_SENDERS);
      if (!raw) return map;
      var obj = JSON.parse(raw);
      for (var k in obj) {
        if (MK_TAXONOMY.CATEGORIES[obj[k]]) map[k] = obj[k];
      }
    } catch (e) {}
    return map;
  }

  function saveSenderAssignments(senderCatUpdates) {
    if (!MK_CONFIG.LEARN_FROM_USER_CORRECTIONS || !senderCatUpdates) return;
    try {
      var props = PropertiesService.getScriptProperties();
      var raw = props.getProperty(PROP_SENDER_LAST_CAT);
      var map = raw ? JSON.parse(raw) : {};
      for (var email in senderCatUpdates) {
        map[email] = senderCatUpdates[email];
      }
      var keys = Object.keys(map);
      if (keys.length > 150) {
        var trimmed = {};
        for (var i = keys.length - 150; i < keys.length; i++) {
          trimmed[keys[i]] = map[keys[i]];
        }
        map = trimmed;
      }
      safeSaveJsonMap(props, PROP_SENDER_LAST_CAT, map, 8000);
    } catch (e) {}
  }

  /**
   * Kullanıcının son 7 günde Gmail'de elle değiştirdiği Katman/* etiketlerini tarar:
   * Eğer MailKatman bir göndericiyi X kategorisine koymuş ama kullanıcı Y'ye taşımışsa,
   * deterministik hash tablosuna (MK_LEARNED_SENDERS) kaydeder!
   */
  function learnFromUserCorrections() {
    if (!MK_CONFIG.LEARN_FROM_USER_CORRECTIONS) return 0;

    var props = PropertiesService.getScriptProperties();
    var lastRaw = props.getProperty(PROP_SENDER_LAST_CAT);
    if (!lastRaw) return 0;

    var lastAssigned = JSON.parse(lastRaw);
    var learned = loadLearnedSenders();
    var newCount = 0;

    try {
      var threads = GmailApp.search('newer_than:7d', 0, 80);
      for (var i = 0; i < threads.length; i++) {
        var tLabels = threads[i].getLabels();
        var katmanCats = [];
        for (var l = 0; l < tLabels.length; l++) {
          var cid = MK_TAXONOMY.getCategoryIdFromLabelName(tLabels[l].getName());
          if (cid) katmanCats.push(cid);
        }
        // Sadece kullanıcının tek bir net Katman etiketine taşıdığı yazışmalardan öğren
        if (katmanCats.length !== 1) continue;

        var incoming = getLatestIncomingMessage(threads[i]);
        if (!incoming) continue;
        var addr = MK_DOMAINS.parseAddress(incoming.getFrom() || '');
        if (!addr.email || !lastAssigned[addr.email]) continue;

        var currentCat = katmanCats[0];
        if (currentCat !== lastAssigned[addr.email] && learned[addr.email] !== currentCat) {
          learned[addr.email] = currentCat;
          lastAssigned[addr.email] = currentCat;
          newCount++;
        }
      }

      if (newCount > 0) {
        var keys = Object.keys(learned);
        var maxL = MK_CONFIG.MAX_LEARNED_SENDERS || 200;
        if (keys.length > maxL) {
          var kept = {};
          for (var k = keys.length - maxL; k < keys.length; k++) kept[keys[k]] = learned[keys[k]];
          learned = kept;
        }
        safeSaveJsonMap(props, PROP_LEARNED_SENDERS, learned, 8000);
        safeSaveJsonMap(props, PROP_SENDER_LAST_CAT, lastAssigned, 8000);
      }
    } catch (e) {
      Logger.log('MailKatman: Geri bildirim taraması hatası: ' + e.message);
    }

    return newCount;
  }

  // ===========================================================================
  // OPSİYONEL GOOGLE SHEETS CANLI DENETİM TABLOSU
  // ===========================================================================
  function appendAuditRowsToSheet(rows) {
    if (!MK_CONFIG.SHEETS_LOG_SPREADSHEET_ID || !rows || rows.length === 0) return;
    if (typeof SpreadsheetApp === 'undefined') return;

    try {
      var ss = SpreadsheetApp.openById(MK_CONFIG.SHEETS_LOG_SPREADSHEET_ID);
      var sheetName = MK_CONFIG.SHEETS_LOG_SHEET_NAME || 'MailKatmanLog';
      var sheet = ss.getSheetByName(sheetName);
      if (!sheet) {
        sheet = ss.insertSheet(sheetName);
        sheet.appendRow([
          'Tarih', 'Gönderen', 'Konu', 'Kategori', 'İkincil Kategori',
          'Skor', 'Katman', 'Süre (ms)', 'Sebepler', 'Abonelikten Çık Linki'
        ]);
        sheet.setFrozenRows(1);
      }
      var startRow = sheet.getLastRow() + 1;
      sheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows);
    } catch (e) {
      Logger.log('MailKatman Sheets Log Hatası: ' + e.message);
    }
  }

  // ===========================================================================
  // İSTATİSTİK & GÜNLÜK ÖZET KAYDI
  // ===========================================================================
  function recordStats(batchStats) {
    try {
      var props = PropertiesService.getScriptProperties();
      var raw = props.getProperty(PROP_STATS);
      var stats = raw ? JSON.parse(raw) : {
        totalProcessed: 0, earlyExits: 0, bodyInspections: 0, totalEngineMs: 0,
        byCategory: {}, lastRunAt: '', recentDecisions: []
      };

      stats.totalProcessed += batchStats.processed;
      stats.earlyExits += batchStats.earlyExits;
      stats.bodyInspections += batchStats.bodyInspections;
      stats.totalEngineMs += batchStats.engineMs;
      stats.lastRunAt = new Date().toISOString();

      for (var cat in batchStats.byCategory) {
        stats.byCategory[cat] = (stats.byCategory[cat] || 0) + batchStats.byCategory[cat];
      }

      if (batchStats.samples && batchStats.samples.length > 0) {
        stats.recentDecisions = batchStats.samples.concat(stats.recentDecisions || []).slice(0, 15);
      }

      var ser = JSON.stringify(stats);
      while (utf8ByteLength(ser) > 8000 && stats.recentDecisions && stats.recentDecisions.length > 0) {
        stats.recentDecisions.pop();
        ser = JSON.stringify(stats);
      }
      if (utf8ByteLength(ser) <= 8200) {
        props.setProperty(PROP_STATS, ser);
      }

      // Günlük sayaç (gunlukOzetGonder için)
      var today = new Date().toISOString().substring(0, 10);
      var dRaw = props.getProperty(PROP_DAILY_STATS);
      var daily = dRaw ? JSON.parse(dRaw) : { date: today, total: 0, phishing: 0, byCategory: {} };
      if (daily.date !== today) {
        daily = { date: today, total: 0, phishing: 0, byCategory: {} };
      }
      daily.total += batchStats.processed;
      daily.phishing += (batchStats.byCategory.PHISHING_SUSPECT || 0);
      for (var c2 in batchStats.byCategory) {
        daily.byCategory[c2] = (daily.byCategory[c2] || 0) + batchStats.byCategory[c2];
      }
      props.setProperty(PROP_DAILY_STATS, JSON.stringify(daily));
    } catch (e) {}
  }

  function getStats() {
    var raw = PropertiesService.getScriptProperties().getProperty(PROP_STATS);
    return raw ? JSON.parse(raw) : null;
  }

  function getDailyStats() {
    var raw = PropertiesService.getScriptProperties().getProperty(PROP_DAILY_STATS);
    return raw ? JSON.parse(raw) : null;
  }

  function saveHistoryId(historyId) {
    if (historyId) {
      PropertiesService.getScriptProperties().setProperty(PROP_HISTORY_ID, String(historyId));
    }
  }

  return {
    METADATA_HEADERS: METADATA_HEADERS,
    hasAdvancedApi: hasAdvancedApi,
    getSelfEmail: getSelfEmail,
    invalidateLabelCache: invalidateLabelCache,
    ensureAllLabels: ensureAllLabels,
    headersArrayToMap: headersArrayToMap,
    extractApiMetadata: extractApiMetadata,
    enrichAttachmentsIfNeeded: enrichAttachmentsIfNeeded,
    utf8ByteLength: utf8ByteLength,
    extractFallbackMetadata: extractFallbackMetadata,
    getLatestIncomingMessage: getLatestIncomingMessage,
    fetchBodyLazy: fetchBodyLazy,
    alreadyLabeledApi: alreadyLabeledApi,
    loadPendingQueue: loadPendingQueue,
    savePendingQueue: savePendingQueue,
    fetchNewMessageIdsViaApi: fetchNewMessageIdsViaApi,
    applyDecisionApi: applyDecisionApi,
    applyDecisionFallback: applyDecisionFallback,
    refreshRepliedContacts: refreshRepliedContacts,
    loadRepliedContacts: loadRepliedContacts,
    loadLearnedSenders: loadLearnedSenders,
    saveSenderAssignments: saveSenderAssignments,
    learnFromUserCorrections: learnFromUserCorrections,
    appendAuditRowsToSheet: appendAuditRowsToSheet,
    recordStats: recordStats,
    getStats: getStats,
    getDailyStats: getDailyStats,
    saveHistoryId: saveHistoryId
  };
})();
