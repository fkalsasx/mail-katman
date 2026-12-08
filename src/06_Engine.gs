/**
 * MailKatman v2.0 — Modül 06: 8 Katmanlı, Erken Çıkışlı, Sıfır Yapay Zeka Motoru
 *
 * Katman 0: Kullanıcı kuralları (Pin / Ignore / Custom Rules) & öğrenilen geri bildirim hafızası (O(1))
 * Katman 1: Phishing/SPF/DKIM/DMARC kalkanı + Marka taklidi dedektörü + RFC & Platform başlıkları
 * Katman 2: 450+ Domain haritası (O(1)), TLD, Alt domain, Bileşik Local-Part & Kişisel İlişki Hafızası
 * Katman 3: Ek dosya (Attachment) uzantısı & MIME parmak izi (.ics, .pkpass, .pdf, tehlikeli .exe/.js)
 * Katman 4: Aho-Corasick O(n) tek geçişli Konu + DisplayName + Özet taraması + 9 Yapısal Mikro-Regex
 * Katman 5: Tembel (Lazy) Gövde/HTML parmak izi (sadece belirsiz ~%10 mailde çalışır!)
 * Katman 6: Deterministik Çakışma Çözücü (Phishing > Security > Intent > Brand)
 * (Katman 7: 07_GmailAdapter & 08_Main içinde 7/24 kuyruk, geri bildirim öğrenme, OTP temizlik & Sheets)
 */

