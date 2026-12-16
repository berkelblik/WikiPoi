/**
 * route-blokken.js
 *
 * Lange routes in stukken zoeken (0.34.0-beta, Q1c/Q3a). Aanleiding: de
 * route Arnhem–Praag (1.096 km) gaf geen enkele POI. WikiPoi vroeg Wikidata
 * om alles in één rechthoek om de hele route (± 600 × 240 km); die vraag
 * duurde langer dan 40 s en werd afgebroken. Ook een etappe van 100 km
 * lukte niet, stukken van 30 km wel (proef 16 dec 2026).
 *
 * Werkwijze:
 * 1. verdeelRoute: een route tot en met 150 km (EEN_VRAAG_TOT_M, Q6a: Peter
 *    fietst vaak ± 80 km; proef 16 dec: 80 km 12–13 s, 150 km 15–32 s) blijft
 *    één stuk, dus één vraag zoals vroeger. Een langere route gaat in
 *    stukken van ± 25 km (BLOK_M).
 * 2. zoekInBlokken: per stuk één vraag (via een functie van de aanroeper),
 *    na elkaar, met een korte pauze (Wikidata geeft per gebruiker beperkt
 *    rekentijd per minuut).
 *    - Time-out: het stuk wordt in tweeën gesplitst en opnieuw gevraagd,
 *      tot stukken van ± 6 km (MIN_BLOK_M). Kleiner kan niet: dan nog twee
 *      keer opnieuw na een pauze.
 *    - Te druk / geen verbinding: na een pauze opnieuw (HERHAAL_PAUZES_MS).
 *    - Blijft het mislukken: dit stuk komt in de lijst "mislukt", de rest
 *      gaat door.
 *    Met een geheugen (Map) worden gelukte stukken en gesplitste stukken
 *    onthouden: "Opnieuw proberen" vraagt dan alleen de mislukte stukken.
 *
 * Werkt zowel als CommonJS-module (Node, voor de test) als los <script> in
 * de browser (window.WikiPoiRouteBlokken).
 */

