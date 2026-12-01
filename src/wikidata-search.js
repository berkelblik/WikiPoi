/**
 * wikidata-search.js
 *
 * Zoekt Wikidata-items met een coördinaat (P625) binnen een bounding box
 * (zoals geleverd door route-buffer.js → getBoundingBox()).
 *
 * Taal (sinds sept. 2026): er is GEEN verplicht Wikipedia-artikel meer in
 * één vaste taal. Daardoor vond WikiPoi buiten NL/Vlaanderen vrijwel niets
 * (veldtest Morvan: 0 Wikidata-POI's). Nu wordt per item het beste artikel
 * gekozen uit een lijst talen in voorkeursvolgorde (options.languages, of
 * options.language gevolgd door DEFAULT_FALLBACK_LANGUAGES). Items zonder
 * artikel in één van die talen komen ook mee (wikipediaUrl = null), tenzij
 * options.requireArticle aan staat. Resultaten worden gesorteerd op het
 * aantal Wikipedia-koppelingen (sitelinks), zodat bij het bereiken van de
 * limiet de bekendste items blijven.
 *
 * Ondersteunt twee, elkaar uitsluitende, filtermodi bovenop de basis
 * coördinaatvoorwaarde:
 *   - options.instanceOf  — "is instance-of/subclass-of één van deze QID's"
 *     (bestaande modus, bijv. voor kastelen, molens, kerken, ...)
 *   - options.hasProperty — "heeft deze eigenschap (PID)", bijv. P359
 *     ("Rijksmonument ID"). Nieuw, toegevoegd voor de "Gebouwd erfgoed"-
 *     verzamelcategorie, waar niet één klasse-QID volstaat maar een
 *     Wikidata-eigenschap het onderscheidende kenmerk is.
 * Worden beide opgegeven, dan heeft instanceOf voorrang (hasProperty wordt
 * dan genegeerd) — combineren van beide filters in één query wordt (nog)
 * niet ondersteund, was ook niet nodig voor de huidige categorieën.
 *
 * In instanceOf-modus geeft elk resultaat ook `matchedTypes` terug: de
 * QID('s) uit options.instanceOf waarlangs het item gevonden is. Zo kan de
 * aanroeper de QID's van meerdere categorieën in ÉÉN verzoek combineren en
 * daarna zelf per item de categorie bepalen (gemeten sept. 2026: één
 * verzoek voor 4 categorieën ± 3× sneller dan 4 losse verzoeken).
 *
 * Opnieuw proberen gebeurt bij een timeout, bij HTTP 429/5xx (de publieke
 * service geeft bij drukte geregeld 502/503/504) en bij een verbroken
 * verbinding (fetch gooit dan een TypeError, bijv. "terminated").
 *
 * Gebruikt de "wikibase:box"-geoservice van de publieke Wikidata Query
 * Service (query.wikidata.org/sparql). Deze service ondersteunt CORS, dus
 * de module werkt zowel in de browser als in Node (Node 18+, native
 * fetch).
 *
 * BELANGRIJK — User-Agent:
 * Wikimedia vraagt bij programmatische toegang een beschrijvende
 * User-Agent-header (zie https://meta.wikimedia.org/wiki/User-Agent_policy).
 * In de browser kan een script de User-Agent-header niet zelf zetten (die
 * wordt door de browser bepaald); dat is voor WikiPoi als browsergebaseerde
 * tool geen probleem — de policy is vooral bedoeld voor server-naar-server
 * bots. Mocht deze module ooit vanuit Node/een server draaien, geef dan
 * via options.userAgent een beschrijvende waarde mee.
 *
 * Werkt zowel als CommonJS-module (Node) als los <script> in de browser,
 * naar analogie van europoi-csv.js en route-buffer.js.
 */

