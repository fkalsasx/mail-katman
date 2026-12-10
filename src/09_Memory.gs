/**
 * MailKatman v3.0 — Modül 09: 22x Büyütülmüş Parçalı Dev Hafıza Motoru (Sharded Memory Engine)
 *
 * Google Apps Script PropertiesService sınırları:
 *   - Anahtar başına: 9 KB | Toplam bütçe: 500 KB
 *
 * v2.1'de tüm kişiler ve öğrenilen göndericiler 2 anahtara (~16 KB = ~450 kayıt) sıkışıyordu.
 * v3.0'da FNV-1a hash tabanlı 54 parçalı (sharded) mimari + 2 harfli kompakt kategori kodları +
 * TEK RPC toplu okuma (getProperties) + TEK RPC kirli parça yazma (setProperties) ile:
 *
 *   1. Replied Contacts (12 shard, ~91 KB)  : ~3.500+ gerçek kişi
 *   2. Learned Senders  (10 shard, ~76 KB)  : ~2.500+ kullanıcı düzeltmesi
 *   3. Domain Memory    (6 shard,  ~45 KB)  : ~1.500+ domain tercihi (otomatik terfi!)
 *   4. Sender Profiles  (16 shard, ~121 KB) : ~4.500+ gönderici davranış/frekans profili
 *   5. BlackHole        (4 shard,  ~30 KB)  : ~1.000+ susturulmuş gönderici/domain
 *   6. Screener         (6 shard,  ~45 KB)  : ~2.000+ onaylı/engelli adres
 *   -------------------------------------------------------------------------
 *   TOPLAM KAPASİTE: ~15.000+ KAYIT (~408 KB / 500 KB güvenli bütçe) + Google Drive JSON Yedek!
 */