(function (root, factory) {
  // Beide toewijzingen onvoorwaardelijk, zie wikipedia-summary.js.
  var mod = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
  if (typeof window !== 'undefined') {
    window.WikiPoiRouteBlokken = mod;
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const BLOK_M = 25000;
  const MIN_BLOK_M = 6000;
  const EEN_VRAAG_TOT_M = 150000;
  const PAUZE_MS = 1000;
  const HERHAAL_PAUZES_MS = [5000, 15000];
  const AARDE_M = 6371000;

  function afstand(a, b) {
    const r = Math.PI / 180;
    const dLat = (b.lat - a.lat) * r;
    const dLng = (b.lng - a.lng) * r;
    const h =
      Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
    return 2 * AARDE_M * Math.asin(Math.min(1, Math.sqrt(h)));
  }

  /** Afstand langs de route tot elk punt (m), als lijst. */
  function cumulatief(points) {
    const uit = [0];
    for (let i = 1; i < points.length; i++) uit.push(uit[i - 1] + afstand(points[i - 1], points[i]));
    return uit;
  }

  /** Lengte van de route in meters. */
  function routeLengte(points) {
    if (!Array.isArray(points) || points.length < 2) return 0;
    const c = cumulatief(points);
    return c[c.length - 1];
  }

  /**
   * Stukken van ± blokM langs de route. Elk stuk: { van, tot } (indexen in
   * points, tot inclusief) en { vanM, totM } (afstand langs de route).
   * Opeenvolgende stukken delen hun grenspunt, zodat er geen gat valt.
   * Een route tot en met eenVraagTotM (standaard 150 km; 0 = geen grens)
   * blijft één stuk, net als een route korter dan ± 1,5 × blokM.
   */
  function verdeelRoute(points, blokM, eenVraagTotM) {
    blokM = blokM || BLOK_M;
    const grens = eenVraagTotM !== undefined ? eenVraagTotM : EEN_VRAAG_TOT_M;
    if (!Array.isArray(points) || points.length === 0) return [];
    const c = cumulatief(points);
    const totaal = c[c.length - 1];
    const aantal = totaal <= grens ? 1 : Math.max(1, Math.round(totaal / blokM));
    if (aantal === 1 || points.length < 3) {
      return [{ van: 0, tot: points.length - 1, vanM: 0, totM: totaal }];
    }
    const doel = totaal / aantal;
    const stukken = [];
    let van = 0;
    for (let k = 1; k < aantal; k++) {
      let tot = van + 1;
      while (tot < points.length - 1 && c[tot] < k * doel) tot++;
      if (tot >= points.length - 1) break;
      stukken.push({ van, tot, vanM: c[van], totM: c[tot] });
      van = tot;
    }
    stukken.push({ van, tot: points.length - 1, vanM: c[van], totM: totaal });
    return stukken;
  }

  /**
   * Een stuk in twee helften (op afstand), of null als een helft korter
   * zou worden dan minM of er te weinig punten zijn.
   */
  function splitsBlok(points, blok, minM) {
    minM = minM || MIN_BLOK_M;
    if (blok.totM - blok.vanM < 2 * minM * 0.95) return null;
    if (blok.tot - blok.van < 2) return null;
    const midden = (blok.vanM + blok.totM) / 2;
    let m = blok.van + 1;
    let pos = blok.vanM;
    while (m < blok.tot - 1) {
      pos += afstand(points[m - 1], points[m]);
      if (pos >= midden) break;
      m++;
    }
    let mM = blok.vanM;
    for (let i = blok.van + 1; i <= m; i++) mM += afstand(points[i - 1], points[i]);
    return [
      { van: blok.van, tot: m, vanM: blok.vanM, totM: mM },
      { van: m, tot: blok.tot, vanM: mM, totM: blok.totM },
    ];
  }

  /** Time-out (zelf afgebroken, of de server gaf het op): splitsen helpt. */
  function isTijdOp(err) {
    if (!err) return false;
    if (err.name === 'AbortError' || err.timeout === true) return true;
    return err.status === 500 || err.status === 504;
  }

  /** Tijdelijk: te druk of geen verbinding. Na een pauze opnieuw. */
  function isTijdelijk(err) {
    if (!err) return false;
    if (isTijdOp(err) || err.retryable === true) return true;
    if (err.status === 429 || err.status === 502 || err.status === 503) return true;
    return err.name === 'TypeError' || err.name === 'SyntaxError';
  }

  function standaardWacht(ms) {
    return new Promise((klaar) => setTimeout(klaar, ms));
  }

  /**
   * Zoekt stuk voor stuk.
   * @param {object} o
   * @param {Array<{lat:number,lng:number}>} o.points - de hele route
   * @param {Array} [o.blokken] - standaard verdeelRoute(points, o.blokM, o.eenVraagTotM)
   * @param {(punten:Array, blok:object) => Promise<Array>} o.zoek - één vraag
   * @param {(stand:{stuk:number, stukken:number}) => void} [o.voortgang]
   * @param {Map} [o.geheugen] - gelukte en gesplitste stukken (sleutel per stuk)
   * @param {string} [o.sleutel] - voorvoegsel voor het geheugen (bron + vraag)
   * @param {(ms:number) => Promise} [o.wacht]
   * @returns {Promise<{items:Array, stukken:number, gelukt:number, gesplitst:number,
   *   mislukt:Array<{van,tot,vanM,totM,fout}>, laatsteFout:any}>}
   */
  async function zoekInBlokken(o) {
    const points = o.points;
    const wacht = o.wacht || standaardWacht;
    const pauzeMs = o.pauzeMs !== undefined ? o.pauzeMs : PAUZE_MS;
    const herhaal = o.herhaalPauzesMs || HERHAAL_PAUZES_MS;
    const minM = o.minBlokM || MIN_BLOK_M;
    const geheugen = o.geheugen || null;
    const voorvoegsel = (o.sleutel || '') + '|';
    const sleutelVan = (b) => voorvoegsel + b.van + '-' + b.tot;
    const rij = (o.blokken || verdeelRoute(points, o.blokM, o.eenVraagTotM)).map((b) => ({ ...b, pogingen: 0 }));

    let stukken = rij.length;
    let klaar = 0;
    let gesplitst = 0;
    let gevraagd = 0;
    let laatsteFout = null;
    const items = [];
    const mislukt = [];
    const splits = (blok) => {
      const helften = splitsBlok(points, blok, minM);
      if (!helften) return false;
      rij.unshift(...helften.map((h) => ({ ...h, pogingen: 0 })));
      stukken += 1;
      gesplitst += 1;
      return true;
    };

    while (rij.length > 0) {
      const blok = rij.shift();
      if (o.voortgang) o.voortgang({ stuk: klaar + 1, stukken });
      const k = sleutelVan(blok);
      const bewaard = geheugen ? geheugen.get(k) : undefined;
      if (bewaard && bewaard.gesplitst && splits(blok)) continue;
      if (bewaard && bewaard.items) {
        items.push(...bewaard.items);
        klaar += 1;
        continue;
      }
      // Korte pauze tussen twee vragen; niet na een herhaalpauze (die is al langer).
      if (gevraagd > 0 && pauzeMs > 0 && !blok.naPauze) await wacht(pauzeMs);
      blok.naPauze = false;
      gevraagd += 1;
      try {
        const gevonden = await o.zoek(points.slice(blok.van, blok.tot + 1), blok);
        if (geheugen) geheugen.set(k, { items: gevonden });
        items.push(...gevonden);
        klaar += 1;
      } catch (err) {
        laatsteFout = err;
        if (isTijdOp(err) && splits(blok)) {
          if (geheugen) geheugen.set(k, { gesplitst: true });
          continue;
        }
        if (isTijdelijk(err) && blok.pogingen < herhaal.length) {
          await wacht(herhaal[blok.pogingen]);
          blok.pogingen += 1;
          blok.naPauze = true;
          rij.unshift(blok);
          continue;
        }
        mislukt.push({ van: blok.van, tot: blok.tot, vanM: blok.vanM, totM: blok.totM, fout: err });
        klaar += 1;
      }
    }
    return { items, stukken, gelukt: stukken - mislukt.length, gesplitst, mislukt, laatsteFout };
  }

  return {
    BLOK_M,
    MIN_BLOK_M,
    EEN_VRAAG_TOT_M,
    routeLengte,
    verdeelRoute,
    splitsBlok,
    isTijdOp,
    isTijdelijk,
    zoekInBlokken,
  };
});
