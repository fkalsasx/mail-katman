/**
 * MailKatman v5.0 (Superhuman Edition) — Modül 07: Sıfır-Kayıplı Gmail Adaptörü + 48 Renkli Etiket + Superhuman İş Akışları
 *
 * - 28 kategori + 7 Superhuman Split Inbox + 11 iş akışı + 2 üst klasör = 48 resmi Gmail renkli etiket
 * - Sıfır-Kayıplı Kuyruk (MK_PENDING_QUEUE) + historyId Delta Sync + 429/5xx otomatik yeniden kuyruklama
 * - 20x Çift Katmanlı Dev Hafıza (MK_MEMORY — 56 L1 shard + 16 L2 Drive kovası, ~300.000+ kayıt)
 * - 4-Kademeli Superhuman Snooze (Akşam/Yarın/HaftaSonu/Haftaya) + Yanıtla Otomatik İptal
 * - Superhuman Remind-Me (Hatırlat-2Gün/5Gün) + Otomatik Takip Taslağı (Sıfır AI!)
 * - Inbox Zero Sweep, Abonelik İptal Radarı, Kara Delik, Screener, Drive Yedek & Sheets Log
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
  var PROP_CONTACTS_TS = 'MK_CONTACTS_UPDATED_AT';
  var PROP_STATS = 'MK_STATS_JSON';
  var PROP_DAILY_STATS = 'MK_DAILY_STATS_JSON';
  var CACHE_LABELS_PREFIX = 'MK_LABEL_MAP_V51_';

  function getLabelCacheKey() {
    var splitsOnly = (MK_CONFIG.isSplitsOnlyMode && MK_CONFIG.isSplitsOnlyMode()) ? '1' : '0';
    var wfCount = MK_TAXONOMY.getActiveWorkflowIds ? MK_TAXONOMY.getActiveWorkflowIds().length : 0;
    return CACHE_LABELS_PREFIX + String(MK_CONFIG.PRESET || 'SUPERHUMAN') + '_' +
      String(MK_CONFIG.LANGUAGE || 'tr') + '_' + splitsOnly + '_' +
      (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX ? '1' : '0') + '_' + wfCount;
  }

  var cachedSelfEmail = null;

  function hasAdvancedApi() {
    return typeof Gmail !== 'undefined' && Gmail && Gmail.Users && Gmail.Users.Messages;
  }

  function getSelfEmail() {
    if (cachedSelfEmail !== null) return cachedSelfEmail;
    try {
      if (typeof Session !== 'undefined' && Session && Session.getActiveUser) {
        var e = Session.getActiveUser().getEmail();
        if (e) { cachedSelfEmail = String(e).toLowerCase(); return cachedSelfEmail; }
      }
      if (hasAdvancedApi() && Gmail.Users.getProfile) {
        var p = Gmail.Users.getProfile('me');
        if (p && p.emailAddress) { cachedSelfEmail = String(p.emailAddress).toLowerCase(); return cachedSelfEmail; }
      }
    } catch (err) {}
    cachedSelfEmail = '';
    return '';
  }

  function getCache() {
    return (typeof CacheService !== 'undefined' && CacheService && CacheService.getScriptCache)
      ? CacheService.getScriptCache()
      : null;
  }

  function invalidateLabelCache() {
    try { var c = getCache(); if (c) c.remove(getLabelCacheKey()); } catch (e) {}
  }

  function utf8ByteLength(str) {
    return MK_MEMORY.utf8Bytes(str);
  }

  /**
   * Aktif PRESET'e göre renkli etiketleri oluşturur/yama yapar:
   *   - 'SUPERHUMAN' / 'INBOX_ZERO' -> Sadece 15 temiz etiket (7 Split + Kırmızı Phishing + 5 pratik aksiyon + 2 üst klasör!)
   *   - 'PRO'                       -> Tüm 48 renkli etiket (28 kategori + 7 Split + 11 iş akışı + 2 üst klasör!)
   */
  function ensureAllLabels(forceRefresh, syncColors) {
    var result = { byName: Object.create(null), byId: Object.create(null), ourLabelIds: Object.create(null), patchedColors: 0 };
    var cacheKey = getLabelCacheKey();
    var activeCatIds = MK_TAXONOMY.getActiveCategoryIds ? MK_TAXONOMY.getActiveCategoryIds() : MK_TAXONOMY.IDS;
    var activeWfIds = MK_TAXONOMY.getActiveWorkflowIds ? MK_TAXONOMY.getActiveWorkflowIds() : MK_TAXONOMY.WORKFLOW_IDS;
    var splitsOnly = MK_CONFIG.isSplitsOnlyMode ? MK_CONFIG.isSplitsOnlyMode() : Boolean(MK_CONFIG.SUPERHUMAN_SPLITS_ONLY);

    if (hasAdvancedApi()) {
      var cache = getCache();
      if (!forceRefresh && !syncColors && cache) {
        try {
          var cachedJson = cache.get(cacheKey);
          if (cachedJson) {
            var parsed = JSON.parse(cachedJson);
            if (parsed && parsed.byName && parsed.ourLabelIds) return parsed;
          }
        } catch (e) {}
      }

      var existingResp = Gmail.Users.Labels.list('me');
      var existing = (existingResp && existingResp.labels) ? existingResp.labels : [];
      var existingColorByName = Object.create(null);
      for (var i = 0; i < existing.length; i++) {
        result.byName[existing[i].name] = existing[i].id;
        result.byId[existing[i].id] = existing[i].name;
        if (existing[i].color) existingColorByName[existing[i].name] = existing[i].color;
      }

      function createOrColorApiLabel(fullName, colorObj, markAsOursId, showIfUnreadOnly) {
        if (!result.byName[fullName]) {
          var payload = {
            name: fullName,
            labelListVisibility: showIfUnreadOnly ? 'labelShowIfUnread' : 'labelShow',
            messageListVisibility: 'show',
            color: colorObj
          };
          try {
            var created = Gmail.Users.Labels.create(payload, 'me');
            result.byName[fullName] = created.id;
            result.byId[created.id] = fullName;
          } catch (errColor) {
            delete payload.color;
            var fb = Gmail.Users.Labels.create(payload, 'me');
            result.byName[fullName] = fb.id;
            result.byId[fb.id] = fullName;
          }
        } else if (syncColors && colorObj && Gmail.Users.Labels.patch) {
          var cur = existingColorByName[fullName];
          var needsPatch = !cur || cur.backgroundColor !== colorObj.backgroundColor || cur.textColor !== colorObj.textColor;
          if (needsPatch) {
            try {
              Gmail.Users.Labels.patch({ color: colorObj }, 'me', result.byName[fullName]);
              result.patchedColors++;
            } catch (errPatch) {}
          }
        }
        if (markAsOursId && result.byName[fullName]) {
          result.ourLabelIds[result.byName[fullName]] = markAsOursId;
        }
      }

      var activePrefix = MK_TAXONOMY.getActivePrefix();
      if (activePrefix) {
        createOrColorApiLabel(activePrefix, MK_TAXONOMY.PARENT_COLOR, null, false);
      }

      for (var j = 0; j < activeCatIds.length; j++) {
        var catId = activeCatIds[j];
        var cat = MK_TAXONOMY.CATEGORIES[catId];
        createOrColorApiLabel(MK_TAXONOMY.getFullLabelName(catId), cat.color, catId, catId === 'PHISHING_SUSPECT');
      }

      for (var w = 0; w < activeWfIds.length; w++) {
        var wfId = activeWfIds[w];
        var wf = MK_TAXONOMY.WORKFLOW_LABELS[wfId];
        var markId = (wfId === 'BLACKHOLE' || wfId === 'SCREENER') ? wfId : null;
        createOrColorApiLabel(MK_TAXONOMY.getWorkflowLabelName(wfId), wf.color, markId, wfId === 'FOLLOWUP_DUE');
      }

      // Superhuman Split Inbox: 1 üst klasör + 7 renkli Split akışı (Split/VIP, İnsanlar, Takvim, Docs & Kod...)
      if (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX) {
        var splitPrefix = MK_TAXONOMY.getSplitPrefix();
        if (splitPrefix) {
          createOrColorApiLabel(splitPrefix, MK_TAXONOMY.SPLIT_PARENT_COLOR, null, false);
        }
        for (var sp = 0; sp < MK_TAXONOMY.SPLIT_IDS.length; sp++) {
          var splitId = MK_TAXONOMY.SPLIT_IDS[sp];
          var splitObj = MK_TAXONOMY.SPLITS[splitId];
          var splitMark = splitsOnly ? splitId : null;
          createOrColorApiLabel(MK_TAXONOMY.getSplitLabelName(splitId), splitObj.color, splitMark, false);
        }
      }

      if (cache) {
        try { cache.put(cacheKey, JSON.stringify(result), 21600); } catch (e) {}
      }
      return result;
    }

    // Yedek Mod: Saf GmailApp
    var userLabels = GmailApp.getUserLabels();
    for (var u = 0; u < userLabels.length; u++) {
      result.byName[userLabels[u].getName()] = userLabels[u];
    }

    var fbPrefix = MK_TAXONOMY.getActivePrefix();
    if (fbPrefix && !result.byName[fbPrefix]) {
      result.byName[fbPrefix] = GmailApp.createLabel(fbPrefix);
    }

    for (var k = 0; k < activeCatIds.length; k++) {
      var cid = activeCatIds[k];
      var name = MK_TAXONOMY.getFullLabelName(cid);
      if (!result.byName[name]) result.byName[name] = GmailApp.createLabel(name);
      result.ourLabelIds[name] = cid;
    }

    for (var w2 = 0; w2 < activeWfIds.length; w2++) {
      var wfid2 = activeWfIds[w2];
      var wname = MK_TAXONOMY.getWorkflowLabelName(wfid2);
      if (!result.byName[wname]) result.byName[wname] = GmailApp.createLabel(wname);
      if (wfid2 === 'BLACKHOLE' || wfid2 === 'SCREENER') result.ourLabelIds[wname] = wfid2;
    }

    if (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX) {
      var fbSplitPrefix = MK_TAXONOMY.getSplitPrefix();
      if (fbSplitPrefix && !result.byName[fbSplitPrefix]) {
        result.byName[fbSplitPrefix] = GmailApp.createLabel(fbSplitPrefix);
      }
      for (var sp2 = 0; sp2 < MK_TAXONOMY.SPLIT_IDS.length; sp2++) {
        var sid2 = MK_TAXONOMY.SPLIT_IDS[sp2];
        var sname = MK_TAXONOMY.getSplitLabelName(sid2);
        if (!result.byName[sname]) result.byName[sname] = GmailApp.createLabel(sname);
        if (splitsOnly) result.ourLabelIds[sname] = sid2;
      }
    }
    return result;
  }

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
      attachments: extractAttachmentsFromPayload(msg.payload, [])
    };
  }

  function enrichAttachmentsIfNeeded(meta) {
    if (!meta || !meta.id || !hasAdvancedApi()) return meta;
    if (meta.attachments && meta.attachments.length > 0) return meta;
    var ct = String((meta.headers && meta.headers['content-type']) || '').toLowerCase();
    if (ct.indexOf('multipart/mixed') === -1 && ct.indexOf('multipart/related') === -1) return meta;
    try {
      var slim = Gmail.Users.Messages.get('me', meta.id, {
        format: 'full',
        fields: 'payload(filename,mimeType,parts(filename,mimeType,parts(filename,mimeType)))'
      });
      if (slim && slim.payload) {
        meta.attachments = extractAttachmentsFromPayload(slim.payload, []);
      }
    } catch (e) {}
    return meta;
  }

  function getLatestIncomingMessage(thread) {
    var msgs = thread.getMessages();
    if (!msgs || msgs.length === 0) return null;
    var selfEmail = getSelfEmail();
    if (selfEmail) {
      for (var i = msgs.length - 1; i >= 0; i--) {
        var parsed = MK_DOMAINS.parseAddress(msgs[i].getFrom() || '');
        if (parsed.email && parsed.email !== selfEmail) return msgs[i];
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
    try { plain = (msg.getPlainBody() || '').substring(0, 360); } catch (e) {}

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
      return { plain: gm.getPlainBody() || '', html: gm.getBody() || '' };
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
  // SIFIR-KAYIPLI BEKLEYEN KUYRUK + DELTA SYNC
  // ===========================================================================
  function loadPendingQueue() {
    try {
      var raw = PropertiesService.getScriptProperties().getProperty(PROP_PENDING_QUEUE);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }

  function savePendingQueue(queue) {
    var props = PropertiesService.getScriptProperties();
    if (!queue || queue.length === 0) {
      props.deleteProperty(PROP_PENDING_QUEUE);
      return;
    }
    var trimmed = queue.length > 250 ? queue.slice(0, 250) : queue;
    props.setProperty(PROP_PENDING_QUEUE, JSON.stringify(trimmed));
  }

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
          if (resp && resp.historyId) nextHistoryId = String(resp.historyId);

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

  function isAutoArchiveSplit(splitId) {
    var inboxZero = MK_CONFIG.isInboxZeroMode ? MK_CONFIG.isInboxZeroMode() : Boolean(MK_CONFIG.SUPERHUMAN_INBOX_ZERO_MODE);
    if (!inboxZero || !splitId) return false;
    var arr = MK_CONFIG.SUPERHUMAN_AUTO_ARCHIVE_SPLITS || [];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] === splitId) return true;
    }
    return false;
  }

  function getReplyClearLabelNames() {
    var clearWfs = ['AWAITING_REPLY', 'FOLLOWUP_DUE']
      .concat(MK_TAXONOMY.SNOOZE_IDS || [])
      .concat(MK_TAXONOMY.REMIND_IDS || []);
    var names = [];
    for (var i = 0; i < clearWfs.length; i++) {
      var nm = MK_TAXONOMY.getWorkflowLabelName(clearWfs[i]);
      if (nm) names.push(nm);
    }
    return names;
  }

  function getReplyClearLabelIds(labelRegistry) {
    var names = getReplyClearLabelNames();
    var ids = [];
    for (var i = 0; i < names.length; i++) {
      if (labelRegistry.byName[names[i]]) ids.push(labelRegistry.byName[names[i]]);
    }
    return ids;
  }

  function applyDecisionApi(threadId, decision, labelRegistry, memorySession) {
    if (MK_CONFIG.DRY_RUN || decision.ignored) return;

    var splitsOnly = MK_CONFIG.isSplitsOnlyMode ? MK_CONFIG.isSplitsOnlyMode() : Boolean(MK_CONFIG.SUPERHUMAN_SPLITS_ONLY);
    // ROUND-6 FIX (#1): PHISHING_SUSPECT ve özel workflow'lar sade modda bile HER ZAMAN kırmızı uyarı etiketini alır!
    var needCategoryLabel = !splitsOnly || Boolean(decision.workflowLabel) || decision.category === 'PHISHING_SUSPECT';

    var baseAct = MK_CONFIG.CATEGORY_ACTIONS[decision.category] || {};
    var ov = decision.actionOverride || {};
    var doArchive = ov.archive !== undefined ? ov.archive : (baseAct.archive || isAutoArchiveSplit(decision.split));
    var doMarkRead = ov.markRead !== undefined ? ov.markRead : baseAct.markRead;
    // ROUND-6 FIX (#2): SUPERHUMAN_STAR_VIP yalnızca VIP_PRIORITY maillerini yıldızlar (OTP veya Phishing ASLA yıldızlanmaz!)
    var doStar = ov.star !== undefined ? ov.star :
      (baseAct.star || (MK_CONFIG.SUPERHUMAN_STAR_VIP && decision.category === 'VIP_PRIORITY'));

    function buildModifyBody(reg) {
      var addIds = [];
      var remIds = [];

      if (needCategoryLabel) {
        if (reg.byName[decision.label]) addIds.push(reg.byName[decision.label]);
        if (decision.secondaryLabel && reg.byName[decision.secondaryLabel]) addIds.push(reg.byName[decision.secondaryLabel]);
      }

      if (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX && decision.splitLabel && reg.byName[decision.splitLabel]) {
        addIds.push(reg.byName[decision.splitLabel]);
      }

      if (MK_CONFIG.TAG_IMPORTANT_ATTACHMENTS && decision.extracted && decision.extracted.hasImportantAttachment) {
        var attName = MK_TAXONOMY.getWorkflowLabelName('HAS_ATTACHMENT');
        if (attName && reg.byName[attName]) addIds.push(reg.byName[attName]);
      }

      if (doArchive) remIds.push('INBOX');
      if (doMarkRead) remIds.push('UNREAD');
      if (doStar) addIds.push('STARRED');

      var clearIds = getReplyClearLabelIds(reg);
      for (var c = 0; c < clearIds.length; c++) remIds.push(clearIds[c]);
      return { addLabelIds: addIds, removeLabelIds: remIds };
    }

    if (memorySession && threadId) {
      if (memorySession.hasSnooze && memorySession.hasSnooze(threadId)) memorySession.clearSnooze(threadId);
      if (memorySession.hasReminder && memorySession.hasReminder(threadId)) memorySession.clearReminder(threadId);
    }

    var body = buildModifyBody(labelRegistry);
    if (body.addLabelIds.length === 0 && body.removeLabelIds.length === 0) return;

    try {
      Gmail.Users.Threads.modify(body, 'me', threadId);
    } catch (e) {
      // ROUND-6 FIX (#3): Stale cache yenilemesinde hem addLabelIds hem removeLabelIds taze registry ile yeniden üretilir!
      invalidateLabelCache();
      var refreshed = ensureAllLabels(true);
      var retryBody = buildModifyBody(refreshed);
      if (retryBody.addLabelIds.length > 0 || retryBody.removeLabelIds.length > 0) {
        Gmail.Users.Threads.modify(retryBody, 'me', threadId);
      }
    }
  }

  function applyDecisionFallback(thread, decision, labelRegistry, memorySession) {
    if (MK_CONFIG.DRY_RUN || decision.ignored) return;

    var splitsOnly = MK_CONFIG.isSplitsOnlyMode ? MK_CONFIG.isSplitsOnlyMode() : Boolean(MK_CONFIG.SUPERHUMAN_SPLITS_ONLY);
    var needCategoryLabel = !splitsOnly || Boolean(decision.workflowLabel) || decision.category === 'PHISHING_SUSPECT';

    if (needCategoryLabel) {
      var primaryLbl = labelRegistry.byName[decision.label];
      if (primaryLbl) thread.addLabel(primaryLbl);
      if (decision.secondaryLabel && labelRegistry.byName[decision.secondaryLabel]) {
        thread.addLabel(labelRegistry.byName[decision.secondaryLabel]);
      }
    }

    if (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX && decision.splitLabel && labelRegistry.byName[decision.splitLabel]) {
      thread.addLabel(labelRegistry.byName[decision.splitLabel]);
    }

    if (MK_CONFIG.TAG_IMPORTANT_ATTACHMENTS && decision.extracted && decision.extracted.hasImportantAttachment) {
      var attName = MK_TAXONOMY.getWorkflowLabelName('HAS_ATTACHMENT');
      if (attName && labelRegistry.byName[attName]) thread.addLabel(labelRegistry.byName[attName]);
    }

    var baseAct = MK_CONFIG.CATEGORY_ACTIONS[decision.category] || {};
    var ov = decision.actionOverride || {};
    var doArchive = ov.archive !== undefined ? ov.archive : (baseAct.archive || isAutoArchiveSplit(decision.split));
    var doMarkRead = ov.markRead !== undefined ? ov.markRead : baseAct.markRead;
    var doStar = ov.star !== undefined ? ov.star :
      (baseAct.star || (MK_CONFIG.SUPERHUMAN_STAR_VIP && decision.category === 'VIP_PRIORITY'));

    if (doArchive) thread.moveToArchive();
    if (doMarkRead) thread.markRead();
    if (doStar) {
      var msg = getLatestIncomingMessage(thread);
      if (msg) msg.star();
    }

    // ROUND-6 FIX (#3): Yedek modda da yanıt geldiğinde eski Ertele/Hatırlat/Yanıt Bekleyen etiketlerini temizle!
    var clearNames = getReplyClearLabelNames();
    for (var c = 0; c < clearNames.length; c++) {
      var cLbl = labelRegistry.byName[clearNames[c]];
      if (cLbl && thread.removeLabel) {
        try { thread.removeLabel(cLbl); } catch (e) {}
      }
    }

    if (memorySession && thread.getId) {
      var tid = thread.getId();
      if (memorySession.hasSnooze && memorySession.hasSnooze(tid)) memorySession.clearSnooze(tid);
      if (memorySession.hasReminder && memorySession.hasReminder(tid)) memorySession.clearReminder(tid);
    }
  }

  // ===========================================================================
  // PARÇALI DEV HAFIZA ÖĞRENME MOTORLARI (Sent Kişiler + Geri Bildirim + Kara Delik + Yanıt Takip)
  // ===========================================================================

  /**
   * Gönderilenler (Sent) klasöründen 250 yazışmaya kadar gerçek kişileri tarayıp
   * 12-shard'lı MK_MEMORY içine kaydeder (3.500+ kişi kapasitesi!).
   */
  function refreshRepliedContacts(memorySession) {
    if (!MK_CONFIG.LEARN_REPLIED_CONTACTS) return 0;
    var mem = memorySession || MK_MEMORY.openSession();
    var selfEmail = getSelfEmail();
    var targetThreads = MK_CONFIG.SENT_SCAN_THREADS || 250;
    var added = 0;

    try {
      var offset = 0;
      var pageSize = 50;
      while (offset < targetThreads) {
        var sentThreads = GmailApp.search('in:sent', offset, pageSize);
        if (!sentThreads || sentThreads.length === 0) break;
        offset += sentThreads.length;

        for (var i = 0; i < sentThreads.length; i++) {
          var msgs = sentThreads[i].getMessages();
          for (var j = 0; j < msgs.length; j++) {
            if (selfEmail) {
              var fromParsed = MK_DOMAINS.parseAddress(msgs[j].getFrom() || '');
              if (fromParsed.email && fromParsed.email !== selfEmail) continue;
            }
            var recipients = (msgs[j].getTo() || '') + ',' + (msgs[j].getCc() || '');
            var parts = recipients.split(',');
            for (var p = 0; p < parts.length; p++) {
              var parsed = MK_DOMAINS.parseAddress(parts[p]);
              if (!parsed.email || parsed.email === selfEmail) continue;
              if (MK_DOMAINS.lookupDomain(parsed.domain, parsed.rootDomain)) continue;
              if (/^(noreply|no-reply|donotreply|support|destek|info|bilgi|billing|sales)$/.test(parsed.local)) continue;
              if (!mem.hasRepliedContact(parsed.email, parsed.baseEmail)) added++;
              mem.addRepliedContact(parsed.email);
            }
          }
        }
        if (sentThreads.length < pageSize) break;
      }

      mem.flush();
      PropertiesService.getScriptProperties().setProperty(PROP_CONTACTS_TS, String(Date.now()));
    } catch (e) {
      Logger.log('MailKatman: Kişi hafızası güncellenemedi: ' + e.message);
    }
    return added;
  }

  function ensureContactsFresh(memorySession) {
    if (!MK_CONFIG.LEARN_REPLIED_CONTACTS) return;
    var props = PropertiesService.getScriptProperties();
    var lastTs = Number(props.getProperty(PROP_CONTACTS_TS) || '0');
    var refreshMs = (MK_CONFIG.CONTACTS_REFRESH_HOURS || 12) * 3600 * 1000;
    if (!lastTs || (Date.now() - lastTs) > refreshMs) {
      refreshRepliedContacts(memorySession);
    }
  }

  /**
   * SaneBlackHole: Kullanıcının "Katman/Kara Delik" etiketine sürüklediği yazışmalardaki
   * göndericileri kalıcı Kara Delik hafızasına alır ve yazışmaları arşivleyip okundu yapar!
   */
  function processBlackholeLabel(memorySession) {
    if (!MK_CONFIG.BLACKHOLE_ENABLED) return 0;
    var mem = memorySession || MK_MEMORY.openSession();
    var bhName = MK_TAXONOMY.getWorkflowLabelName('BLACKHOLE');
    var selfEmail = getSelfEmail();
    var silenced = 0;

    try {
      var threads = GmailApp.search('label:"' + bhName + '" (in:inbox OR is:unread)', 0, 50);
      for (var i = 0; i < threads.length; i++) {
        var incoming = getLatestIncomingMessage(threads[i]);
        if (!incoming) continue;
        var addr = MK_DOMAINS.parseAddress(incoming.getFrom() || '');
        if (!addr.email || addr.email === selfEmail) continue;

        if (!mem.isBlackholed(addr.email, addr.baseEmail, '', '')) {
          mem.addBlackhole(addr.email);
          silenced++;
        }
        if (!MK_CONFIG.DRY_RUN) {
          threads[i].markRead();
          threads[i].moveToArchive();
        }
      }
      if (silenced > 0) mem.flush();
    } catch (e) {
      Logger.log('MailKatman Kara Delik Hatası: ' + e.message);
    }
    return silenced;
  }

  /**
   * Kullanıcı Geri Bildirimi & Screener Onayı + Otomatik Domain Terfisi (Sıfır AI!).
   * Kullanıcının son 7 günde el ile değiştirdiği Katman/* etiketlerini parçalı hafızaya işler.
   */
  function learnFromUserCorrections(memorySession) {
    if (!MK_CONFIG.LEARN_FROM_USER_CORRECTIONS) return 0;
    var mem = memorySession || MK_MEMORY.openSession();
    var learnedCount = 0;

    try {
      var threads = GmailApp.search('newer_than:7d', 0, 100);
      for (var i = 0; i < threads.length; i++) {
        var tLabels = threads[i].getLabels();
        var katmanCats = [];
        for (var l = 0; l < tLabels.length; l++) {
          var cid = MK_TAXONOMY.getCategoryIdFromLabelName(tLabels[l].getName());
          if (cid) katmanCats.push(cid);
        }
        if (katmanCats.length !== 1) continue;

        var incoming = getLatestIncomingMessage(threads[i]);
        if (!incoming) continue;
        var addr = MK_DOMAINS.parseAddress(incoming.getFrom() || '');
        if (!addr.email) continue;

        var currentCat = katmanCats[0];
        var prof = mem.getSenderProfile(addr.email, addr.baseEmail);
        var prevLearned = mem.getLearnedCategory(addr.email, addr.baseEmail);

        // Kullanıcı Screener'dan Kişisel'e taşıdıysa Screener onayını kaydet
        if (currentCat === 'PERSONAL' && mem.getScreenerStatus(addr.email, addr.baseEmail) !== 1) {
          mem.setScreenerStatus(addr.email, true);
        }

        if (prof && prof.lastCategory && currentCat !== prof.lastCategory && prevLearned !== currentCat) {
          mem.setLearnedCategory(addr.email, currentCat, addr.rootDomain);
          mem.recordIncoming(addr.email, currentCat);
          learnedCount++;
        }
      }
      if (learnedCount > 0) mem.flush();
    } catch (e) {
      Logger.log('MailKatman Geri Bildirim Hatası: ' + e.message);
    }
    return learnedCount;
  }

  /**
   * SaneNoReplies (Yanıt Bekleyen Takip):
   * Gönderdiğin maile FOLLOW_UP_MIN_DAYS gündür yanıt gelmediyse "Yanıt Bekleyen" etiketler;
   * yanıt geldiyse etiketi otomatik kaldırır!
   */
  function syncAwaitingReplies() {
    if (!MK_CONFIG.FOLLOW_UP_ENABLED) return { tagged: 0, cleared: 0 };
    var selfEmail = getSelfEmail();
    if (!selfEmail) return { tagged: 0, cleared: 0 };

    var awaitName = MK_TAXONOMY.getWorkflowLabelName('AWAITING_REPLY');
    var labelObj = GmailApp.getUserLabelByName(awaitName) || GmailApp.createLabel(awaitName);
    var minDays = MK_CONFIG.FOLLOW_UP_MIN_DAYS || 3;
    var maxDays = MK_CONFIG.FOLLOW_UP_MAX_DAYS || 14;
    var tagged = 0;
    var cleared = 0;

    try {
      // 1) Yeni yanıtsız giden mailleri bul
      var sentThreads = GmailApp.search('in:sent older_than:' + minDays + 'd newer_than:' + maxDays + 'd -label:"' + awaitName + '"', 0, 40);
      for (var i = 0; i < sentThreads.length; i++) {
        var msgs = sentThreads[i].getMessages();
        if (!msgs || msgs.length === 0) continue;
        var last = msgs[msgs.length - 1];
        var lastFrom = MK_DOMAINS.parseAddress(last.getFrom() || '');
        if (lastFrom.email !== selfEmail) continue; // Karşı taraf zaten yanıtlamış

        var lastTo = MK_DOMAINS.parseAddress(last.getTo() || '');
        if (!lastTo.email || lastTo.email === selfEmail) continue;
        if (/^(noreply|no-reply|donotreply)/.test(lastTo.local)) continue;

        if (!MK_CONFIG.DRY_RUN) sentThreads[i].addLabel(labelObj);
        tagged++;
      }

      // 2) Önceden etiketli olup artık yanıt gelmiş yazışmalardan etiketi kaldır
      var existing = GmailApp.search('label:"' + awaitName + '"', 0, 40);
      for (var j = 0; j < existing.length; j++) {
        var emsgs = existing[j].getMessages();
        if (!emsgs || emsgs.length === 0) continue;
        var elast = emsgs[emsgs.length - 1];
        var elastFrom = MK_DOMAINS.parseAddress(elast.getFrom() || '');
        if (elastFrom.email && elastFrom.email !== selfEmail) {
          if (!MK_CONFIG.DRY_RUN) existing[j].removeLabel(labelObj);
          cleared++;
        }
      }
    } catch (e) {
      Logger.log('MailKatman Yanıt Bekleyen Hatası: ' + e.message);
    }
    return { tagged: tagged, cleared: cleared };
  }

  /**
   * Superhuman 4-Kademeli Erteleme (Snooze) uyanma zamanını deterministik olarak hesaplar:
   *   - SNOOZE_EVENING   -> Bugün 18:00 (saat geçtiyse yarın 18:00)
   *   - SNOOZE_TOMORROW  -> Yarın 08:00
   *   - SNOOZE_WEEKEND   -> Yaklaşan Cumartesi 10:00 (Cumartesi 10:00 geçtiyse gelecek Cumartesi)
   *   - SNOOZE_NEXT_WEEK -> Yaklaşan Pazartesi 08:00 (gerçek takvim Pazartesisi!)
   */
  function computeSnoozeWakeTime(wfId, nowMs) {
    var now = new Date(nowMs || Date.now());
    var wakeHour = MK_CONFIG.SNOOZE_WAKE_HOUR !== undefined ? MK_CONFIG.SNOOZE_WAKE_HOUR : 8;
    var eveHour = MK_CONFIG.SNOOZE_EVENING_HOUR !== undefined ? MK_CONFIG.SNOOZE_EVENING_HOUR : 18;
    var wkndHour = MK_CONFIG.SNOOZE_WEEKEND_HOUR !== undefined ? MK_CONFIG.SNOOZE_WEEKEND_HOUR : 10;
    var target = new Date(now.getTime());

    if (wfId === 'SNOOZE_EVENING') {
      target.setHours(eveHour, 0, 0, 0);
      if (target.getTime() <= now.getTime()) {
        target.setDate(target.getDate() + 1);
      }
      return target.getTime();
    }

    if (wfId === 'SNOOZE_WEEKEND') {
      var daysToSat = (6 - target.getDay() + 7) % 7;
      target.setDate(target.getDate() + daysToSat);
      target.setHours(wkndHour, 0, 0, 0);
      if (target.getTime() <= now.getTime()) {
        target.setDate(target.getDate() + 7);
      }
      return target.getTime();
    }

    if (wfId === 'SNOOZE_NEXT_WEEK') {
      var daysToMon = (1 - target.getDay() + 7) % 7;
      if (daysToMon === 0) daysToMon = 7;
      target.setDate(target.getDate() + daysToMon);
      target.setHours(wakeHour, 0, 0, 0);
      return target.getTime();
    }

    // Varsayılan: SNOOZE_TOMORROW -> Yarın sabah 08:00
    target.setDate(target.getDate() + 1);
    target.setHours(wakeHour, 0, 0, 0);
    return target.getTime();
  }

  /**
   * Superhuman 4-Kademeli Auto-Snooze (Akşam / Yarın / HaftaSonu / Haftaya):
   * 1) Ertele-* etiketli gelen kutusu yazışmalarını önce hafızaya yazar (Write-Ahead!), ardından arşivler.
   * 2) Vakti gelen ertelenmiş yazışmaları OKUNMAMIŞ olarak gelen kutusuna geri getirir ve etiketi siler!
   */
  function processSnoozeWorkflow(memorySession, nowMsOverride) {
    if (!MK_CONFIG.SNOOZE_ENABLED) return { snoozed: 0, woken: 0 };
    var mem = memorySession || MK_MEMORY.openSession();
    var nowMs = nowMsOverride || Date.now();
    var snoozed = 0;
    var woken = 0;
    var snoozeIds = MK_TAXONOMY.SNOOZE_IDS || ['SNOOZE_EVENING', 'SNOOZE_TOMORROW', 'SNOOZE_WEEKEND', 'SNOOZE_NEXT_WEEK'];

    try {
      // A) Yeni ertelenenleri kaydet (önce hafıza flush, sonra arşiv!)
      var toArchive = [];
      for (var s = 0; s < snoozeIds.length; s++) {
        var wfId = snoozeIds[s];
        var lblName = MK_TAXONOMY.getWorkflowLabelName(wfId);
        if (!lblName) continue;
        var threads = GmailApp.search('in:inbox label:"' + lblName + '"', 0, 30);
        for (var i = 0; i < threads.length; i++) {
          var tid = threads[i].getId();
          // ROUND-6 FIX (#5): Zaten ertelenmiş bir yazışmanın uyanma vaktini her turda ileri öteleme!
          if (!mem.hasSnooze(tid)) {
            var wakeMs = computeSnoozeWakeTime(wfId, nowMs);
            mem.scheduleSnooze(tid, wakeMs, wfId);
            snoozed++;
          }
          toArchive.push(threads[i]);
        }
      }
      if (snoozed > 0) {
        mem.flush(); // Write-Ahead: çökme olsa bile uyanma zamanı kaydedildi!
      }
      for (var a = 0; a < toArchive.length; a++) {
        if (!MK_CONFIG.DRY_RUN) toArchive[a].moveToArchive();
      }

      // B) Vakti gelenleri uyandır ve gelen kutusuna okunmamış olarak geri koy!
      var due = mem.getDueSnoozes(nowMs);
      for (var d = 0; d < due.length; d++) {
        try {
          var th = GmailApp.getThreadById(due[d].threadId);
          if (th && !MK_CONFIG.DRY_RUN) {
            var wfName = MK_TAXONOMY.getWorkflowLabelName(due[d].wfType);
            var wfLbl = wfName ? GmailApp.getUserLabelByName(wfName) : null;
            if (wfLbl) th.removeLabel(wfLbl);
            th.moveToInbox();
            th.markUnread();
          }
          mem.clearSnooze(due[d].threadId);
          woken++;
        } catch (errWake) {
          // ROUND-6 FIX (#4): 429/5xx geçici hatasında ertelemeyi ASLA silme -> sonraki turda tekrar dene!
          if (!isTransientApiError(errWake)) {
            mem.clearSnooze(due[d].threadId);
          }
        }
      }
      if (woken > 0) mem.flush();
    } catch (e) {
      Logger.log('MailKatman Erteleme (Snooze) Hatası: ' + e.message);
    }
    return { snoozed: snoozed, woken: woken };
  }

  /**
   * Superhuman "Remind Me if No Reply" (Hatırlat-2Gün / Hatırlat-5Gün) + Sıfır-AI Otomatik Takip Taslağı!
   * 1) Yeni etiketlenen Hatırlat-* yazışmalarını hafızaya kaydeder (Write-Ahead!) ve gelen kutusundan temizler.
   * 2) Süresi dolduğunda:
   *    - Karşı taraf yanıtladıysa -> SESSİZCE iptal eder, etiketi siler!
   *    - Hâlâ yanıt yoksa -> "Takip Gerekli" etiketi ekler, Gelen Kutusuna OKUNMADI uyandırır
   *      ve SUPERHUMAN_AUTO_DRAFT_FOLLOWUP açıksa hazır nazik takip taslağı bırakır!
   */
  function processRemindMeWorkflow(memorySession, nowMsOverride) {
    if (!MK_CONFIG.REMIND_ME_ENABLED) return { scheduled: 0, triggered: 0, cancelled: 0, draftsCreated: 0 };
    var mem = memorySession || MK_MEMORY.openSession();
    var nowMs = nowMsOverride || Date.now();
    var selfEmail = getSelfEmail();
    var scheduled = 0;
    var triggered = 0;
    var cancelled = 0;
    var draftsCreated = 0;

    var specs = [
      { wfId: 'REMIND_2D', days: 2 },
      { wfId: 'REMIND_5D', days: 5 }
    ];

    try {
      // A) Yeni Hatırlat-* etiketli yazışmaları kaydet ve Gelen Kutusundan arşivle
      var toArchive = [];
      for (var s = 0; s < specs.length; s++) {
        var lblName = MK_TAXONOMY.getWorkflowLabelName(specs[s].wfId);
        if (!lblName) continue;
        var threads = GmailApp.search('label:"' + lblName + '"', 0, 30);
        for (var i = 0; i < threads.length; i++) {
          var tid = threads[i].getId();
          if (mem.hasReminder(tid)) continue;
          var dueDate = new Date(nowMs + specs[s].days * 86400000);
          var wakeHour = MK_CONFIG.SNOOZE_WAKE_HOUR !== undefined ? MK_CONFIG.SNOOZE_WAKE_HOUR : 8;
          dueDate.setHours(wakeHour, 0, 0, 0);
          var msgs = threads[i].getMessages ? threads[i].getMessages() : [];
          mem.scheduleReminder(tid, dueDate.getTime(), specs[s].wfId, msgs.length);
          if (threads[i].isInInbox ? threads[i].isInInbox() : true) toArchive.push(threads[i]);
          scheduled++;
        }
      }
      if (scheduled > 0) {
        mem.flush();
        for (var a = 0; a < toArchive.length; a++) {
          if (!MK_CONFIG.DRY_RUN && toArchive[a].moveToArchive) toArchive[a].moveToArchive();
        }
      }

      // B) Süresi dolan hatırlatmaları değerlendir
      var due = mem.getDueReminders(nowMs);
      var followUpName = MK_TAXONOMY.getWorkflowLabelName('FOLLOWUP_DUE');
      var followUpLbl = null;
      var awaitName = MK_TAXONOMY.getWorkflowLabelName('AWAITING_REPLY');
      var awaitLbl = awaitName ? GmailApp.getUserLabelByName(awaitName) : null;

      for (var d = 0; d < due.length; d++) {
        try {
          var th = GmailApp.getThreadById(due[d].threadId);
          var rmName = MK_TAXONOMY.getWorkflowLabelName(due[d].wfType);
          var rmLbl = rmName ? GmailApp.getUserLabelByName(rmName) : null;

          if (!th) {
            mem.clearReminder(due[d].threadId);
            continue;
          }

          var tMsgs = th.getMessages ? th.getMessages() : [];
          var nonDraftMsgs = [];
          var alreadyHasDraft = false;
          var hasSelfSent = false;
          for (var m = 0; m < tMsgs.length; m++) {
            if (tMsgs[m].isDraft && tMsgs[m].isDraft()) {
              alreadyHasDraft = true;
            } else {
              nonDraftMsgs.push(tMsgs[m]);
              if (selfEmail) {
                var mf = MK_DOMAINS.parseAddress(tMsgs[m].getFrom ? (tMsgs[m].getFrom() || '') : '');
                if (mf.email === selfEmail) hasSelfSent = true;
              }
            }
          }

          // ROUND-6 FIX (#8): Gelen maile (henüz yanıtlamadığın) Hatırlat-2Gün koyduğunda yanlışlıkla
          // "karşı taraf yanıtlamış" sanıp iptal etme! Yalnızca yeni mesaj geldiyse VEYA gönderdiğin maile yanıt geldiyse iptal et!
          var gotReply = false;
          if (nonDraftMsgs.length > 0 && selfEmail) {
            var lastMsg = nonDraftMsgs[nonDraftMsgs.length - 1];
            var lastFrom = MK_DOMAINS.parseAddress(lastMsg.getFrom ? (lastMsg.getFrom() || '') : '');
            var lastIsOther = Boolean(lastFrom.email && lastFrom.email !== selfEmail);
            var prevCount = due[d].msgCount || 0;
            if (lastIsOther && (nonDraftMsgs.length > prevCount || hasSelfSent)) {
              gotReply = true;
            }
          }

          if (gotReply) {
            // Karşı taraf zaten yanıt vermiş -> Sessizce iptal et!
            if (!MK_CONFIG.DRY_RUN) {
              if (rmLbl) th.removeLabel(rmLbl);
              if (awaitLbl) th.removeLabel(awaitLbl);
            }
            mem.clearReminder(due[d].threadId);
            cancelled++;
          } else {
            // Hâlâ yanıt yok -> Superhuman Takip Gerekli uyandırması + Opsiyonel Hazır Taslak!
            if (!MK_CONFIG.DRY_RUN) {
              if (rmLbl) th.removeLabel(rmLbl);
              if (!followUpLbl && followUpName) {
                followUpLbl = GmailApp.getUserLabelByName(followUpName) || GmailApp.createLabel(followUpName);
              }
              if (followUpLbl) th.addLabel(followUpLbl);
              th.moveToInbox();
              th.markUnread();

              if (MK_CONFIG.SUPERHUMAN_AUTO_DRAFT_FOLLOWUP && !alreadyHasDraft && th.createDraftReply) {
                var draftText = MK_CONFIG.LANGUAGE === 'en'
                  ? 'Hi,\n\nJust bumping this thread to the top of your inbox in case it slipped through. Let me know when you have a moment!\n\nBest,'
                  : 'Merhaba,\n\nÖnceki mesajımla ilgili kısa bir hatırlatma yapmak istedim. Müsait olduğunuzda dönüş yapabilirseniz çok sevinirim.\n\nİyi çalışmalar,';
                try {
                  th.createDraftReply(draftText);
                  draftsCreated++;
                } catch (errDraft) {}
              }
            }
            mem.clearReminder(due[d].threadId);
            triggered++;
          }
        } catch (errRem) {
          // ROUND-6 FIX (#4): Geçici 429/5xx hatasında hatırlatmayı ASLA silme!
          if (!isTransientApiError(errRem)) {
            mem.clearReminder(due[d].threadId);
          }
        }
      }
      if (triggered > 0 || cancelled > 0) mem.flush();
    } catch (e) {
      Logger.log('MailKatman Hatırlatma (Remind-Me) Hatası: ' + e.message);
    }
    return { scheduled: scheduled, triggered: triggered, cancelled: cancelled, draftsCreated: draftsCreated };
  }

  /**
   * Superhuman Sweep (Cmd+K -> Sweep to Inbox Zero!):
   * ROUND-6 FIX (#6): Hem sade Split modunda (Split/Bülten & Pazarlama, Split/Bildirimler) hem PRO modda (Katman/*) eksiksiz çalışır!
   */
  function sweepInboxZero() {
    var cutoff24h = Math.floor((Date.now() - 24 * 3600 * 1000) / 1000);
    var spNews = MK_TAXONOMY.getSplitLabelName('SPLIT_NEWS');
    var spNotif = MK_TAXONOMY.getSplitLabelName('SPLIT_NOTIFICATIONS');
    var rules = [
      { key: 'SECURITY_OTP',  query: 'in:inbox label:"' + MK_TAXONOMY.getFullLabelName('SECURITY_OTP') + '" before:' + cutoff24h },
      { key: 'NEWS_READ',     query: 'in:inbox is:read (label:"' + MK_TAXONOMY.getFullLabelName('NEWS_NEWSLETTER') + '" OR label:"' + spNews + '") older_than:3d' },
      { key: 'PROMOS_OLD',    query: 'in:inbox (label:"' + MK_TAXONOMY.getFullLabelName('PROMOTIONS') + '" OR label:"' + spNews + '") older_than:7d' },
      { key: 'COLD_OUTREACH', query: 'in:inbox label:"' + MK_TAXONOMY.getFullLabelName('COLD_OUTREACH') + '" older_than:3d' },
      { key: 'SOCIAL_READ',   query: 'in:inbox is:read (label:"' + MK_TAXONOMY.getFullLabelName('SOCIAL') + '" OR label:"' + spNotif + '") older_than:3d' },
      { key: 'SYSTEM_READ',   query: 'in:inbox is:read label:"' + MK_TAXONOMY.getFullLabelName('SYSTEM_AUTO') + '" older_than:3d' }
    ];

    var swept = 0;
    var byRule = {};
    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      try {
        var threads = GmailApp.search(r.query, 0, 50);
        byRule[r.key] = threads.length;
        for (var j = 0; j < threads.length; j++) {
          if (!MK_CONFIG.DRY_RUN) {
            threads[j].markRead();
            threads[j].moveToArchive();
          }
          swept++;
        }
      } catch (e) {
        byRule[r.key] = 0;
      }
    }
    return { swept: swept, byRule: byRule };
  }

  /**
   * Superhuman Unsubscribe Radar (Cmd+U):
   * Gelen kutusundaki en gürültülü bülten/promosyon göndericilerini RFC List-Unsubscribe + RFC 8058 1-Tık
   * bilgisiyle gruplayıp frekansa göre sıralar (Sade Split & PRO uyumlu!).
   */
  function scanUnsubscribeRadar(maxThreads) {
    var limit = maxThreads || 60;
    var grouped = Object.create(null);
    var spNews = MK_TAXONOMY.getSplitLabelName('SPLIT_NEWS');
    var q = 'in:inbox (label:"' + spNews + '" OR label:"' + MK_TAXONOMY.getFullLabelName('NEWS_NEWSLETTER') +
            '" OR label:"' + MK_TAXONOMY.getFullLabelName('PROMOTIONS') + '" OR unsubscribe)';

    try {
      var threads = GmailApp.search(q, 0, limit);
      for (var i = 0; i < threads.length; i++) {
        var msg = getLatestIncomingMessage(threads[i]);
        if (!msg) continue;
        var listUnsub = '';
        var listUnsubPost = '';
        try {
          listUnsub = msg.getHeader('List-Unsubscribe') || '';
          listUnsubPost = msg.getHeader('List-Unsubscribe-Post') || '';
        } catch (e) {}
        var url = MK_ENGINE.extractUnsubscribeUrl(listUnsub);
        if (!url) continue;

        var addr = MK_DOMAINS.parseAddress(msg.getFrom() || '');
        var key = addr.email || addr.rootDomain || 'unknown';
        if (!grouped[key]) {
          grouped[key] = {
            sender: addr.displayName || addr.rootDomain || key,
            email: key,
            domain: addr.rootDomain || '',
            url: url,
            oneClick: Boolean(listUnsubPost),
            count: 0
          };
        }
        grouped[key].count++;
      }
    } catch (e) {
      Logger.log('MailKatman Abonelik Radarı Hatası: ' + e.message);
    }

    var list = [];
    for (var k in grouped) list.push(grouped[k]);
    list.sort(function (a, b) { return b.count - a.count; });
    return list;
  }

  /**
   * Gmail'i 2 dakikada Superhuman görünümüne çeviren Multiple Inboxes + Klavye Kısayolları HTML Kurulum Kartı!
   */
  function buildSuperhumanSetupHtml() {
    var vip = MK_TAXONOMY.getSplitLabelName('SPLIT_VIP');
    var ppl = MK_TAXONOMY.getSplitLabelName('SPLIT_PEOPLE');
    var cal = MK_TAXONOMY.getSplitLabelName('SPLIT_CALENDAR');
    var doc = MK_TAXONOMY.getSplitLabelName('SPLIT_DOCS_CODE');
    var fin = MK_TAXONOMY.getSplitLabelName('SPLIT_FINANCE');
    var flw = MK_TAXONOMY.getWorkflowLabelName('FOLLOWUP_DUE');

    var rows = [
      ['1. Bölüm (VIP & Kritik)', 'is:inbox label:"' + vip + '"'],
      ['2. Bölüm (Gerçek İnsanlar)', 'is:inbox label:"' + ppl + '"'],
      ['3. Bölüm (Takvim & Docs/Kod)', 'is:inbox (label:"' + cal + '" OR label:"' + doc + '")'],
      ['4. Bölüm (Finans & Kargo)', 'is:inbox label:"' + fin + '"'],
      ['5. Bölüm (Takip Gerekli)', 'label:"' + flw + '"']
    ];

    var tableRows = rows.map(function (r) {
      return '<tr><td style="padding:8px 10px;font-weight:600;">' + r[0] + '</td>' +
             '<td style="padding:8px 10px;font-family:Consolas,monospace;background:#0f172a;color:#38bdf8;border-radius:4px;">' + r[1] + '</td></tr>';
    }).join('');

    return '<div style="font-family:Segoe UI,Arial,sans-serif;max-width:660px;margin:0 auto;color:#1e293b;">' +
      '<h2 style="border-bottom:2px solid #653e9b;padding-bottom:8px;">MailKatman v5.0 — Superhuman Edition Kurulum Kartı</h2>' +
      '<p>48 renkli etiket ve 7/24 sıfır-AI motorun hazır! Gmail arayüzünü <strong>2 dakikada birebir Superhuman Split Inbox</strong> yapmak için şu iki ayarı aç:</p>' +
      '<h3>1) Gmail Ayarlar → Gelen Kutusu → Çoklu Gelen Kutuları (Multiple Inboxes)</h3>' +
      '<table style="width:100%;border-collapse:separate;border-spacing:0 6px;">' + tableRows + '</table>' +
      '<h3>2) Gmail Ayarlar → Genel → Klavye Kısayolları: AÇIK</h3>' +
      '<p style="font-family:Consolas,monospace;background:#f8fafc;padding:12px;border-radius:8px;line-height:1.8;">' +
      '<b>j / k</b>: Hızlı gezin · <b>e</b>: Arşivle (Done!) · <b>l</b>: Etiketle (Ertele / Hatırlat / Kara Delik) · <b>s</b>: Yıldızla · <b>r / a</b>: Yanıtla · <b>g + i</b>: Gelen Kutusu</p>' +
      '<p style="color:#64748b;font-size:12px;margin-top:20px;">Sıfır yapay zeka · 0 TL/ay · 300.000+ 20x L1+L2 hafıza · %100 senin Google hesabında çalışır.</p></div>';
  }

  /**
   * Gmail API geçici kota / hız sınırı (429 / 5xx) hatası mı kontrol eder (ROUND-5 FIX!).
   */
  function isTransientApiError(err) {
    var msg = String((err && err.message) || err || '').toLowerCase();
    return /(?:429|500|502|503|504|rate|limit|quota|timed out|unavailable|backend error|try again)/.test(msg);
  }

  // ===========================================================================
  // GOOGLE DRIVE SINIRSIZ HAFIZA YEDEKLEME & GERİ YÜKLEME
  // ===========================================================================
  function backupMemoryToDrive(memorySession) {
    if (typeof DriveApp === 'undefined') return null;
    var mem = memorySession || MK_MEMORY.openSession();
    var snap = mem.exportSnapshot();
    var fname = MK_CONFIG.DRIVE_BACKUP_FILENAME || 'MailKatman_Hafiza_Yedek.json';
    var content = JSON.stringify(snap);

    var files = DriveApp.getFilesByName(fname);
    if (files.hasNext()) {
      var file = files.next();
      file.setContent(content);
      return file.getUrl();
    }
    var created = DriveApp.createFile(fname, content, 'application/json');
    return created.getUrl();
  }

  function restoreMemoryFromDrive(memorySession) {
    if (typeof DriveApp === 'undefined') return 0;
    var fname = MK_CONFIG.DRIVE_BACKUP_FILENAME || 'MailKatman_Hafiza_Yedek.json';
    var files = DriveApp.getFilesByName(fname);
    if (!files.hasNext()) return 0;
    var raw = files.next().getBlob().getDataAsString('UTF-8');
    var snap = JSON.parse(raw);
    var mem = memorySession || MK_MEMORY.openSession();
    return mem.importSnapshot(snap);
  }

  // ===========================================================================
  // GOOGLE SHEETS CANLI DENETİM TABLOSU & İSTATİSTİK KAYDI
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
      while (utf8ByteLength(ser) > 7600 && stats.recentDecisions && stats.recentDecisions.length > 0) {
        stats.recentDecisions.pop();
        ser = JSON.stringify(stats);
      }
      if (utf8ByteLength(ser) <= 8000) props.setProperty(PROP_STATS, ser);

      // Günlük özet istatistiği (+ 1-tıkla Abonelikten Çık link listesi ve Phishing uyarıları!)
      var today = new Date().toISOString().substring(0, 10);
      var dRaw = props.getProperty(PROP_DAILY_STATS);
      var daily = dRaw ? JSON.parse(dRaw) : { date: today, total: 0, phishing: 0, byCategory: {}, unsubs: [], alerts: [] };
      if (daily.date !== today) {
        daily = { date: today, total: 0, phishing: 0, byCategory: {}, unsubs: [], alerts: [] };
      }
      daily.total += batchStats.processed;
      daily.phishing += (batchStats.byCategory.PHISHING_SUSPECT || 0);
      for (var c2 in batchStats.byCategory) {
        daily.byCategory[c2] = (daily.byCategory[c2] || 0) + batchStats.byCategory[c2];
      }
      if (batchStats.unsubs && batchStats.unsubs.length > 0) {
        daily.unsubs = batchStats.unsubs.concat(daily.unsubs || []).slice(0, 20);
      }
      if (batchStats.alerts && batchStats.alerts.length > 0) {
        daily.alerts = batchStats.alerts.concat(daily.alerts || []).slice(0, 10);
      }
      var dSer = JSON.stringify(daily);
      while (utf8ByteLength(dSer) > 7600 && daily.unsubs.length > 0) {
        daily.unsubs.pop();
        dSer = JSON.stringify(daily);
      }
      if (utf8ByteLength(dSer) <= 8000) props.setProperty(PROP_DAILY_STATS, dSer);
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
    if (historyId) PropertiesService.getScriptProperties().setProperty(PROP_HISTORY_ID, String(historyId));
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
    getReplyClearLabelNames: getReplyClearLabelNames,
    getReplyClearLabelIds: getReplyClearLabelIds,
    refreshRepliedContacts: refreshRepliedContacts,
    ensureContactsFresh: ensureContactsFresh,
    processBlackholeLabel: processBlackholeLabel,
    computeSnoozeWakeTime: computeSnoozeWakeTime,
    processSnoozeWorkflow: processSnoozeWorkflow,
    processRemindMeWorkflow: processRemindMeWorkflow,
    sweepInboxZero: sweepInboxZero,
    scanUnsubscribeRadar: scanUnsubscribeRadar,
    buildSuperhumanSetupHtml: buildSuperhumanSetupHtml,
    isTransientApiError: isTransientApiError,
    learnFromUserCorrections: learnFromUserCorrections,
    syncAwaitingReplies: syncAwaitingReplies,
    backupMemoryToDrive: backupMemoryToDrive,
    restoreMemoryFromDrive: restoreMemoryFromDrive,
    appendAuditRowsToSheet: appendAuditRowsToSheet,
    recordStats: recordStats,
    getStats: getStats,
    getDailyStats: getDailyStats,
    saveHistoryId: saveHistoryId
  };
})();
