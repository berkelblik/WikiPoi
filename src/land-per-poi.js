/**
 * land-per-poi.js
 *
 * Land en landtaal per POI (0.24.5, taalrollen T3a). Tot en met 0.24.4
 * bepaalde WikiPoi één landtaal, rond het beginpunt van de route; op een
 * grensroute (Enschede–Gronau) kregen de Duitse POI's dan ook Nederlands.
 *
 * Werkwijze (keuze L1c):
 * 1. Meetpunten langs de route (begin, ± elke 20 km, eind; hoogstens 15):
 *    per meetpunt de taal van het land via wikidata-search.js#fetchLandTaal
 *    (die telt de plaatsnamen in de buurt mee, en kiest zo in België en
 *    Zwitserland de taal van de streek).
 * 2. Eén Wikidata-verzoek per 200 POI's: het land van de POI zelf (P17) met
 *    zijn officiële talen (P37 → P424).
 * 3. Per POI (kiesLandTaal): heeft zijn land één officiële taal, dan die;
 *    meerdere (België, Zwitserland), dan die van het dichtstbijzijnde
 *    meetpunt als die erbij hoort, anders de eerste; geen land in Wikidata
 *    (of een OSM-POI), dan de taal van het dichtstbijzijnde meetpunt.
 * Mislukt stap 2, dan alleen de meetpunten; mislukken alle meetpunten, dan
 * blijft alleen stap 2 over (of geen landtaal).
 *
 * Werkt zowel als CommonJS-module (Node, voor de test) als los <script> in
 * de browser (window.WikiPoiLandPerPoi).
 */

