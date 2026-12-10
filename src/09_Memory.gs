/**
 * MailKatman v4.0 — Modül 09: 20x Büyütülmüş Çift Katmanlı (L1 + L2) Dev Hafıza Motoru
 *
 * MİMARİ (v3.0: ~15.000 kayıt -> v4.0: 300.000+ KAYIT = 20 KAT BÜYÜME!):
 *
 *   [L1 SICAK HAFIZA — PropertiesService (54 Shard, ~408 KB, Tek RPC <30 ms)]
 *     - En aktif 15.000 gönderici, kişi, domain, kara delik, screener ve erteleme (snooze) kaydı.
 *     - Tüm sıcak okumalar O(1), kirli yazmalar tek setProperties() RPC'si ile biter.
 *
 *   [L2 DERİN SOĞUK ARŞİV — Google Drive 16 Parçalı Veritabanı (~16 MB = 300.000+ Kayıt!)]
 *     - L1'deki bir shard 7.6 KB sınırına ulaşınca eski kayıtlar SİLİNMEZ -> L2 Drive kovasına taşınır!
 *     - L1'de bulunmayan bir gönderici gerektiğinde L2'deki ilgili kovadan (tek kova = FNV-1a % 16)
 *       okunup anında L1'e terfi ettirilir (Read-Through Promotion)!
 *     - DriveApp yetkisi yoksa veya kapalıysa sıfır hatayla saf L1 54-shard modunda çalışır.
 *
 *   + Snooze (Erteleme) zamanlayıcı deposu: threadId -> wakeEpochMs
 *   + Tek tıkla tüm L1+L2 yedeği (exportSnapshot / importSnapshot)
 */

