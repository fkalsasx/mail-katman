/**
 * MailKatman v2.0 — Modül 03: 450+ Türk & Global Domain Haritası (O(1)),
 * Phishing Marka Taklidi Kalkanı, ESP İmzaları, TLD, Alt Domain ve Bileşik Adres Kuralları
 */

var MK_DOMAINS = (function () {
  // İki parçalı ülke TLD'leri
  var MULTI_TLDS = {
    'com.tr': true, 'org.tr': true, 'net.tr': true, 'gov.tr': true,
    'edu.tr': true, 'bel.tr': true, 'pol.tr': true, 'tsk.tr': true,
    'k12.tr': true, 'av.tr': true,  'dr.tr': true,  'gen.tr': true,
    'biz.tr': true, 'info.tr': true, 'kep.tr': true, 'web.tr': true,
    'co.uk': true,  'org.uk': true, 'ac.uk': true,  'gov.uk': true,
    'com.au': true, 'co.jp': true,  'com.br': true, 'com.de': true,
    'co.il': true,  'co.kr': true,  'co.in': true,  'com.mx': true
  };

  // Kişisel e-posta sağlayıcıları
  var PERSONAL_PROVIDERS = {
    'gmail.com': true, 'googlemail.com': true,
    'outlook.com': true, 'outlook.com.tr': true, 'hotmail.com': true, 'hotmail.com.tr': true,
    'live.com': true, 'msn.com': true, 'windowslive.com': true,
    'icloud.com': true, 'me.com': true, 'mac.com': true,
    'yahoo.com': true, 'yahoo.com.tr': true, 'ymail.com': true,
    'yandex.com': true, 'yandex.com.tr': true, 'yandex.ru': true,
    'proton.me': true, 'protonmail.com': true, 'pm.me': true,
    'tutanota.com': true, 'tuta.io': true, 'tuta.com': true,
    'fastmail.com': true, 'zoho.com': true, 'gmx.com': true, 'gmx.de': true,
    'mail.com': true, 'aol.com': true, 'mynet.com': true, 'superposta.com': true
  };

  // Şüpheli / yüksek istismarlı ucuz TLD'ler (tek başına phishing yapmaz, marka taklidi veya auth hatasıyla birleşince güçlü sinyal verir)
  var SUSPICIOUS_TLDS = {
    '.xyz': true, '.top': true, '.click': true, '.tk': true, '.ml': true,
    '.ga': true, '.cf': true, '.gq': true, '.work': true, '.buzz': true,
    '.icu': true, '.cyou': true, '.cfd': true, '.sbs': true, '.rest': true,
    '.monster': true, '.cam': true, '.loan': true, '.zip': true
  };

  // Korunan Marka Kalkanı (Display Name bu markayı taklit edip resmi domain dışından gelirse PHISHING_SUSPECT!)
  var BRAND_GUARD = [
    { brand: 'garanti bbva',      domains: ['garantibbva.com.tr', 'garanti.com.tr'] },
    { brand: 'garanti bankasi',   domains: ['garantibbva.com.tr', 'garanti.com.tr'] },
    { brand: 'is bankasi',        domains: ['isbank.com.tr', 'isbankasi.com.tr'] },
    { brand: 'akbank',            domains: ['akbank.com', 'akbank.com.tr'] },
    { brand: 'yapi kredi',        domains: ['yapikredi.com.tr'] },
    { brand: 'ziraat bankasi',    domains: ['ziraatbank.com.tr'] },
    { brand: 'vakifbank',         domains: ['vakifbank.com.tr'] },
    { brand: 'halkbank',          domains: ['halkbank.com.tr'] },
    { brand: 'enpara',            domains: ['enpara.com', 'qnbfinansbank.com', 'qnb.com.tr'] },
    { brand: 'papara',            domains: ['papara.com'] },
    { brand: 'e-devlet',          domains: ['turkiye.gov.tr'] },
    { brand: 'edevlet',           domains: ['turkiye.gov.tr'] },
    { brand: 'gelir idaresi',     domains: ['gib.gov.tr'] },
    { brand: 'ptt kargo',         domains: ['ptt.gov.tr', 'pttkargo.gov.tr', 'pttkep.gov.tr'] },
    { brand: 'yurtici kargo',     domains: ['yurticikargo.com'] },
    { brand: 'aras kargo',        domains: ['araskargo.com.tr'] },
    { brand: 'paypal',            domains: ['paypal.com', 'paypal.com.tr'] },
    { brand: 'apple support',     domains: ['apple.com', 'icloud.com'] },
    { brand: 'apple id',          domains: ['apple.com', 'icloud.com'] },
    { brand: 'microsoft account', domains: ['microsoft.com', 'live.com', 'outlook.com'] },
    { brand: 'binance',           domains: ['binance.com', 'binance.tr'] },
    { brand: 'netflix',           domains: ['netflix.com'] },
    { brand: 'steam support',     domains: ['steampowered.com', 'valvesoftware.com'] },
    { brand: 'trendyol',          domains: ['trendyol.com', 'trendyolexpress.com'] },
    { brand: 'hepsiburada',       domains: ['hepsiburada.com', 'hepsijet.com'] },
    { brand: 'dhl express',       domains: ['dhl.com', 'dhl.de'] }
  ];

  // Domain Taklidi / Typosquat Kalkanı (BLINDSPOT #7 FIX: "garanti-bbva-destek.com", "edevlet-iade.net")
  var DOMAIN_BRAND_SPOOF_STEMS = [
    { stem: 'garantibbva',    domains: ['garantibbva.com.tr', 'garanti.com.tr', 'garantibbvaemeklilik.com.tr', 'garantibbvayatirim.com.tr'] },
    { stem: 'garanti-bbva',   domains: ['garantibbva.com.tr', 'garanti.com.tr'] },
    { stem: 'isbank',         domains: ['isbank.com.tr', 'isbankasi.com.tr', 'isyatirim.com.tr'] },
    { stem: 'akbank',         domains: ['akbank.com', 'akbank.com.tr', 'akbankyatirim.com'] },
    { stem: 'yapikredi',      domains: ['yapikredi.com.tr', 'yapikrediyatirim.com.tr'] },
    { stem: 'ziraatbank',     domains: ['ziraatbank.com.tr', 'ziraatkatilim.com.tr'] },
    { stem: 'vakifbank',      domains: ['vakifbank.com.tr', 'vakifkatilim.com.tr'] },
    { stem: 'halkbank',       domains: ['halkbank.com.tr'] },
    { stem: 'enpara',         domains: ['enpara.com'] },
    { stem: 'papara',         domains: ['papara.com'] },
    { stem: 'edevlet',        domains: ['turkiye.gov.tr'] },
    { stem: 'e-devlet',       domains: ['turkiye.gov.tr'] },
    { stem: 'turkiye-gov',    domains: ['turkiye.gov.tr'] },
    { stem: 'pttkargo',       domains: ['pttkargo.gov.tr', 'ptt.gov.tr'] },
    { stem: 'ptt-kargo',      domains: ['pttkargo.gov.tr', 'ptt.gov.tr'] },
    { stem: 'yurticikargo',   domains: ['yurticikargo.com'] },
    { stem: 'paypal',         domains: ['paypal.com', 'paypal.com.tr'] },
    { stem: 'apple-id',       domains: ['apple.com', 'icloud.com'] },
    { stem: 'icloud-verify',  domains: ['apple.com', 'icloud.com'] },
    { stem: 'binance',        domains: ['binance.com', 'binance.tr'] },
    { stem: 'netflix-',       domains: ['netflix.com'] },
    { stem: 'steam-guard',    domains: ['steampowered.com', 'valvesoftware.com'] },
    { stem: 'trendyol-',      domains: ['trendyol.com', 'trendyolexpress.com'] },
    { stem: 'chase-bank',     domains: ['chase.com'] },
    { stem: 'bankofamerica',  domains: ['bankofamerica.com'] }
  ];

  // Ajans / Soğuk Satış & Bülten domain gövde ipuçları
  var OUTREACH_DOMAIN_HINTS = /(?:agency|ajans|growth|outreach|leadgen|leads|demandgen|salesops|mediabuying|seo-?agency|dijitalpazarlama|reklamajansi)/;
  var NEWSLETTER_DOMAIN_HINTS = /(?:weekly|daily|digest|newsletter|bulten|briefing|roundup|gazete|dispatch)/;

  // TLD son ek kuralları (bilinen spesifik domain haritasında yoksa uygulanır)
  var TLD_RULES = [
    { suffix: '.gov.tr', category: 'GOVERNMENT', weight: 62 },
    { suffix: '.bel.tr', category: 'GOVERNMENT', weight: 58 },
    { suffix: '.pol.tr', category: 'GOVERNMENT', weight: 64 },
    { suffix: '.tsk.tr', category: 'GOVERNMENT', weight: 64 },
    { suffix: '.kep.tr', category: 'GOVERNMENT', weight: 60 },
    { suffix: '.gov',    category: 'GOVERNMENT', weight: 58 },
    { suffix: '.gov.uk', category: 'GOVERNMENT', weight: 58 },
    { suffix: '.edu.tr', category: 'EDUCATION',  weight: 56 },
    { suffix: '.k12.tr', category: 'EDUCATION',  weight: 54 },
    { suffix: '.edu',    category: 'EDUCATION',  weight: 52 },
    { suffix: '.ac.uk',  category: 'EDUCATION',  weight: 52 }
  ];

  // ESP / Toplu Gönderim Altyapı İmzaları
  var ESP_MARKERS = [
    { key: 'substack',       category: 'NEWS_NEWSLETTER', weight: 72, bulk: true },
    { key: 'beehiiv',        category: 'NEWS_NEWSLETTER', weight: 72, bulk: true },
    { key: 'revue',          category: 'NEWS_NEWSLETTER', weight: 65, bulk: true },
    { key: 'ghost.io',       category: 'NEWS_NEWSLETTER', weight: 62, bulk: true },
    { key: 'buttondown',     category: 'NEWS_NEWSLETTER', weight: 65, bulk: true },
    { key: 'paragraph.xyz',  category: 'NEWS_NEWSLETTER', weight: 64, bulk: true },
    { key: 'convertkit',     category: 'NEWS_NEWSLETTER', weight: 48, bulk: true },
    { key: 'kit.com',        category: 'NEWS_NEWSLETTER', weight: 46, bulk: true },
    { key: 'mailchimp',      category: 'NEWS_NEWSLETTER', weight: 32, bulk: true },
    { key: 'mcsv.net',       category: 'NEWS_NEWSLETTER', weight: 32, bulk: true },
    { key: 'list-manage',    category: 'NEWS_NEWSLETTER', weight: 32, bulk: true },
    { key: 'klaviyo',        category: 'PROMOTIONS',      weight: 46, bulk: true },
    { key: 'omnisend',       category: 'PROMOTIONS',      weight: 44, bulk: true },
    { key: 'useinsider',     category: 'PROMOTIONS',      weight: 40, bulk: true },
    { key: 'braze',          category: 'PROMOTIONS',      weight: 32, bulk: true },
    { key: 'euromsg',        category: 'PROMOTIONS',      weight: 40, bulk: true },
    { key: 'relateddigital', category: 'PROMOTIONS',      weight: 40, bulk: true },
    { key: 'emarsys',        category: 'PROMOTIONS',      weight: 40, bulk: true },
    { key: 'smartmessage',   category: 'PROMOTIONS',      weight: 38, bulk: true },
    { key: 'setrowid',       category: 'PROMOTIONS',      weight: 36, bulk: true },
    { key: 'brevo',          category: 'NEWS_NEWSLETTER', weight: 28, bulk: true },
    { key: 'sendinblue',     category: 'NEWS_NEWSLETTER', weight: 28, bulk: true },
    { key: 'hubspot',        category: 'NEWS_NEWSLETTER', weight: 26, bulk: true },
    { key: 'mailerlite',     category: 'NEWS_NEWSLETTER', weight: 34, bulk: true },
    { key: 'campaignmonitor',category: 'NEWS_NEWSLETTER', weight: 32, bulk: true },
    { key: 'constantcontact',category: 'NEWS_NEWSLETTER', weight: 32, bulk: true },
    { key: 'zendesk',        category: 'SUPPORT_TICKETS', weight: 54, bulk: false },
    { key: 'freshdesk',      category: 'SUPPORT_TICKETS', weight: 54, bulk: false },
    { key: 'intercom-mail',  category: 'SUPPORT_TICKETS', weight: 36, bulk: false },
    { key: 'helpscout',      category: 'SUPPORT_TICKETS', weight: 52, bulk: false },
    { key: 'sendgrid',       category: 'SYSTEM_AUTO',     weight: 10, bulk: true },
    { key: 'mailgun',        category: 'SYSTEM_AUTO',     weight: 10, bulk: true },
    { key: 'amazonses',      category: 'SYSTEM_AUTO',     weight: 10, bulk: true },
    { key: 'postmarkapp',    category: 'SYSTEM_AUTO',     weight: 10, bulk: true },
    { key: 'sparkpost',      category: 'SYSTEM_AUTO',     weight: 10, bulk: true },
    { key: 'mandrillapp',    category: 'SYSTEM_AUTO',     weight: 10, bulk: true }
  ];

  // 450+ Bilinen Türk & Global Servis Domainleri
  var DOMAIN_GROUPS = {
    FINANCE_BANK: {
      weight: 46,
      domains: [
        // Türk Bankaları & Dijital Bankalar
        'garantibbva.com.tr', 'garanti.com.tr', 'isbank.com.tr', 'isbankasi.com.tr',
        'akbank.com', 'akbank.com.tr', 'yapikredi.com.tr', 'ziraatbank.com.tr',
        'vakifbank.com.tr', 'halkbank.com.tr', 'qnbfinansbank.com', 'qnb.com.tr',
        'denizbank.com', 'teb.com.tr', 'ing.com.tr', 'ingbank.com.tr',
        'kuveytturk.com.tr', 'albaraka.com.tr', 'turkiyefinans.com.tr', 'odeabank.com.tr',
        'fibabanka.com.tr', 'sekerbank.com.tr', 'anadolubank.com.tr', 'hsbc.com.tr',
        'enpara.com', 'cepteteb.com.tr', 'nkolay.com.tr', 'aktifbank.com.tr',
        'ziraatkatilim.com.tr', 'vakifkatilim.com.tr', 'emlakkatilim.com.tr',
        'burgan.com.tr', 'on.com.tr', 'hayatfinans.com.tr', 'tom.com.tr', 'colendi.com',
        // Fintek & Cüzdanlar
        'papara.com', 'tosla.com', 'ininal.com', 'paycell.com.tr', 'naysapp.com.tr',
        'fups.com', 'hadi.com.tr', 'sipay.com.tr', 'param.com.tr', 'ozan.com',
        'iyzico.com', 'paytr.com', 'bkm.com.tr', 'bkmexpress.com.tr', 'troyodeme.com',
        'wise.com', 'revolut.com', 'payoneer.com', 'paypal.com', 'monzo.com', 'n26.com',
        'mercury.com', 'brex.com', 'americanexpress.com', 'mastercard.com', 'visa.com',
        // Global Bankalar & Fintekler (US / EU / UK)
        'chase.com', 'bankofamerica.com', 'wellsfargo.com', 'citi.com', 'citibank.com',
        'capitalone.com', 'usbank.com', 'pnc.com', 'td.com', 'ally.com', 'sofi.com', 'chime.com',
        'venmo.com', 'cash.app', 'zellepay.com', 'klarna.com', 'affirm.com', 'afterpay.com',
        'barclays.co.uk', 'lloydsbank.co.uk', 'natwest.com', 'hsbc.co.uk', 'starlingbank.com',
        'deutsche-bank.de', 'commerzbank.de', 'sparkasse.de', 'dkb.de', 'ing.de', 'bunq.com',
        'bnpparibas.fr', 'societegenerale.fr', 'credit-agricole.fr', 'boursorama.com',
        'santander.com', 'bbva.es', 'bbva.com', 'caixabank.es', 'unicredit.eu', 'intesasanpaolo.com',
        // Sigorta & BES
        'allianz.com.tr', 'axasigorta.com.tr', 'anadolusigorta.com.tr', 'aksigorta.com.tr',
        'agesa.com.tr', 'turkiyesigorta.com.tr', 'mapfre.com.tr', 'somposigorta.com.tr',
        'hdisigorta.com.tr', 'garantibbvaemeklilik.com.tr', 'anadoluhayat.com.tr',
        'findeks.com', 'kkb.com.tr'
      ]
    },

    INVOICES_RECEIPTS: {
      weight: 46,
      domains: [
        // Ödeme / Faturalandırma Altyapıları & e-Fatura Entegratörleri
        'stripe.com', 'paddle.com', 'lemonsqueezy.com', 'gumroad.com', 'fastspring.com',
        'chargebee.com', 'recurly.com', 'braintreepayments.com', 'squareup.com', 'xero.com', 'intuit.com',
        'parasut.com', 'bizimhesap.com', 'logo.com.tr', 'qnbefinans.com', 'uyumsoft.com',
        'foriba.com', 'sovos.com', 'izibiz.com.tr', 'edm.com.tr', 'mikro.com.tr',
        // Telekom, Elektrik, Su, Doğalgaz Faturaları
        'turkcell.com.tr', 'vodafone.com.tr', 'turktelekom.com.tr', 'turk.net', 'superonline.net',
        'millenicom.com.tr', 'kablonet.com.tr', 'turksat.com.tr', 'netspeed.com.tr', 'comnet.com.tr',
        'igdas.istanbul', 'iski.gov.tr', 'aski.gov.tr', 'izsu.gov.tr', 'baskentgaz.com.tr',
        'enerjisa.com.tr', 'ckbogazici.com.tr', 'ckakdeniz.com.tr', 'ckcamlibel.com.tr',
        'gediz.com', 'aydemperakende.com.tr', 'sepas.com.tr', 'dicleelektrik.com.tr'
      ]
    },

    CRYPTO_INVEST: {
      weight: 50,
      domains: [
        'binance.com', 'binance.tr', 'btcturk.com', 'paribu.com', 'bitexen.com',
        'icrypex.com', 'coinbase.com', 'kraken.com', 'okx.com', 'bybit.com',
        'kucoin.com', 'gate.io', 'mexc.com', 'bitget.com', 'bitfinex.com',
        'crypto.com', 'gemini.com', 'ledger.com', 'trezor.io', 'metamask.io', 'phantom.app',
        'midas.com', 'getmidas.com', 'forinvest.com', 'matriksdata.com', 'tradingview.com',
        'isyatirim.com.tr', 'garantibbvayatirim.com.tr', 'akbankyatirim.com', 'yapikrediyatirim.com.tr',
        'gedik.com', 'infoyatirim.com', 'osmanliyatirim.com.tr', 'denizyatirim.com',
        'interactivebrokers.com', 'robinhood.com', 'etoro.com', 'kap.org.tr', 'mkk.com.tr',
        'schwab.com', 'fidelity.com', 'vanguard.com', 'webull.com', 'degiro.eu', 'traderepublic.com',
        'trading212.com', 'metamask.com', 'uniswap.org', 'opensea.io'
      ]
    },

    CARGO_TRACKING: {
      weight: 50,
      domains: [
        'yurticikargo.com', 'araskargo.com.tr', 'mngkargo.com.tr', 'suratkargo.com.tr',
        'pttkargo.gov.tr', 'kolaygelsin.com', 'hepsijet.com', 'trendyolexpress.com',
        'sendeo.com.tr', 'kargomsende.com', 'birgundekargo.com', 'scotty.com.tr',
        'horoz.com.tr', 'borusanlojistik.com', 'ups.com', 'dhl.com', 'dhl.de',
        'fedex.com', 'tnt.com', 'aramex.com', 'dpd.com', 'gls-group.eu', 'usps.com',
        'royalmail.com', 'cainiao.com', '17track.net', 'aftership.com', 'ship24.com',
        'hermesworld.com', 'myhermes.de', 'laposte.fr', 'chronopost.fr', 'colissimo.fr',
        'correos.es', 'seur.com', 'postnl.nl', 'bpost.be', 'canadapost.ca', 'auspost.com.au', 'evri.com'
      ]
    },

    FOOD_DELIVERY: {
      weight: 50,
      domains: [
        'yemeksepeti.com', 'getir.com', 'migros.com.tr', 'migroshemen.com',
        'istegelsin.com', 'tiklagelsin.com', 'dominos.com.tr', 'pizzahut.com.tr',
        'littlecaesars.com.tr', 'burgerking.com.tr', 'mcdonalds.com.tr', 'kfc.com.tr',
        'popeyes.com.tr', 'starbucks.com.tr', 'kahvedunyasi.com', 'komagene.com.tr',
        'carrefoursa.com', 'a101.com.tr', 'bim.com.tr', 'sokmarket.com.tr', 'file.com.tr',
        'ubereats.com', 'doordash.com', 'deliveroo.com', 'wolt.com', 'glovoapp.com',
        'grubhub.com', 'instacart.com', 'just-eat.co.uk', 'lieferando.de', 'thuisbezorgd.nl', 'hellofresh.com'
      ]
    },

    SHOPPING_ORDERS: {
      weight: 44,
      domains: [
        'trendyol.com', 'hepsiburada.com', 'n11.com', 'amazon.com.tr', 'amazon.com', 'amazon.de',
        'amazon.fr', 'amazon.es', 'amazon.it', 'amazon.co.jp',
        'ciceksepeti.com', 'pazarama.com', 'pttavm.com', 'idefix.com', 'dr.com.tr',
        'kitapyurdu.com', 'bkmkitap.com', 'kitapsepeti.com', 'amazon.co.uk',
        'sahibinden.com', 'dolap.com', 'gardrops.com', 'letgo.com', 'zebramo.com', 'arabam.com',
        'lcwaikiki.com', 'lcw.com', 'defacto.com.tr', 'koton.com', 'mavi.com', 'zara.com',
        'hm.com', 'pullandbear.com', 'bershka.com', 'stradivarius.com', 'mango.com',
        'boyner.com.tr', 'beymen.com', 'vakko.com', 'network.com.tr', 'altinyildizclassics.com',
        'decathlon.com.tr', 'nike.com', 'adidas.com.tr', 'puma.com', 'skechers.com.tr', 'flo.com.tr',
        'ikea.com.tr', 'ikea.com', 'koctas.com.tr', 'vivense.com', 'enzahome.com.tr', 'englishhome.com', 'karaca.com',
        'mediamarkt.com.tr', 'mediamarkt.de', 'saturn.de', 'teknosa.com', 'vatanbilgisayar.com', 'itopya.com', 'apple.com',
        'samsung.com', 'xiaomi.com', 'mi.com', 'huawei.com', 'monster.com.tr', 'monsternotebook.com.tr',
        'incehesap.com', 'sinerji.gen.tr', 'gaming.gen.tr', 'gamegaraj.com', 'qp.com.tr',
        'akakce.com', 'cimri.com', 'epey.com',
        'aliexpress.com', 'temu.com', 'ebay.com', 'etsy.com', 'shopify.com', 'shein.com', 'walmart.com',
        'target.com', 'bestbuy.com', 'costco.com', 'newegg.com', 'zalando.de', 'zalando.com',
        'otto.de', 'fnac.com', 'cdiscount.com', 'bol.com', 'coolblue.nl', 'asos.com', 'uniqlo.com',
        'gratis.com', 'watsons.com.tr', 'sephora.com.tr', 'rossmann.com.tr'
      ]
    },

    TRAVEL_FLIGHTS: {
      weight: 48,
      domains: [
        'thy.com', 'turkishairlines.com', 'flypgs.com', 'ajet.com', 'anadolujet.com', 'sunexpress.com',
        'corendonairlines.com', 'lufthansa.com', 'ryanair.com', 'easyjet.com', 'wizzair.com',
        'emirates.com', 'qatarairways.com', 'britishairways.com', 'airfrance.com', 'klm.com',
        'delta.com', 'united.com', 'aa.com', 'southwest.com', 'aircanada.com', 'iberia.com',
        'vueling.com', 'swiss.com', 'austrian.com', 'sas.se', 'finnair.com', 'etihad.com',
        'bahn.de', 'sncf-connect.com', 'eurostar.com', 'renfe.com', 'trenitalia.com', 'amtrak.com', 'lyft.com',
        'obilet.com', 'enuygun.com', 'turna.com', 'ucuzabilet.com', 'skyscanner.com', 'kiwi.com',
        'kamilkoc.com.tr', 'pamukkale.com.tr', 'metroturizm.com.tr', 'flixbus.com',
        'tcddtasimacilik.gov.tr', 'ido.com.tr', 'budo.burulas.com.tr', 'istanbulkart.istanbul',
        'marti.tech', 'binbin.tech', 'uber.com', 'bitaksi.com', 'bolt.eu', 'moov.com.tr', 'tiktak.com',
        'booking.com', 'airbnb.com', 'hotels.com', 'expedia.com', 'agoda.com', 'trivago.com',
        'etstur.com', 'tatilbudur.com', 'tatilsepeti.com', 'jollytur.com', 'otelz.com', 'odamax.com',
        'setur.com.tr', 'prontotour.com', 'tripadvisor.com', 'rentalcars.com', 'avis.com.tr', 'sixt.com.tr'
      ]
    },

    EVENTS_TICKETS: {
      weight: 48,
      domains: [
        'biletix.com', 'passo.com.tr', 'bubilet.com.tr', 'biletinial.com', 'mobilet.com',
        'passo.com', 'paribucineverse.com', 'cinemaximum.com.tr', 'biletway.com', 'iksv.org',
        'zorlupsm.com', 'dasdas.com.tr', 'eventbrite.com', 'luma.com', 'lu.ma',
        'ticketmaster.com', 'stubhub.com', 'dice.fm', 'meetup.com', 'kommunity.com', 'tiyatrolar.com.tr'
      ]
    },

    HEALTH_MEDICAL: {
      weight: 52,
      domains: [
        'mhrs.gov.tr', 'enabiz.gov.tr', 'saglik.gov.tr', 'acibadem.com.tr', 'memorial.com.tr',
        'medipol.com.tr', 'medicalpark.com.tr', 'livhospital.com', 'florence.com.tr',
        'amerikanhastanesi.org', 'kuh.ku.edu.tr', 'baskenthastanesi.com', 'guven.com.tr',
        'doktortakvimi.com', 'doktorsitesi.com', 'bulutklinik.com', 'eczane.com.tr',
        'diyetkolik.com', 'mychart.com', 'zocdoc.com', 'whoop.com', 'ouraring.com'
      ]
    },

    GOVERNMENT: {
      weight: 60,
      domains: [
        'turkiye.gov.tr', 'gib.gov.tr', 'uyap.gov.tr', 'sgk.gov.tr', 'nvi.gov.tr',
        'egm.gov.tr', 'meb.gov.tr', 'icisleri.gov.tr', 'ticaret.gov.tr', 'adalet.gov.tr',
        'csgb.gov.tr', 'iskur.gov.tr', 'osym.gov.tr', 'msb.gov.tr', 'ptt.gov.tr',
        'ibb.istanbul', 'ankara.bel.tr', 'izmir.bel.tr', 'bursa.bel.tr', 'antalya.bel.tr',
        'kep.gov.tr', 'pttkep.gov.tr', 'turkkep.com.tr', 'tnb.org.tr', 'barobirlik.org.tr'
      ]
    },

    JOBS_CAREER: {
      weight: 48,
      domains: [
        'kariyer.net', 'yenibiris.com', 'secretcv.com', 'eleman.net', 'elemanonline.com.tr',
        'indeed.com', 'glassdoor.com', 'wellfound.com', 'angel.co', 'monster.com', 'ziprecruiter.com',
        'greenhouse.io', 'lever.co', 'workday.com', 'myworkday.com', 'myworkdayjobs.com',
        'ashbyhq.com', 'bamboohr.com', 'smartrecruiters.com', 'icims.com', 'taleo.net',
        'jobvite.com', 'breezy.hr', 'workable.com', 'recruitee.com', 'personio.de', 'deel.com', 'remote.com',
        'upwork.com', 'fiverr.com', 'bionluk.com', 'armut.com', 'toptal.com', 'freelancer.com',
        'youthall.com', 'toptalent.co', 'techcareer.net', 'coderspace.io', 'kolayik.com'
      ]
    },

    WORK_MEETINGS: {
      weight: 45,
      domains: [
        'linkedin.com', 'slack.com', 'atlassian.com', 'jira.com', 'trello.com', 'asana.com',
        'monday.com', 'linear.app', 'notion.so', 'makenotion.com', 'clickup.com', 'basecamp.com',
        'zoom.us', 'calendly.com', 'cal.com', 'teams.microsoft.com', 'webex.com', 'loom.com',
        'miro.com', 'figma.com', 'canva.com', 'dropbox.com', 'box.com', 'wetransfer.com',
        'docusign.com', 'docusign.net', 'hellosign.com', 'pandadoc.com', 'airtable.com',
        'coda.io', 'confluence.com', 'hubspot.com', 'salesforce.com', 'pipedrive.com',
        'calendar-notification.google.com', 'docs.google.com', 'drive.google.com'
      ]
    },

    DEV_TECH: {
      weight: 48,
      domains: [
        'github.com', 'gitlab.com', 'bitbucket.org', 'codeberg.org', 'sourceforge.net',
        'vercel.com', 'netlify.com', 'cloudflare.com', 'fly.io', 'render.com', 'railway.app',
        'heroku.com', 'digitalocean.com', 'hetzner.com', 'hetzner.de', 'linode.com', 'vultr.com', 'ovh.com',
        'amazonaws.com', 'aws.amazon.com', 'azure.com', 'oracle.com', 'scaleway.com', 'contabo.com',
        'supabase.io', 'supabase.com', 'firebase.google.com', 'mongodb.com', 'neon.tech', 'planetscale.com',
        'upstash.com', 'turso.tech', 'redis.com', 'elastic.co', 'algolia.com',
        'docker.com', 'npmjs.com', 'pypi.org', 'crates.io', 'nuget.org', 'rubygems.org', 'packagist.org',
        'sentry.io', 'datadoghq.com', 'grafana.com', 'pagerduty.com', 'betterstack.com', 'uptime.com', 'newrelic.com',
        'postman.com', 'insomnia.rest', 'jetbrains.com', 'replit.com', 'codepen.io', 'codesandbox.io', 'expo.dev',
        'godaddy.com', 'namecheap.com', 'porkbun.com', 'gandi.net', 'natro.com', 'turhost.com',
        'guzel.net.tr', 'isimtescil.net', 'ihs.com.tr', 'veridyen.com', 'odeaweb.com', 'cenuta.com',
        'letsencrypt.org', 'twilio.com', 'resend.com', 'mailgun.com', 'sendgrid.com', 'postmarkapp.com',
        'stackoverflow.com', 'stackexchange.com', 'leetcode.com', 'hackerrank.com', 'codeforces.com'
      ]
    },

    AI_CLOUD_TOOLS: {
      weight: 48,
      domains: [
        'openai.com', 'anthropic.com', 'claude.ai', 'deepmind.com', 'ai.google.dev',
        'huggingface.co', 'replicate.com', 'groq.com', 'together.ai', 'fireworks.ai',
        'perplexity.ai', 'midjourney.com', 'elevenlabs.io', 'runwayml.com', 'suno.com',
        'cursor.com', 'cursor.sh', 'codeium.com', 'windsurf.com', 'v0.dev', 'bolt.new', 'lovable.dev',
        'openrouter.ai', 'mistral.ai', 'cohere.com', 'deepseek.com', 'x.ai', 'grok.com',
        'cloud.google.com', 'workspace.google.com', 'weightsandbiases.com', 'wandb.ai', 'modal.com', 'runpod.io'
      ]
    },

    EDUCATION: {
      weight: 46,
      domains: [
        'udemy.com', 'coursera.org', 'edx.org', 'udacity.com', 'pluralsight.com', 'oreilly.com',
        'khanacademy.org', 'duolingo.com', 'codecademy.com', 'freecodecamp.org', 'datacamp.com',
        'skillshare.com', 'brilliant.org', 'masterclass.com', 'domestika.org', 'scrimba.com',
        'btkakademi.gov.tr', 'patika.dev', 'kodluyoruz.org', 'gelecegiyazanlar.turkcell.com.tr',
        'arxiv.org', 'researchgate.net', 'academia.edu', 'ieee.org', 'acm.org', 'springer.com',
        'elsevier.com', 'nature.com', 'sciencedirect.com', 'kaggle.com', 'yok.gov.tr',
        'canvas.instructure.com', 'blackboard.com', 'moodle.org', 'classroom.google.com',
        'turnitin.com', 'gradescope.com', 'piazza.com', 'overleaf.com', 'zotero.org', 'mendeley.com'
      ]
    },

    SUPPORT_TICKETS: {
      weight: 48,
      domains: [
        'zendesk.com', 'freshdesk.com', 'intercom.io', 'helpscout.net', 'kayako.com',
        'zohodesk.com', 'crisp.chat', 'tawk.to', 'frontapp.com', 'servicenow.com',
        'sikayetvar.com', 'trustpilot.com'
      ]
    },

    NEWS_NEWSLETTER: {
      weight: 50,
      domains: [
        'substack.com', 'beehiiv.com', 'medium.com', 'ghost.io', 'revue.email', 'buttondown.email',
        'aposto.com', 'bundle.app', 'fayn.press', 'swipeline.co', 'egirisim.com',
        'tldrnewsletter.com', 'tldr.tech', 'morningbrew.com', 'thehustle.co', '1440.com',
        'stratechery.com', 'pragmaticengineer.com', 'bytebytego.com', 'pointer.io',
        'hackernewsletter.com', 'javascriptweekly.com', 'nodeweekly.com', 'this-week-in-rust.org',
        'changelog.com', 'dev.to', 'hashnode.com', 'daily.dev', 'lobste.rs', 'producthunt.com',
        'webrazzi.com', 'donanimhaber.com', 'shiftdelete.net', 'technopat.net', 'webtekno.com',
        'chip.com.tr', 'log.com.tr', 'evrimagaci.org', 'bilimfili.com', 'kayiprihtim.com',
        'medyascope.tv', 't24.com.tr', 'diken.com.tr', 'gazeteduvar.com.tr', 'bianet.org',
        'bloomberght.com', 'ekonomim.com', 'dunya.com', 'aa.com.tr', 'trthaber.com',
        'bbc.com', 'bbc.co.uk', 'nytimes.com', 'theguardian.com', 'washingtonpost.com',
        'bloomberg.com', 'reuters.com', 'ft.com', 'economist.com', 'wsj.com', 'theverge.com',
        'techcrunch.com', 'wired.com', 'arstechnica.com', 'engadget.com', '9to5mac.com', '9to5google.com'
      ]
    },

    GAMING_MEDIA: {
      weight: 45,
      domains: [
        'steampowered.com', 'valvesoftware.com', 'epicgames.com', 'riotgames.com',
        'playstation.com', 'sonyentertainmentnetwork.com', 'xbox.com', 'nintendo.com',
        'ea.com', 'ubisoft.com', 'blizzard.com', 'battle.net', 'gog.com', 'humblebundle.com',
        'itch.io', 'roblox.com', 'minecraft.net', 'mojang.com', 'rockstargames.com',
        'faceit.com', 'chess.com', 'lichess.org', 'bynogame.com', 'gamesatis.com', 'oyunfor.com',
        'ign.com', 'pcgamer.com', 'kotaku.com', 'merlininkazani.com', 'oyungezer.com.tr',
        'spotify.com', 'netflix.com', 'disneyplus.com', 'primevideo.com', 'hbomax.com', 'max.com',
        'blutv.com', 'exxen.com', 'gain.tv', 'mubi.com', 'todtv.com.tr', 'beinconnect.com.tr',
        'tabii.com', 'ssportplus.com', 'tvplus.com.tr', 'soundcloud.com', 'bandcamp.com',
        'audible.com', 'storytel.com', 'crunchyroll.com', 'deezer.com', 'tidal.com', 'plex.tv'
      ]
    },

    SOCIAL: {
      weight: 46,
      domains: [
        'instagram.com', 'facebookmail.com', 'facebook.com', 'meta.com', 'threads.net',
        'x.com', 'twitter.com', 'youtube.com', 'redditmail.com', 'reddit.com',
        'discord.com', 'discordapp.com', 'twitch.tv', 'kick.com', 'tiktok.com', 'snapchat.com',
        'pinterest.com', 'quora.com', 'tumblr.com', 'bsky.app', 'mastodon.social',
        'telegram.org', 'whatsapp.com', 'eksisozluk.com', 'goodreads.com', 'letterboxd.com',
        'strava.com', 'patreon.com', 'buymeacoffee.com', 'ko-fi.com', 'flickr.com', 'behance.net', 'dribbble.com'
      ]
    }
  };

  // O(1) arama haritası derle
  var DOMAIN_MAP = Object.create(null);
  var DOMAIN_COUNT = 0;
  for (var catId in DOMAIN_GROUPS) {
    var group = DOMAIN_GROUPS[catId];
    for (var i = 0; i < group.domains.length; i++) {
      var d = group.domains[i].toLowerCase();
      if (!DOMAIN_MAP[d]) DOMAIN_COUNT++;
      DOMAIN_MAP[d] = { category: catId, weight: group.weight };
    }
  }

  // Bileşik (tireli/noktalı/artılı) local-part kuralları (BUG #9 FIX!)
  // Örnek: e-fatura@, trendyol-kampanya@, no.reply@, security-alerts@, support+992@
  var LOCAL_PART_RULES = [
    { match: /(?:^|[._\-+])(security|verify|verification|auth|otp|2fa|signin|login|guvenlik|dogrulama|accounts-noreply)(?:$|[._\-+0-9])/, category: 'SECURITY_OTP', weight: 52, automated: true },
    { match: /(?:^|[._\-+])(fatura|efatura|e-fatura|earsiv|e-arsiv|billing|invoice|invoices|receipt|receipts|payment|payments|odeme|makbuz|muhasebe)(?:$|[._\-+0-9])/, category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    { match: /(?:^|[._\-+])(ekstre|dekont|finance|finans|banka|kart)(?:$|[._\-+0-9])/, category: 'FINANCE_BANK', weight: 50, automated: true },
    { match: /(?:^|[._\-+])(kargo|shipping|tracking|delivery|teslimat|dispatch|fulfillment|shipment)(?:$|[._\-+0-9])/, category: 'CARGO_TRACKING', weight: 54, automated: true },
    { match: /(?:^|[._\-+])(orders|order|siparis|siparisler)(?:$|[._\-+0-9])/, category: 'SHOPPING_ORDERS', weight: 50, automated: true },
    { match: /(?:^|[._\-+])(newsletter|newsletters|bulten|haber|haberler|digest|editorial|editor|daily|weekly|news|press|basin|yayin)(?:$|[._\-+0-9])/, category: 'NEWS_NEWSLETTER', weight: 52, automated: true },
    { match: /(?:^|[._\-+])(promo|promos|promotions|deals|kampanya|firsat|indirim|marketing|offers|offer|outlet)(?:$|[._\-+0-9])/, category: 'PROMOTIONS', weight: 50, automated: true },
    { match: /(?:^|[._\-+])(flight|checkin|travel|seyahat|rezervasyon|reservation|booking)(?:$|[._\-+0-9])/, category: 'TRAVEL_FLIGHTS', weight: 48, automated: true },
    { match: /(?:^|[._\-+])(tickets|ticket|bilet|events|etkinlik)(?:$|[._\-+0-9])/, category: 'EVENTS_TICKETS', weight: 48, automated: true },
    { match: /(?:^|[._\-+])(randevu|tahlil|hastane|klinik|health|medical)(?:$|[._\-+0-9])/, category: 'HEALTH_MEDICAL', weight: 50, automated: true },
    { match: /(?:^|[._\-+])(jobs|careers|kariyer|recruiting|recruitment|hr|ik|insankaynaklari|talent|hiring)(?:$|[._\-+0-9])/, category: 'JOBS_CAREER', weight: 50, automated: true },
    { match: /(?:^|[._\-+])(calendar|meetings|toplanti)(?:$|[._\-+0-9])/, category: 'WORK_MEETINGS', weight: 46, automated: true },
    { match: /(?:^|[._\-+])(legal|privacy|kvkk|compliance|policy|hukuk|dpo|gdpr)(?:$|[._\-+0-9])/, category: 'LEGAL_POLICY', weight: 54, automated: true },
    { match: /(?:^|[._\-+])(devops|alerts|alert|ci|cd|builds|build|deploy|status|monitoring|errors|crash|bugs|github|gitlab)(?:$|[._\-+0-9])/, category: 'DEV_TECH', weight: 48, automated: true },
    { match: /(?:^|[._\-+])(support|destek|helpdesk|ticket|tickets|talep|care|musterihizmetleri|help)(?:$|[._\-+0-9])/, category: 'SUPPORT_TICKETS', weight: 42, automated: true },
    { match: /(?:^|[._\-+])(no[._\-]?reply|do[._\-]?not[._\-]?reply|automated|auto|bot|robot|mailer-daemon|postmaster|bounces?|notifications?|notify|bildirim|bilgi|info|iletisim|contact|team|ekip)(?:$|[._\-+0-9])/, category: 'SYSTEM_AUTO', weight: 16, automated: true }
  ];

  // Alt-domain önek ipuçları
  var SUBDOMAIN_HINTS = [
    { prefix: 'newsletter.', category: 'NEWS_NEWSLETTER',  weight: 48 },
    { prefix: 'bulten.',     category: 'NEWS_NEWSLETTER',  weight: 48 },
    { prefix: 'news.',       category: 'NEWS_NEWSLETTER',  weight: 42 },
    { prefix: 'digest.',     category: 'NEWS_NEWSLETTER',  weight: 46 },
    { prefix: 'promo.',      category: 'PROMOTIONS',       weight: 48 },
    { prefix: 'kampanya.',   category: 'PROMOTIONS',       weight: 48 },
    { prefix: 'marketing.',  category: 'PROMOTIONS',       weight: 44 },
    { prefix: 'billing.',    category: 'INVOICES_RECEIPTS',weight: 48 },
    { prefix: 'invoice.',    category: 'INVOICES_RECEIPTS',weight: 48 },
    { prefix: 'fatura.',     category: 'INVOICES_RECEIPTS',weight: 50 },
    { prefix: 'efatura.',    category: 'INVOICES_RECEIPTS',weight: 52 },
    { prefix: 'security.',   category: 'SECURITY_OTP',     weight: 48 },
    { prefix: 'auth.',       category: 'SECURITY_OTP',     weight: 44 },
    { prefix: 'kargo.',      category: 'CARGO_TRACKING',   weight: 50 },
    { prefix: 'shipping.',   category: 'CARGO_TRACKING',   weight: 48 },
    { prefix: 'tracking.',   category: 'CARGO_TRACKING',   weight: 48 },
    { prefix: 'support.',    category: 'SUPPORT_TICKETS',  weight: 44 },
    { prefix: 'help.',       category: 'SUPPORT_TICKETS',  weight: 40 },
    { prefix: 'careers.',    category: 'JOBS_CAREER',      weight: 46 },
    { prefix: 'jobs.',       category: 'JOBS_CAREER',      weight: 46 },
    { prefix: 'status.',     category: 'DEV_TECH',         weight: 42 },
    { prefix: 'alerts.',     category: 'DEV_TECH',         weight: 38 }
  ];

  function extractRootDomain(domain) {
    if (!domain) return '';
    var parts = domain.toLowerCase().split('.');
    if (parts.length <= 2) return domain.toLowerCase();
    var lastTwo = parts[parts.length - 2] + '.' + parts[parts.length - 1];
    if (MULTI_TLDS[lastTwo] && parts.length >= 3) {
      return parts[parts.length - 3] + '.' + lastTwo;
    }
    return lastTwo;
  }

  /**
   * "Ahmet Yılmaz <ahmet+etiket@mail.example.com.tr>" formatını güvenle ayrıştırır.
   * Ayrıca plus-addressing temel adresini de (ahmet@...) döndürür.
   */
  function parseAddress(rawFrom) {
    if (!rawFrom) {
      return { displayName: '', email: '', baseEmail: '', local: '', domain: '', rootDomain: '', tld: '' };
    }
    var str = String(rawFrom).trim();
    var email = '';
    var displayName = '';

    var lt = str.lastIndexOf('<');
    var gt = str.indexOf('>', lt + 1);
    if (lt !== -1 && gt !== -1) {
      displayName = str.substring(0, lt).replace(/^["'\s]+|["'\s]+$/g, '');
      if (displayName.indexOf('=?') !== -1 && typeof MK_AC !== 'undefined' && MK_AC.decodeRfc2047) {
        displayName = MK_AC.decodeRfc2047(displayName).replace(/^["'\s]+|["'\s]+$/g, '');
      }
      email = str.substring(lt + 1, gt).trim().toLowerCase();
    } else {
      var m = str.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
      email = m ? m[0].toLowerCase() : str.toLowerCase();
    }

    var at = email.indexOf('@');
    var local = at !== -1 ? email.substring(0, at) : email;
    var domain = at !== -1 ? email.substring(at + 1) : '';
    var rootDomain = extractRootDomain(domain);
    var plusIdx = local.indexOf('+');
    var baseEmail = (plusIdx !== -1 && domain) ? (local.substring(0, plusIdx) + '@' + domain) : email;
    var lastDot = domain.lastIndexOf('.');
    var tld = lastDot !== -1 ? domain.substring(lastDot) : '';

    return {
      displayName: displayName,
      email: email,
      baseEmail: baseEmail,
      local: local,
      domain: domain,
      rootDomain: rootDomain,
      tld: tld
    };
  }

  function lookupDomain(domain, rootDomain) {
    if (DOMAIN_MAP[domain]) return DOMAIN_MAP[domain];
    // 1 seviye üst alt-domain kontrolü (BUG #22 FIX: mail.calendar-notification.google.com vb.)
    if (domain) {
      var firstDot = domain.indexOf('.');
      if (firstDot !== -1) {
        var parentSub = domain.substring(firstDot + 1);
        if (parentSub !== rootDomain && DOMAIN_MAP[parentSub]) return DOMAIN_MAP[parentSub];
      }
    }
    if (rootDomain && DOMAIN_MAP[rootDomain]) return DOMAIN_MAP[rootDomain];
    return null;
  }

  /**
   * Phishing Kalkanı: Gönderici görünen adı korunan bir markayı taklit ediyor
   * ama gönderen domain o markanın resmi domainlerinden biri DEĞİLSE tespit eder.
   */
  function detectBrandImpersonation(addr, normDisplayName) {
    if (!normDisplayName || !addr.rootDomain) return null;
    // Zaten bilinen güvenilir bir platform domainindeyse taklit sayma (ör. LinkedIn veya Şikayetvar)
    if (DOMAIN_MAP[addr.domain] || DOMAIN_MAP[addr.rootDomain]) return null;

    for (var i = 0; i < BRAND_GUARD.length; i++) {
      var entry = BRAND_GUARD[i];
      if (normDisplayName.indexOf(entry.brand) !== -1) {
        var allowed = false;
        for (var j = 0; j < entry.domains.length; j++) {
          if (addr.rootDomain === entry.domains[j] || addr.domain === entry.domains[j]) {
            allowed = true;
            break;
          }
        }
        if (!allowed) {
          return entry.brand;
        }
      }
    }
    return null;
  }

  // Hızlı O(1) tam local-part önbelleği (maillerin %90'ında 16 regex'i atlar!)
  var EXACT_LOCAL_MAP = {
    'noreply':        { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'no-reply':       { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'no.reply':       { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'donotreply':     { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'do-not-reply':   { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'notifications':  { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'bildirim':       { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'bilgi':          { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'info':           { category: 'SYSTEM_AUTO',       weight: 16, automated: true },
    'security':       { category: 'SECURITY_OTP',      weight: 52, automated: true },
    'verify':         { category: 'SECURITY_OTP',      weight: 52, automated: true },
    'auth':           { category: 'SECURITY_OTP',      weight: 52, automated: true },
    'otp':            { category: 'SECURITY_OTP',      weight: 52, automated: true },
    'fatura':         { category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    'efatura':        { category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    'e-fatura':       { category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    'billing':        { category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    'invoice':        { category: 'INVOICES_RECEIPTS', weight: 54, automated: true },
    'ekstre':         { category: 'FINANCE_BANK',      weight: 50, automated: true },
    'dekont':         { category: 'FINANCE_BANK',      weight: 50, automated: true },
    'kargo':          { category: 'CARGO_TRACKING',    weight: 54, automated: true },
    'shipping':       { category: 'CARGO_TRACKING',    weight: 54, automated: true },
    'siparis':        { category: 'SHOPPING_ORDERS',   weight: 50, automated: true },
    'orders':         { category: 'SHOPPING_ORDERS',   weight: 50, automated: true },
    'bulten':         { category: 'NEWS_NEWSLETTER',   weight: 52, automated: true },
    'newsletter':     { category: 'NEWS_NEWSLETTER',   weight: 52, automated: true },
    'haber':          { category: 'NEWS_NEWSLETTER',   weight: 52, automated: true },
    'kampanya':       { category: 'PROMOTIONS',        weight: 50, automated: true },
    'promo':          { category: 'PROMOTIONS',        weight: 50, automated: true },
    'deals':          { category: 'PROMOTIONS',        weight: 50, automated: true },
    'marketing':      { category: 'PROMOTIONS',        weight: 50, automated: true },
    'bilet':          { category: 'EVENTS_TICKETS',    weight: 48, automated: true },
    'randevu':        { category: 'HEALTH_MEDICAL',    weight: 50, automated: true },
    'kariyer':        { category: 'JOBS_CAREER',       weight: 50, automated: true },
    'ik':             { category: 'JOBS_CAREER',       weight: 50, automated: true },
    'legal':          { category: 'LEGAL_POLICY',      weight: 54, automated: true },
    'kvkk':           { category: 'LEGAL_POLICY',      weight: 54, automated: true },
    'support':        { category: 'SUPPORT_TICKETS',   weight: 42, automated: true },
    'destek':         { category: 'SUPPORT_TICKETS',   weight: 42, automated: true },
    'help':           { category: 'SUPPORT_TICKETS',   weight: 42, automated: true }
  };

  function matchLocalPart(local) {
    if (!local) return null;
    var exact = EXACT_LOCAL_MAP[local];
    if (exact) return exact;
    for (var i = 0; i < LOCAL_PART_RULES.length; i++) {
      if (LOCAL_PART_RULES[i].match.test(local)) return LOCAL_PART_RULES[i];
    }
    return null;
  }

  /**
   * Domain Taklidi Dedektörü (BLINDSPOT #7 FIX):
   * Gönderen görünen adı boş olsa bile domainin kendisi resmi bir banka/devlet markasını
   * taklit ediyorsa (ör. "garanti-bbva-destek.com", "edevlet-iade.net") tespit eder!
   */
  function detectDomainBrandSpoof(addr) {
    if (!addr || !addr.rootDomain) return null;
    if (DOMAIN_MAP[addr.domain] || DOMAIN_MAP[addr.rootDomain]) return null;
    if (PERSONAL_PROVIDERS[addr.rootDomain]) return null;

    var d = addr.rootDomain;
    for (var i = 0; i < DOMAIN_BRAND_SPOOF_STEMS.length; i++) {
      var entry = DOMAIN_BRAND_SPOOF_STEMS[i];
      if (d.indexOf(entry.stem) !== -1) {
        var allowed = false;
        for (var j = 0; j < entry.domains.length; j++) {
          if (d === entry.domains[j]) { allowed = true; break; }
        }
        if (!allowed) return entry.stem;
      }
    }
    return null;
  }

  return {
    PERSONAL_PROVIDERS: PERSONAL_PROVIDERS,
    SUSPICIOUS_TLDS: SUSPICIOUS_TLDS,
    TLD_RULES: TLD_RULES,
    ESP_MARKERS: ESP_MARKERS,
    LOCAL_PART_RULES: LOCAL_PART_RULES,
    SUBDOMAIN_HINTS: SUBDOMAIN_HINTS,
    OUTREACH_DOMAIN_HINTS: OUTREACH_DOMAIN_HINTS,
    NEWSLETTER_DOMAIN_HINTS: NEWSLETTER_DOMAIN_HINTS,
    DOMAIN_COUNT: DOMAIN_COUNT,
    parseAddress: parseAddress,
    extractRootDomain: extractRootDomain,
    lookupDomain: lookupDomain,
    matchLocalPart: matchLocalPart,
    detectBrandImpersonation: detectBrandImpersonation,
    detectDomainBrandSpoof: detectDomainBrandSpoof
  };
})();
