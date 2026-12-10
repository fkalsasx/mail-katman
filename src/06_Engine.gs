/**
 * MailKatman v5.0 (Superhuman Edition) — Modül 06: 9 Katmanlı, %100 Erken Çıkışlı, Split Inbox + İlişki Dosyalı Sıfır AI Motor
 *
 * Katman 0: Yoksayma, SaneBlackHole, VIP, Custom Rules, Pin, Öğrenilen Gönderici & Domain Tercihi (O(1))
 * Katman 1: Phishing Kalkanı (DMARC/SPF+DKIM, Kiril/Yunan Homoglif, Marka/Domain Taklidi, Punycode) + Feedback-ID + RFC Başlıkları
 * Katman 2: 915+ Domain (O(1)), TLD, Alt Domain, Bileşik Local-Part, Kalabalık CC & Gönderici Davranış Profili
 * Katman 3: Ek Dosya & MIME Parmak İzi (.exe/.js/.html/.zip+TLD, .ics, .pkpass, fatura/bilet .pdf)
 * Katman 4: Köşeli Parantez Etiketleri ([Security]...), 5 Dilli Aho-Corasick (649+ kalıp) + Mikro-Regex Çıkarıcı + Cold Outreach
 * Katman 5: Opsiyonel Alıntı Temizlemeli (stripQuotedText + HTML-only) Tembel Gövde Parmak İzi (STRICT_EARLY_EXIT=false ise)
 * Katman 6: Çakışma Çözücü (VIP > Phishing > Security > Intent > Cold Outreach > Brand) + Screener + Superhuman Split Inbox & İlişki Dosyası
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
      extracted: {
        otp: null,
        pnr: null,
        tracking: null,
        amount: null,
        hasImportantAttachment: false,
        unsubscribeUrl: null,
        oneClickUnsub: false
      },
      flags: {
        isBulk: false,
        isAutomated: false,
        hasListUnsub: false,
        isReplyThread: false,
        isKnownBrand: false,
        brandCategory: null,
        hasPhishingSignal: false,
        isVip: false,
        isRepliedContact: false,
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

  function mapLookupCI(obj, key) {
    if (!obj || !key) return null;
    if (obj[key] !== undefined) return obj[key];
    var lower = key.toLowerCase();
    for (var k in obj) {
      if (String(k).toLowerCase() === lower) return obj[k];
    }
    return null;
  }

  function extractUnsubscribeUrl(listUnsubHeader) {
    if (!listUnsubHeader) return '';
    var m = String(listUnsubHeader).match(/<(https?:\/\/[^>]+)>/i);
    if (m) return m[1];
    var m2 = String(listUnsubHeader).match(/(https?:\/\/[^\s,>]+)/i);
    return m2 ? m2[1] : '';
  }

  /**
   * BLINDSPOT #2 FIX: Yanıt veya iletim alıntı zincirini gövdeden ayırır!
   * Böylece arkadaşının bir bültene yazdığı yanıtta altta kalan "Abonelikten çık" satırı
   * kişisel maili yanlışlıkla Haber & Bülten yapmaz.
   */
  function stripQuotedText(plain) {
    if (!plain) return '';
    var lines = String(plain).split(/\r?\n/);
    var kept = [];
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      var trimmed = line.trim();
      // Gmail / Outlook / Apple Mail alıntı başlangıç işaretçileri
      if (/^On\s+.+\s+wrote:\s*$/i.test(trimmed)) break;
      if (/^.+\s+tarihinde\s+.+\s+yazd[ıi]:\s*$/i.test(trimmed)) break;
      if (/^-{3,}\s*(?:Original Message|Forwarded message|İletilen ileti|Orijinal İleti)\s*-{3,}$/i.test(trimmed)) break;
      if (/^_{10,}$/.test(trimmed)) break;
      if (/^From:\s+.+@/i.test(trimmed) && i > 0) break;
      if (/^Kimden:\s+.+@/i.test(trimmed) && i > 0) break;
      if (trimmed.charAt(0) === '>') continue;
      kept.push(line);
    }
    return kept.join('\n').trim();
  }

  /**
   * To + Cc alanındaki toplam alıcı sayısını sayar (grup/ekip yazışması tespiti için).
   */
  function countAddresses(headerVal) {
    if (!headerVal) return 0;
    var matches = String(headerVal).match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g);
    return matches ? matches.length : 0;
  }

  /**
   * Feedback-ID yapısal başlığını çözer (BLINDSPOT #8 FIX: campaign:newsletter:..., promo:..., invoice:...).
   */
  function parseFeedbackId(state, feedbackId) {
    var fb = String(feedbackId || '').toLowerCase();
    if (!fb) return;
    if (/(?:newsletter|digest|bulten|editorial|daily|weekly)/.test(fb)) {
      state.flags.isBulk = true;
      addScore(state, 'NEWS_NEWSLETTER', 46, 'L1:FeedbackID-Newsletter');
      addScore(state, 'PERSONAL', -50, 'L1:FeedbackID-Toplu');
    } else if (/(?:promo|marketing|campaign|offer|deal|sale)/.test(fb)) {
      state.flags.isBulk = true;
      addScore(state, 'PROMOTIONS', 42, 'L1:FeedbackID-Promo');
      addScore(state, 'PERSONAL', -50, 'L1:FeedbackID-Toplu');
    } else if (/(?:invoice|billing|receipt|payment|fatura)/.test(fb)) {
      addScore(state, 'INVOICES_RECEIPTS', 46, 'L1:FeedbackID-Billing');
    } else if (/(?:otp|security|auth|verify|2fa)/.test(fb)) {
      addScore(state, 'SECURITY_OTP', 54, 'L1:FeedbackID-Security');
    } else if (/(?:shipping|delivery|tracking|kargo)/.test(fb)) {
      addScore(state, 'CARGO_TRACKING', 46, 'L1:FeedbackID-Shipping');
    }
  }

  /**
   * Köşeli parantez konu etiketlerini tarar: [Security], [Action Required], [Invoice], [GitHub]...
   */
  function parseBracketTags(state, normSubject) {
    if (!normSubject || normSubject.indexOf('[') === -1) return;
    var re = /\[([^\[\]]{2,24})\]/g;
    var m;
    var map = MK_PATTERNS.BRACKET_TAG_MAP;
    while ((m = re.exec(normSubject)) !== null) {
      var tag = m[1].trim();
      var hit = map[tag];
      if (hit && !state.matchedPatterns['BRK|' + tag]) {
        state.matchedPatterns['BRK|' + tag] = true;
        addScore(state, hit.category, hit.weight, 'L4:Etiket[' + tag + ']');
        state.flags.hasIntentKeyword[hit.category] = true;
      }
    }
  }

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
   * KATMAN 0–4: Gövde indirmeden sadece metadata + RFC başlıkları + ek adları + parçalı hafızayla sınıflandırır.
   *
   * @param {Object} email   { from, to, cc, replyTo, subject, snippet, headers, attachments? }
   * @param {Object} context { memory?: MK_MEMORY session, repliedContacts?: Object, learnedSenders?: Object, selfEmail?: string }
   */
  function classify(email, context) {
    var t0 = nowMs();
    var ctx = context || {};
    var mem = ctx.memory || null;
    var addr = MK_DOMAINS.parseAddress(email.from);
    var headers = normalizeHeaders(email.headers);
    var attachments = email.attachments || [];
    var state = createState();
    var normDisplay = MK_AC.normalizeText(addr.displayName || '');
    var normSubject = MK_AC.normalizeText(email.subject || '');
    var normSnippet = MK_AC.normalizeText(email.snippet || '');
    var unsubUrl = extractUnsubscribeUrl(headers['list-unsubscribe']);
    state.extracted.unsubscribeUrl = unsubUrl || null;
    state.extracted.oneClickUnsub = Boolean(headers['list-unsubscribe-post']);

    // =========================================================================
    // KATMAN 0: YOKSAYMA, KARA DELİK (BLACKHOLE), ÖZEL KURALLAR, PİN & HAFIZA
    // =========================================================================
    if (listContains(MK_CONFIG.IGNORE_SENDERS, addr.email) ||
        listContains(MK_CONFIG.IGNORE_SENDERS, addr.baseEmail) ||
        listContains(MK_CONFIG.IGNORE_DOMAINS, addr.domain) ||
        listContains(MK_CONFIG.IGNORE_DOMAINS, addr.rootDomain)) {
      return {
        ignored: true, category: null, label: null, secondaryCategory: null, secondaryLabel: null,
        split: null, splitLabel: null, relationship: 'IGNORED', senderDossier: null,
        workflowLabel: null, score: 0, margin: 0, confidence: 100, urgency: 'LOW', extracted: state.extracted,
        stoppedAtLayer: 0, earlyExit: true, needsBodyInspection: false,
        unsubscribeUrl: unsubUrl, actionOverride: null,
        reasons: ['L0:Yoksayma-Listesi (' + addr.email + ')'],
        scores: state.scores, durationMs: nowMs() - t0, _state: state, _addr: addr, _ctx: ctx
      };
    }

    // SaneBlackHole: Kullanıcı bu göndericiyi daha önce Kara Delik'e attıysa anında sustur!
    if (MK_CONFIG.BLACKHOLE_ENABLED && mem && mem.isBlackholed(addr.email, addr.baseEmail, addr.domain, addr.rootDomain)) {
      var bhSh = computeSuperhumanMeta('SYSTEM_AUTO', state, ctx, addr);
      return {
        ignored: false, category: 'SYSTEM_AUTO',
        label: MK_TAXONOMY.getWorkflowLabelName('BLACKHOLE'),
        secondaryCategory: null, secondaryLabel: null,
        split: bhSh.split, splitLabel: null, relationship: 'BLOCKED', senderDossier: bhSh.senderDossier,
        workflowLabel: 'BLACKHOLE',
        score: 999, margin: 999, confidence: 100, urgency: 'LOW', extracted: state.extracted,
        stoppedAtLayer: 0, earlyExit: true, needsBodyInspection: false,
        unsubscribeUrl: unsubUrl,
        actionOverride: { archive: true, markRead: true, star: false },
        reasons: ['L0:Kara-Delik-Susturuldu (' + addr.email + ')'],
        scores: state.scores, durationMs: nowMs() - t0, _state: state, _addr: addr, _ctx: ctx
      };
    }

    var customHit = matchCustomRules(email, addr, headers, normSubject, normSnippet, attachments);
    if (customHit) {
      var crSh = computeSuperhumanMeta(customHit.category, state, ctx, addr);
      return {
        ignored: false, category: customHit.category,
        label: MK_TAXONOMY.getFullLabelName(customHit.category),
        secondaryCategory: null, secondaryLabel: null, workflowLabel: null,
        split: crSh.split, splitLabel: crSh.splitLabel, relationship: crSh.relationship, senderDossier: crSh.senderDossier,
        score: 999, margin: 999, confidence: 100, urgency: computeUrgency(customHit.category), extracted: state.extracted,
        stoppedAtLayer: 0, earlyExit: true, needsBodyInspection: false,
        unsubscribeUrl: unsubUrl,
        actionOverride: { archive: customHit.archive, markRead: customHit.markRead, star: customHit.star },
        reasons: ['L0:Ozel-Kural (' + (customHit.name || customHit.category) + ')'],
        scores: state.scores, durationMs: nowMs() - t0, _state: state, _addr: addr, _ctx: ctx
      };
    }

    var pinnedCat = mapLookupCI(MK_CONFIG.PINNED_SENDERS, addr.email) ||
                    mapLookupCI(MK_CONFIG.PINNED_SENDERS, addr.baseEmail) ||
                    mapLookupCI(MK_CONFIG.PINNED_DOMAINS, addr.domain) ||
                    mapLookupCI(MK_CONFIG.PINNED_DOMAINS, addr.rootDomain);
    if (pinnedCat && MK_TAXONOMY.CATEGORIES[pinnedCat]) {
      var pinSh = computeSuperhumanMeta(pinnedCat, state, ctx, addr);
      return {
        ignored: false, category: pinnedCat,
        label: MK_TAXONOMY.getFullLabelName(pinnedCat),
        secondaryCategory: null, secondaryLabel: null, workflowLabel: null,
        split: pinSh.split, splitLabel: pinSh.splitLabel, relationship: pinSh.relationship, senderDossier: pinSh.senderDossier,
        score: 999, margin: 999, confidence: 100, urgency: computeUrgency(pinnedCat), extracted: state.extracted,
        stoppedAtLayer: 0, earlyExit: true, needsBodyInspection: false,
        unsubscribeUrl: unsubUrl, actionOverride: null,
        reasons: ['L0:Sabitlenmis-Kural (' + addr.email + ' -> ' + pinnedCat + ')'],
        scores: state.scores, durationMs: nowMs() - t0, _state: state, _addr: addr, _ctx: ctx
      };
    }

    // VIP kontrolü (Kriptografik phishing/zararlı ek kontrolünden geçtikten sonra VIP kazanır!)
    if (listContains(MK_CONFIG.VIP_SENDERS, addr.email) ||
        listContains(MK_CONFIG.VIP_SENDERS, addr.baseEmail) ||
        listContains(MK_CONFIG.VIP_DOMAINS, addr.domain) ||
        listContains(MK_CONFIG.VIP_DOMAINS, addr.rootDomain)) {
      state.flags.isVip = true;
      addScore(state, 'VIP_PRIORITY', 140, 'L0:VIP-Listesi (' + addr.email + ')');
    }

    // Parçalı Hafızadan (veya eski context haritasından) kullanıcı düzeltmesi & domain tercihi
    var learnedCat = (mem && mem.getLearnedCategory(addr.email, addr.baseEmail)) ||
                     (ctx.learnedSenders && (ctx.learnedSenders[addr.email] || ctx.learnedSenders[addr.baseEmail]));
    if (learnedCat && MK_TAXONOMY.CATEGORIES[learnedCat]) {
      addScore(state, learnedCat, 72, 'L0:Kullanici-Duzeltmesinden-Ogrenildi');
    } else if (mem && addr.rootDomain) {
      var domPref = mem.getDomainPreference(addr.rootDomain);
      if (domPref && domPref.category) {
        addScore(state, domPref.category, 58, 'L0:Domain-Hafizasi(' + addr.rootDomain + ', x' + domPref.count + ')');
      }
    }

    // =========================================================================
    // KATMAN 1: PHISHING KALKANI + FEEDBACK-ID + RFC & PLATFORM BAŞLIKLARI
    // =========================================================================
    var isRepliedContact = !!((mem && mem.hasRepliedContact(addr.email, addr.baseEmail)) ||
                              (ctx.repliedContacts && (ctx.repliedContacts[addr.email] || ctx.repliedContacts[addr.baseEmail])));
    state.flags.isRepliedContact = isRepliedContact;

    if (MK_CONFIG.ENABLE_PHISHING_SHIELD) {
      // 1a. Kriptografik SPF/DKIM/DMARC (VIP veya kişi hafızası olsa bile ASLA atlanmaz!)
      var authRes = ((headers['authentication-results'] || '') + ' ' + (headers['arc-authentication-results'] || '')).toLowerCase();
      if (authRes.length > 5) {
        var dmarcFail = /\bdmarc=fail\b/.test(authRes);
        var spfFail = /\bspf=fail\b/.test(authRes);
        var dkimFail = /\bdkim=fail\b/.test(authRes);
        var dkimPass = /\bdkim=pass\b/.test(authRes);
        var dmarcPass = /\bdmarc=pass\b/.test(authRes);

        if (dmarcFail) {
          state.flags.hasPhishingSignal = true;
          addScore(state, 'PHISHING_SUSPECT', 74, 'L1:DMARC-Fail');
        } else if (spfFail && dkimFail && !dmarcPass) {
          state.flags.hasPhishingSignal = true;
          addScore(state, 'PHISHING_SUSPECT', 70, 'L1:SPF+DKIM-Fail');
        } else if (spfFail && !dkimPass && !dmarcPass && MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld]) {
          state.flags.hasPhishingSignal = true;
          addScore(state, 'PHISHING_SUSPECT', 58, 'L1:SPF-Fail+Supheli-TLD');
        }
      }

      // 1b. Punycode IDN Homograph saldırısı (xn--...) + Kiril/Yunan karışık alfabe taklidi!
      if (addr.domain && addr.domain.indexOf('xn--') !== -1) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 62, 'L1:Punycode-Homograph(' + addr.rootDomain + ')');
      }
      if (MK_AC.hasMixedScriptHomoglyph(addr.displayName) || MK_AC.hasMixedScriptHomoglyph(email.subject || '')) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 78, 'L1:Kiril-Yunan-Homoglif-Saldirisi');
        addScore(state, 'PERSONAL', -80, 'L1:Homoglif-Kisisel-Cezasi');
      }

      // 1c. Domain Marka Taklidi / Typosquat Kalkanı (BLINDSPOT #7 FIX: garanti-bbva-destek.com!)
      var spoofedStem = MK_DOMAINS.detectDomainBrandSpoof(addr);
      if (spoofedStem) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 92, 'L1:Sahte-Marka-Domaini("' + spoofedStem + '" in ' + addr.rootDomain + ')');
        addScore(state, 'PERSONAL', -80, 'L1:Phishing-Kisisel-Cezasi');
      }

      // 1d. Görünen Ad (Display Name) Marka Taklidi Kalkanı
      if (!isRepliedContact && !spoofedStem) {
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

    // 1e. RFC Toplu / Otomatik Başlıklar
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

    // 1f. Platform-Özel Altın Başlıklar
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
      if (headers['feedback-id']) parseFeedbackId(state, headers['feedback-id']);
    }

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

    if (headers['in-reply-to'] || headers['references']) {
      state.flags.isReplyThread = true;
    }

    // =========================================================================
    // KATMAN 2: 950+ DOMAİN, TLD, ALT DOMAİN, LOCAL-PART, CC GRUP & DAVRANIŞ PROFİLİ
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
      // Bilinmeyen domain gövdesinde bülten / ajans ipuçları (BLINDSPOT #1 & #5 FIX!)
      if (!state.flags.isKnownBrand && addr.rootDomain && !MK_DOMAINS.PERSONAL_PROVIDERS[addr.rootDomain]) {
        if (MK_DOMAINS.NEWSLETTER_DOMAIN_HINTS.test(addr.rootDomain)) {
          addScore(state, 'NEWS_NEWSLETTER', 34, 'L2:Bulten-Domain-Ipucu(' + addr.rootDomain + ')');
          addScore(state, 'PERSONAL', -25, 'L2:Bulten-Domain-Cezasi');
        } else if (MK_DOMAINS.OUTREACH_DOMAIN_HINTS.test(addr.rootDomain) && !isRepliedContact) {
          addScore(state, 'COLD_OUTREACH', 26, 'L2:Ajans-Domain-Ipucu(' + addr.rootDomain + ')');
        }
      }
    }

    for (var s = 0; s < MK_DOMAINS.SUBDOMAIN_HINTS.length; s++) {
      var sub = MK_DOMAINS.SUBDOMAIN_HINTS[s];
      if (addr.domain.indexOf(sub.prefix) === 0) {
        state.flags.isAutomated = true;
        addScore(state, sub.category, sub.weight, 'L2:AltDomain-' + sub.prefix);
        addScore(state, 'PERSONAL', -45, 'L2:Otomatik-AltDomain');
        break;
      }
    }

    var lr = MK_DOMAINS.matchLocalPart(addr.local);
    if (lr) {
      if (lr.automated) {
        state.flags.isAutomated = true;
        addScore(state, 'PERSONAL', -55, 'L2:Otomatik-Adres-' + addr.local);
      }
      addScore(state, lr.category, lr.weight, 'L2:Adres-' + addr.local);
    }

    // Kalabalık Alıcı / Sadece CC'de Olma Tespiti (BLINDSPOT #6 FIX!)
    var toLower = String(email.to || '').toLowerCase();
    var ccLower = String(email.cc || '').toLowerCase();
    if (toLower.indexOf('undisclosed-recipients') !== -1) {
      state.flags.isBulk = true;
      addScore(state, 'NEWS_NEWSLETTER', 18, 'L2:Gizli-Alicilar');
      addScore(state, 'PERSONAL', -45, 'L2:Gizli-Alicilar-Cezasi');
    } else {
      var totalRecips = countAddresses(toLower) + countAddresses(ccLower);
      if (totalRecips >= 5 && !state.flags.isBulk && !state.flags.isKnownBrand) {
        addScore(state, 'WORK_MEETINGS', 40, 'L2:Kalabalik-Grup-Maili(' + totalRecips + ' alici)');
        addScore(state, 'PERSONAL', -22, 'L2:Grup-Maili');
      } else if (ctx.selfEmail && ccLower.indexOf(ctx.selfEmail) !== -1 && toLower.indexOf(ctx.selfEmail) === -1 && !state.flags.isBulk) {
        addScore(state, 'WORK_MEETINGS', 30, 'L2:Sadece-CC-Bilgi');
      }
    }

    if (email.replyTo) {
      var replyAddr = MK_DOMAINS.parseAddress(email.replyTo);
      if (replyAddr.rootDomain && addr.rootDomain &&
          replyAddr.rootDomain !== addr.rootDomain &&
          !MK_DOMAINS.PERSONAL_PROVIDERS[addr.rootDomain]) {
        addScore(state, 'PERSONAL', -15, 'L2:ReplyTo-Domain-Farki');
        if (state.flags.hasPhishingSignal || MK_DOMAINS.SUSPICIOUS_TLDS[replyAddr.tld]) {
          addScore(state, 'PHISHING_SUSPECT', 24, 'L2:Supheli-ReplyTo(' + replyAddr.rootDomain + ')');
        }
      }
    }

    // Parçalı Hafıza Gönderici Davranış Profili (BLINDSPOT #5 FIX: Tek yönlü yayın tespiti!)
    if (MK_CONFIG.ENABLE_CADENCE_PROFILING && mem && !isRepliedContact && !state.flags.isVip) {
      var prof = mem.getSenderProfile(addr.email, addr.baseEmail);
      var threshold = MK_CONFIG.ONE_WAY_BROADCAST_THRESHOLD || 4;
      if (prof && prof.received >= threshold && prof.replied === 0) {
        state.flags.isBulk = true;
        addScore(state, 'PERSONAL', -48, 'L2:Tek-Yonlu-Gonderici(' + prof.received + ' gelen / 0 yanit)');
        addScore(state, 'NEWS_NEWSLETTER', 26, 'L2:Hafiza-Tek-Yonlu-Yayin');
        addScore(state, 'PROMOTIONS', 16, 'L2:Hafiza-Tek-Yonlu-Yayin');
      }
    }

    // Kişisel sinyaller + ertelenen In-Reply-To değerlendirmesi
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
    // KATMAN 4: KÖŞELİ ETİKETLER + 5 DİLLİ AHO-CORASICK (O(n)) + 10 MİKRO-REGEX
    // =========================================================================
    if (MK_PATTERNS.MICRO_REGEXES.replyPrefix.test(normSubject) &&
        !state.flags.isBulk && !state.flags.isAutomated && !state.flags.isKnownBrand) {
      state.flags.isReplyThread = true;
      addScore(state, 'PERSONAL', 26, 'L4:Konu-Yanit-Oneki');
    }

    parseBracketTags(state, normSubject);

    var automaton = MK_PATTERNS.getAutomaton();
    applyPatternHits(state, automaton.scan(normSubject, true), 1.0, 'L4:Konu');

    if (normDisplay && !state.flags.hasPhishingSignal) {
      applyPatternHits(state, automaton.scan(normDisplay, true), 0.60, 'L4:GonderenAdi');
      // Görünen ad tek başına "Digest" veya "Weekly" ise bülten sinyali
      if (/\b(?:digest|weekly|bulten|newsletter)\b/.test(normDisplay) && !isRepliedContact) {
        addScore(state, 'NEWS_NEWSLETTER', 36, 'L4:Bulten-GonderenAdi');
        addScore(state, 'PERSONAL', -35, 'L4:Bulten-GonderenAdi-Cezasi');
      }
    }

    applyPatternHits(state, automaton.scan(normSnippet, true), 0.65, 'L4:Ozet');

    var combinedMeta = normSubject + ' ' + normSnippet;
    applyMicroRegexes(state, combinedMeta, 'L4', addr, normSubject);

    // Cold Outreach vs Personal Koruyucusu (BLINDSPOT #1 FIX!)
    if (!isRepliedContact && !state.flags.isVip && state.scores.COLD_OUTREACH >= 44) {
      addScore(state, 'PERSONAL', -65, 'L4:Soguk-Satis-Kisisel-Engeli');
    }

    // %100 Erken Çıkış Kişisel Metin Sinyali: Gövde indirmeden temiz kısa insan snippet'ini tanı!
    if (!state.flags.isBulk && !state.flags.isAutomated && !state.flags.isKnownBrand &&
        !state.flags.hasPhishingSignal && state.scores.COLD_OUTREACH < 30 &&
        state.scores.PERSONAL >= 18 && normSnippet.length >= 6 && normSnippet.length <= 360) {
      addScore(state, 'PERSONAL', 24, 'L4:Temiz-Insan-Ozeti');
    }

    // =========================================================================
    // KATMAN 6 (İLK KARAR) + %100 ERKEN ÇIKIŞ, ACİLİYET & GÜVEN SKORU
    // =========================================================================
    var decision = resolveDecision(state, ctx, addr);
    var needsBody = shouldInspectBody(state, decision);
    var sh = computeSuperhumanMeta(decision.category, state, ctx, addr);

    return {
      ignored: false,
      category: decision.category,
      label: decision.workflowLabel
        ? MK_TAXONOMY.getWorkflowLabelName(decision.workflowLabel)
        : MK_TAXONOMY.getFullLabelName(decision.category),
      secondaryCategory: decision.secondaryCategory,
      secondaryLabel: decision.secondaryCategory ? MK_TAXONOMY.getFullLabelName(decision.secondaryCategory) : null,
      split: sh.split,
      splitLabel: sh.splitLabel,
      relationship: sh.relationship,
      senderDossier: sh.senderDossier,
      workflowLabel: decision.workflowLabel || null,
      score: decision.score,
      margin: decision.margin,
      confidence: computeConfidence(decision),
      urgency: computeUrgency(decision.category),
      extracted: state.extracted,
      stoppedAtLayer: 4,
      earlyExit: !needsBody,
      needsBodyInspection: needsBody,
      unsubscribeUrl: unsubUrl,
      actionOverride: null,
      reasons: state.reasons,
      scores: state.scores,
      durationMs: nowMs() - t0,
      _state: state,
      _addr: addr,
      _ctx: ctx
    };
  }

  /**
   * KATMAN 3: Ek dosya uzantısı + .html/.svg/.zip+TLD phishing kalkanı (BLINDSPOT #9 FIX!).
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

      // 1. Çalıştırılabilir zararlı ek (.exe, .js, .vbs, .scr, .iso, .lnk...)
      if (MK_CONFIG.ENABLE_PHISHING_SHIELD && ar.dangerousExts[ext]) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 88, 'L3:Tehlikeli-Ek(' + ext + ')');
        if (MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld]) {
          addScore(state, 'PHISHING_SUSPECT', 18, 'L3:Tehlikeli-Ek+Supheli-TLD');
        }
        continue;
      }

      // 2. HTML / SVG kimlik avı eki (tanınmayan göndericiden)
      if (MK_CONFIG.ENABLE_PHISHING_SHIELD && !isRepliedContact && !state.flags.isKnownBrand && ar.phishHtmlExts[ext]) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 76, 'L3:Supheli-HTML/SVG-Eki(' + ext + ')');
        continue;
      }

      // 3. Şüpheli TLD'den (.xyz/.top/.click...) veya kimlik doğrulaması başarısız göndericiden gelen .zip/.rar/.7z arşivi
      if (MK_CONFIG.ENABLE_PHISHING_SHIELD && !isRepliedContact && ar.archiveExts[ext] &&
          (MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld] || state.flags.hasPhishingSignal)) {
        state.flags.hasPhishingSignal = true;
        addScore(state, 'PHISHING_SUSPECT', 86, 'L3:Supheli-Arsiv-Eki(' + ext + '+' + (addr.tld || 'auth') + ')');
        continue;
      }

      if (ar.calendarExts[ext] || mime.indexOf('text/calendar') !== -1) {
        state.extracted.hasImportantAttachment = true;
        addScore(state, 'WORK_MEETINGS', 70, 'L3:Takvim-Eki(.ics)');
        state.flags.hasIntentKeyword.WORK_MEETINGS = true;
        continue;
      }

      if (ar.passExts[ext] || mime.indexOf('pkpass') !== -1) {
        state.extracted.hasImportantAttachment = true;
        addScore(state, 'TRAVEL_FLIGHTS', 62, 'L3:Wallet-Bilet-Eki(.pkpass)');
        state.flags.hasIntentKeyword.TRAVEL_FLIGHTS = true;
        continue;
      }

      if ((ext === '.pdf' || ext === '.xml') && ar.invoiceFilenameRx.test(normName)) {
        state.extracted.hasImportantAttachment = true;
        addScore(state, 'INVOICES_RECEIPTS', 58, 'L3:Fatura-Eki(' + rawName.substring(0, 28) + ')');
        state.flags.hasIntentKeyword.INVOICES_RECEIPTS = true;
        continue;
      }

      if (ext === '.pdf' && ar.ticketFilenameRx.test(normName)) {
        state.extracted.hasImportantAttachment = true;
        addScore(state, 'TRAVEL_FLIGHTS', 54, 'L3:Bilet-Eki(' + rawName.substring(0, 28) + ')');
        state.flags.hasIntentKeyword.TRAVEL_FLIGHTS = true;
        continue;
      }

      if (ext === '.pdf' || ar.officeExts[ext]) {
        state.extracted.hasImportantAttachment = true;
        if (ar.officeExts[ext] && !state.flags.isBulk && !state.flags.isAutomated) {
          addScore(state, 'WORK_MEETINGS', 24, 'L3:Ofis-Dokumani(' + ext + ')');
          addScore(state, 'PERSONAL', 16, 'L3:Dokuman-Eki');
        }
      }
    }
  }

  /**
   * KATMAN 5: Alıntı Temizlemeli (stripQuotedText) Tembel Gövde/HTML Parmak İzi!
   */
  function refineWithBody(initialResult, plainBody, htmlBody) {
    if (!initialResult || initialResult.ignored || !initialResult._state) {
      return initialResult;
    }

    var t0 = nowMs();
    var state = initialResult._state;
    var addr = initialResult._addr;
    var ctx = initialResult._ctx || {};

    // BLINDSPOT #2 + ROUND-5 FIX: Alıntıyı temizle; plainBody boşsa HTML'den metin çıkar!
    var rawPlain = String(plainBody || '');
    var html = String(htmlBody || '');
    if (!rawPlain.trim() && html) {
      rawPlain = MK_AC.stripHtmlTags(html.length > 16000 ? html.substring(0, 16000) : html);
    }
    var cleanPlain = state.flags.isReplyThread ? stripQuotedText(rawPlain) : rawPlain;
    if (!cleanPlain && rawPlain) cleanPlain = rawPlain.substring(0, 400);

    var plainHead = cleanPlain.length > 4096 ? cleanPlain.substring(0, 4096) : cleanPlain;
    var plainTail = cleanPlain.length > 1500 ? cleanPlain.substring(cleanPlain.length - 1500) : cleanPlain;
    var htmlSlice = html.length > 12000 ? html.substring(0, 12000) : html;

    var normHead = MK_AC.normalizeText(plainHead);
    var normTail = MK_AC.normalizeText(plainTail);
    var rx = MK_PATTERNS.MICRO_REGEXES;

    // 5a. Altbilgi "abonelikten çık" (temizlenmiş güncel mesajda!)
    if (rx.unsubscribeFooter.test(normTail) || rx.unsubscribeFooter.test(normHead)) {
      state.flags.hasListUnsub = true;
      state.flags.isBulk = true;
      state.flags.isAutomated = true;
      addScore(state, 'NEWS_NEWSLETTER', 32, 'L5:Altbilgi-Abonelikten-Cik');
      addScore(state, 'PROMOTIONS', 18, 'L5:Altbilgi-Toplu-Mail');
      addScore(state, 'PERSONAL', -65, 'L5:Altbilgi-Kisisel-Degil');
    }

    var linkCount = 0;
    var tableCount = 0;

    if (htmlSlice && !state.flags.isReplyThread) {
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

    var bodyScanSlice = normHead.length > 1800 ? normHead.substring(0, 1800) : normHead;
    applyPatternHits(state, MK_PATTERNS.getAutomaton().scan(bodyScanSlice, true), 0.45, 'L5:Govde');
    applyMicroRegexes(state, bodyScanSlice, 'L5', addr, '');

    if (!state.flags.isRepliedContact && !state.flags.isVip && state.scores.COLD_OUTREACH >= 44) {
      addScore(state, 'PERSONAL', -65, 'L5:Soguk-Satis-Engeli');
    }

    if (!state.flags.isBulk && !state.flags.isAutomated && !state.flags.isKnownBrand &&
        !state.flags.hasPhishingSignal && state.scores.COLD_OUTREACH < 30 &&
        cleanPlain.length > 5 && cleanPlain.length < 1800 && linkCount <= 2 && tableCount <= 1) {
      addScore(state, 'PERSONAL', 34, 'L5:Sade-Kisa-Insan-Metni');
    }

    var finalDecision = resolveDecision(state, ctx, addr);
    var sh5 = computeSuperhumanMeta(finalDecision.category, state, ctx, addr);

    return {
      ignored: false,
      category: finalDecision.category,
      label: finalDecision.workflowLabel
        ? MK_TAXONOMY.getWorkflowLabelName(finalDecision.workflowLabel)
        : MK_TAXONOMY.getFullLabelName(finalDecision.category),
      secondaryCategory: finalDecision.secondaryCategory,
      secondaryLabel: finalDecision.secondaryCategory ? MK_TAXONOMY.getFullLabelName(finalDecision.secondaryCategory) : null,
      split: sh5.split,
      splitLabel: sh5.splitLabel,
      relationship: sh5.relationship,
      senderDossier: sh5.senderDossier,
      workflowLabel: finalDecision.workflowLabel || null,
      score: finalDecision.score,
      margin: finalDecision.margin,
      confidence: computeConfidence(finalDecision),
      urgency: computeUrgency(finalDecision.category),
      extracted: state.extracted,
      stoppedAtLayer: 5,
      earlyExit: false,
      needsBodyInspection: false,
      unsubscribeUrl: initialResult.unsubscribeUrl,
      actionOverride: null,
      reasons: state.reasons,
      scores: state.scores,
      durationMs: initialResult.durationMs + (nowMs() - t0),
      _state: state,
      _addr: addr,
      _ctx: ctx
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
      if (hit.category === 'PHISHING_SUSPECT' && state.flags.isKnownBrand && !state.flags.hasPhishingSignal) {
        continue;
      }
      if (hit.category === 'COLD_OUTREACH' && (state.flags.isRepliedContact || state.flags.isVip)) {
        continue;
      }

      state.matchedPatterns[key] = true;
      var delta = Math.round(hit.weight * multiplier);
      if (delta <= 0) continue;

      addScore(state, hit.category, delta, layerTag + ':"' + hit.pattern + '"');
      state.flags.hasIntentKeyword[hit.category] = true;
    }
  }

  function applyMicroRegexes(state, normText, layerTag, addr, normSubject) {
    var rx = MK_PATTERNS.MICRO_REGEXES;

    if (!state.matchedPatterns['RX_OTP']) {
      var otpM = rx.otpCode.exec(normText);
      if (otpM) {
        state.matchedPatterns['RX_OTP'] = true;
        state.extracted.otp = otpM[1] || otpM[2] || null;
        addScore(state, 'SECURITY_OTP', 70, layerTag + ':OTP-Kod-Kalibi');
        state.flags.hasIntentKeyword.SECURITY_OTP = true;
      }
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

    if (!state.matchedPatterns['RX_PNR']) {
      var pnrM = rx.pnrCode.exec(normText);
      if (pnrM) {
        state.matchedPatterns['RX_PNR'] = true;
        var pnrParts = pnrM[0].split(/[:#\-\s]+/);
        state.extracted.pnr = pnrParts[pnrParts.length - 1].toUpperCase();
        addScore(state, 'TRAVEL_FLIGHTS', 66, layerTag + ':PNR-Kalibi');
        state.flags.hasIntentKeyword.TRAVEL_FLIGHTS = true;
      }
    }

    if (!state.matchedPatterns['RX_TRACK']) {
      var trkM = rx.trackingCode.exec(normText);
      if (trkM) {
        state.matchedPatterns['RX_TRACK'] = true;
        var trkParts = trkM[0].split(/[:#\-\s]+/);
        state.extracted.tracking = trkParts[trkParts.length - 1].toUpperCase();
        addScore(state, 'CARGO_TRACKING', 66, layerTag + ':Kargo-Takip-Kalibi');
        state.flags.hasIntentKeyword.CARGO_TRACKING = true;
      }
    }

    if (!state.matchedPatterns['RX_TICKET'] && rx.ticketNumber.test(normText)) {
      state.matchedPatterns['RX_TICKET'] = true;
      addScore(state, 'SUPPORT_TICKETS', 58, layerTag + ':Talep-Numarasi-Kalibi');
      state.flags.hasIntentKeyword.SUPPORT_TICKETS = true;
    }

    if (normSubject && !state.matchedPatterns['RX_ISSUE'] && state.scores.NEWS_NEWSLETTER >= 24 && rx.issueNumber.test(normSubject)) {
      state.matchedPatterns['RX_ISSUE'] = true;
      addScore(state, 'NEWS_NEWSLETTER', 28, layerTag + ':Bulten-Sayi-No');
      state.flags.hasIntentKeyword.NEWS_NEWSLETTER = true;
    }

    if (!state.matchedPatterns['RX_CURR']) {
      var currM = rx.currencyAmount.exec(normText);
      if (currM) {
        state.extracted.amount = currM[0].trim().toUpperCase();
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
    }

    if (addr && MK_DOMAINS.SUSPICIOUS_TLDS[addr.tld] && state.scores.PHISHING_SUSPECT >= 45 && !state.matchedPatterns['RX_SUS_TLD']) {
      state.matchedPatterns['RX_SUS_TLD'] = true;
      addScore(state, 'PHISHING_SUSPECT', 24, layerTag + ':Supheli-TLD-Takviyesi');
    }
  }

  function computeConfidence(decision) {
    if (!decision || decision.score <= 0) return 50;
    if (decision.score >= 900) return 100;
    var base = Math.min(99, Math.round(45 + Math.min(decision.score, 120) * 0.35 + Math.min(Math.max(decision.margin, 0), 60) * 0.25));
    return Math.max(50, Math.min(99, base));
  }

  function computeUrgency(catId) {
    if (catId === 'PHISHING_SUSPECT' || catId === 'SECURITY_OTP' || catId === 'VIP_PRIORITY') return 'CRITICAL';
    if (catId === 'GOVERNMENT' || catId === 'HEALTH_MEDICAL' || catId === 'FINANCE_BANK' ||
        catId === 'INVOICES_RECEIPTS' || catId === 'TRAVEL_FLIGHTS' || catId === 'CARGO_TRACKING') return 'HIGH';
    if (catId === 'PERSONAL' || catId === 'WORK_MEETINGS' || catId === 'JOBS_CAREER' ||
        catId === 'DEV_TECH' || catId === 'SUPPORT_TICKETS' || catId === 'FOOD_DELIVERY') return 'NORMAL';
    return 'LOW';
  }

  /**
   * Superhuman Edition: 7 Split Inbox akışı + Sıfır-AI Gönderici İlişki Dosyası (Sender Dossier).
   */
  function computeSuperhumanMeta(catId, state, ctx, addr) {
    var split = MK_TAXONOMY.getSplitForCategory(catId);
    var splitLabel = (MK_CONFIG.SUPERHUMAN_SPLIT_INBOX && split) ? MK_TAXONOMY.getSplitLabelName(split) : null;
    var mem = ctx && ctx.memory;
    var prof = (mem && addr && addr.email) ? mem.getSenderProfile(addr.email, addr.baseEmail) : null;

    var rel = 'FIRST_TIME_HUMAN';
    if (catId === 'PHISHING_SUSPECT') rel = 'THREAT';
    else if (state.flags.isVip || catId === 'VIP_PRIORITY') rel = 'VIP';
    else if (catId === 'COLD_OUTREACH') rel = 'COLD_OUTREACH';
    else if (state.flags.isRepliedContact || (prof && prof.replied >= 2)) rel = 'INNER_CIRCLE';
    else if ((prof && prof.replied >= 1) || state.flags.isReplyThread) rel = 'KNOWN_CONTACT';
    else if (state.flags.isBulk || state.flags.isAutomated || state.flags.isKnownBrand) rel = 'AUTOMATED_BRAND';

    return {
      split: split,
      splitLabel: splitLabel,
      relationship: rel,
      senderDossier: {
        email: (addr && addr.email) || '',
        displayName: (addr && addr.displayName) || '',
        domain: (addr && addr.rootDomain) || '',
        relationship: rel,
        receivedCount: prof ? (prof.received || 0) : 0,
        repliedCount: prof ? (prof.replied || 0) : 0
      }
    };
  }

  function shouldInspectBody(state, decision) {
    // %100 ERKEN ÇIKIŞ MODU: Gövde indirmeyi tamamen kapatıp tüm kararları metadata + snippet + hafızayla bitir!
    if (MK_CONFIG.STRICT_EARLY_EXIT) return false;
    if (decision.category === 'VIP_PRIORITY' && !state.flags.hasPhishingSignal) return false;
    if (decision.category === 'PHISHING_SUSPECT' && decision.score >= 70) return false;
    if (decision.category === 'SECURITY_OTP' && decision.score >= 65) return false;
    if (decision.category === 'GOVERNMENT' && decision.score >= 60) return false;
    if (decision.category === 'COLD_OUTREACH' && decision.score >= 70) return false;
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
   * KATMAN 6: Deterministik Çakışma Çözücü (VIP > Phishing > Security > Intent > Brand)
   * + Hey.com Screener Kapısı.
   */
  function resolveDecision(state, ctx, addr) {
    var scores = state.scores;
    var cats = MK_TAXONOMY.CATEGORIES;
    var candidates = [];

    for (var i = 0; i < MK_TAXONOMY.IDS.length; i++) {
      var id = MK_TAXONOMY.IDS[i];
      if (id === 'SYSTEM_AUTO') continue;
      var score = scores[id];
      if (score >= cats[id].minScore) {
        if (id === 'PERSONAL' && (state.flags.isBulk || state.flags.hasPhishingSignal)) continue;
        if (id === 'VIP_PRIORITY' && state.flags.hasPhishingSignal) continue;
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
        return applyScreenerIfNeeded({ category: 'PERSONAL', score: scores.PERSONAL, margin: scores.PERSONAL, secondaryCategory: null }, state, ctx, addr);
      }
      return { category: 'SYSTEM_AUTO', score: Math.max(scores.SYSTEM_AUTO, 10), margin: 0, secondaryCategory: null, workflowLabel: null };
    }

    candidates.sort(function (a, b) {
      var effA = a.score + (a.hasIntent ? a.priority * 0.14 : 0);
      var effB = b.score + (b.hasIntent ? b.priority * 0.14 : 0);
      if (Math.abs(effB - effA) > 0.01) return effB - effA;
      return b.priority - a.priority;
    });

    var winner = candidates[0];
    var runnerUp = candidates.length > 1 ? candidates[1] : null;

    // #0: Kriptografik Phishing/Zararlı Ek her şeyi (VIP dahil!) ezer!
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

    // #1: Güvenlik & OTP (Phishing ve VIP değilse, marka ne olursa olsun öne geçer)
    if (winner.id !== 'PHISHING_SUSPECT' && winner.id !== 'VIP_PRIORITY' && winner.id !== 'SECURITY_OTP' &&
        scores.SECURITY_OTP >= 60 && state.flags.hasIntentKeyword.SECURITY_OTP) {
      for (var c = 0; c < candidates.length; c++) {
        if (candidates[c].id === 'SECURITY_OTP' && candidates[c].score >= winner.score - 22) {
          runnerUp = winner;
          winner = candidates[c];
          break;
        }
      }
    }

    // #2: Salt marka domain puanı, açık niyet kelimesi taşıyan rakibi ezmesin
    if (runnerUp &&
        winner.id !== 'PHISHING_SUSPECT' && winner.id !== 'VIP_PRIORITY' &&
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

    return applyScreenerIfNeeded({
      category: winner.id,
      score: winner.score,
      margin: margin,
      secondaryCategory: secondaryCategory,
      workflowLabel: null
    }, state, ctx, addr);
  }

  /**
   * Hey.com Screener Kapısı: SCREENER_ENABLED açıksa, daha önce hiç yazışmadığın ve
   * onaylamadığın ilk kez yazan yabancıyı Kişisel yerine "İlk Kez Yazan (Screener)" etiketine alır.
   */
  function applyScreenerIfNeeded(res, state, ctx, addr) {
    if (!MK_CONFIG.SCREENER_ENABLED || res.category !== 'PERSONAL') return res;
    if (state.flags.isRepliedContact || state.flags.isReplyThread || state.flags.isVip) return res;

    var mem = ctx && ctx.memory;
    if (mem && addr && addr.email) {
      var st = mem.getScreenerStatus(addr.email, addr.baseEmail);
      if (st === 1) return res; // Daha önce onaylanmış
    }

    state.reasons.push('L6:Screener-Ilk-Kez-Yazan-Kapisi');
    res.workflowLabel = 'SCREENER';
    return res;
  }

  return {
    classify: classify,
    refineWithBody: refineWithBody,
    stripQuotedText: stripQuotedText,
    extractUnsubscribeUrl: extractUnsubscribeUrl
  };
})();