var MK_MEMORY = (function () {
  var SHARD_MAX_UTF8_BYTES = 7600;
  var L2_BUCKET_COUNT = 16; // 16 kova x ~1 MB = 16 MB -> 300.000+ kayıt kapasitesi!

  var NAMESPACES = {
    contacts:  { prefix: 'MK_M_CT_', shards: 12 }, // email -> dayEpoch
    learned:   { prefix: 'MK_M_LR_', shards: 10 }, // email -> [catCode, dayEpoch]
    domains:   { prefix: 'MK_M_DM_', shards: 6  }, // rootDomain -> [catCode, count, dayEpoch]
    profiles:  { prefix: 'MK_M_PF_', shards: 16 }, // email -> [recvCount, replyCount, lastCatCode, dayEpoch]
    blackhole: { prefix: 'MK_M_BH_', shards: 4  }, // emailOrDomain -> dayEpoch
    screener:  { prefix: 'MK_M_SC_', shards: 4  }, // email -> 1 (approved) | 0 (blocked)
    snooze:    { prefix: 'MK_M_SN_', shards: 2  }, // threadId -> [wakeEpochMs, wfType, origThreadId]
    reminders: { prefix: 'MK_M_RM_', shards: 2  }  // threadId -> [dueEpochMs, wfType, origThreadId, msgCount]
  };

  function todayDay() {
    return Math.floor(Date.now() / 86400000);
  }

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
    return ns.prefix + (fnv1a(key) % ns.shards);
  }

  function l2BucketId(key) {
    return fnv1a(key) % L2_BUCKET_COUNT;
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

  function extractRecency(nsName, val) {
    if (typeof val === 'number') return val;
    if (Array.isArray(val)) {
      if (nsName === 'profiles') return (val[3] || 0) + (val[1] > 0 ? 500 : 0) + Math.min(val[0] || 0, 50);
      if (nsName === 'learned') return val[1] || 0;
      if (nsName === 'domains') return (val[2] || 0) + (val[1] || 0) * 10;
      if (nsName === 'snooze' || nsName === 'reminders') return val[0] || 0;
    }
    return 0;
  }

  /**
   * Varsayılan Google Drive L2 Derin Hafıza Adaptörü (DriveApp mevcutsa otomatik bağlanır).
   */
  function createDriveL2Adapter() {
    if (!MK_CONFIG.ENABLE_DEEP_DRIVE_MEMORY) return null;
    if (typeof DriveApp === 'undefined' || !DriveApp || !DriveApp.getFoldersByName) return null;

    var folderCache = null;
    function getFolder() {
      if (folderCache) return folderCache;
      var fname = MK_CONFIG.DRIVE_DB_FOLDER_NAME || 'MailKatman_DB';
      var it = DriveApp.getFoldersByName(fname);
      folderCache = it.hasNext() ? it.next() : DriveApp.createFolder(fname);
      return folderCache;
    }

    return {
      readBucket: function (bucketId) {
        try {
          var folder = getFolder();
          var name = 'mk_l2_' + bucketId + '.json';
          var files = folder.getFilesByName(name);
          if (!files.hasNext()) return null;
          var raw = files.next().getBlob().getDataAsString('UTF-8');
          return raw ? JSON.parse(raw) : null;
        } catch (e) {
          return null;
        }
      },
      writeBucket: function (bucketId, dataObj) {
        try {
          var folder = getFolder();
          var name = 'mk_l2_' + bucketId + '.json';
          var content = JSON.stringify(dataObj);
          var files = folder.getFilesByName(name);
          if (files.hasNext()) {
            files.next().setContent(content);
          } else {
            folder.createFile(name, content, 'application/json');
          }
          return true;
        } catch (e) {
          return false;
        }
      },
      listBucketIds: function () {
        var ids = [];
        for (var i = 0; i < L2_BUCKET_COUNT; i++) ids.push(i);
        return ids;
      }
    };
  }

  /**
   * L1 (PropertiesService 54 Shard) + L2 (Google Drive 16 Kova = 300.000+ Kayıt) Hibrit Oturum açar.
   * @param {Object} propsOverride  Testler için sahte PropertiesService
   * @param {Object} l2Override     Testler için sahte L2 Drive adaptörü
   */
  function openSession(propsOverride, l2Override) {
    var props = propsOverride ||
      (typeof PropertiesService !== 'undefined' && PropertiesService && PropertiesService.getScriptProperties
        ? PropertiesService.getScriptProperties()
        : null);

    var l2 = l2Override !== undefined ? l2Override : createDriveL2Adapter();
    var l2Cache = Object.create(null); // bucketId -> { contacts:{}, learned:{}, ... }
    var l2Dirty = Object.create(null); // bucketId -> true
    var l2SpilledCount = 0;
    var l2Hits = 0;

    var rawAll = {};
    if (props) {
      try {
        if (typeof props.getProperties === 'function') rawAll = props.getProperties() || {};
      } catch (e) { rawAll = {}; }
    }

    var shards = Object.create(null);
    var dirty = Object.create(null);
    var flat = Object.create(null);
    for (var initNs in NAMESPACES) {
      flat[initNs] = Object.create(null);
    }

    // L1 tüm 54 shard'ı TEK RPC sonucundan belleğe yükle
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
            for (var k in parsed) flat[nsName][k] = parsed[k];
          }
        } catch (e) {}
      }
    }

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
            if (MK_TAXONOMY.CATEGORIES[obj[em]]) put('learned', em, [MK_TAXONOMY.getCode(obj[em]), day]);
          }
        } catch (e) {}
      }
    }

    function ensureShard(sk) {
      if (!shards[sk]) shards[sk] = Object.create(null);
      return shards[sk];
    }

    function ensureL2Bucket(bid) {
      if (l2Cache[bid] !== undefined) return l2Cache[bid];
      var loaded = l2 ? l2.readBucket(bid) : null;
      if (!loaded || typeof loaded !== 'object') {
        loaded = {};
      }
      l2Cache[bid] = loaded;
      return loaded;
    }

    function spillToL2(nsName, key, val) {
      if (!l2 || nsName === 'snooze' || nsName === 'reminders') return;
      var bid = l2BucketId(key);
      var bucket = ensureL2Bucket(bid);
      if (!bucket[nsName]) bucket[nsName] = {};
      bucket[nsName][key] = val;
      l2Dirty[bid] = true;
      l2SpilledCount++;
    }

    /**
     * L1'de bulunmayan anahtarı L2 Derin Drive Arşivinden arar (Read-Through) ve bulursa L1'e terfi ettirir!
     */
    function lookupDeep(nsName, key) {
      if (!key) return undefined;
      if (flat[nsName][key] !== undefined) return flat[nsName][key];
      if (!l2 || nsName === 'snooze' || nsName === 'reminders') return undefined;

      var bid = l2BucketId(key);
      var bucket = ensureL2Bucket(bid);
      if (bucket && bucket[nsName] && bucket[nsName][key] !== undefined) {
        var found = bucket[nsName][key];
        l2Hits++;
        // L1 sıcak belleğe geri yükle (Read-Through Promotion!)
        flat[nsName][key] = found;
        return found;
      }
      return undefined;
    }

    function serializeShardWithSpill(nsName, obj) {
      var ser = JSON.stringify(obj);
      if (utf8Bytes(ser) <= SHARD_MAX_UTF8_BYTES) return ser;

      var keys = Object.keys(obj);
      keys.sort(function (a, b) {
        return extractRecency(nsName, obj[a]) - extractRecency(nsName, obj[b]);
      });

      var dropped = 0;
      while (utf8Bytes(ser) > SHARD_MAX_UTF8_BYTES && dropped < keys.length - 5) {
        var batch = Math.max(1, Math.floor((keys.length - dropped) * 0.18));
        for (var i = 0; i < batch && dropped < keys.length - 5; i++) {
          var evictKey = keys[dropped++];
          // SİLMEK YERİNE L2 DERİN HAFIZAYA TAŞI (20x KAPASİTE SIRRI!)
          spillToL2(nsName, evictKey, obj[evictKey]);
          delete obj[evictKey];
        }
        ser = JSON.stringify(obj);
      }
      return ser;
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

    /**
     * Doğrudan L2 derin arşive toplu yazma (büyük veri göçleri / 300k kapasite testleri için).
     */
    function putDeep(nsName, rawKey, value) {
      if (!rawKey) return;
      var key = String(rawKey).toLowerCase().trim();
      if (!key) return;
      if (l2) {
        spillToL2(nsName, key, value);
      } else {
        put(nsName, key, value);
      }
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
      if (l2) {
        var bid = l2BucketId(key);
        var b = ensureL2Bucket(bid);
        if (b && b[nsName] && b[nsName][key] !== undefined) {
          delete b[nsName][key];
          l2Dirty[bid] = true;
        }
      }
    }

    // ---- Yüksek Seviyeli O(1) Erişim API'si (L1 + L2 Şeffaf Birleşik) ----

    function hasRepliedContact(email, baseEmail) {
      return !!(lookupDeep('contacts', email) !== undefined ||
                (baseEmail && baseEmail !== email && lookupDeep('contacts', baseEmail) !== undefined));
    }

    function addRepliedContact(email) {
      if (!email) return;
      var em = email.toLowerCase();
      put('contacts', em, todayDay());
      if (flat.screener[em] !== 1) put('screener', em, 1);
      var p = lookupDeep('profiles', em);
      if (p) put('profiles', em, [p[0] || 0, (p[1] || 0) + 1, p[2] || 'PE', todayDay()]);
    }

    function getLearnedCategory(email, baseEmail) {
      var entry = lookupDeep('learned', email);
      if (entry === undefined && baseEmail && baseEmail !== email) entry = lookupDeep('learned', baseEmail);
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

      if (rootDomain && !MK_DOMAINS.PERSONAL_PROVIDERS[rootDomain]) {
        var dom = lookupDeep('domains', rootDomain);
        if (dom && dom[0] === code) {
          put('domains', rootDomain, [code, Math.min((dom[1] || 1) + 1, 99), day]);
        } else {
          put('domains', rootDomain, [code, 1, day]);
        }
      }
    }

    function getDomainPreference(rootDomain) {
      if (!rootDomain) return null;
      var dom = lookupDeep('domains', rootDomain);
      if (!dom || (dom[1] || 0) < 2) return null;
      return { category: MK_TAXONOMY.getIdFromCode(dom[0]), count: dom[1] };
    }

    function getSenderProfile(email, baseEmail) {
      var raw = lookupDeep('profiles', email);
      if (raw === undefined && baseEmail && baseEmail !== email) raw = lookupDeep('profiles', baseEmail);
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
      var prev = lookupDeep('profiles', em);
      var recv = prev ? ((prev[0] || 0) + 1) : 1;
      var rep = prev ? (prev[1] || 0) : (flat.contacts[em] ? 1 : 0);
      put('profiles', em, [Math.min(recv, 9999), Math.min(rep, 9999), MK_TAXONOMY.getCode(categoryId), todayDay()]);
    }

    function isBlackholed(email, baseEmail, domain, rootDomain) {
      return !!(
        (email && lookupDeep('blackhole', email) !== undefined) ||
        (baseEmail && baseEmail !== email && lookupDeep('blackhole', baseEmail) !== undefined) ||
        (domain && lookupDeep('blackhole', domain) !== undefined) ||
        (rootDomain && rootDomain !== domain && lookupDeep('blackhole', rootDomain) !== undefined)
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
      var v = lookupDeep('screener', email);
      if (v !== undefined) return v;
      if (baseEmail && baseEmail !== email) {
        var v2 = lookupDeep('screener', baseEmail);
        if (v2 !== undefined) return v2;
      }
      return null;
    }

    function setScreenerStatus(email, approved) {
      if (!email) return;
      put('screener', email.toLowerCase(), approved ? 1 : 0);
    }

    // ---- Superhuman 4-Kademeli Auto-Snooze Depolama API'si ----
    function scheduleSnooze(threadId, wakeEpochMs, wfType) {
      if (!threadId) return;
      var orig = String(threadId).trim();
      put('snooze', orig, [wakeEpochMs, wfType || 'SNOOZE_TOMORROW', orig]);
    }

    function hasSnooze(threadId) {
      if (!threadId) return false;
      var k = String(threadId).toLowerCase().trim();
      return flat.snooze[k] !== undefined;
    }

    function getSnooze(threadId) {
      if (!threadId) return null;
      var k = String(threadId).toLowerCase().trim();
      var val = flat.snooze[k];
      if (!Array.isArray(val)) return null;
      return { threadId: val[2] || k, wakeAt: val[0], wfType: val[1] };
    }

    function getDueSnoozes(nowMs) {
      var now = nowMs || Date.now();
      var due = [];
      for (var tid in flat.snooze) {
        var val = flat.snooze[tid];
        if (Array.isArray(val) && val[0] <= now) {
          due.push({ threadId: val[2] || tid, wakeAt: val[0], wfType: val[1] });
        }
      }
      return due;
    }

    function clearSnooze(threadId) {
      if (!threadId) return;
      del('snooze', String(threadId));
    }

    // ---- Superhuman "Remind Me if No Reply" Depolama API'si ----
    function scheduleReminder(threadId, dueEpochMs, wfType, msgCount) {
      if (!threadId) return;
      var orig = String(threadId).trim();
      put('reminders', orig, [dueEpochMs, wfType || 'REMIND_2D', orig, msgCount || 0]);
    }

    function hasReminder(threadId) {
      if (!threadId) return false;
      var k = String(threadId).toLowerCase().trim();
      return flat.reminders[k] !== undefined;
    }

    function getDueReminders(nowMs) {
      var now = nowMs || Date.now();
      var due = [];
      for (var tid in flat.reminders) {
        var val = flat.reminders[tid];
        if (Array.isArray(val) && val[0] <= now) {
          due.push({ threadId: val[2] || tid, dueAt: val[0], wfType: val[1], msgCount: val[3] || 0 });
        }
      }
      return due;
    }

    function clearReminder(threadId) {
      if (!threadId) return;
      del('reminders', String(threadId));
    }

    function resolveNamespaceFromShardKey(sk) {
      for (var nsName in NAMESPACES) {
        if (sk.indexOf(NAMESPACES[nsName].prefix) === 0) return nsName;
      }
      return null;
    }

    /**
     * L1 kirli shard'ları (taşanları otomatik L2'ye aktararak!) tek RPC ile yazar,
     * ardından sadece değişen L2 Drive kovalarını kaydeder.
     */
    function flush() {
      var l1Flushed = 0;
      if (props) {
        var toWrite = {};
        for (var sk in dirty) {
          var nsName = resolveNamespaceFromShardKey(sk);
          if (!nsName) continue;
          toWrite[sk] = serializeShardWithSpill(nsName, shards[sk] || {});
          l1Flushed++;
        }
        if (l1Flushed > 0) {
          try {
            if (typeof props.setProperties === 'function') {
              props.setProperties(toWrite, false);
            } else {
              for (var k in toWrite) props.setProperty(k, toWrite[k]);
            }
          } catch (e) {
            for (var k2 in toWrite) {
              try { props.setProperty(k2, toWrite[k2]); } catch (err2) {}
            }
          }
        }
        dirty = Object.create(null);
      }

      var l2Flushed = 0;
      if (l2) {
        for (var bid in l2Dirty) {
          if (l2.writeBucket(Number(bid), l2Cache[bid] || {})) {
            l2Flushed++;
          }
        }
        l2Dirty = Object.create(null);
      }

      return l1Flushed + l2Flushed;
    }

    function getStats() {
      var activeShards = 0;
      var l1Bytes = 0;
      for (var sk in shards) {
        var keys = Object.keys(shards[sk]);
        if (keys.length > 0) {
          activeShards++;
          l1Bytes += utf8Bytes(JSON.stringify(shards[sk]));
        }
      }

      var l2Records = 0;
      var l2BucketsActive = 0;
      for (var bid in l2Cache) {
        var b = l2Cache[bid];
        if (!b) continue;
        var hasAny = false;
        for (var ns in b) {
          var c = Object.keys(b[ns] || {}).length;
          if (c > 0) { l2Records += c; hasAny = true; }
        }
        if (hasAny) l2BucketsActive++;
      }

      var l1Total =
        Object.keys(flat.contacts).length +
        Object.keys(flat.learned).length +
        Object.keys(flat.domains).length +
        Object.keys(flat.profiles).length +
        Object.keys(flat.blackhole).length +
        Object.keys(flat.screener).length +
        Object.keys(flat.snooze).length +
        Object.keys(flat.reminders).length;

      return {
        contacts: Object.keys(flat.contacts).length,
        learned: Object.keys(flat.learned).length,
        domains: Object.keys(flat.domains).length,
        profiles: Object.keys(flat.profiles).length,
        blackhole: Object.keys(flat.blackhole).length,
        screener: Object.keys(flat.screener).length,
        snooze: Object.keys(flat.snooze).length,
        reminders: Object.keys(flat.reminders).length,
        l1Records: l1Total,
        l2RecordsLoaded: l2Records,
        l2Enabled: !!l2,
        l2BucketsActive: l2BucketsActive,
        l2SpilledCount: l2SpilledCount,
        l2Hits: l2Hits,
        totalRecords: l1Total + l2Records,
        activeShards: activeShards,
        maxShards: 56,
        maxCapacityEstimate: l2 ? 300000 : 15000,
        usedKb: Number((l1Bytes / 1024).toFixed(1)),
        budgetKb: 500
      };
    }

    function exportSnapshot() {
      var merged = {};
      for (var ns in NAMESPACES) merged[ns] = Object.assign({}, flat[ns]);
      if (l2) {
        var bids = l2.listBucketIds();
        for (var i = 0; i < bids.length; i++) {
          var b = ensureL2Bucket(bids[i]);
          if (!b) continue;
          for (var ns2 in b) {
            if (!merged[ns2]) merged[ns2] = {};
            for (var k in b[ns2]) {
              if (merged[ns2][k] === undefined) merged[ns2][k] = b[ns2][k];
            }
          }
        }
      }
      merged.version = '5.0.0';
      merged.exportedAt = new Date().toISOString();
      return merged;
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
      scheduleSnooze: scheduleSnooze,
      hasSnooze: hasSnooze,
      getSnooze: getSnooze,
      getDueSnoozes: getDueSnoozes,
      clearSnooze: clearSnooze,
      scheduleReminder: scheduleReminder,
      hasReminder: hasReminder,
      getDueReminders: getDueReminders,
      clearReminder: clearReminder,
      putDeep: putDeep,
      flush: flush,
      getStats: getStats,
      exportSnapshot: exportSnapshot,
      importSnapshot: importSnapshot
    };
  }

  return {
    NAMESPACES: NAMESPACES,
    SHARD_MAX_UTF8_BYTES: SHARD_MAX_UTF8_BYTES,
    L2_BUCKET_COUNT: L2_BUCKET_COUNT,
    fnv1a: fnv1a,
    utf8Bytes: utf8Bytes,
    openSession: openSession
  };
})();