(function (root, factory) {
  // Beide toewijzingen onvoorwaardelijk, zie wikipedia-summary.js.
  var mod = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  if (typeof window !== 'undefined') {
    window.WikiPoiLandPerPoi = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const WIKIDATA_SPARQL_ENDPOINT = 'https://query.wikidata.org/sparql';
  const STAP_KM = 20;
  const MAX_MEETPUNTEN = 15;
  const P17_PER_VERZOEK = 200;
  const DEFAULT_TIMEOUT_MS = 30000;

  // Afzender voor Wikimedia (0.25.0, A1a): de app zet bij de start
  // globalThis.WIKIPOI_API_USER_AGENT ("WikiPoi/x.y.z (GitHub-link)").
  // Browsers laten de echte User-Agent niet aanpassen; Wikimedia leest
  // daarom de kop Api-User-Agent (CORS toegestaan). Zonder waarde (Node,
  // tests) blijft de kop weg.
  function metApiUserAgent(headers) {
    const aua = typeof globalThis !== 'undefined' ? globalThis.WIKIPOI_API_USER_AGENT : null;
    if (aua) headers['Api-User-Agent'] = String(aua);
    return headers;
  }
  const DEFAULT_CONCURRENCY = 4;
  // Officiële talen zonder bruikbare Wikipedia (zie ook wikidata-search.js).
  const NEGEREN = ['mul', 'und', 'zxx', 'sgn'];
  const QID_RE = /^Q[0-9]+$/;

  /** Basistaal: 'de-AT' → 'de'; ongeldig of te negeren → ''. */
  function basis(code) {
    const c = String(code || '').trim().toLowerCase().replace(/_/g, '-').split('-')[0];
    return /^[a-z]{2,3}$/.test(c) && !NEGEREN.includes(c) ? c : '';
  }

  function afstandMeters(a, b) {
    const rad = (d) => (d * Math.PI) / 180;
    const dLat = rad(b.lat - a.lat);
    const dLng = rad(b.lng - a.lng);
    const h =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }

  function geldigPunt(p) {
    return p && Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng));
  }

  /**
   * Meetpunten langs de route: het beginpunt, daarna telkens het eerste
   * routepunt dat ± stapKm verder ligt (langs de route gemeten), en het
   * eindpunt. Is de route zo lang dat het er meer dan maxAantal worden, dan
   * wordt de stap groter.
   *
   * @param {Array<{lat:number,lng:number}>} punten - routepunten
   * @param {{stapKm?:number, maxAantal?:number}} [options]
   * @returns {Array<{lat:number,lng:number}>}
   */
  function meetpunten(punten, options) {
    const opts = options || {};
    const lijst = (punten || []).filter(geldigPunt).map((p) => ({ lat: Number(p.lat), lng: Number(p.lng) }));
    if (lijst.length === 0) return [];
    const max = Math.max(2, opts.maxAantal || MAX_MEETPUNTEN);
    let totaal = 0;
    for (let i = 1; i < lijst.length; i++) totaal += afstandMeters(lijst[i - 1], lijst[i]);
    const stap = Math.max((opts.stapKm || STAP_KM) * 1000, totaal / (max - 1));
    const uit = [lijst[0]];
    let sindsVorige = 0;
    for (let i = 1; i < lijst.length; i++) {
      sindsVorige += afstandMeters(lijst[i - 1], lijst[i]);
      if (sindsVorige >= stap && uit.length < max - 1) {
        uit.push(lijst[i]);
        sindsVorige = 0;
      }
    }
    const eind = lijst[lijst.length - 1];
    // Eindpunt erbij, tenzij het (vrijwel) op het laatste meetpunt ligt.
    if (afstandMeters(uit[uit.length - 1], eind) > 1000) uit.push(eind);
    return uit;
  }

  /**
   * Taal per meetpunt, met hoogstens `concurrency` verzoeken tegelijk. Een
   * mislukt meetpunt krijgt taal null (geen fout naar boven).
   *
   * @param {Array<{lat:number,lng:number}>} punten
   * @param {function({lat:number,lng:number}):Promise<?string>} haalTaal - bijv. fetchLandTaal
   * @param {{concurrency?:number}} [options]
   * @returns {Promise<Array<{lat:number,lng:number,taal:?string}>>}
   */
  async function talenVanMeetpunten(punten, haalTaal, options) {
    const opts = options || {};
    const uit = (punten || []).map((p) => ({ lat: p.lat, lng: p.lng, taal: null }));
    let volgende = 0;
    async function werker() {
      while (volgende < uit.length) {
        const mp = uit[volgende++];
        try {
          mp.taal = basis(await haalTaal(mp)) || null;
        } catch (err) {
          mp.taal = null;
        }
      }
    }
    const aantal = Math.max(1, Math.min(opts.concurrency || DEFAULT_CONCURRENCY, uit.length));
    await Promise.all(Array.from({ length: aantal }, werker));
    return uit;
  }

  /**
   * Landtalen langs de route, in volgorde van het eerste meetpunt waar ze
   * voorkomen (het beginpunt eerst).
   * @param {Array<{taal:?string}>} meet
   * @returns {string[]}
   */
  function talenLangsRoute(meet) {
    const uit = [];
    (meet || []).forEach((m) => {
      const t = basis(m && m.taal);
      if (t && !uit.includes(t)) uit.push(t);
    });
    return uit;
  }

  /** SPARQL: land (P17) en zijn officiële talen (P37 → P424) voor een lijst QID's. */
  function bouwP17Query(ids) {
    const qids = (ids || []).filter((id) => QID_RE.test(String(id)));
    if (qids.length === 0) throw new Error('Geen geldige QID voor het land per POI.');
    return (
      'SELECT ?item ?code WHERE {\n' +
      '  VALUES ?item { ' + qids.map((id) => 'wd:' + id).join(' ') + ' }\n' +
      '  ?item wdt:P17 ?land . ?land wdt:P37 ?taal . ?taal wdt:P424 ?code .\n' +
      '}'
    );
  }

  /**
   * @param {object} json - SPARQL-JSON van bouwP17Query
   * @returns {Object<string,string[]>} per QID de officiële talen (uniek)
   */
  function leesP17(json) {
    const rijen = (json && json.results && json.results.bindings) || [];
    const uit = {};
    rijen.forEach((b) => {
      const url = b.item && b.item.value;
      const id = url ? url.substring(url.lastIndexOf('/') + 1) : '';
      const c = basis(b.code && b.code.value);
      if (!QID_RE.test(id) || !c) return;
      if (!uit[id]) uit[id] = [];
      if (!uit[id].includes(c)) uit[id].push(c);
    });
    return uit;
  }

  async function haalJson(url, timeoutMs) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        headers: metApiUserAgent({ Accept: 'application/sparql-results+json' }),
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) throw new Error('Wikidata (land per POI): HTTP ' + res.status);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /**
   * Officiële talen van het land van elke POI (P17), één verzoek per 200
   * QID's. Een mislukt verzoek gooit een fout; de aanroeper valt dan terug
   * op de meetpunten.
   *
   * @param {string[]} ids - Wikidata-QID's
   * @param {{timeoutMs?:number}} [options]
   * @returns {Promise<Object<string,string[]>>}
   */
  async function haalP17Talen(ids, options) {
    const opts = options || {};
    const qids = Array.from(new Set((ids || []).filter((id) => QID_RE.test(String(id)))));
    const uit = {};
    for (let i = 0; i < qids.length; i += P17_PER_VERZOEK) {
      const deel = qids.slice(i, i + P17_PER_VERZOEK);
      const url =
        WIKIDATA_SPARQL_ENDPOINT + '?format=json&query=' + encodeURIComponent(bouwP17Query(deel));
      Object.assign(uit, leesP17(await haalJson(url, opts.timeoutMs || DEFAULT_TIMEOUT_MS)));
    }
    return uit;
  }

  /** Taal van het dichtstbijzijnde meetpunt met een taal (optioneel alleen uit `toegestaan`). */
  function dichtstbijzijndeTaal(poi, meet, toegestaan) {
    let beste = null;
    let besteAfstand = Infinity;
    (meet || []).forEach((m) => {
      const t = basis(m && m.taal);
      if (!t || (toegestaan && !toegestaan.includes(t)) || !geldigPunt(m)) return;
      const d = afstandMeters(poi, m);
      if (d < besteAfstand) {
        beste = t;
        besteAfstand = d;
      }
    });
    return beste;
  }

  /**
   * Landtaal van één POI (L1c).
   *
   * @param {{lat:number,lng:number}} poi
   * @param {?string[]} p17Talen - officiële talen van zijn land, of null/leeg
   * @param {Array<{lat:number,lng:number,taal:?string}>} meet - meetpunten
   * @returns {{taal:?string, bron:?string}} bron 'land' (P17), 'meetpunt' of null
   */
  function kiesLandTaal(poi, p17Talen, meet) {
    const talen = Array.from(new Set((p17Talen || []).map(basis).filter(Boolean)));
    if (talen.length === 1) return { taal: talen[0], bron: 'land' };
    const opPositie = geldigPunt(poi);
    if (talen.length > 1) {
      const t = opPositie ? dichtstbijzijndeTaal(poi, meet, talen) : null;
      return { taal: t || talen[0], bron: 'land' };
    }
    const t = opPositie ? dichtstbijzijndeTaal(poi, meet, null) : null;
    return t ? { taal: t, bron: 'meetpunt' } : { taal: null, bron: null };
  }

  /**
   * Aantal POI's per landtaal, grootste eerst (bij gelijke stand op code).
   * @param {Array<{landTaal?:?string, eigen?:boolean}>} pois
   * @returns {Array<{taal:string, aantal:number}>}
   */
  function telLandTalen(pois) {
    const tel = {};
    (pois || []).forEach((p) => {
      const t = p && !p.eigen ? basis(p.landTaal) : '';
      if (t) tel[t] = (tel[t] || 0) + 1;
    });
    return Object.keys(tel)
      .map((taal) => ({ taal, aantal: tel[taal] }))
      .sort((a, b) => b.aantal - a.aantal || a.taal.localeCompare(b.taal));
  }

  /** Regel voor het logboek (altijd Nederlands): "landtalen POI's: nl 34, de 12", of null. */
  function landTalenLogTekst(pois) {
    const lijst = telLandTalen(pois);
    if (lijst.length === 0) return null;
    return "landtalen POI's: " + lijst.map((x) => x.taal + ' ' + x.aantal).join(', ');
  }

  return {
    STAP_KM,
    MAX_MEETPUNTEN,
    P17_PER_VERZOEK,
    meetpunten,
    talenVanMeetpunten,
    talenLangsRoute,
    bouwP17Query,
    leesP17,
    haalP17Talen,
    kiesLandTaal,
    telLandTalen,
    landTalenLogTekst,
  };
});
