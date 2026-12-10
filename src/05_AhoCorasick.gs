/**
 * MailKatman v2.1 — Modül 05: Sıfır Bağımlılıklı Aho-Corasick Otomatı,
 * Zero-Width/Unicode Normalizasyonu, HTML Entity ve RFC 2047 Başlık Çözücü
 *
 * - Phishing gizleme hilelerini (\u200B zero-width, soft hyphen, \u00A0 nbsp) temizler (BUG #17 FIX)
 * - Akıllı tırnak/tireleri (\u2019 -> ', \u2013 -> -) ve çoklu boşlukları tek boşluğa indirger
 * - RFC 2047 UTF-8 Base64 & Quoted-Printable başlıklarını (=?UTF-8?B?...?=) çözer (BUG #19 FIX)
 * - Tüm Türkçe + İngilizce kalıpları TEK GEÇİŞTE (O(n)) tarar
 */

var MK_AC = (function () {
  var CHAR_MAP = {
    '\u0130': 'i', // İ
    'I': 'i',
    '\u0131': 'i', // ı
    '\u011e': 'g', // Ğ
    '\u011f': 'g', // ğ
    '\u00dc': 'u', // Ü
    '\u00fc': 'u', // ü
    '\u015e': 's', // Ş
    '\u015f': 's', // ş
    '\u00d6': 'o', // Ö
    '\u00f6': 'o', // ö
    '\u00c7': 'c', // Ç
    '\u00e7': 'c', // ç
    '\u00c2': 'a', '\u00e2': 'a',
    '\u00ce': 'i', '\u00ee': 'i',
    '\u00db': 'u', '\u00fb': 'u',
    '\u00c4': 'a', '\u00e4': 'a', '\u00c0': 'a', '\u00e0': 'a', '\u00c1': 'a', '\u00e1': 'a', '\u00c3': 'a', '\u00e3': 'a',
    '\u00c8': 'e', '\u00e8': 'e', '\u00c9': 'e', '\u00e9': 'e', '\u00ca': 'e', '\u00ea': 'e', '\u00cb': 'e', '\u00eb': 'e',
    '\u00cc': 'i', '\u00ec': 'i', '\u00cd': 'i', '\u00ed': 'i', '\u00cf': 'i', '\u00ef': 'i',
    '\u00d2': 'o', '\u00f2': 'o', '\u00d3': 'o', '\u00f3': 'o', '\u00d4': 'o', '\u00f4': 'o', '\u00d5': 'o', '\u00f5': 'o',
    '\u00d9': 'u', '\u00f9': 'u', '\u00da': 'u', '\u00fa': 'u',
    '\u00d1': 'n', '\u00f1': 'n',
    '\u00df': 's',
    // Kiril & Yunan homoglif (phishing taklit) harf katlaması ("Gаrаnti", "PаyPаl")
    '\u0410': 'a', '\u0430': 'a', // А, а
    '\u0415': 'e', '\u0435': 'e', // Е, е
    '\u041e': 'o', '\u043e': 'o', // О, о
    '\u0420': 'p', '\u0440': 'p', // Р, р
    '\u0421': 'c', '\u0441': 'c', // С, с
    '\u0425': 'x', '\u0445': 'x', // Х, х
    '\u0423': 'y', '\u0443': 'y', // У, у
    '\u0406': 'i', '\u0456': 'i', // І, і
    '\u0405': 's', '\u0455': 's', // Ѕ, ѕ
    '\u041a': 'k', '\u043a': 'k', // К, к
    '\u041c': 'm', '\u043c': 'm', // М, м
    '\u041d': 'h', '\u043d': 'h', // Н, н
    '\u0422': 't', '\u0442': 't', // Т, т
    '\u0391': 'a', '\u03b1': 'a', // Α, α
    '\u039f': 'o', '\u03bf': 'o', // Ο, ο
    '\u0395': 'e', '\u03b5': 'e', // Ε, ε
    '\u2018': "'", '\u2019': "'", '\u02bc': "'", // Akıllı kesme işaretleri
    '\u201c': '"', '\u201d': '"',
    '\u2013': '-', '\u2014': '-', '\u2212': '-', // Tire çeşitleri
    '\u0307': '',  // Birleştirici nokta (JS 'İ'.toLowerCase() artığı)
    '\u00ad': '',  // Soft hyphen (phishing gizleme hilesi)
    '\u200b': '',  // Zero-width space
    '\u200c': '',  // ZWNJ
    '\u200d': '',  // ZWJ
    '\u200e': '',  // LRM
    '\u200f': '',  // RLM
    '\ufeff': ''   // BOM
  };

  var NAMED_ENTITIES = {
    'amp': '&', 'lt': '<', 'gt': '>', 'quot': '"', 'apos': "'", 'nbsp': ' ',
    'ndash': '-', 'mdash': '-', 'rsquo': "'", 'lsquo': "'", 'rdquo': '"', 'ldquo': '"',
    'hellip': '...', 'euro': '€', 'pound': '£', 'copy': '©'
  };

  var B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

  /**
   * Saf JS UTF-8 Base64 çözücü (Apps Script, Node.js ve Tarayıcıda sıfır bağımlılıkla çalışır).
   */
  function decodeBase64Utf8(b64) {
    var clean = String(b64).replace(/[^A-Za-z0-9+/=]/g, '');
    var bytes = [];
    for (var i = 0; i < clean.length; i += 4) {
      var c1 = B64_CHARS.indexOf(clean.charAt(i));
      var c2 = B64_CHARS.indexOf(clean.charAt(i + 1));
      var c3 = B64_CHARS.indexOf(clean.charAt(i + 2));
      var c4 = B64_CHARS.indexOf(clean.charAt(i + 3));
      if (c1 < 0 || c2 < 0) break;
      bytes.push((c1 << 2) | (c2 >> 4));
      if (c3 >= 0) bytes.push(((c2 & 15) << 4) | (c3 >> 2));
      if (c4 >= 0) bytes.push(((c3 & 3) << 6) | c4);
    }
    return utf8BytesToString(bytes);
  }

  function utf8BytesToString(bytes) {
    var out = '';
    var i = 0;
    while (i < bytes.length) {
      var b1 = bytes[i++];
      if (b1 < 0x80) {
        out += String.fromCharCode(b1);
      } else if ((b1 & 0xE0) === 0xC0 && i < bytes.length) {
        var b2 = bytes[i++];
        out += String.fromCharCode(((b1 & 0x1F) << 6) | (b2 & 0x3F));
      } else if ((b1 & 0xF0) === 0xE0 && i + 1 < bytes.length) {
        var b2b = bytes[i++];
        var b3 = bytes[i++];
        out += String.fromCharCode(((b1 & 0x0F) << 12) | ((b2b & 0x3F) << 6) | (b3 & 0x3F));
      } else if ((b1 & 0xF8) === 0xF0 && i + 2 < bytes.length) {
        var c2 = bytes[i++], c3 = bytes[i++], c4 = bytes[i++];
        var cp = (((b1 & 0x07) << 18) | ((c2 & 0x3F) << 12) | ((c3 & 0x3F) << 6) | (c4 & 0x3F)) - 0x10000;
        out += String.fromCharCode(0xD800 + (cp >> 10), 0xDC00 + (cp & 0x3FF));
      }
    }
    return out;
  }

  /**
   * RFC 2047 kodlu e-posta başlıklarını çözer (=?UTF-8?B?...?= ve =?UTF-8?Q?...?=) (BUG #19 FIX).
   */
  function decodeRfc2047(str) {
    if (!str || str.indexOf('=?') === -1) return str || '';
    return String(str)
      .replace(/\?=\s+=\?/g, '?==?')
      .replace(/=\?([^?]+)\?([BbQq])\?([^?]*)\?=/g, function (match, charset, enc, data) {
        try {
          if (enc === 'B' || enc === 'b') {
            return decodeBase64Utf8(data);
          }
          // Q-encoding
          var bytes = [];
          for (var i = 0; i < data.length; i++) {
            var ch = data.charAt(i);
            if (ch === '_') {
              bytes.push(32);
            } else if (ch === '=' && i + 2 < data.length) {
              var hex = parseInt(data.substr(i + 1, 2), 16);
              if (!isNaN(hex)) {
                bytes.push(hex);
                i += 2;
              }
            } else {
              bytes.push(ch.charCodeAt(0));
            }
          }
          return utf8BytesToString(bytes);
        } catch (e) {
          return match;
        }
      });
  }

  function decodeHtmlEntities(str) {
    if (!str || str.indexOf('&') === -1) return str || '';
    return String(str).replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, function (match, body) {
      if (body.charAt(0) === '#') {
        var code = body.charAt(1) === 'x' || body.charAt(1) === 'X'
          ? parseInt(body.substring(2), 16)
          : parseInt(body.substring(1), 10);
        if (!isNaN(code) && code > 0 && code < 65535) {
          return String.fromCharCode(code);
        }
        return match;
      }
      var named = NAMED_ENTITIES[body.toLowerCase()];
      return named !== undefined ? named : match;
    });
  }

  /**
   * Metni hızlı, Türkçe-güvenli ve zero-width saldırılarına dayanıklı biçimde normalize eder.
   */
  function normalizeText(str) {
    if (!str) return '';
    var s = str.indexOf('=?') !== -1 ? decodeRfc2047(str) : String(str);
    if (s.indexOf('&') !== -1) s = decodeHtmlEntities(s);

    var out = '';
    var prevSpace = false;
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      var code = ch.charCodeAt(0);

      // Boşluk çeşitleri (\s ve \u00A0 nbsp) -> tek boşluk
      if (code === 32 || code === 9 || code === 10 || code === 13 || code === 160) {
        if (!prevSpace) {
          out += ' ';
          prevSpace = true;
        }
        continue;
      }

      var mapped = CHAR_MAP[ch];
      if (mapped !== undefined) {
        if (mapped.length > 0) {
          out += mapped;
          prevSpace = false;
        }
      } else if (code >= 65 && code <= 90) {
        out += String.fromCharCode(code + 32);
        prevSpace = false;
      } else {
        out += ch;
        prevSpace = false;
      }
    }
    return out;
  }

  function isWordChar(code) {
    return (code >= 97 && code <= 122) || (code >= 48 && code <= 57);
  }

  function createAutomaton(entries) {
    var nodes = [{ next: Object.create(null), fail: 0, out: null }];

    for (var i = 0; i < entries.length; i++) {
      var e = entries[i];
      var pat = normalizeText(e.pattern).trim();
      if (!pat) continue;

      var state = 0;
      for (var j = 0; j < pat.length; j++) {
        var c = pat.charAt(j);
        var nextState = nodes[state].next[c];
        if (nextState === undefined) {
          nextState = nodes.length;
          nodes[state].next[c] = nextState;
          nodes.push({ next: Object.create(null), fail: 0, out: null });
        }
        state = nextState;
      }
      if (!nodes[state].out) nodes[state].out = [];
      nodes[state].out.push({
        pattern: pat,
        len: pat.length,
        category: e.category,
        weight: e.weight,
        wordBoundary: e.wordBoundary !== false
      });
    }

    var queue = [];
    var rootNext = nodes[0].next;
    for (var key in rootNext) {
      var child = rootNext[key];
      nodes[child].fail = 0;
      queue.push(child);
    }

    var head = 0;
    while (head < queue.length) {
      var curr = queue[head++];
      var currNext = nodes[curr].next;
      for (var chKey in currNext) {
        var target = currNext[chKey];
        queue.push(target);

        var f = nodes[curr].fail;
        while (f !== 0 && nodes[f].next[chKey] === undefined) {
          f = nodes[f].fail;
        }
        var failTarget = nodes[f].next[chKey] !== undefined ? nodes[f].next[chKey] : 0;
        nodes[target].fail = failTarget;

        var failOut = nodes[failTarget].out;
        if (failOut) {
          if (!nodes[target].out) {
            nodes[target].out = failOut.slice();
          } else {
            for (var k = 0; k < failOut.length; k++) {
              nodes[target].out.push(failOut[k]);
            }
          }
        }
      }
    }

    function scan(rawText, alreadyNormalized) {
      if (!rawText) return [];
      var text = alreadyNormalized ? rawText : normalizeText(rawText);
      var len = text.length;
      var state = 0;
      var matches = [];
      var seen = Object.create(null);

      for (var i = 0; i < len; i++) {
        var ch = text.charAt(i);
        while (state !== 0 && nodes[state].next[ch] === undefined) {
          state = nodes[state].fail;
        }
        if (nodes[state].next[ch] !== undefined) {
          state = nodes[state].next[ch];
        }

        var outs = nodes[state].out;
        if (outs) {
          for (var m = 0; m < outs.length; m++) {
            var item = outs[m];
            var dedupKey = item.category + '|' + item.pattern;
            if (seen[dedupKey]) continue;

            if (item.wordBoundary) {
              var startIdx = i - item.len + 1;
              var endIdx = i + 1;
              if (startIdx > 0 && isWordChar(text.charCodeAt(startIdx - 1))) continue;
              if (endIdx < len && isWordChar(text.charCodeAt(endIdx))) continue;
            }

            seen[dedupKey] = true;
            matches.push(item);
          }
        }
      }

      return matches;
    }

    return { scan: scan, nodeCount: nodes.length };
  }

  /**
   * ROUND-6 FIX (#11 & #12):
   * - Önce RFC 2047 (=?UTF-8?B?...?=) çözer ve zero-width karakterleri (\u200B, \u00AD vb.) temizler!
   * - Yalnızca AYNI KELİME içinde Latin + Kiril/Yunan karıştırılmışsa ("Gаrаnti", "PаyPаl") true döner!
   *   Böylece "β-release v2.0", "Δ latency" veya "Привет Alex" gibi meşru maillerde SIFIR yanlış alarm!
   */
  function hasMixedScriptHomoglyph(str) {
    if (!str) return false;
    var s = String(str);
    if (s.indexOf('=?') !== -1) s = decodeRfc2047(s);

    var hasLatin = false;
    var hasConfusable = false;
    for (var i = 0; i < s.length; i++) {
      var code = s.charCodeAt(i);
      // Zero-width / soft-hyphen gizleme karakterlerini bellek ayırmadan atla
      if (code === 0x00AD || (code >= 0x200B && code <= 0x200F) || code === 0xFEFF) continue;
      var isLatin = (code >= 65 && code <= 90) || (code >= 97 && code <= 122) ||
                    (code >= 0x00C0 && code <= 0x024F);
      var isConf = (code >= 0x0400 && code <= 0x04FF) || (code >= 0x0370 && code <= 0x03FF);

      if (isLatin) {
        hasLatin = true;
      } else if (isConf) {
        hasConfusable = true;
      } else {
        // Kelime sınırı (boşluk, tire, noktalama vb.) -> yeni kelime için sayaçları sıfırla
        hasLatin = false;
        hasConfusable = false;
        continue;
      }
      if (hasLatin && hasConfusable) return true;
    }
    return false;
  }

  /**
   * Sadece HTML gövdeli maillerde etiketleri ve style/script bloklarını temizleyip düz metin çıkarır.
   */
  function stripHtmlTags(html) {
    if (!html) return '';
    return String(html)
      .replace(/<(?:script|style)[^>]*>[\s\S]*?<\/(?:script|style)>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  return {
    decodeRfc2047: decodeRfc2047,
    decodeHtmlEntities: decodeHtmlEntities,
    normalizeText: normalizeText,
    hasMixedScriptHomoglyph: hasMixedScriptHomoglyph,
    stripHtmlTags: stripHtmlTags,
    createAutomaton: createAutomaton
  };
})();