(function (root, factory) {
  // BELANGRIJK: beide toewijzingen gebeuren hier onvoorwaardelijk, niet als
  // elkaars if/else-tak. Bundelaars zoals Vite/Rollup herkennen automatisch
  // module.exports-syntax en injecteren daarom soms zelf een (nep-)`module`-
  // object voor CommonJS-compatibiliteit, ook wanneer dit bestand via een
  // ESM side-effect-import wordt binnengehaald. Stond de root-toewijzing in
  // een "else"-tak, dan zou hij worden overgeslagen zodra die nep-module
  // aanwezig is, en zou root.WikiPoiWikidataSearch undefined blijven in de
  // gebouwde app — dezelfde bug die eerder in europoi-csv.js werd gevonden.
  const mod = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  if (root) {
    root.WikiPoiWikidataSearch = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const WIKIDATA_SPARQL_ENDPOINT = 'https://query.wikidata.org/sparql';
  const DEFAULT_LANGUAGE = 'nl';
  // Terugvaltalen voor het Wikipedia-artikel, na de eerste (telefoon)taal.
  // Elke taal is een extra OPTIONAL in de query; houd de lijst kort.
  const DEFAULT_FALLBACK_LANGUAGES = ['en', 'fr', 'de'];
  // 8 sinds 0.24.5 (T3a): twee voorleestalen + soms twee landtalen + en/fr/de.
  const MAX_LANGUAGES = 8;
  // Hoogstens zoveel landtalen langs één route krijgen een eigen naamveld
  // (?land0, ?land1, …) in de query (0.24.5, T3a).
  const MAX_LAND_LANGUAGES = 4;
  // Extra labeltaal direct na de eerste taal: 'mul' = taalonafhankelijk
  // label (Wikidata, sinds 2024), vaak gevuld bij eigennamen.
  const LABEL_EXTRA_LANGUAGES = ['mul'];
  // Toegestane taalcodes (bijv. 'nl', 'fr', 'be-tarask'); voorkomt dat een
  // vreemde waarde uit navigator.language in de querytekst belandt.
  const LANGUAGE_CODE_RE = /^[a-z]{2,3}(-[a-z0-9]+)*$/;
  const DEFAULT_LIMIT = 300;
  const DEFAULT_TIMEOUT_MS = 40000;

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
  const DEFAULT_MAX_RETRIES = 2; // 2 automatische herhalingen = max. 3 pogingen totaal
  const RETRY_BACKOFF_MS = 3000; // korte pauze tussen pogingen, oplopend per poging
  // HTTP-statussen waarbij opnieuw proberen zin heeft: te veel verzoeken
  // (429) en tijdelijke serverproblemen (5xx). Andere fouten (bijv. 400 bij
  // een ongeldige query) worden meteen doorgegeven.
  const RETRYABLE_HTTP_STATUS = [429, 500, 502, 503, 504];

  /**
   * Bepaalt de lijst talen (voorkeursvolgorde) voor artikel en label.
   * - options.languages (array) heeft voorrang;
   * - anders options.language (bijv. telefoontaal) gevolgd door
   *   DEFAULT_FALLBACK_LANGUAGES.
   * Codes worden naar kleine letters gezet; een regiovariant zoals 'nl-NL'
   * of 'fr-BE' (uit navigator.language) wordt afgekapt tot 'nl' / 'fr'.
   * Ongeldige en dubbele codes vallen weg; maximaal MAX_LANGUAGES. Blijft
   * er niets over, dan DEFAULT_LANGUAGE + terugvaltalen.
   *
   * @param {object} [options]
   * @returns {string[]}
   */
  function resolveLanguages(options) {
    options = options || {};
    let raw;
    if (Array.isArray(options.languages) && options.languages.length > 0) {
      raw = options.languages.slice();
    } else {
      raw = [options.language || DEFAULT_LANGUAGE].concat(DEFAULT_FALLBACK_LANGUAGES);
    }
    const out = [];
    for (const code of raw) {
      if (typeof code !== 'string') continue;
      let c = code.trim().toLowerCase().replace(/_/g, '-');
      // Regiovarianten als 'nl-nl', 'en-gb', 'fr-be' → 'nl', 'en', 'fr'.
      if (/^[a-z]{2,3}-[a-z]{2}$/.test(c)) c = c.split('-')[0];
      if (!LANGUAGE_CODE_RE.test(c)) continue;
      if (!out.includes(c)) out.push(c);
      if (out.length >= MAX_LANGUAGES) break;
    }
    if (out.length === 0) {
      return [DEFAULT_LANGUAGE].concat(DEFAULT_FALLBACK_LANGUAGES);
    }
    return out;
  }

  /**
   * Landtalen langs de route (0.24.5, T3a): geldige basiscodes, uniek, in
   * volgorde, hoogstens MAX_LAND_LANGUAGES. Leeg zonder options.landLanguages.
   *
   * @param {object} [options]
   * @returns {string[]}
   */
  function resolveLandLanguages(options) {
    const raw = options && Array.isArray(options.landLanguages) ? options.landLanguages : [];
    const out = [];
    for (const code of raw) {
      if (typeof code !== 'string') continue;
      const c = code.trim().toLowerCase().replace(/_/g, '-').split('-')[0];
      if (!/^[a-z]{2,3}$/.test(c) || out.includes(c)) continue;
      out.push(c);
      if (out.length >= MAX_LAND_LANGUAGES) break;
    }
    return out;
  }

  /**
   * Bouwt de SPARQL-query voor een bounding-box-zoekopdracht.
   *
   * Per taal uit resolveLanguages() een aparte OPTIONAL-variabele ?art0,
   * ?art1, … (genummerd, omdat taalcodes een streepje kunnen bevatten), zodat
   * er één rij per item blijft. parseSparqlResults() kiest daarna het eerste
   * gevulde artikel.
   *
   * @param {{minLat:number,maxLat:number,minLng:number,maxLng:number}} bbox
   * @param {object} [options]
   * @param {string} [options.language='nl'] - eerste (voorkeurs)taal voor
   *   artikel en label, bijv. de telefoontaal
   * @param {string[]} [options.languages] - volledige taallijst in
   *   voorkeursvolgorde; heeft voorrang op options.language
   * @param {boolean} [options.requireArticle=false] - alleen items met een
   *   artikel in minstens één van de talen
   * @param {number} [options.limit=300] - max. aantal resultaten
   * @param {string[]} [options.instanceOf] - optionele lijst Wikidata-QIDs
   *   (bijv. ['Q570116','Q2319498']) om te filteren op "instance of / subclass
   *   of" een van deze typen (bijv. monument, bezienswaardigheid). Heeft
   *   voorrang op options.hasProperty als beide zijn opgegeven.
   * @param {string} [options.hasProperty] - optionele Wikidata-property-ID
   *   (bijv. 'P359' voor "Rijksmonument ID") om te filteren op "heeft deze
   *   eigenschap". Wordt genegeerd als options.instanceOf ook is opgegeven.
   *   De waarde van de eigenschap wordt, indien aanwezig, meegenomen in het
   *   resultaat als `propertyValue` (zie parseSparqlResults()).
   * @param {string} [options.landLanguage] - taal van het land (0.24.3, N4a):
   *   komt voor de naam direct na de eerste taal, vóór 'mul' en de overige talen
   * @param {string[]} [options.landLanguages] - alle landtalen langs de route
   *   (0.24.5, T3a): per taal een extra veld ?land0, ?land1, … met de naam
   *   van het item in die taal, zodat de app daarna per POI de naam in de
   *   taal van zijn eigen land kan kiezen (kiesVoorLand()). De eerste telt
   *   ook als options.landLanguage als die ontbreekt.
   * @param {boolean} [options.optimizerHint=false] - zet de queryoptimizer
   *   van de server uit (hint:Query hint:optimizer "None"), zodat de stappen
   *   in de geschreven volgorde worden uitgevoerd. Metingen (sept. 2026)
   *   waren wisselend: soms veel sneller, soms trager. Daarom standaard uit.
   * @returns {string} SPARQL-querytekst
   */
  function buildBoxQuery(bbox, options) {
    options = options || {};
    const languages = resolveLanguages(options);
    const limit = options.limit || DEFAULT_LIMIT;
    const instanceOf = options.instanceOf;
    const hasProperty = options.hasProperty;

    let typeClause = '';
    let propertyValueSelect = '';
    if (Array.isArray(instanceOf) && instanceOf.length > 0) {
      // Dubbele QID's weglaten (twee categorieën kunnen dezelfde QID delen).
      const uniqueQids = Array.from(new Set(instanceOf));
      const values = uniqueQids.map((id) => 'wd:' + id).join(' ');
      typeClause =
        '?item wdt:P31/wdt:P279* ?type .\n  VALUES ?type { ' + values + ' }\n  ';
      // ?type meegeven, zodat elk resultaat weet via welke QID het gevonden
      // is (matchedTypes, zie parseSparqlResults()).
      propertyValueSelect = ' ?type';
    } else if (hasProperty) {
      typeClause = '?item wdt:' + hasProperty + ' ?propertyValue .\n  ';
      propertyValueSelect = ' ?propertyValue';
    }

    // Let op: wikibase:box verwacht cornerWest/cornerEast als "Point(lng lat)"
    // (WKT-volgorde is lng/lat, dus andersom dan de gebruikelijke lat/lng
    // volgorde in de rest van deze codebase — bewust hier lokaal gehouden
    // om verwarring elders te voorkomen).
    const hintClause = options.optimizerHint ? '  hint:Query hint:optimizer "None" .\n' : '';

    const articleVars = languages.map((l, i) => '?art' + i);
    const articleClauses = languages
      .map(
        (l, i) =>
          '  OPTIONAL { ?art' +
          i +
          ' schema:about ?item ; schema:isPartOf <https://' +
          l +
          '.wikipedia.org/> . }\n'
      )
      .join('');
    const requireClause = options.requireArticle
      ? '  FILTER(' + articleVars.map((v) => 'BOUND(' + v + ')').join(' || ') + ')\n'
      : '';
    // Naam (0.24.3, N4a): eerst de eerste taal (voorleestaal 1), dan de taal
    // van het land (options.landLanguage), dan 'mul', dan de overige talen.
    // Zo krijgt een Nederlandse kerk zonder Spaanse naam de Nederlandse naam
    // en niet de Engelse (die een Engelse stem onverstaanbaar uitsprak).
    const landTalen = resolveLandLanguages(options);
    const land = String(options.landLanguage || landTalen[0] || '').trim().toLowerCase();
    const landLabel = LANGUAGE_CODE_RE.test(land) ? [land] : [];
    // Naam per landtaal (0.24.5, T3a): los van de labelservice, die per
    // query maar één voorkeursvolgorde kent.
    const landVars = landTalen.map((l, i) => '?land' + i);
    const landClauses = landTalen
      .map(
        (l, i) =>
          '  OPTIONAL { ?item rdfs:label ?land' + i + ' . FILTER(LANG(?land' + i + ') = "' + l + '") }\n'
      )
      .join('');
    const labelLanguages = [];
    [languages[0]]
      .concat(landLabel, LABEL_EXTRA_LANGUAGES, languages.slice(1))
      .forEach((l) => {
        if (!labelLanguages.includes(l)) labelLanguages.push(l);
      });

    return (
      'SELECT ?item ?itemLabel ?itemDescription ?location ?sitelinks ' +
      articleVars.join(' ') +
      (landVars.length > 0 ? ' ' + landVars.join(' ') : '') +
      propertyValueSelect +
      ' WHERE {\n' +
      hintClause +
      '  SERVICE wikibase:box {\n' +
      '    ?item wdt:P625 ?location .\n' +
      '    bd:serviceParam wikibase:cornerWest "Point(' +
      bbox.minLng +
      ' ' +
      bbox.minLat +
      ')"^^geo:wktLiteral .\n' +
      '    bd:serviceParam wikibase:cornerEast "Point(' +
      bbox.maxLng +
      ' ' +
      bbox.maxLat +
      ')"^^geo:wktLiteral .\n' +
      '  }\n' +
      '  ' +
      typeClause +
      '?item wikibase:sitelinks ?sitelinks .\n' +
      articleClauses +
      landClauses +
      requireClause +
      '  SERVICE wikibase:label { bd:serviceParam wikibase:language "' +
      labelLanguages.join(',') +
      '". }\n' +
      '}\n' +
      'ORDER BY DESC(?sitelinks)\n' +
      'LIMIT ' +
      limit
    );
  }

  /**
   * Parseert een WKT "Point(lng lat)"-string naar {lat, lng}.
   */
  function parseWktPoint(wkt) {
    if (!wkt) return null;
    const m = /Point\(\s*([-0-9.]+)\s+([-0-9.]+)\s*\)/i.exec(wkt);
    if (!m) return null;
    return { lng: parseFloat(m[1]), lat: parseFloat(m[2]) };
  }

  /**
   * Zet een ruwe SPARQL-JSON-respons (results.bindings) om naar een
   * eenvoudige, voor WikiPoi bruikbare array van kandidaat-POI's.
   * Los van de fetch-aanroep gehouden zodat dit ook zonder netwerktoegang
   * te testen is (bijv. met een opgeslagen voorbeeldrespons).
   *
   * @param {object} sparqlJson - de gedecodeerde JSON-respons
   * @param {string[]} [languages] - de taallijst waarmee de query is
   *   gebouwd (resolveLanguages()); ?art0 hoort bij languages[0], enz.
   *   Zonder deze lijst wordt alleen het oude ?article-veld gelezen.
   * @returns {Array<{id:string,label:string,description:?string,lat:number,lng:number,wikipediaUrl:?string,articleLanguage:?string,sitelinks:number,propertyValue:?string,matchedTypes:?string[]}>}
   *   `wikipediaUrl` is het eerste gevonden artikel in voorkeursvolgorde,
   *   `articleLanguage` de taal daarvan (null zonder artikel).
   *   `labelLanguage` / `descriptionLanguage`: de taal waarin de
   *   labelservice naam en omschrijving leverde (uit 'xml:lang'), of null.
   *   Nodig om de omschrijving met de juiste stem voor te lezen.
   *   `articles` bevat ALLE gevonden artikelen als { taal: url }, zodat de
   *   app later zelf een andere keuze kan maken (bijv. met DeepL-sleutel
   *   liever het artikel in de lokale taal dan het Engelse).
   *   `propertyValue` is alleen aanwezig als de query met options.hasProperty
   *   is opgebouwd en de binding een waarde voor ?propertyValue bevat.
   *   `naamBron` is de naam zoals Wikidata hem gaf ({ label, labelLanguage }),
   *   `landLabels` ({ taal: naam }, alleen met landLanguages) de namen in de
   *   landtalen langs de route (0.24.5, T3a; zie kiesVoorLand()).
   *   `matchedTypes` is alleen aanwezig als de query met options.instanceOf
   *   is opgebouwd: de QID uit die lijst waarlangs dit item gevonden is.
   *   Eén item kan dan meerdere keren voorkomen (één keer per QID);
   *   dedupeById() voegt de matchedTypes van zulke dubbelen samen.
   */
  function parseSparqlResults(sparqlJson, languages, landLanguages) {
    const landTalen = Array.isArray(landLanguages) ? landLanguages : [];
    const bindings =
      (sparqlJson && sparqlJson.results && sparqlJson.results.bindings) || [];

    const results = [];
    for (const b of bindings) {
      const point =
        b.location && b.location.value ? parseWktPoint(b.location.value) : null;
      if (!point) continue; // zonder coördinaat kunnen we niks met dit item

      const itemUrl = b.item && b.item.value; // http://www.wikidata.org/entity/Q123
      const id = itemUrl ? itemUrl.substring(itemUrl.lastIndexOf('/') + 1) : null;

      const result = {
        id: id,
        label: b.itemLabel ? b.itemLabel.value : id || 'Onbekend',
        labelLanguage: (b.itemLabel && b.itemLabel['xml:lang']) || null,
        description: b.itemDescription ? b.itemDescription.value : null,
        descriptionLanguage: (b.itemDescription && b.itemDescription['xml:lang']) || null,
        lat: point.lat,
        lng: point.lng,
        wikipediaUrl: null,
        articleLanguage: null,
        sitelinks: b.sitelinks ? parseInt(b.sitelinks.value, 10) || 0 : 0,
        articles: {},
      };
      if (Array.isArray(languages)) {
        for (let i = 0; i < languages.length; i++) {
          const art = b['art' + i];
          if (art && art.value) {
            result.articles[languages[i]] = art.value;
            if (!result.wikipediaUrl) {
              result.wikipediaUrl = art.value;
              result.articleLanguage = languages[i];
            }
          }
        }
      }
      if (!result.wikipediaUrl && b.article && b.article.value) {
        // Oud formaat (één ?article): taal uit de URL halen.
        result.wikipediaUrl = b.article.value;
        const m = /^https?:\/\/([a-z0-9-]+)\.wikipedia\.org\//i.exec(b.article.value);
        result.articleLanguage = m ? m[1].toLowerCase() : null;
        if (result.articleLanguage) result.articles[result.articleLanguage] = result.wikipediaUrl;
      }
      // Naam zoals Wikidata hem gaf, vóór naamUitArtikel(): nodig om per POI
      // opnieuw te kiezen (kiesVoorLand(), 0.24.5).
      result.naamBron = { label: result.label, labelLanguage: result.labelLanguage };
      if (landTalen.length > 0) {
        result.landLabels = {};
        landTalen.forEach((l, i) => {
          const v = b['land' + i];
          if (v && v.value) result.landLabels[l] = v.value;
        });
      }
      naamUitArtikel(result, languages);
      if (b.propertyValue && b.propertyValue.value !== undefined) {
        result.propertyValue = b.propertyValue.value;
      }
      if (b.type && b.type.value) {
        const typeUrl = b.type.value; // http://www.wikidata.org/entity/Q16970
        result.matchedTypes = [typeUrl.substring(typeUrl.lastIndexOf('/') + 1)];
      }
      results.push(result);
    }
    return results;
  }

  /**
   * Naam uit de titel van het artikel (0.17.1, keuze 7A): is het artikel in
   * de eerste taal van de lijst (meestal de telefoontaal) en de Wikidata-naam
   * niet (Engels, Duits, 'mul', of helemaal geen naam), dan wordt de titel
   * van dat artikel de naam — zonder toevoeging tussen haakjes. Wikidata
   * heeft voor veel items geen naam in elke taal (Q2769348 "Keppel Castle"
   * heeft een nl-artikel "Kasteel Keppel", maar geen Nederlandse naam). De
   * oude naam blijft bewaard in `naamWikidata`. Is de taal van de naam
   * onbekend (geen xml:lang), dan blijft hij staan.
   *
   * Hoofdletters (0.17.3, keuze A1): verschillen naam en artikeltitel alleen
   * in hoofd-/kleine letters ("château de Bredevoort" ↔ "Château de
   * Bredevoort" — op de Franse Wikidata beginnen namen gewoonlijk met een
   * kleine letter), dan wordt de titel de naam, ook als de naam al in de
   * eerste taal is. Dat is geen andere naam, dus naamWikidata blijft leeg.
   * Sinds 0.17.4 ook als het artikel niet in de eerste taal is, mits naam
   * en artikel in dezelfde taal zijn ("église Sainte-Amélie …" bij nl → fr).
   *
   * Naam in de taal van het artikel (0.24.1, keuze N1a): is het artikel
   * níet in de eerste taal (voorleestaal 1) en is de Wikidata-naam ook niet
   * in de eerste taal, maar in een derde taal ('mul', Engels, …) of is er
   * geen naam, dan wordt de titel van het artikel de naam, in de taal van
   * het artikel. Zo worden naam en toelichting met dezelfde stem
   * voorgelezen (Spaans/Engels bij een Nederlandse kerk: "Hervormde kerk"
   * met de Nederlandse stem in plaats van de Engelse). Is de taal van de
   * naam onbekend, dan blijft hij staan.
   *
   * @param {object} result - één resultaat van parseSparqlResults (wordt aangepast)
   * @param {string[]} languages
   */
  function naamUitArtikel(result, languages) {
    const eerste = Array.isArray(languages) && languages.length > 0 ? languages[0] : null;
    if (!eerste || !result.articleLanguage || !result.wikipediaUrl) return;
    const labelTaal = String(result.labelLanguage || '').toLowerCase().split('-')[0];
    const inEersteTaal = result.articleLanguage === eerste;
    const zelfdeTaal = labelTaal === result.articleLanguage;
    const zonderNaam = !result.label || result.label === result.id;
    // N1a (0.24.1): artikel en naam allebei niet in de eerste taal, naam in
    // een andere (bekende) taal dan het artikel, of geen naam.
    const naarArtikelTaal =
      !inEersteTaal && !zelfdeTaal && (zonderNaam || (labelTaal !== '' && labelTaal !== eerste));
    // Verder buiten de eerste taal alleen de hoofdletterregel, en alleen bij
    // een naam in dezelfde taal als het artikel (0.17.4).
    if (!inEersteTaal && !zelfdeTaal && !naarArtikelTaal) return;
    const m = /\.wikipedia\.org\/wiki\/([^?#]+)/i.exec(result.wikipediaUrl);
    if (!m) return;
    let titel;
    try {
      titel = decodeURIComponent(m[1]);
    } catch (e) {
      titel = m[1];
    }
    titel = titel.replace(/_/g, ' ').trim();
    const naam = titel.replace(/\s*\([^)]*\)\s*$/, '').trim() || titel;
    if (!naam) return;
    if (!zonderNaam && naam.toLocaleLowerCase() === String(result.label).toLocaleLowerCase()) {
      // Alleen hoofdletters anders (A1): titel overnemen, geen andere naam.
      // Taal van de naam blijft, behalve bij N1a: dan die van het artikel.
      result.label = naam;
      if (naarArtikelTaal) result.labelLanguage = result.articleLanguage;
      return;
    }
    if (naarArtikelTaal) {
      if (!zonderNaam) result.naamWikidata = result.label;
      result.label = naam;
      result.labelLanguage = result.articleLanguage;
      return;
    }
    if (!inEersteTaal) return;
    if (!zonderNaam && (!labelTaal || labelTaal === eerste)) return;
    if (!zonderNaam) result.naamWikidata = result.label;
    result.label = naam;
    result.labelLanguage = eerste;
  }

  /**
   * Artikel en naam per POI opnieuw kiezen voor de taal van zijn eigen land
   * (0.24.5, T3a). `languages` is de volgorde voor déze POI (voorleestaal 1
   * → 2 → landtaal van de POI → en → fr → de):
   *   - artikel: het eerste uit `articles` in die volgorde (zonder treffer
   *     blijft het bestaande artikel staan);
   *   - naam: de naam van Wikidata (naamBron); is die niet in de eerste taal
   *     en is er een naam in de landtaal van de POI (landLabels), dan die
   *     (zelfde voorrang als N4a: taal 1 → landtaal → 'mul' → overige);
   *   - daarna naamUitArtikel() zoals bij het zoeken.
   * Geeft een nieuw object terug met `landTaal`; zonder naamBron (oude
   * resultaten) alleen het artikel en de landtaal.
   *
   * @param {object} result - één resultaat van parseSparqlResults
   * @param {string[]} languages - volgorde voor deze POI
   * @param {?string} landTaal - bijv. 'de', of null
   * @returns {object}
   */
  function kiesVoorLand(result, languages, landTaal) {
    const r = Object.assign({}, result, { landTaal: landTaal || null });
    const talen = resolveLanguages({ languages: languages });
    const artikelen = r.articles || {};
    const taalArtikel = talen.find((l) => artikelen[l]);
    if (taalArtikel) {
      r.wikipediaUrl = artikelen[taalArtikel];
      r.articleLanguage = taalArtikel;
    }
    if (!r.naamBron) return r;
    delete r.naamWikidata;
    r.label = r.naamBron.label;
    r.labelLanguage = r.naamBron.labelLanguage;
    const basisTaal = (c) => String(c || '').toLowerCase().split('-')[0];
    const landNaam = landTaal && r.landLabels ? r.landLabels[landTaal] : null;
    if (landNaam && basisTaal(r.labelLanguage) !== talen[0]) {
      r.label = landNaam;
      r.labelLanguage = landTaal;
    }
    naamUitArtikel(r, talen);
    return r;
  }

  /**
   * Verwijdert duplicaten op basis van Wikidata-id (kan voorkomen als
   * meerdere zoekopdrachten samengevoegd worden, bijv. bij een lange route
   * die in meerdere bbox-stukken wordt opgedeeld, of als één item via
   * meerdere QID's uit options.instanceOf gevonden is). Het eerste item
   * blijft; hebben de dubbelen `matchedTypes`, dan worden die samengevoegd
   * in het behouden item (zonder dubbele QID's).
   */
  function dedupeById(items) {
    const keptById = new Map();
    const out = [];
    for (const it of items) {
      if (!it.id) continue;
      const kept = keptById.get(it.id);
      if (!kept) {
        const copy = Object.assign({}, it);
        if (Array.isArray(it.matchedTypes)) copy.matchedTypes = it.matchedTypes.slice();
        keptById.set(it.id, copy);
        out.push(copy);
        continue;
      }
      if (Array.isArray(it.matchedTypes)) {
        if (!Array.isArray(kept.matchedTypes)) kept.matchedTypes = [];
        for (const t of it.matchedTypes) {
          if (!kept.matchedTypes.includes(t)) kept.matchedTypes.push(t);
        }
      }
    }
    return out;
  }

  /**
   * Haversine-afstand in meters tussen twee {lat,lng}-punten. Lokaal
   * gehouden zodat deze module geen afhankelijkheid van route-buffer.js of
   * osm-fallback.js krijgt.
   */
  function haversineMeters(a, b) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const h =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  }

  function hasCoords(it) {
    return it && typeof it.lat === 'number' && typeof it.lng === 'number';
  }

  /**
   * Voegt Wikidata-items samen die (vrijwel) op dezelfde plek liggen maar
   * verschillende QID's hebben — bijv. één gebouw met een item voor het
   * gebouw zelf én een item voor een latere functie. Praktijkgeval
   * Zutphen: "Broederenkerk" en "Waalse kerk" zijn hetzelfde pand, met
   * exact dezelfde coördinaat. Zonder samenvoegen zou EuroPoi op die plek
   * twee keer aankondigen.
   *
   * Drempel standaard 10m: krap genoeg om echt verschillende objecten
   * vlak naast elkaar (kerk + beeld ervoor) apart te laten, ruim genoeg
   * voor kleine coördinaatverschillen tussen twee items van één gebouw.
   *
   * Welke blijft: het item met een Wikipedia-koppeling (levert straks de
   * samenvatting); hebben ze die allebei, dan het item waarvan het artikel
   * het hoogst in options.languages staat (0.17.0: liever het Nederlandse
   * artikel dan het Engelse); bij gelijke stand of zonder koppeling het
   * eerst gevonden item. Het behouden item houdt zijn plek in de lijst.
   * Met mergeLabels (standaard aan) komt de naam van de afgevallen
   * item(s) tussen haakjes achter de naam, bijv. "Broederenkerk (Waalse
   * kerk)"; `mergedFrom` bewaart id + naam van de afgevallen items.
   * Items zonder coördinaten worden ongemoeid doorgegeven.
   *
   * @param {Array} items
   * @param {{thresholdMeters?:number, mergeLabels?:boolean, languages?:string[]}} [options]
   * @returns {Array}
   */
  function dedupeByProximity(items, options) {
    const opts = options || {};
    const threshold =
      typeof opts.thresholdMeters === 'number' ? opts.thresholdMeters : 10;
    const mergeLabels = opts.mergeLabels !== false;
    const languages = Array.isArray(opts.languages) ? opts.languages : [];
    // Lager = beter: zonder artikel het slechtst; met artikel de plek van de
    // artikeltaal in de taallijst (onbekende taal of geen lijst: gelijk).
    const rank = (it) => {
      if (!it.wikipediaUrl) return Infinity;
      const i = languages.indexOf(it.articleLanguage);
      return i >= 0 ? i : languages.length;
    };

    // Clusters: { kept, others: [] } in volgorde van eerste voorkomen.
    const clusters = [];
    const passthrough = []; // {index, item} voor items zonder coördinaten
    (items || []).forEach((it, index) => {
      if (!hasCoords(it)) {
        passthrough.push({ index: index, item: it });
        return;
      }
      const cluster = clusters.find(
        (c) => haversineMeters(c.kept, it) <= threshold
      );
      if (!cluster) {
        clusters.push({ index: index, kept: it, others: [] });
        return;
      }
      if (rank(it) < rank(cluster.kept)) {
        cluster.others.push(cluster.kept);
        cluster.kept = it;
      } else {
        cluster.others.push(it);
      }
    });

    const merged = clusters.map((c) => {
      if (c.others.length === 0) return { index: c.index, item: c.kept };
      const item = Object.assign({}, c.kept, {
        mergedFrom: c.others.map((o) => ({ id: o.id, label: o.label })),
      });
      if (mergeLabels) {
        const base = String(c.kept.label || '').trim();
        const extra = [];
        c.others.forEach((o) => {
          const l = String(o.label || '').trim();
          if (
            l &&
            l.toLowerCase() !== base.toLowerCase() &&
            !extra.some((e) => e.toLowerCase() === l.toLowerCase())
          ) {
            extra.push(l);
          }
        });
        if (extra.length > 0) item.label = base + ' (' + extra.join(', ') + ')';
      }
      return { index: c.index, item: item };
    });

    return merged
      .concat(passthrough)
      .sort((a, b) => a.index - b.index)
      .map((x) => x.item);
  }

  // Straal (km) rond het beginpunt van de route waarbinnen de taal van het
  // land wordt bepaald (0.17.0).
  const LAND_TAAL_RADIUS_KM = 5;
  const LAND_TAAL_TIMEOUT_MS = 20000;
  // Officiële talen van een land die geen Wikipedia-taal zijn of niet
  // bruikbaar (gebarentalen e.d. hebben meestal geen P424; dit is een
  // vangnet).
  const LAND_TAAL_NEGEREN = ['mul', 'und', 'zxx', 'sgn'];

  /**
   * SPARQL-query voor de taal van het land rond een punt (0.17.0): voor alle
   * items binnen LAND_TAAL_RADIUS_KM de Wikimedia-taalcode (P424) van de
   * officiële talen (P37) van hun land (P17) — rijen met ?bron "land" — en
   * de taal van hun eigen naam (P1705) — rijen met ?bron "eigen". Die laatste
   * beslist in meertalige landen (België, Zwitserland), zie kiesLandTaal().
   *
   * @param {{lat:number,lng:number}} punt
   * @returns {string}
   */
  function buildLandTaalQuery(punt) {
    const lat = Number(punt && punt.lat);
    const lng = Number(punt && punt.lng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      throw new Error('Ongeldig punt voor de taal van het land.');
    }
    return (
      'SELECT ?bron ?code WHERE {\n' +
      '  SERVICE wikibase:around {\n' +
      '    ?place wdt:P625 ?loc .\n' +
      '    bd:serviceParam wikibase:center "Point(' + lng + ' ' + lat + ')"^^geo:wktLiteral .\n' +
      '    bd:serviceParam wikibase:radius "' + LAND_TAAL_RADIUS_KM + '" .\n' +
      '  }\n' +
      '  {\n' +
      '    ?place wdt:P17 ?land . ?land wdt:P37 ?taal . ?taal wdt:P424 ?code .\n' +
      '    BIND("land" AS ?bron)\n' +
      '  } UNION {\n' +
      '    ?place wdt:P1705 ?eigenNaam .\n' +
      '    BIND(LANG(?eigenNaam) AS ?code)\n' +
      '    BIND("eigen" AS ?bron)\n' +
      '  }\n' +
      '}\n' +
      'LIMIT 2000'
    );
  }

  /**
   * Kiest uit de rijen van buildLandTaalQuery() de taal van het land:
   * alleen officiële talen van een land ("land") komen in aanmerking; per
   * taal telt elk voorkomen als "land" én als "eigen" (eigen naam van een
   * plaats) één punt. Zo wint bij een grens het land met de meeste items,
   * en in een meertalig land de taal van de plaatsnamen. Gelijke stand: de
   * eerst gevonden taal.
   *
   * @param {Array<{bron:string, code:string}>|object} rijen - of de ruwe SPARQL-JSON
   * @returns {string|null} basistaal, bijv. 'nl' of 'fr'; null als onbekend
   */
  function kiesLandTaal(rijen) {
    let lijst = rijen;
    if (rijen && rijen.results && Array.isArray(rijen.results.bindings)) {
      lijst = rijen.results.bindings.map((b) => ({
        bron: b.bron ? b.bron.value : '',
        code: b.code ? b.code.value : '',
      }));
    }
    if (!Array.isArray(lijst)) return null;
    const basis = (c) =>
      String(c || '').trim().toLowerCase().replace(/_/g, '-').split('-')[0];
    const ok = (c) => /^[a-z]{2,3}$/.test(c) && !LAND_TAAL_NEGEREN.includes(c);
    const punten = new Map(); // code → punten, in volgorde van eerste voorkomen
    const officieel = new Set();
    for (const r of lijst) {
      const c = basis(r && r.code);
      if (!ok(c)) continue;
      if (r.bron === 'land') officieel.add(c);
      punten.set(c, (punten.get(c) || 0) + 1);
    }
    let beste = null;
    let besteScore = 0;
    for (const [c, n] of punten) {
      if (!officieel.has(c)) continue;
      if (n > besteScore) {
        beste = c;
        besteScore = n;
      }
    }
    return beste;
  }

  /**
   * Haalt de taal van het land rond een punt op (één verzoek, zonder
   * herhaling: dit is een gemak, geen voorwaarde). Gooit bij een fout.
   *
   * @param {{lat:number,lng:number}} punt
   * @param {{timeoutMs?:number}} [options]
   * @returns {Promise<string|null>}
   */
  async function fetchLandTaal(punt, options) {
    options = options || {};
    const url =
      WIKIDATA_SPARQL_ENDPOINT +
      '?format=json&query=' +
      encodeURIComponent(buildLandTaalQuery(punt));
    const data = await performSingleRequest(
      url,
      { Accept: 'application/sparql-results+json' },
      options.timeoutMs || LAND_TAAL_TIMEOUT_MS
    );
    return kiesLandTaal(data);
  }

  /**
   * Eén enkele poging om de bounding-box-query uit te voeren — zonder
   * herhaling. Los gehouden van searchWikidataBox() zodat de
   * herhalingslogica daar overzichtelijk blijft.
   */
  async function performSingleRequest(url, headers, timeoutMs) {
    const hasAbortController = typeof AbortController !== 'undefined';
    const controller = hasAbortController ? new AbortController() : null;
    let timeoutId = null;
    if (controller) {
      timeoutId = setTimeout(() => controller.abort(), timeoutMs);
    }

    let response;
    try {
      response = await fetch(url, {
        headers: metApiUserAgent(Object.assign({}, headers)),
        signal: controller ? controller.signal : undefined,
      });
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }

    if (!response.ok) {
      const err = new Error(
        'Wikidata-query mislukt: HTTP ' + response.status + ' ' + response.statusText
      );
      err.status = response.status;
      err.retryable = RETRYABLE_HTTP_STATUS.includes(response.status);
      throw err;
    }

    return response.json();
  }

  /**
   * Bepaalt of een mislukte poging opnieuw geprobeerd mag worden:
   * timeout (AbortError), HTTP 429/5xx (err.retryable) of een verbroken
   * verbinding (TypeError uit fetch, bijv. "fetch failed" of "terminated").
   */
  function isRetryableError(err) {
    if (!err) return false;
    if (err.name === 'AbortError') return true;
    if (err.retryable === true) return true;
    if (err.name === 'TypeError') return true;
    if (err.name === 'SyntaxError') return true; // afgebroken/onvolledige JSON-respons
    return false;
  }

  /**
   * Voert de bounding-box-zoekopdracht daadwerkelijk uit tegen de publieke
   * Wikidata Query Service. Bij een timeout, HTTP 429/5xx of een verbroken
   * verbinding (de service is soms incidenteel traag of overbelast) wordt de
   * aanvraag automatisch herhaald voordat de fout wordt doorgegeven — de
   * aanroeper hoeft dus niet zelf handmatig opnieuw te proberen.
   *
   * @param {{minLat:number,maxLat:number,minLng:number,maxLng:number}} bbox
   * @param {object} [options] - zie buildBoxQuery(); plus:
   * @param {number} [options.timeoutMs=40000]
   * @param {number} [options.maxRetries=2] - aantal automatische herhalingen
   *   bij een timeout, HTTP 429/5xx of verbroken verbinding
   * @param {string} [options.userAgent] - alleen relevant bij server-side gebruik
   * @returns {Promise<Array>} kandidaat-POI's, zie parseSparqlResults()
   */
  async function searchWikidataBox(bbox, options) {
    options = options || {};
    const languages = resolveLanguages(options);
    const query = buildBoxQuery(bbox, options);
    const url =
      WIKIDATA_SPARQL_ENDPOINT + '?format=json&query=' + encodeURIComponent(query);

    const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
    const maxRetries =
      options.maxRetries !== undefined ? options.maxRetries : DEFAULT_MAX_RETRIES;

    const headers = { Accept: 'application/sparql-results+json' };
    if (options.userAgent) {
      headers['User-Agent'] = options.userAgent; // werkt alleen server-side; browsers negeren dit
    }

    let lastError;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const data = await performSingleRequest(url, headers, timeoutMs);
        // Eén Wikidata-item kan meerdere keren in de ruwe SPARQL-respons
        // voorkomen — bijv. als het via meerdere routes in de klasse-
        // hiërarchie aan het instanceOf-filter voldoet. Dedupliceren
        // voorkomt dat de aanroeper (en uiteindelijk de CSV) hetzelfde
        // punt dubbel krijgt.
        return dedupeById(parseSparqlResults(data, languages, resolveLandLanguages(options)));
      } catch (err) {
        lastError = err;
        const hasRetriesLeft = attempt < maxRetries;
        if (!isRetryableError(err) || !hasRetriesLeft) {
          throw err;
        }
        // Korte, oplopende pauze vóór de volgende poging — geeft een
        // tijdelijk drukke periode bij Wikidata de kans om te zakken,
        // in plaats van meteen weer tegen dezelfde traagheid aan te lopen.
        await new Promise((resolve) => setTimeout(resolve, RETRY_BACKOFF_MS * (attempt + 1)));
      }
    }
    throw lastError;
  }

  return {
    resolveLanguages,
    buildBoxQuery,
    parseWktPoint,
    parseSparqlResults,
    naamUitArtikel,
    resolveLandLanguages,
    kiesVoorLand,
    dedupeById,
    dedupeByProximity,
    searchWikidataBox,
    buildLandTaalQuery,
    kiesLandTaal,
    fetchLandTaal,
  };
});
