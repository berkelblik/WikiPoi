/**
 * wikipedia-summary.js
 *
 * Haalt voor een Wikipedia-URL (zoals teruggegeven door wikidata-search.js
 * als `wikipediaUrl`) de samenvatting op via de publieke Wikipedia REST API
 * (`/api/rest_v1/page/summary/...`), en verkort die desgewenst tot een
 * paar zinnen — geschikt om als audio-tekst in EuroPoi te gebruiken.
 *
 * De REST API ondersteunt CORS, dus deze module werkt zowel in de browser
 * als in Node (Node 18+, native fetch), net als route-buffer.js en
 * wikidata-search.js.
 *
 * Werkt zowel als CommonJS-module (Node) als los <script> in de browser.
 */

(function (root, factory) {
  // BELANGRIJK: beide toewijzingen zijn hier onvoorwaardelijk (twee losse
  // `if`-blokken), NIET als `if`/`else if`. Vite/Rollup detecteert
  // automatisch `module.exports`-syntax en injecteert soms zelf een nep-
  // `module`-object voor CommonJS-interop, ook bij een ESM side-effect-
  // import — waardoor een `else if (typeof window !== 'undefined')`-tak
  // stilzwijgend wordt overgeslagen en window.WikiPoiWikipediaSummary
  // undefined blijft. Zie europoi-csv.js / wikidata-search.js /
  // route-buffer.js / osm-fallback.js voor dezelfde fix.
  var mod = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  if (typeof window !== 'undefined') {
    window.WikiPoiWikipediaSummary = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const DEFAULT_TIMEOUT_MS = 15000;
  const DEFAULT_MAX_RETRIES = 2;
  const RETRY_BACKOFF_MS = 2000;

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
  const DEFAULT_MAX_SENTENCES = 3;
  const DEFAULT_CONCURRENCY = 4;

  // Wikipedia telt afkortingen als "ds." soms als zinseinde. Daarom vragen
  // we een paar zinnen extra op en korten we daarna zelf in.
  const EXTRA_SENTENCES_FROM_API = 3;

  // Afkortingen (kleine letters, zonder slotpunt) waarna een punt géén
  // zinseinde is. Bewust niet opgenomen: "v.Chr" en "n.Chr", die vaak wél
  // aan het eind van een zin staan.
  const NON_SENTENCE_END_ABBREVIATIONS = [
    'ds', 'dr', 'drs', 'ir', 'ing', 'mr', 'mw', 'mevr', 'dhr', 'hr', 'prof',
    'st', 'jr', 'sr', 'bijv', 'bv', 'o.a', 'o.m', 'm.n', 'ca', 'c.q', 'e.a',
    'enz', 'etc', 'resp', 'zgn', 'z.g', 'nr', 'no', 'blz', 'p', 'vs', 'ong',
    'evt', 'd.w.z', 'm.b.t', 't.o.v', 'i.p.v', 'febr', 'sept', 'okt', 'kpl',
    'mgr', 'pater', 'fam', 'gem', 'prov',
  ];

  /**
   * Is de punt op positie `dotIndex` het slot van een afkorting of een
   * initiaal (zoals "J." of "J.C.") in plaats van een zinseinde?
   */
  function isAbbreviationBefore(text, dotIndex) {
    const match = text.slice(0, dotIndex).match(/(\S+)$/);
    if (!match) return false;
    const word = match[1].replace(/^[("'«„“]+/, '');
    if (/^(?:[A-ZÀ-ÖØ-Þ]\.)*[A-ZÀ-ÖØ-Þ]$/.test(word)) return true;
    return NON_SENTENCE_END_ABBREVIATIONS.includes(word.toLowerCase());
  }

  /**
   * Haalt taalcode en paginatitel uit een Wikipedia-URL, bijv.
   * "https://nl.wikipedia.org/wiki/Ontzet_van_Lochem" →
   * { lang: 'nl', title: 'Ontzet_van_Lochem' }.
   *
   * @param {string} wikipediaUrl
   * @returns {{lang:string, title:string}|null} null als de URL niet
   *   herkend wordt als een Wikipedia-paginalink
   */
  function parseWikipediaUrl(wikipediaUrl) {
    if (!wikipediaUrl) return null;
    const m = /^https?:\/\/([a-z0-9-]+)\.wikipedia\.org\/wiki\/([^?#]+)/i.exec(
      wikipediaUrl
    );
    if (!m) return null;
    return { lang: m[1], title: decodeURIComponent(m[2]) };
  }

  /**
   * Bouwt de REST-API-URL voor de /page/summary/-endpoint.
   */
  function buildSummaryEndpoint(lang, title) {
    // De titel moet met onderstrepingstekens (zoals in de wiki-URL) en
    // vervolgens URL-encoded worden; spaties worden dus eerst weer naar
    // "_" omgezet voor het geval een titel als losse tekst is aangeleverd.
    const normalizedTitle = title.replace(/ /g, '_');
    return (
      'https://' +
      lang +
      '.wikipedia.org/api/rest_v1/page/summary/' +
      encodeURIComponent(normalizedTitle)
    );
  }

  /**
   * Staat er vlak vóór de punt op `dotIndex` een getal van één of twee
   * cijfers? Dan is het (vooral in het Duits) vrijwel altijd een
   * rangtelwoord — "im 17. Jahrhundert", "am 3. Mai" — en geen zinseinde
   * (0.17.2). Jaartallen (3–4 cijfers, "1582.") tellen wel als zinseinde.
   */
  function isOrdinalBefore(text, dotIndex) {
    return /(?:^|[\s(„“"'«])\d{1,2}$/.test(text.slice(0, dotIndex));
  }

  /**
   * Verkort platte tekst tot de eerste `maxSentences` zinnen. Eenvoudige,
   * dependency-vrije zinsdetectie: splitst op een punt/uitroepteken/
   * vraagteken gevolgd door een spatie en een hoofdletter (of het einde
   * van de tekst). Een punt na een afkorting of na een getal van één of
   * twee cijfers (Duits rangtelwoord, behalve aan het eind van de tekst)
   * telt niet. Dit is geen perfecte NLP-zinsdetectie, maar voor korte
   * encyclopedische samenvattingen in de praktijk ruim voldoende.
   *
   * @param {string} text
   * @param {number} [maxSentences=3]
   * @returns {string}
   */
  function truncateToSentences(text, maxSentences) {
    if (!text) return '';
    maxSentences = maxSentences || DEFAULT_MAX_SENTENCES;
    const clean = text.replace(/\s+/g, ' ').trim();

    // Kandidaat-zinseinde: punt/uitroepteken/vraagteken (eventueel gevolgd
    // door een sluitend aanhalingsteken of haakje), dan een spatie en een
    // hoofdletter, of het einde van de tekst.
    const boundary = /[.!?]+["'»”)]*(?=\s+["'«„“(]?[A-ZÀ-ÖØ-Þ]|\s*$)/g;
    let count = 0;
    let end = 0;
    let match;
    while ((match = boundary.exec(clean)) !== null) {
      if (match[0][0] === '.' && isAbbreviationBefore(clean, match.index)) continue;
      const aanHetEind = match.index + match[0].length >= clean.length;
      if (match[0][0] === '.' && !aanHetEind && isOrdinalBefore(clean, match.index)) continue;
      count += 1;
      end = match.index + match[0].length;
      if (count >= maxSentences) break;
    }
    if (count === 0) {
      // Geen duidelijke zinsgrenzen gevonden (bijv. tekst zonder
      // eindpunt); geef de hele tekst terug.
      return clean;
    }
    // Eindigt de tekst op een afkorting (afgebroken zin), dan valt dat
    // laatste stuk weg: we stoppen bij het laatste echte zinseinde.
    return clean.slice(0, end).trim();
  }

  /**
   * Verwijdert sectiekoppen zoals "== Geschiedenis ==" of
   * "=== Interieur ===" uit platte tekst van de TextExtracts-API
   * (`explaintext`). Die koppen komen mee als een artikel geen of een
   * lege inleiding heeft, en horen niet in een voor te lezen tekst.
   * Witruimte en regeleinden worden daarna samengevoegd tot één spatie.
   *
   * @param {string} text
   * @returns {string}
   */
  function stripSectionHeadings(text) {
    if (!text) return '';
    return text
      .replace(/^[ \t]*={2,}[^=\n]*={2,}[ \t]*$/gm, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Bouwt de URL voor de klassieke MediaWiki-actie-API met de
   * TextExtracts-extensie (`prop=extracts`). In tegenstelling tot de
   * REST /page/summary/-endpoint (die alleen de INLEIDENDE alinea vóór
   * de eerste kop teruggeeft) telt `exsentences` hier door het HELE
   * artikel heen, dus ook door tekst die onder kopjes als "Geschiedenis"
   * of "Interieur" staat. Voor korte artikelen waarvan de inleiding
   * toevallig maar uit één zin bestaat, levert dit een veel rijker
   * resultaat op.
   *
   * `origin=*` is vereist voor CORS bij aanroep vanuit de browser; in
   * Node heeft de parameter geen effect maar is hij onschadelijk.
   */
  function buildFullBodyExtractEndpoint(lang, title, maxSentences) {
    const params = new URLSearchParams({
      action: 'query',
      format: 'json',
      formatversion: '2',
      prop: 'extracts',
      exsentences: String(maxSentences || DEFAULT_MAX_SENTENCES),
      explaintext: '1',
      redirects: '1',
      origin: '*',
      titles: title,
    });
    return 'https://' + lang + '.wikipedia.org/w/api.php?' + params.toString();
  }

  /**
   * Haalt, via de klassieke actie-API, de eerste `maxSentences` zinnen op
   * uit het VOLLEDIGE artikel (niet beperkt tot de inleidende alinea).
   * Geeft `null` terug (in plaats van te gooien) als er iets misgaat of
   * de pagina niet gevonden wordt — de aanroeper valt dan terug op de
   * kortere REST-samenvatting, zodat één mislukte aanvullende aanroep
   * nooit de hele samenvatting laat mislukken.
   *
   * @returns {Promise<string|null>}
   */
  async function fetchFullBodyExtract(lang, title, maxSentences, options) {
    options = options || {};
    const endpoint = buildFullBodyExtractEndpoint(lang, title, maxSentences);
    const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
    const hasAbortController = typeof AbortController !== 'undefined';
    const controller = hasAbortController ? new AbortController() : null;
    let timeoutId = null;
    if (controller) {
      timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    }

    const headers = { Accept: 'application/json' };
    if (options.userAgent) {
      headers['User-Agent'] = options.userAgent;
    }

    try {
      const response = await fetch(endpoint, {
        headers: metApiUserAgent(headers),
        signal: controller ? controller.signal : undefined,
      });
      if (!response.ok) return null;

      const data = await response.json();
      const pages = data && data.query && data.query.pages;
      if (!Array.isArray(pages) || pages.length === 0) return null;

      const page = pages[0];
      if (page.missing || !page.extract) return null;

      return page.extract;
    } catch (err) {
      // Netwerkfout, timeout, of onverwachte responsvorm — stilzwijgend
      // null teruggeven; fetchSummary() vangt dit op met een terugval.
      return null;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  }

  // HTTP-statussen waarbij opnieuw proberen zin heeft (zelfde als
  // wikidata-search.js): te veel verzoeken en tijdelijke serverproblemen.
  const RETRYABLE_HTTP_STATUS = [429, 500, 502, 503, 504];

  /**
   * Eén poging om de REST-samenvatting op te halen. Gooit bij een
   * HTTP-fout een Error met `status` en `retryable`.
   */
  async function eenPoging(endpoint, headers, timeoutMs) {
    const hasAbortController = typeof AbortController !== 'undefined';
    const controller = hasAbortController ? new AbortController() : null;
    let timeoutId = null;
    if (controller) {
      timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    }
    let response;
    try {
      response = await fetch(endpoint, {
        headers: metApiUserAgent(headers),
        signal: controller ? controller.signal : undefined,
      });
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
    if (!response.ok) {
      const err = new Error(
        'Wikipedia-samenvatting ophalen mislukt: HTTP ' +
          response.status +
          ' ' +
          response.statusText +
          ' (' +
          endpoint +
          ')'
      );
      err.status = response.status;
      err.retryable = RETRYABLE_HTTP_STATUS.includes(response.status);
      throw err;
    }
    return response;
  }

  /**
   * Opnieuw proberen bij: timeout (AbortError), HTTP 429/5xx (retryable)
   * of een verbroken verbinding (TypeError uit fetch).
   */
  function isRetryableError(err) {
    if (!err) return false;
    if (err.name === 'AbortError') return true;
    if (err.retryable === true) return true;
    if (err.name === 'TypeError') return true;
    return false;
  }

  /**
   * Haalt de samenvatting op voor één Wikipedia-URL.
   *
   * @param {string} wikipediaUrl
   * @param {object} [options]
   * @param {number} [options.maxSentences=3]
   * @param {number} [options.timeoutMs=15000]
   * @param {number} [options.maxRetries=2] - herhalingen bij timeout, 429/5xx of verbroken verbinding
   * @param {number} [options.retryDelayMs=2000] - pauze vóór de 1e herhaling (daarna ×2)
   * @param {string} [options.userAgent] - alleen relevant bij server-side gebruik
   * @returns {Promise<{title:string, extract:string, extractShort:string, thumbnailUrl:?string, pageUrl:?string, attribution:string}>}
   */
  async function fetchSummary(wikipediaUrl, options) {
    options = options || {};
    const parsed = parseWikipediaUrl(wikipediaUrl);
    if (!parsed) {
      throw new Error(
        'Kan geen Wikipedia-taal/titel herleiden uit URL: ' + wikipediaUrl
      );
    }

    const endpoint = buildSummaryEndpoint(parsed.lang, parsed.title);
    const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
    const headers = { Accept: 'application/json' };
    if (options.userAgent) {
      headers['User-Agent'] = options.userAgent; // werkt alleen server-side
    }

    // Opnieuw proberen (0.25.0, F3a), net als bij Wikidata: bij een
    // timeout, HTTP 429/5xx of een verbroken verbinding nog maximaal
    // `maxRetries` keer, met een oplopende pauze. Andere fouten (404 e.d.)
    // meteen doorgeven.
    const maxRetries = options.maxRetries !== undefined ? options.maxRetries : DEFAULT_MAX_RETRIES;
    const pauzeMs = options.retryDelayMs !== undefined ? options.retryDelayMs : RETRY_BACKOFF_MS;
    let response;
    for (let poging = 0; ; poging++) {
      try {
        response = await eenPoging(endpoint, headers, timeoutMs);
        break;
      } catch (err) {
        if (!isRetryableError(err) || poging >= maxRetries) throw err;
        await new Promise((resolve) => setTimeout(resolve, pauzeMs * (poging + 1)));
      }
    }

    const data = await response.json();
    const extract = data.extract || '';

    // De REST-inleiding kan (bij korte artikelen) maar één zin lang zijn
    // terwijl de rest van het artikel onder kopjes wel degelijk meer
    // vertelt. Probeer daarom aanvullend het volledige artikel te
    // doorzoeken; lukt dat niet, dan valt extractShort gewoon terug op
    // de REST-inleiding (huidig gedrag, geen regressie).
    const fullBodyExtract = await fetchFullBodyExtract(
      parsed.lang,
      data.title || parsed.title,
      (options.maxSentences || DEFAULT_MAX_SENTENCES) + EXTRA_SENTENCES_FROM_API,
      options
    );
    const richestExtract = stripSectionHeadings(fullBodyExtract || extract);

    return {
      title: data.title || parsed.title,
      extract: extract,
      extractShort: truncateToSentences(richestExtract, options.maxSentences),
      thumbnailUrl: (data.thumbnail && data.thumbnail.source) || null,
      pageUrl:
        (data.content_urls &&
          data.content_urls.desktop &&
          data.content_urls.desktop.page) ||
        wikipediaUrl,
      attribution:
        data.title && parsed.lang
          ? '"' + data.title + '", Wikipedia (' + parsed.lang + '), CC BY-SA 4.0'
          : 'Wikipedia, CC BY-SA 4.0',
    };
  }

  /**
   * Voert een array van async taken uit met een maximum aantal gelijktijdig
   * lopende taken (simpele "promise pool"), zodat een lange route met veel
   * kandidaten niet honderden gelijktijdige requests naar Wikipedia stuurt.
   */
  async function runWithConcurrency(items, worker, concurrency) {
    const results = new Array(items.length);
    let nextIndex = 0;

    async function runNext() {
      while (nextIndex < items.length) {
        const currentIndex = nextIndex++;
        results[currentIndex] = await worker(items[currentIndex], currentIndex);
      }
    }

    const workers = [];
    const workerCount = Math.max(1, Math.min(concurrency, items.length));
    for (let i = 0; i < workerCount; i++) {
      workers.push(runNext());
    }
    await Promise.all(workers);
    return results;
  }

  /**
   * Verrijkt een array van kandidaat-POI's (zoals teruggegeven door
   * wikidata-search.js — elk met een `wikipediaUrl`-veld) met hun
   * Wikipedia-samenvatting. Kandidaten zonder `wikipediaUrl` of waarvoor
   * het ophalen mislukt worden niet overgeslagen maar krijgen een
   * `summaryError`-veld — zo valt één mislukt verzoek de rest van de
   * batch niet om.
   *
   * @param {Array<{wikipediaUrl?:string}>} candidates
   * @param {object} [options] - zie fetchSummary(); plus:
   * @param {number} [options.concurrency=4]
   * @returns {Promise<Array>} dezelfde candidates, elk aangevuld met
   *   `summary` (zie fetchSummary()) of `summaryError` (string)
   */
  async function fetchSummariesForCandidates(candidates, options) {
    options = options || {};
    const concurrency = options.concurrency || DEFAULT_CONCURRENCY;

    return runWithConcurrency(
      candidates,
      async (candidate) => {
        if (!candidate.wikipediaUrl) {
          return Object.assign({}, candidate, {
            summaryError: 'Geen wikipediaUrl aanwezig voor dit item',
          });
        }
        try {
          const summary = await fetchSummary(candidate.wikipediaUrl, options);
          return Object.assign({}, candidate, { summary: summary });
        } catch (err) {
          return Object.assign({}, candidate, { summaryError: err.message });
        }
      },
      concurrency
    );
  }

  return {
    parseWikipediaUrl,
    buildSummaryEndpoint,
    buildFullBodyExtractEndpoint,
    fetchFullBodyExtract,
    truncateToSentences,
    isAbbreviationBefore,
    isOrdinalBefore,
    stripSectionHeadings,
    fetchSummary,
    fetchSummariesForCandidates,
  };
});