var MK_ENGINE = (function () {
  var MULTI_HEADERS = {
    'dkim-signature': true,
    'authentication-results': true,
    'arc-authentication-results': true,
    'received': true
  };

  function nowMs() {
    return Date.now();
  }

  function normalizeHeaders(rawHeaders) {
    var h = Object.create(null);
    if (!rawHeaders) return h;
    for (var k in rawHeaders) {
      if (rawHeaders[k] !== undefined && rawHeaders[k] !== null && rawHeaders[k] !== '') {
        var key = String(k).toLowerCase();
        var val = String(rawHeaders[k]);
        if (h[key] && MULTI_HEADERS[key]) {
          h[key] += ' | ' + val;
        } else if (!h[key]) {
          h[key] = val;
        }
      }
    }
    return h;
  }

  function createState() {
    var scores = Object.create(null);
    var ids = MK_TAXONOMY.IDS;
    for (var i = 0; i < ids.length; i++) {
      scores[ids[i]] = 0;
    }
    return {
      scores: scores,
      reasons: [],
      matchedPatterns: Object.create(null),
      flags: {
        isBulk: false,
        isAutomated: false,
        hasListUnsub: false,
        isReplyThread: false,
        isKnownBrand: false,
        brandCategory: null,
        hasPhishingSignal: false,
        hasIntentKeyword: Object.create(null)
      }
    };
  }

  function addScore(state, category, delta, reason) {
    if (state.scores[category] === undefined) return;
    state.scores[category] += delta;
    if (reason) {
      state.reasons.push(reason + ' (' + (delta >= 0 ? '+' : '') + delta + ' ' + category + ')');
    }
  }

  function listContains(arr, val) {
    if (!arr || !val) return false;
    var v = val.toLowerCase();
    for (var i = 0; i < arr.length; i++) {
      if (String(arr[i]).toLowerCase() === v) return true;
    }
    return false;
  }

  /**
   * Büyük/küçük harf duyarsız obje haritası araması (BUG #5 FIX).
   */
  function mapLookupCI(obj, key) {
    if (!obj || !key) return null;
    if (obj[key] !== undefined) return obj[key];
    var lower = key.toLowerCase();
    for (var k in obj) {
      if (String(k).toLowerCase() === lower) return obj[k];
    }
    return null;
  }

  /**
   * List-Unsubscribe başlığından temiz HTTP/HTTPS abonelikten çıkma linkini çıkarır.
   */
  function extractUnsubscribeUrl(listUnsubHeader) {
    if (!listUnsubHeader) return '';
    var m = String(listUnsubHeader).match(/<(https?:\/\/[^>]+)>/i);
    if (m) return m[1];
    var m2 = String(listUnsubHeader).match(/(https?:\/\/[^\s,>]+)/i);
    return m2 ? m2[1] : '';
  }

  /**
   * Katman 0: Kullanıcının MK_CONFIG.CUSTOM_RULES kurallarını değerlendirir.
   */
  function matchCustomRules(email, addr, headers, normSubject, normSnippet, attachments) {
    var rules = MK_CONFIG.CUSTOM_RULES;
    if (!rules || rules.length === 0) return null;

    for (var i = 0; i < rules.length; i++) {
      var r = rules[i];
      if (!r || !r.category || !MK_TAXONOMY.CATEGORIES[r.category]) continue;

      var hasCond = false;
      var matched = true;

      if (r.fromContains) {
        hasCond = true;
        var fc = MK_AC.normalizeText(r.fromContains);
        var fromNorm = MK_AC.normalizeText((addr.displayName || '') + ' ' + (addr.email || ''));
        if (fromNorm.indexOf(fc) === -1) matched = false;
      }
      if (matched && r.domainEquals) {
        hasCond = true;
        var de = String(r.domainEquals).toLowerCase();
        if (addr.domain !== de && addr.rootDomain !== de) matched = false;
      }
      if (matched && r.subjectContains) {
        hasCond = true;
        if (normSubject.indexOf(MK_AC.normalizeText(r.subjectContains)) === -1) matched = false;
      }
      if (matched && r.snippetContains) {
        hasCond = true;
        if (normSnippet.indexOf(MK_AC.normalizeText(r.snippetContains)) === -1) matched = false;
      }
      if (matched && r.headerExists) {
        hasCond = true;
        if (!headers[String(r.headerExists).toLowerCase()]) matched = false;
      }
      if (matched && r.attachmentExt) {
        hasCond = true;
        var wantExt = String(r.attachmentExt).toLowerCase();
        if (wantExt.charAt(0) !== '.') wantExt = '.' + wantExt;
        var foundExt = false;
        for (var a = 0; a < attachments.length; a++) {
          var fname = String(attachments[a].filename || '').toLowerCase();
          if (fname.length >= wantExt.length && fname.slice(-wantExt.length) === wantExt) {
            foundExt = true;
            break;
          }
        }
        if (!foundExt) matched = false;
      }

      if (hasCond && matched) return r;
    }
    return null;
  }

  /**
   * KATMAN 0–4: Gövde indirmeden sadece metadata + RFC başlıkları + ek adlarıyla sınıflandırır.
   *
   * @param {Object} email   { from, to, cc, replyTo, subject, snippet, headers, attachments? }
   * @param {Object} context { repliedContacts?: Object, learnedSenders?: Object }
   */
  function classify(email, context) {
    var t0 = nowMs();
    var ctx = context || {};
    var addr = MK_DOMAINS.parseAddress(email.from);
    var headers = normalizeHeaders(email.headers);
    var attachments = email.attachments || [];
    var state = createState();
    var normDisplay = MK_AC.normalizeText(addr.displayName || '');
    var normSubject = MK_AC.normalizeText(email.subject || '');
    var normSnippet = MK_AC.normalizeText(email.snippet || '');
    var unsubUrl = extractUnsubscribeUrl(headers['list-unsubscribe']);

    // =========================================================================
    // KATMAN 0: KULLANICI KURALLARI, ÖZEL KURAL MOTORU & ÖĞRENİLEN HAFIZA (O(1))
    // =========================================================================
    if (listContains(MK_CONFIG.IGNORE_SENDERS, addr.email) ||
        listContains(MK_CONFIG.IGNORE_SENDERS, addr.baseEmail) ||
        listContains(MK_CONFIG.IGNORE_DOMAINS, addr.domain) ||
        listContains(MK_CONFIG.IGNORE_DOMAINS, addr.rootDomain)) {
      return {
        ignored: true, category: null, label: null, secondaryCategory: null, secondaryLabel: null,
        score: 0, margin: 0, stoppedAtLayer: 0, earlyExit: true, needsBodyInspection: false,
        unsubscribeUrl: unsubUrl, actionOverride: null,
        reasons: ['L0:Yoksayma-Listesi (' + addr.email + ')'],
        scores: state.scores, durationMs: nowMs() - t0, _state: state, _addr: addr
      };
    }

    var customHit = matchCustomRules(email, addr, headers, normSubject, normSnippet, attachments);
    if (customHit) {
      return {
        ignored: false, category: customHit.category,
        label: MK_TAXONOMY.getFullLabelName(customHit.category),
        secondaryCategory: null, secondaryLabel: null,
        score: 999, margin: 999, stoppedAtLayer: 0, earlyExit: true, needsBodyInspection: false,
        unsubscribeUrl: unsubUrl,
        actionOverride: { archive: customHit.archive, markRead: customHit.markRead, star: customHit.star },
        reasons: ['L0:Ozel-Kural (' + (customHit.name || customHit.category) + ')'],
        scores: state.scores, durationMs: nowMs() - t0, _state: state, _addr: addr
      };
    }

    var pinnedCat = mapLookupCI(MK_CONFIG.PINNED_SENDERS, addr.email) ||
                    mapLookupCI(MK_CONFIG.PINNED_SENDERS, addr.baseEmail) ||
                    mapLookupCI(MK_CONFIG.PINNED_DOMAINS, addr.domain) ||
                    mapLookupCI(MK_CONFIG.PINNED_DOMAINS, addr.rootDomain);
    if (pinnedCat && MK_TAXONOMY.CATEGORIES[pinnedCat]) {
      return {
        ignored: false, category: pinnedCat,
        label: MK_TAXONOMY.getFullLabelName(pinnedCat),
        secondaryCategory: null, secondaryLabel: null,
        score: 999, margin: 999, stoppedAtLayer: 0, earlyExit: true, needsBodyInspection: false,
        unsubscribeUrl: unsubUrl, actionOverride: null,
        reasons: ['L0:Sabitlenmis-Kural (' + addr.email + ' -> ' + pinnedCat + ')'],
        scores: state.scores, durationMs: nowMs() - t0, _state: state, _addr: addr
      };
    }

    // Geri bildirimden (kullanıcının elle düzelttiği göndericilerden) öğrenilen tercih
    // Güvenlik & OTP veya Phishing sinyali yoksa Katman 0'da hızlı puan verir
    var learnedCat = ctx.learnedSenders && (ctx.learnedSenders[addr.email] || ctx.learnedSenders[addr.baseEmail]);
    if (learnedCat && MK_TAXONOMY.CATEGORIES[learnedCat]) {
      addScore(state, learnedCat, 68, 'L0:Kullanici-Duzeltmesinden-Ogrenildi');
    }

    // =========================================================================
    // KATMAN 1: PHISHING/KRİPTOGRAFİK KALKAN + RFC & PLATFORM BAŞLIKLARI
    // =========================================================================
    var isRepliedContact = !!(ctx.repliedContacts && (ctx.repliedContacts[addr.email] || ctx.repliedContacts[addr.baseEmail]));

    // 1a. Sıfır-AI Phishing Kalkanı (SPF/DKIM/DMARC + Punycode + Marka Taklidi Dedektörü)
    if (MK_CONFIG.ENABLE_PHISHING_SHIELD) {
      // Kriptografik doğrulama hataları (DMARC/SPF+DKIM) kişi hafızası olsa bile ASLA atlanmaz! (BUG #16 FIX)
      var authRes = ((headers['authentication-results'] || '') + ' ' + (headers['arc-authentication-results'] || '')).toLowerCase();
      if (authRes.length > 5) {
        var dmarcFail = /\bdmarc=fail\b/.test(authRes);
        var spfFail = /\bspf=fail\b/.test(authRes);
        var dkimFail = /\bdkim=fail\b/.test(authRes);
        var dkimPass = /\bdkim=pass\b/.test(authRes);
        var dmarcPass = /\bdmarc=pass\b/.test(authRes);

        if (dmarcFail) {
          state.flags.hasPhishingSignal = true;
          addScore(state, 'PHISHING_SUSPECT', 72, 'L1:DMARC-Fail');
        } else if (spfFail && dkimFail && !dmarcPass) {
          state.flags.hasPhishingSignal = true;
          addScore(state, 'PHISHING_SUSPECT', 68, 'L1:SPF+DKIM-Fail');
        } else if (spfFail && !dkimPass && !dmarcPass && MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld]) {
          state.flags.hasPhishingSignal = true;
          addScore(state, 'PHISHING_SUSPECT', 56, 'L1:SPF-Fail+Supheli-TLD');
        }
      }

      // Punycode IDN Homograph saldırısı tespiti (xn--...) (BUG #18 FIX)
      if (addr.domain && addr.domain.indexOf('xn--') !== -1) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 58, 'L1:Punycode-Homograph(' + addr.rootDomain + ')');
      }

      // Marka taklidi kontrolü ("Garanti BBVA" adıyla gmail.com veya .xyz'den gelen sahte mail)
      if (!isRepliedContact) {
        var impersonated = MK_DOMAINS.detectBrandImpersonation(addr, normDisplay);
        if (impersonated) {
          state.flags.hasPhishingSignal = true;
          addScore(state, 'PHISHING_SUSPECT', 88, 'L1:Marka-Taklidi("' + impersonated + '" != ' + addr.rootDomain + ')');
          addScore(state, 'PERSONAL', -80, 'L1:Phishing-Kisisel-Cezasi');
          if (MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld]) {
            addScore(state, 'PHISHING_SUSPECT', 22, 'L1:Supheli-TLD(' + addr.tld + ')');
          }
        }
      }
    }

    // 1b. RFC Toplu / Otomatik Başlıklar
    if (headers['list-unsubscribe'] || headers['list-unsubscribe-post'] ||
        headers['list-id'] || headers['list-post']) {
      state.flags.hasListUnsub = true;
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'NEWS_NEWSLETTER', 26, 'L1:List-Unsubscribe/List-Id');
      addScore(state, 'PROMOTIONS', 16, 'L1:Toplu-Liste');
      addScore(state, 'PERSONAL', -75, 'L1:Toplu-Gonderim-Cezasi');
    }

    var prec = (headers['precedence'] || '').toLowerCase();
    var autoSub = (headers['auto-submitted'] || '').toLowerCase();
    if (prec.indexOf('bulk') !== -1 || prec.indexOf('list') !== -1 || prec.indexOf('junk') !== -1) {
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'NEWS_NEWSLETTER', 14, 'L1:Precedence-' + prec);
      addScore(state, 'SYSTEM_AUTO', 14, 'L1:Precedence-Bulk');
      addScore(state, 'PERSONAL', -60, 'L1:Precedence-Cezasi');
    }
    if ((autoSub && autoSub !== 'no') || headers['x-auto-response-suppress']) {
      state.flags.isAutomated = true;
      addScore(state, 'SYSTEM_AUTO', 22, 'L1:Auto-Submitted');
      addScore(state, 'PERSONAL', -55, 'L1:Otomatik-Mail-Cezasi');
    }

    // 1c. Platform-Özel Altın Başlıklar
    if (headers['x-github-reason'] || headers['x-github-sender'] ||
        headers['x-gitlab-project'] || headers['x-sentry-project'] ||
        headers['x-vercel-id']) {
      state.flags.isAutomated = true;
      addScore(state, 'DEV_TECH', 76, 'L1:Dev-Platform-Header');
      addScore(state, 'PERSONAL', -60, 'L1:Platform-Bildirimi');
    }

    if (headers['x-substack-id'] || headers['x-beehiiv-id'] || headers['x-ghost-id']) {
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'NEWS_NEWSLETTER', 76, 'L1:Bulten-Platform-Header');
      addScore(state, 'PERSONAL', -75, 'L1:Bulten-Cezasi');
    }

    if (headers['x-klaviyo-campaign-id'] || headers['x-klaviyo-message-id']) {
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'PROMOTIONS', 56, 'L1:Klaviyo-Pazarlama');
      addScore(state, 'PERSONAL', -75, 'L1:Pazarlama-Cezasi');
    }

    if (headers['x-zendesk-ticket-id'] || headers['x-freshdesk-ticket-id'] ||
        headers['x-helpscout-conversation-id'] || headers['x-intercom-conversation-id']) {
      state.flags.isAutomated = true;
      addScore(state, 'SUPPORT_TICKETS', 74, 'L1:Destek-Sistemi-Header');
      state.flags.hasIntentKeyword.SUPPORT_TICKETS = true;
      addScore(state, 'PERSONAL', -55, 'L1:Destek-Sistemi');
    }

    if (headers['x-mc-user'] || headers['x-campaign-id'] || headers['x-campaign']) {
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'NEWS_NEWSLETTER', 22, 'L1:Kampanya-Header');
      addScore(state, 'PROMOTIONS', 22, 'L1:Kampanya-Header');
      addScore(state, 'PERSONAL', -70, 'L1:Kampanya-Cezasi');
    }

    var contentType = (headers['content-type'] || '').toLowerCase();
    if (contentType.indexOf('text/calendar') !== -1 || contentType.indexOf('method=request') !== -1) {
      addScore(state, 'WORK_MEETINGS', 72, 'L1:Takvim-Daveti-ICS');
      state.flags.hasIntentKeyword.WORK_MEETINGS = true;
    }

    if (headers['feedback-id'] || headers['x-sg-eid'] || headers['x-ses-outgoing'] || headers['x-mailgun-sid']) {
      state.flags.isAutomated = true;
      addScore(state, 'PERSONAL', -35, 'L1:ESP-Gonderim-Header');
    }

    // 1d. Return-Path / DKIM / X-Mailer / List-Id ESP taraması
    var espBlob = [
      headers['return-path'] || '',
      headers['dkim-signature'] || '',
      headers['x-mailer'] || '',
      headers['list-id'] || ''
    ].join(' ').toLowerCase();

    if (espBlob.length > 3) {
      var espList = MK_DOMAINS.ESP_MARKERS;
      for (var e = 0; e < espList.length; e++) {
        var esp = espList[e];
        if (espBlob.indexOf(esp.key) !== -1) {
          if (esp.bulk) {
            state.flags.isBulk = true;
            state.flags.isAutomated = true;
            addScore(state, 'PERSONAL', -55, 'L1:ESP-' + esp.key);
          }
          addScore(state, esp.category, esp.weight, 'L1:ESP-' + esp.key);
          break;
        }
      }
    }

    // Aktif yazışma zinciri bayrağını işaretle (BUG #4 FIX: Puanı Katman 2 bittikten sonra verilir!)
    if (headers['in-reply-to'] || headers['references']) {
      state.flags.isReplyThread = true;
    }

    // =========================================================================
    // KATMAN 2: 450+ DOMAİN HARİTASI, TLD, ALT DOMAİN & BİLEŞİK ADRESLER (O(1))
    // =========================================================================
    var domHit = MK_DOMAINS.lookupDomain(addr.domain, addr.rootDomain);
    if (domHit) {
      state.flags.isKnownBrand = true;
      state.flags.brandCategory = domHit.category;
      addScore(state, domHit.category, domHit.weight, 'L2:Domain-' + addr.rootDomain);
      addScore(state, 'PERSONAL', -42, 'L2:Kurumsal-Servis-Domain');
    } else {
      for (var t = 0; t < MK_DOMAINS.TLD_RULES.length; t++) {
        var tld = MK_DOMAINS.TLD_RULES[t];
        if (addr.domain.length > tld.suffix.length &&
            addr.domain.slice(-tld.suffix.length) === tld.suffix) {
          addScore(state, tld.category, tld.weight, 'L2:TLD-' + tld.suffix);
          state.flags.isKnownBrand = true;
          state.flags.brandCategory = tld.category;
          addScore(state, 'PERSONAL', -35, 'L2:Kurumsal-TLD');
          break;
        }
      }
    }

    // Alt domain ipuçları
    for (var s = 0; s < MK_DOMAINS.SUBDOMAIN_HINTS.length; s++) {
      var sub = MK_DOMAINS.SUBDOMAIN_HINTS[s];
      if (addr.domain.indexOf(sub.prefix) === 0) {
        state.flags.isAutomated = true;
        addScore(state, sub.category, sub.weight, 'L2:AltDomain-' + sub.prefix);
        addScore(state, 'PERSONAL', -45, 'L2:Otomatik-AltDomain');
        break;
      }
    }

    // Bileşik local-part kuralları (O(1) hızlı önbellek + bileşik regex yedeği — BUG #9 FIX)
    var lr = MK_DOMAINS.matchLocalPart(addr.local);
    if (lr) {
      if (lr.automated) {
        state.flags.isAutomated = true;
        addScore(state, 'PERSONAL', -55, 'L2:Otomatik-Adres-' + addr.local);
      }
      addScore(state, lr.category, lr.weight, 'L2:Adres-' + addr.local);
    }

    // Gizli alıcılar & Reply-To domain farkı
    var toLower = String(email.to || '').toLowerCase();
    if (toLower.indexOf('undisclosed-recipients') !== -1) {
      state.flags.isBulk = true;
      addScore(state, 'NEWS_NEWSLETTER', 18, 'L2:Gizli-Alicilar');
      addScore(state, 'PERSONAL', -45, 'L2:Gizli-Alicilar-Cezasi');
    }

    if (email.replyTo) {
      var replyAddr = MK_DOMAINS.parseAddress(email.replyTo);
      if (replyAddr.rootDomain && addr.rootDomain &&
          replyAddr.rootDomain !== addr.rootDomain &&
          !MK_DOMAINS.PERSONAL_PROVIDERS[addr.rootDomain]) {
        addScore(state, 'PERSONAL', -15, 'L2:ReplyTo-Domain-Farki');
        if (state.flags.hasPhishingSignal) {
          addScore(state, 'PHISHING_SUSPECT', 20, 'L2:Phishing+ReplyTo-Farki');
        }
      }
    }

    // Kişisel sinyaller + Katman 1'den ertelenen In-Reply-To değerlendirmesi (BUG #4 & #23 FIX!)
    if (!state.flags.isBulk && !state.flags.isAutomated && !state.flags.hasPhishingSignal) {
      if (state.flags.isReplyThread && !state.flags.isKnownBrand) {
        addScore(state, 'PERSONAL', 48, 'L2:Temiz-Yanit-Zinciri');
      }
      if (!state.flags.isKnownBrand) {
        if (isRepliedContact) {
          addScore(state, 'PERSONAL', 78, 'L2:Daha-Once-Yanitlanan-Kisi');
        } else if (MK_DOMAINS.PERSONAL_PROVIDERS[addr.rootDomain]) {
          addScore(state, 'PERSONAL', 38, 'L2:Kisisel-Saglayici-' + addr.rootDomain);
        } else if (addr.local && /^[a-z][a-z0-9._\-]{1,24}$/.test(addr.local) && !/[0-9a-f]{8,}/.test(addr.local)) {
          addScore(state, 'PERSONAL', 18, 'L2:Insan-Adi-Kalibi');
        }
      } else if (isRepliedContact && state.flags.brandCategory === 'EDUCATION') {
        // Üniversiteden (ör. ahmet@itu.edu.tr) daha önce yanıtlanan gerçek hocayla/arkadaşla yazışma (BUG #23 FIX)
        addScore(state, 'PERSONAL', 95, 'L2:Yanitlanan-Akademik-Kisi');
      }
    }

    // =========================================================================
    // KATMAN 3: EK DOSYA (ATTACHMENT) & MIME PARMAK İZİ
    // =========================================================================
    if (attachments && attachments.length > 0) {
      analyzeAttachments(state, attachments, isRepliedContact, addr);
    }

    // =========================================================================
    // KATMAN 4: AHO-CORASICK O(n) TARAMA (Konu + DisplayName + Özet) & 9 MİKRO-REGEX
    // =========================================================================
    if (MK_PATTERNS.MICRO_REGEXES.replyPrefix.test(normSubject) &&
        !state.flags.isBulk && !state.flags.isAutomated && !state.flags.isKnownBrand) {
      state.flags.isReplyThread = true;
      addScore(state, 'PERSONAL', 26, 'L4:Konu-Yanit-Oneki');
    }

    var automaton = MK_PATTERNS.getAutomaton();
    // 4a. Konu taraması (1.0x tam ağırlık)
    applyPatternHits(state, automaton.scan(normSubject, true), 1.0, 'L4:Konu');

    // 4b. Görünen Ad taraması (BUG #10 FIX! Anonim ESP domainlerinden gelen marka/bültenleri yakalar)
    if (normDisplay && !state.flags.hasPhishingSignal) {
      applyPatternHits(state, automaton.scan(normDisplay, true), 0.60, 'L4:GonderenAdi');
    }

    // 4c. HTML-entity çözülmüş Özet taraması (0.65x ağırlık)
    applyPatternHits(state, automaton.scan(normSnippet, true), 0.65, 'L4:Ozet');

    // 4d. 9 Yapısal mikro-regex
    var combinedMeta = normSubject + ' ' + normSnippet;
    applyMicroRegexes(state, combinedMeta, 'L4', addr);

    // =========================================================================
    // KATMAN 6 (İLK KARAR) + ERKEN ÇIKIŞ DEĞERLENDİRMESİ
    // =========================================================================
    var decision = resolveDecision(state);
    var needsBody = shouldInspectBody(state, decision);

    return {
      ignored: false,
      category: decision.category,
      label: MK_TAXONOMY.getFullLabelName(decision.category),
      secondaryCategory: decision.secondaryCategory,
      secondaryLabel: decision.secondaryCategory ? MK_TAXONOMY.getFullLabelName(decision.secondaryCategory) : null,
      score: decision.score,
      margin: decision.margin,
      stoppedAtLayer: 4,
      earlyExit: !needsBody,
      needsBodyInspection: needsBody,
      unsubscribeUrl: unsubUrl,
      actionOverride: null,
      reasons: state.reasons,
      scores: state.scores,
      durationMs: nowMs() - t0,
      _state: state,
      _addr: addr
    };
  }

  /**
   * KATMAN 3 Yardımcısı: Ek dosya adları ve MIME tiplerinden sıfır gövde indirmesiyle sinyal çıkarır.
   */
  function analyzeAttachments(state, attachments, isRepliedContact, addr) {
    var ar = MK_PATTERNS.ATTACHMENT_RULES;
    for (var i = 0; i < attachments.length; i++) {
      var att = attachments[i];
      var rawName = String(att.filename || '').trim();
      var mime = String(att.mimeType || '').toLowerCase();
      if (!rawName && !mime) continue;

      var normName = MK_AC.normalizeText(rawName);
      var dot = normName.lastIndexOf('.');
      var ext = dot !== -1 ? normName.substring(dot) : '';

      // 1. Tehlikeli çalıştırılabilir ek dosyası (kişi hafızası olsa bile engellenir! BUG #16 FIX)
      if (MK_CONFIG.ENABLE_PHISHING_SHIELD && ar.dangerousExts[ext]) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 86, 'L3:Tehlikeli-Ek(' + ext + ')');
        if (MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld]) {
          addScore(state, 'PHISHING_SUSPECT', 18, 'L3:Tehlikeli-Ek+Supheli-TLD');
        }
        continue;
      }

      // 2. Takvim daveti (.ics)
      if (ar.calendarExts[ext] || mime.indexOf('text/calendar') !== -1) {
        addScore(state, 'WORK_MEETINGS', 70, 'L3:Takvim-Eki(.ics)');
        state.flags.hasIntentKeyword.WORK_MEETINGS = true;
        continue;
      }

      // 3. Apple/Google Wallet bilet kartı (.pkpass)
      if (ar.passExts[ext] || mime.indexOf('pkpass') !== -1) {
        addScore(state, 'TRAVEL_FLIGHTS', 62, 'L3:Wallet-Bilet-Eki(.pkpass)');
        state.flags.hasIntentKeyword.TRAVEL_FLIGHTS = true;
        continue;
      }

      // 4. Fatura/Makbuz isimli PDF/XML eki
      if ((ext === '.pdf' || ext === '.xml') && ar.invoiceFilenameRx.test(normName)) {
        addScore(state, 'INVOICES_RECEIPTS', 58, 'L3:Fatura-Eki(' + rawName.substring(0, 28) + ')');
        state.flags.hasIntentKeyword.INVOICES_RECEIPTS = true;
        continue;
      }

      // 5. Bilet/Biniş Kartı isimli PDF eki
      if (ext === '.pdf' && ar.ticketFilenameRx.test(normName)) {
        addScore(state, 'TRAVEL_FLIGHTS', 54, 'L3:Bilet-Eki(' + rawName.substring(0, 28) + ')');
        state.flags.hasIntentKeyword.TRAVEL_FLIGHTS = true;
        continue;
      }

      // 6. Ofis dokümanı (toplu mail değilse İş/Kişisel ipucu)
      if (ar.officeExts[ext] && !state.flags.isBulk && !state.flags.isAutomated) {
        addScore(state, 'WORK_MEETINGS', 24, 'L3:Ofis-Dokumani(' + ext + ')');
        addScore(state, 'PERSONAL', 16, 'L3:Dokuman-Eki');
      }
    }
  }

  /**
   * KATMAN 5: Tembel Gövde/HTML Parmak İzi (Sadece ilk 4 katmanda belirsiz kalan ~%10 mail!).
   */
  function refineWithBody(initialResult, plainBody, htmlBody) {
    if (!initialResult || initialResult.ignored || !initialResult._state) {
      return initialResult;
    }

    var t0 = nowMs();
    var state = initialResult._state;
    var addr = initialResult._addr;
    var plain = String(plainBody || '');
    var html = String(htmlBody || '');

    var plainHead = plain.length > 4096 ? plain.substring(0, 4096) : plain;
    var plainTail = plain.length > 1500 ? plain.substring(plain.length - 1500) : plain;
    var htmlSlice = html.length > 12000 ? html.substring(0, 12000) : html;

    var normHead = MK_AC.normalizeText(plainHead);
    var normTail = MK_AC.normalizeText(plainTail);
    var rx = MK_PATTERNS.MICRO_REGEXES;

    // 5a. Altbilgi "abonelikten çık" taraması
    if (rx.unsubscribeFooter.test(normTail) || rx.unsubscribeFooter.test(normHead)) {
      state.flags.hasListUnsub = true;
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'NEWS_NEWSLETTER', 32, 'L5:Altbilgi-Abonelikten-Cik');
      addScore(state, 'PROMOTIONS', 18, 'L5:Altbilgi-Toplu-Mail');
      addScore(state, 'PERSONAL', -65, 'L5:Altbilgi-Kisisel-Degil');
    }

    // 5b. HTML parmak izi (1x1 piksel, UTM, <table>, link sayısı)
    var linkCount = 0;
    var tableCount = 0;

    if (htmlSlice) {
      if (rx.trackingPixel.test(htmlSlice)) {
        state.flags.isBulk = true;
        addScore(state, 'NEWS_NEWSLETTER', 14, 'L5:Takip-Pikseli');
        addScore(state, 'PROMOTIONS', 14, 'L5:Takip-Pikseli');
        addScore(state, 'PERSONAL', -40, 'L5:Takip-Pikseli-Cezasi');
      }

      var utmMatches = htmlSlice.match(rx.utmParams);
      if (utmMatches && utmMatches.length >= 2) {
        state.flags.isBulk = true;
        addScore(state, 'PROMOTIONS', 22, 'L5:UTM-Link-Yogunlugu(' + utmMatches.length + ')');
        addScore(state, 'NEWS_NEWSLETTER', 16, 'L5:UTM-Link-Yogunlugu');
        addScore(state, 'PERSONAL', -45, 'L5:UTM-Cezasi');
      }

      var tableMatches = htmlSlice.match(/<table\b/gi);
      tableCount = tableMatches ? tableMatches.length : 0;
      if (tableCount >= 5) {
        addScore(state, 'NEWS_NEWSLETTER', 14, 'L5:HTML-Tablo-Sablonu(' + tableCount + ')');
        addScore(state, 'PROMOTIONS', 14, 'L5:HTML-Tablo-Sablonu');
        addScore(state, 'PERSONAL', -30, 'L5:Sablon-Mail-Cezasi');
      }

      var linkMatches = htmlSlice.match(/<a\s+[^>]*href=/gi);
      linkCount = linkMatches ? linkMatches.length : 0;
      if (linkCount >= 10) {
        addScore(state, 'NEWS_NEWSLETTER', 14, 'L5:Yuksek-Link-Sayisi(' + linkCount + ')');
        addScore(state, 'PROMOTIONS', 16, 'L5:Yuksek-Link-Sayisi');
        addScore(state, 'PERSONAL', -35, 'L5:Coklu-Link-Cezasi');
      }
    }

    // 5c. Gövde başında Aho-Corasick + mikro-regex (0.45x ağırlık)
    var bodyScanSlice = normHead.length > 1800 ? normHead.substring(0, 1800) : normHead;
    applyPatternHits(state, MK_PATTERNS.getAutomaton().scan(bodyScanSlice, true), 0.45, 'L5:Govde');
    applyMicroRegexes(state, bodyScanSlice, 'L5', addr);

    // 5d. Sade, kısa, bağlantısız insan yazışması
    if (!state.flags.isBulk && !state.flags.isAutomated && !state.flags.isKnownBrand && !state.flags.hasPhishingSignal &&
        plain.length > 5 && plain.length < 1800 && linkCount <= 2 && tableCount <= 1) {
      addScore(state, 'PERSONAL', 34, 'L5:Sade-Kisa-Insan-Metni');
    }

    var finalDecision = resolveDecision(state);

    return {
      ignored: false,
      category: finalDecision.category,
      label: MK_TAXONOMY.getFullLabelName(finalDecision.category),
      secondaryCategory: finalDecision.secondaryCategory,
      secondaryLabel: finalDecision.secondaryCategory ? MK_TAXONOMY.getFullLabelName(finalDecision.secondaryCategory) : null,
      score: finalDecision.score,
      margin: finalDecision.margin,
      stoppedAtLayer: 5,
      earlyExit: false,
      needsBodyInspection: false,
      unsubscribeUrl: initialResult.unsubscribeUrl,
      actionOverride: null,
      reasons: state.reasons,
      scores: state.scores,
      durationMs: initialResult.durationMs + (nowMs() - t0),
      _state: state,
      _addr: addr
    };
  }

  function applyPatternHits(state, hits, multiplier, layerTag) {
    for (var i = 0; i < hits.length; i++) {
      var hit = hits[i];
      var key = hit.category + '|' + hit.pattern;
      if (state.matchedPatterns[key]) continue;

      if (hit.category === 'PERSONAL' && (state.flags.isBulk || state.flags.isAutomated || state.flags.hasPhishingSignal)) {
        continue;
      }
      // Phishing acil baskı ifadeleri bilinen güvenilir bir resmi domainden geldiyse yanlış alarm vermesin
      if (hit.category === 'PHISHING_SUSPECT' && state.flags.isKnownBrand && !state.flags.hasPhishingSignal) {
        continue;
      }

      state.matchedPatterns[key] = true;
      var delta = Math.round(hit.weight * multiplier);
      if (delta <= 0) continue;

      addScore(state, hit.category, delta, layerTag + ':"' + hit.pattern + '"');
      state.flags.hasIntentKeyword[hit.category] = true;
    }
  }

  function applyMicroRegexes(state, normText, layerTag, addr) {
    var rx = MK_PATTERNS.MICRO_REGEXES;

    if (!state.matchedPatterns['RX_OTP'] && rx.otpCode.test(normText)) {
      state.matchedPatterns['RX_OTP'] = true;
      addScore(state, 'SECURITY_OTP', 70, layerTag + ':OTP-Kod-Kalibi');
      state.flags.hasIntentKeyword.SECURITY_OTP = true;
    }

    if (!state.matchedPatterns['RX_DISC'] && rx.discountPercent.test(normText)) {
      state.matchedPatterns['RX_DISC'] = true;
      addScore(state, 'PROMOTIONS', 60, layerTag + ':Yuzde-Indirim-Kalibi');
      state.flags.hasIntentKeyword.PROMOTIONS = true;
    }

    if (!state.matchedPatterns['RX_IBAN'] && rx.ibanCode.test(normText)) {
      state.matchedPatterns['RX_IBAN'] = true;
      addScore(state, 'FINANCE_BANK', 58, layerTag + ':IBAN-Kalibi');
      state.flags.hasIntentKeyword.FINANCE_BANK = true;
    }

    if (!state.matchedPatterns['RX_PNR'] && rx.pnrCode.test(normText)) {
      state.matchedPatterns['RX_PNR'] = true;
      addScore(state, 'TRAVEL_FLIGHTS', 66, layerTag + ':PNR-Kalibi');
      state.flags.hasIntentKeyword.TRAVEL_FLIGHTS = true;
    }

    if (!state.matchedPatterns['RX_TRACK'] && rx.trackingCode.test(normText)) {
      state.matchedPatterns['RX_TRACK'] = true;
      addScore(state, 'CARGO_TRACKING', 66, layerTag + ':Kargo-Takip-Kalibi');
      state.flags.hasIntentKeyword.CARGO_TRACKING = true;
    }

    if (!state.matchedPatterns['RX_TICKET'] && rx.ticketNumber.test(normText)) {
      state.matchedPatterns['RX_TICKET'] = true;
      addScore(state, 'SUPPORT_TICKETS', 58, layerTag + ':Talep-Numarasi-Kalibi');
      state.flags.hasIntentKeyword.SUPPORT_TICKETS = true;
    }

    if (!state.matchedPatterns['RX_CURR'] && rx.currencyAmount.test(normText)) {
      if (state.scores.PROMOTIONS < 40) {
        if (state.scores.INVOICES_RECEIPTS > 0) {
          state.matchedPatterns['RX_CURR'] = true;
          addScore(state, 'INVOICES_RECEIPTS', 18, layerTag + ':Para-Tutari');
        } else if (state.scores.FINANCE_BANK > 0) {
          state.matchedPatterns['RX_CURR'] = true;
          addScore(state, 'FINANCE_BANK', 18, layerTag + ':Para-Tutari');
        }
      }
    }

    // Şüpheli TLD + phishing kalıpları birleşirse ekstra güçlendir
    if (addr && MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld] && state.scores.PHISHING_SUSPECT >= 45 && !state.matchedPatterns['RX_SUS_TLD']) {
      state.matchedPatterns['RX_SUS_TLD'] = true;
      addScore(state, 'PHISHING_SUSPECT', 24, layerTag + ':Supheli-TLD-Takviyesi');
    }
  }

  function shouldInspectBody(state, decision) {
    if (decision.category === 'PHISHING_SUSPECT' && decision.score >= 70) return false;
    if (decision.category === 'SECURITY_OTP' && decision.score >= 65) return false;
    if (decision.category === 'GOVERNMENT' && decision.score >= 60) return false;
    if (decision.category !== 'SYSTEM_AUTO' &&
        decision.score >= MK_CONFIG.EARLY_EXIT_SCORE &&
        decision.margin >= MK_CONFIG.AMBIGUOUS_MARGIN) {
      return false;
    }
    if (decision.category === 'PERSONAL' && decision.score >= 60 && !state.flags.isBulk) {
      return false;
    }
    return true;
  }

  /**
   * KATMAN 6: Deterministik Çakışma Çözücü (Phishing > Security > Intent > Brand).
   */
  function resolveDecision(state) {
    var scores = state.scores;
    var cats = MK_TAXONOMY.CATEGORIES;
    var candidates = [];

    for (var i = 0; i < MK_TAXONOMY.IDS.length; i++) {
      var id = MK_TAXONOMY.IDS[i];
      if (id === 'SYSTEM_AUTO') continue;
      var score = scores[id];
      if (score >= cats[id].minScore) {
        if (id === 'PERSONAL' && (state.flags.isBulk || state.flags.hasPhishingSignal)) continue;
        candidates.push({
          id: id,
          score: score,
          priority: cats[id].priority,
          hasIntent: !!state.flags.hasIntentKeyword[id]
        });
      }
    }

    if (candidates.length === 0) {
      if (!state.flags.isBulk && !state.flags.isAutomated && !state.flags.hasPhishingSignal && scores.PERSONAL > 0) {
        return { category: 'PERSONAL', score: scores.PERSONAL, margin: scores.PERSONAL, secondaryCategory: null };
      }
      return { category: 'SYSTEM_AUTO', score: Math.max(scores.SYSTEM_AUTO, 10), margin: 0, secondaryCategory: null };
    }

    candidates.sort(function (a, b) {
      var effA = a.score + (a.hasIntent ? a.priority * 0.14 : 0);
      var effB = b.score + (b.hasIntent ? b.priority * 0.14 : 0);
      if (Math.abs(effB - effA) > 0.01) return effB - effA;
      return b.priority - a.priority;
    });

    var winner = candidates[0];
    var runnerUp = candidates.length > 1 ? candidates[1] : null;

    // Niyet Önceliği #0: Güçlü Phishing/DMARC/Zararlı Ek sinyali her şeyi ezer! (BUG #16 FIX)
    if (winner.id !== 'PHISHING_SUSPECT' &&
        ((state.flags.hasPhishingSignal && scores.PHISHING_SUSPECT >= 65) || scores.PHISHING_SUSPECT >= 75)) {
      for (var p = 0; p < candidates.length; p++) {
        if (candidates[p].id === 'PHISHING_SUSPECT') {
          runnerUp = winner;
          winner = candidates[p];
          break;
        }
      }
    }

    // Niyet Önceliği #1: Güvenlik & OTP (Phishing değilse, marka ne olursa olsun öne geçer)
    if (winner.id !== 'PHISHING_SUSPECT' && winner.id !== 'SECURITY_OTP' &&
        scores.SECURITY_OTP >= 60 && state.flags.hasIntentKeyword.SECURITY_OTP) {
      for (var c = 0; c < candidates.length; c++) {
        if (candidates[c].id === 'SECURITY_OTP' && candidates[c].score >= winner.score - 22) {
          runnerUp = winner;
          winner = candidates[c];
          break;
        }
      }
    }

    // Niyet Önceliği #2: Salt marka domain puanı, açık niyet kelimesi taşıyan rakibi ezmesin
    if (runnerUp &&
        winner.id !== 'PHISHING_SUSPECT' &&
        state.flags.brandCategory === winner.id &&
        !winner.hasIntent &&
        runnerUp.hasIntent &&
        runnerUp.score >= winner.score - 8) {
      var tmp = winner;
      winner = runnerUp;
      runnerUp = tmp;
    }

    var margin = runnerUp ? (winner.score - runnerUp.score) : winner.score;

    var secondaryCategory = null;
    if (MK_CONFIG.ENABLE_SECONDARY_LABEL && runnerUp &&
        runnerUp.score >= MK_CONFIG.SECONDARY_MIN_SCORE &&
        runnerUp.id !== 'PERSONAL' && runnerUp.id !== 'SYSTEM_AUTO' &&
        winner.id !== 'PHISHING_SUSPECT') {
      secondaryCategory = runnerUp.id;
    }

    return {
      category: winner.id,
      score: winner.score,
      margin: margin,
      secondaryCategory: secondaryCategory
    };
  }

  return {
    classify: classify,
    refineWithBody: refineWithBody,
    extractUnsubscribeUrl: extractUnsubscribeUrl
  };
})();