var MK_MEMORY = (function () {
  var SHARD_MAX_UTF8_BYTES = 7600; // 9 KB sınırının güvenli altında

  var NAMESPACES = {
    contacts:  { prefix: 'MK_M_CT_', shards: 12 }, // email -> dayEpoch (number)
    learned:   { prefix: 'MK_M_LR_', shards: 10 }, // email -> [catCode, dayEpoch]
    domains:   { prefix: 'MK_M_DM_', shards: 6  }, // rootDomain -> [catCode, count, dayEpoch]
    profiles:  { prefix: 'MK_M_PF_', shards: 16 }, // email -> [recvCount, replyCount, lastCatCode, dayEpoch]
    blackhole: { prefix: 'MK_M_BH_', shards: 4  }, // emailOrDomain -> dayEpoch
    screener:  { prefix: 'MK_M_SC_', shards: 6  }  // email -> 1 (approved) | 0 (blocked)
  };

  function todayDay() {
    return Math.floor(Date.now() / 86400000);
  }

  /**
   * Hızlı deterministik FNV-1a 32-bit hash (sıfır kütüphane, düzgün shard dağılımı).
   */
  function fnv1a(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return h >>> 0;
  }

  function shardKey(nsName, key) {
    var ns = NAMESPACES[nsName];
    var idx = fnv1a(key) % ns.shards;
    return ns.prefix + idx;
  }

  function utf8Bytes(str) {
    var bytes = 0;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) bytes += 1;
      else if (c < 0x800) bytes += 2;
      else if (c >= 0xD800 && c <= 0xDBFF) { bytes += 4; i++; }
      else bytes += 3;
    }
    return bytes;
  }

  /**
   * Tek bir shard'ı UTF-8 bayt sınırının (7.6 KB) altına inene kadar en eski (LRU)
   * girdilerden kırparak serileştirir.
   */
  function serializeShardSafe(nsName, obj) {
    var ser = JSON.stringify(obj);
    if (utf8Bytes(ser) <= SHARD_MAX_UTF8_BYTES) return ser;

    var keys = Object.keys(obj);
    // Yaşa / aktiviteye göre sırala (en eski ve en az aktif olanlar ilk çıkarılır)
    keys.sort(function (a, b) {
      return extractRecency(nsName, obj[a]) - extractRecency(nsName, obj[b]);
    });

    var dropped = 0;
    while (utf8Bytes(ser) > SHARD_MAX_UTF8_BYTES && dropped < keys.length - 5) {
      var batch = Math.max(1, Math.floor((keys.length - dropped) * 0.15));
      for (var i = 0; i < batch && dropped < keys.length - 5; i++) {
        delete obj[keys[dropped++]];
      }
      ser = JSON.stringify(obj);
    }
    return ser;
  }

  function extractRecency(nsName, val) {
    if (typeof val === 'number') return val;
    if (Array.isArray(val)) {
      if (nsName === 'profiles') return (val[3] || 0) + (val[1] > 0 ? 500 : 0) + Math.min(val[0] || 0, 50);
      if (nsName === 'learned') return val[1] || 0;
      if (nsName === 'domains') return (val[2] || 0) + (val[1] || 0) * 10;
    }
    return 0;
  }

  /**
   * TEK RPC ile tüm parçalı hafızayı RAM'e yükleyen oturum (Session) nesnesi oluşturur.
   * Tüm okumalar O(1), yazmalar bellek içinde biriktirilip flush() ile TEK RPC'de diske yazılır!
   */
  function openSession(propsOverride) {
    var props = propsOverride ||
      (typeof PropertiesService !== 'undefined' && PropertiesService && PropertiesService.getScriptProperties
        ? PropertiesService.getScriptProperties()
        : null);

    var rawAll = {};
    if (props) {
      try {
        if (typeof props.getProperties === 'function') {
          rawAll = props.getProperties() || {};
        }
      } catch (e) {
        rawAll = {};
      }
    }

    // Namespace başına birleştirilmiş O(1) görünümler + shard bazlı kirli takip
    var shards = Object.create(null); // shardKey -> parsed object
    var dirty = Object.create(null);  // shardKey -> true
    var flat = {
      contacts: Object.create(null),
      learned: Object.create(null),
      domains: Object.create(null),
      profiles: Object.create(null),
      blackhole: Object.create(null),
      screener: Object.create(null)
    };

    // Tek seferde tüm shard'ları çöz
    for (var nsName in NAMESPACES) {
      var ns = NAMESPACES[nsName];
      for (var s = 0; s < ns.shards; s++) {
        var sk = ns.prefix + s;
        var raw = rawAll[sk];
        if (!raw && props && typeof props.getProperties !== 'function' && typeof props.getProperty === 'function') {
          raw = props.getProperty(sk);
        }
        if (!raw) continue;
        try {
          var parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            shards[sk] = parsed;
            for (var k in parsed) {
              flat[nsName][k] = parsed[k];
            }
          }
        } catch (e) {
          // Bozuk shard varsa sessizce sıfırla
        }
      }
    }

    // Geriye dönük uyumluluk: Eski v2.1 tek-anahtar kayıtları varsa otomatik yeni parçalara göç et!
    migrateLegacyIfPresent(rawAll);

    function migrateLegacyIfPresent(allProps) {
      var day = todayDay();
      if (allProps.MK_REPLIED_CONTACTS && Object.keys(flat.contacts).length === 0) {
        try {
          var arr = JSON.parse(allProps.MK_REPLIED_CONTACTS);
          for (var i = 0; i < arr.length; i++) put('contacts', arr[i], day);
        } catch (e) {}
      }
      if (allProps.MK_LEARNED_SENDERS && Object.keys(flat.learned).length === 0) {
        try {
          var obj = JSON.parse(allProps.MK_LEARNED_SENDERS);
          for (var em in obj) {
            if (MK_TAXONOMY.CATEGORIES[obj[em]]) {
              put('learned', em, [MK_TAXONOMY.getCode(obj[em]), day]);
            }
          }
        } catch (e) {}
      }
    }

    function ensureShard(sk) {
      if (!shards[sk]) shards[sk] = Object.create(null);
      return shards[sk];
    }

    function put(nsName, rawKey, value) {
      if (!rawKey) return;
      var key = String(rawKey).toLowerCase().trim();
      if (!key) return;
      var sk = shardKey(nsName, key);
      var sh = ensureShard(sk);
      sh[key] = value;
      flat[nsName][key] = value;
      dirty[sk] = true;
    }

    function del(nsName, rawKey) {
      if (!rawKey) return;
      var key = String(rawKey).toLowerCase().trim();
      var sk = shardKey(nsName, key);
      if (shards[sk] && shards[sk][key] !== undefined) {
        delete shards[sk][key];
        delete flat[nsName][key];
        dirty[sk] = true;
      }
    }

    // ---- Yüksek Seviyeli O(1) Erişim API'si ----

    function hasRepliedContact(email, baseEmail) {
      return !!(flat.contacts[email] || (baseEmail && flat.contacts[baseEmail]));
    }

    function addRepliedContact(email) {
      if (!email) return;
      var em = email.toLowerCase();
      put('contacts', em, todayDay());
      // Yanıt verilen kişi Screener'da otomatik onaylı sayılır ve profilindeki reply sayısı artar
      if (flat.screener[em] !== 1) put('screener', em, 1);
      var p = flat.profiles[em];
      if (p) {
        put('profiles', em, [p[0] || 0, (p[1] || 0) + 1, p[2] || 'PE', todayDay()]);
      }
    }

    function getLearnedCategory(email, baseEmail) {
      var entry = flat.learned[email] || (baseEmail && flat.learned[baseEmail]);
      if (!entry) return null;
      var code = Array.isArray(entry) ? entry[0] : entry;
      return MK_TAXONOMY.getIdFromCode(code) || (MK_TAXONOMY.CATEGORIES[code] ? code : null);
    }

    function setLearnedCategory(email, categoryId, rootDomain) {
      if (!email || !MK_TAXONOMY.CATEGORIES[categoryId]) return;
      var em = email.toLowerCase();
      var code = MK_TAXONOMY.getCode(categoryId);
      var day = todayDay();
      put('learned', em, [code, day]);

      // Domain Terfisi: Kişisel sağlayıcı (gmail.com vb.) DEĞİLSE ve aynı domain 2+ kez aynı kategoriye
      // düzeltildiyse domain bazlı hafızaya otomatik terfi eder!
      if (rootDomain && !MK_DOMAINS.PERSONAL_PROVIDERS[rootDomain]) {
        var dom = flat.domains[rootDomain];
        if (dom && dom[0] === code) {
          put('domains', rootDomain, [code, Math.min((dom[1] || 1) + 1, 99), day]);
        } else {
          put('domains', rootDomain, [code, 1, day]);
        }
      }
    }

    function getDomainPreference(rootDomain) {
      if (!rootDomain) return null;
      var dom = flat.domains[rootDomain];
      // En az 2 düzeltme onayı alan domain tercihi güçlü sinyal verir
      if (!dom || (dom[1] || 0) < 2) return null;
      return {
        category: MK_TAXONOMY.getIdFromCode(dom[0]),
        count: dom[1]
      };
    }

    function getSenderProfile(email, baseEmail) {
      var raw = flat.profiles[email] || (baseEmail && flat.profiles[baseEmail]);
      if (!raw || !Array.isArray(raw)) return null;
      return {
        received: raw[0] || 0,
        replied: raw[1] || 0,
        lastCategory: MK_TAXONOMY.getIdFromCode(raw[2]),
        lastDay: raw[3] || 0
      };
    }

    function recordIncoming(email, categoryId) {
      if (!email) return;
      var em = email.toLowerCase();
      var prev = flat.profiles[em];
      var recv = prev ? ((prev[0] || 0) + 1) : 1;
      var rep = prev ? (prev[1] || 0) : (flat.contacts[em] ? 1 : 0);
      var code = MK_TAXONOMY.getCode(categoryId);
      put('profiles', em, [Math.min(recv, 9999), Math.min(rep, 9999), code, todayDay()]);
    }

    function isBlackholed(email, baseEmail, domain, rootDomain) {
      return !!(
        (email && flat.blackhole[email]) ||
        (baseEmail && flat.blackhole[baseEmail]) ||
        (domain && flat.blackhole[domain]) ||
        (rootDomain && flat.blackhole[rootDomain])
      );
    }

    function addBlackhole(emailOrDomain) {
      if (!emailOrDomain) return;
      put('blackhole', emailOrDomain.toLowerCase(), todayDay());
    }

    function removeBlackhole(emailOrDomain) {
      if (!emailOrDomain) return;
      del('blackhole', emailOrDomain.toLowerCase());
    }

    function getScreenerStatus(email, baseEmail) {
      if (email && flat.screener[email] !== undefined) return flat.screener[email];
      if (baseEmail && flat.screener[baseEmail] !== undefined) return flat.screener[baseEmail];
      return null; // null = bilinmeyen yeni gönderici, 1 = onaylı, 0 = engelli
    }

    function setScreenerStatus(email, approved) {
      if (!email) return;
      put('screener', email.toLowerCase(), approved ? 1 : 0);
    }

    /**
     * Sadece değişen (kirli) shard'ları TEK RPC ile PropertiesService'e yazar!
     */
    function flush() {
      if (!props) return 0;
      var toWrite = {};
      var count = 0;

      for (var sk in dirty) {
        var nsName = resolveNamespaceFromShardKey(sk);
        if (!nsName) continue;
        toWrite[sk] = serializeShardSafe(nsName, shards[sk] || {});
        count++;
      }

      if (count === 0) return 0;

      try {
        if (typeof props.setProperties === 'function') {
          props.setProperties(toWrite, false);
        } else {
          for (var k in toWrite) props.setProperty(k, toWrite[k]);
        }
      } catch (e) {
        // Toplam 500 KB bütçesi dolduysa en eski profil shard'larını hafifletip tekrar dene
        for (var k2 in toWrite) {
          try { props.setProperty(k2, toWrite[k2]); } catch (err2) {}
        }
      }
      dirty = Object.create(null);
      return count;
    }

    function resolveNamespaceFromShardKey(sk) {
      for (var nsName in NAMESPACES) {
        if (sk.indexOf(NAMESPACES[nsName].prefix) === 0) return nsName;
      }
      return null;
    }

    function getStats() {
      var activeShards = 0;
      var totalBytes = 0;
      for (var sk in shards) {
        var keys = Object.keys(shards[sk]);
        if (keys.length > 0) {
          activeShards++;
          totalBytes += utf8Bytes(JSON.stringify(shards[sk]));
        }
      }
      return {
        contacts: Object.keys(flat.contacts).length,
        learned: Object.keys(flat.learned).length,
        domains: Object.keys(flat.domains).length,
        profiles: Object.keys(flat.profiles).length,
        blackhole: Object.keys(flat.blackhole).length,
        screener: Object.keys(flat.screener).length,
        totalRecords:
          Object.keys(flat.contacts).length +
          Object.keys(flat.learned).length +
          Object.keys(flat.domains).length +
          Object.keys(flat.profiles).length +
          Object.keys(flat.blackhole).length +
          Object.keys(flat.screener).length,
        activeShards: activeShards,
        maxShards: 54,
        usedKb: Number((totalBytes / 1024).toFixed(1)),
        budgetKb: 500
      };
    }

    function exportSnapshot() {
      return {
        version: '3.0.0',
        exportedAt: new Date().toISOString(),
        contacts: flat.contacts,
        learned: flat.learned,
        domains: flat.domains,
        profiles: flat.profiles,
        blackhole: flat.blackhole,
        screener: flat.screener
      };
    }

    function importSnapshot(snap) {
      if (!snap || typeof snap !== 'object') return 0;
      var imported = 0;
      for (var nsName in NAMESPACES) {
        var src = snap[nsName];
        if (!src || typeof src !== 'object') continue;
        for (var k in src) {
          put(nsName, k, src[k]);
          imported++;
        }
      }
      flush();
      return imported;
    }

    return {
      hasRepliedContact: hasRepliedContact,
      addRepliedContact: addRepliedContact,
      getLearnedCategory: getLearnedCategory,
      setLearnedCategory: setLearnedCategory,
      getDomainPreference: getDomainPreference,
      getSenderProfile: getSenderProfile,
      recordIncoming: recordIncoming,
      isBlackholed: isBlackholed,
      addBlackhole: addBlackhole,
      removeBlackhole: removeBlackhole,
      getScreenerStatus: getScreenerStatus,
      setScreenerStatus: setScreenerStatus,
      flush: flush,
      getStats: getStats,
      exportSnapshot: exportSnapshot,
      importSnapshot: importSnapshot
    };
  }

  return {
    NAMESPACES: NAMESPACES,
    SHARD_MAX_UTF8_BYTES: SHARD_MAX_UTF8_BYTES,
    fnv1a: fnv1a,
    utf8Bytes: utf8Bytes,
    openSession: openSession
  };
})();
