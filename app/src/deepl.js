/**
 * deepl.js
 *
 * Vertalen met DeepL (0.24.6, taalrollen D1–D5, keuzes V1a–V9a). Los van
 * React en van Capacitor, zodat het zonder netwerk te testen is
 * (test-deepl.js): het netwerk (`http`) en de opslag worden meegegeven. In
 * de app doet deeplHttp.js de verzoeken via CapacitorHttp (DeepL staat
 * geen verzoeken uit een browser toe; in de webversie dus geen DeepL, V4a).
 *
 * - Sleutel (D1a, V5a): los van de andere instellingen bewaard
 *   (DEEPL_SLEUTEL), zodat hij nooit in logboek, export of "Logboek delen"
 *   belandt. Alleen na een geslaagde controle (/v2/usage) geldt hij als
 *   geldig (V6a).
 * - Welk artikel (D2a, V1a): het artikel in de landtaal van de POI, als die
 *   taal niet voorleestaal 1 is (kiesDeeplArtikel). Anders het gewone
 *   artikel; staat dat niet in voorleestaal 1, dan wordt het ook vertaald.
 * - Wat (V2a): alleen de samenvatting uit Wikipedia (extractShort), nooit
 *   de naam (N6a) en niet de zin uit Wikidata.
 * - Opslag (D3a, V3a): elke vertaling per tekst en doeltaal in localStorage
 *   (DEEPL_CACHE); bij ruimtegebrek gaan de oudste eruit.
 * - Fouten (D4a): sleutel geweigerd, tegoed op, geen verbinding, te druk,
 *   taal niet ondersteund → geen vertaling (T4a) en één melding.
 */

export const DEEPL_SLEUTEL = 'wikipoi.deepl'
export const DEEPL_CACHE = 'wikipoi.deeplCache'
// Hoogstens zoveel tekens aan vertalingen bewaren (±1,6 MB in localStorage).
export const CACHE_MAX_TEKENS = 800000
// DeepL: hoogstens 50 teksten per verzoek (V9a).
export const PER_VERZOEK = 50

// Talen die DeepL kent, als Wikipedia-code (V9a). 'no' (Noorse Wikipedia)
// is bij DeepL 'NB'. Niet in de lijst (o.a. fy, lb, eu, ga, ca, hr): geen
// vertaling.
// prettier-ignore
export const DEEPL_TALEN = [
  'ar', 'bg', 'cs', 'da', 'de', 'el', 'en', 'es', 'et', 'fi', 'fr', 'he', 'hu', 'id', 'it', 'ja', 'ko',
  'lt', 'lv', 'nl', 'no', 'pl', 'pt', 'ro', 'ru', 'sk', 'sl', 'sv', 'th', 'tr', 'uk', 'vi', 'zh',
]

/** Basistaal: 'de-AT' → 'de'. */
export function basisTaal(code) {
  return String(code || '')
    .trim()
    .toLowerCase()
    .replace(/_/g, '-')
    .split('-')[0]
}

/**
 * DeepL-code voor een taal, of null als DeepL die niet kent.
 * Doeltaal: Engels als Brits Engels, Portugees van Portugal (V9a).
 * @param {string} taal
 * @param {'bron'|'doel'} rol
 */
export function deeplCode(taal, rol) {
  const b = basisTaal(taal)
  if (!DEEPL_TALEN.includes(b)) return null
  if (b === 'no') return 'NB'
  if (rol === 'doel') {
    if (b === 'en') return 'EN-GB'
    if (b === 'pt') return 'PT-PT'
    if (b === 'zh') return 'ZH-HANS'
  }
  return b.toUpperCase()
}

/** Adres van de API: een sleutel van DeepL API Free eindigt op ":fx". */
export function apiBasis(sleutel) {
  return /:fx$/.test(String(sleutel || '').trim()) ? 'https://api-free.deepl.com' : 'https://api.deepl.com'
}

function standaardOpslag() {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null
  } catch {
    return null
  }
}

/**
 * Bewaarde sleutel en controle: { sleutel, geldig, gebruikt, limiet, fout, uit }.
 * Zonder sleutel: { sleutel: '', geldig: false }. `uit` (0.26.1, D6a): DeepL
 * tijdelijk uitgeschakeld, de sleutel blijft bewaard.
 */
export function leesDeepl(opslag = standaardOpslag()) {
  const leeg = { sleutel: '', geldig: false, gebruikt: null, limiet: null, fout: null, uit: false }
  try {
    const r = JSON.parse((opslag && opslag.getItem(DEEPL_SLEUTEL)) || 'null')
    if (!r || typeof r.sleutel !== 'string' || !r.sleutel.trim()) return leeg
    return {
      sleutel: r.sleutel.trim(),
      geldig: r.geldig === true,
      gebruikt: Number.isFinite(r.gebruikt) ? r.gebruikt : null,
      limiet: Number.isFinite(r.limiet) ? r.limiet : null,
      fout: typeof r.fout === 'string' ? r.fout : null,
      uit: r.uit === true,
    }
  } catch {
    return leeg
  }
}

/** Wordt er vertaald? Alleen met een geldige sleutel die niet is uitgeschakeld (D6a). */
export function deeplActief(d) {
  return !!(d && d.sleutel && d.geldig && !d.uit)
}

/**
 * Stand van DeepL voor het logboek (0.26.1, D7a; Nederlands, nooit de sleutel):
 * "DeepL: aan", "DeepL: uit (sleutel bewaard)", "DeepL: sleutel niet geldig" of
 * "DeepL: geen sleutel".
 */
export function deeplStandTekst(d) {
  if (!d || !d.sleutel) return 'DeepL: geen sleutel'
  if (d.uit) return 'DeepL: uit (sleutel bewaard)'
  if (!d.geldig) return 'DeepL: sleutel niet geldig'
  return 'DeepL: aan'
}

export function bewaarDeepl(waarde, opslag = standaardOpslag()) {
  try {
    if (opslag) opslag.setItem(DEEPL_SLEUTEL, JSON.stringify(waarde))
  } catch {
    // Opslag vol of geblokkeerd: dan geldt de sleutel alleen deze sessie niet.
  }
}

export function wisDeepl(opslag = standaardOpslag()) {
  try {
    if (opslag) opslag.removeItem(DEEPL_SLEUTEL)
  } catch {
    // niets
  }
}

/**
 * Soort fout bij een HTTP-status van DeepL (D4a): 'sleutel' (401/403),
 * 'tegoed' (456), 'druk' (429, 5xx), anders 'onbekend'.
 */
export function foutSoort(status) {
  if (status === 401 || status === 403) return 'sleutel'
  if (status === 456) return 'tegoed'
  if (status === 429 || (status >= 500 && status < 600)) return 'druk'
  return 'onbekend'
}

function kop(sleutel) {
  return { Authorization: 'DeepL-Auth-Key ' + String(sleutel).trim() }
}

function alsObject(data) {
  if (typeof data !== 'string') return data || {}
  try {
    return JSON.parse(data)
  } catch {
    return {}
  }
}

/**
 * Sleutel controleren (D1a, V6a) via /v2/usage.
 * @param {string} sleutel
 * @param {function({url,method,headers,body}):Promise<{status:number,data:*}>} http
 * @returns {Promise<{geldig:boolean, gebruikt?:number, limiet?:number, fout?:string}>}
 */
export async function controleerSleutel(sleutel, http) {
  if (!String(sleutel || '').trim()) return { geldig: false, fout: 'sleutel' }
  let r
  try {
    r = await http({ url: apiBasis(sleutel) + '/v2/usage', method: 'GET', headers: kop(sleutel) })
  } catch {
    return { geldig: false, fout: 'netwerk' }
  }
  if (!r || r.status !== 200) return { geldig: false, fout: foutSoort(r && r.status) }
  const d = alsObject(r.data)
  return {
    geldig: true,
    gebruikt: Number(d.character_count) || 0,
    limiet: Number(d.character_limit) || 0,
  }
}

/** Fout met een soort ('sleutel', 'tegoed', 'druk', 'netwerk', 'onbekend'). */
function deeplFout(soort) {
  const e = new Error('DeepL: ' + soort)
  e.soort = soort
  return e
}

/**
 * Teksten vertalen, PER_VERZOEK per verzoek (V9a). Gooit een fout met
 * `.soort` als een verzoek mislukt.
 * @returns {Promise<string[]>} vertalingen in dezelfde volgorde
 */
export async function vertaalTeksten(teksten, bron, doel, sleutel, http) {
  const bronCode = deeplCode(bron, 'bron')
  const doelCode = deeplCode(doel, 'doel')
  if (!bronCode || !doelCode) throw deeplFout('taal')
  const uit = []
  for (let i = 0; i < teksten.length; i += PER_VERZOEK) {
    const deel = teksten.slice(i, i + PER_VERZOEK)
    let r
    try {
      r = await http({
        url: apiBasis(sleutel) + '/v2/translate',
        method: 'POST',
        headers: { ...kop(sleutel), 'Content-Type': 'application/json' },
        body: { text: deel, source_lang: bronCode, target_lang: doelCode },
      })
    } catch {
      throw deeplFout('netwerk')
    }
    if (!r || r.status !== 200) throw deeplFout(foutSoort(r && r.status))
    const lijst = alsObject(r.data).translations
    if (!Array.isArray(lijst) || lijst.length !== deel.length) throw deeplFout('onbekend')
    lijst.forEach((x) => uit.push(String((x && x.text) || '')))
  }
  return uit
}

// --- Opslag van vertalingen (D3a, V3a) ---------------------------------------

/** Korte vingerafdruk van een tekst (FNV-1a, 32 bits) + lengte. */
function vingerafdruk(tekst) {
  let h = 0x811c9dc5
  for (let i = 0; i < tekst.length; i++) {
    h ^= tekst.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h.toString(36) + '.' + tekst.length
}

/** Sleutel in de opslag: bron, doel en vingerafdruk van de tekst. */
export function cacheSleutel(tekst, bron, doel) {
  return basisTaal(bron) + '>' + basisTaal(doel) + ':' + vingerafdruk(String(tekst))
}

function leesCache(opslag) {
  try {
    const r = JSON.parse((opslag && opslag.getItem(DEEPL_CACHE)) || '{}')
    return r && typeof r === 'object' ? r : {}
  } catch {
    return {}
  }
}

function bewaarCache(cache, opslag) {
  // Oudste eerst weg zolang het te veel is (of de opslag vol is).
  const sleutels = Object.keys(cache).sort((a, b) => (cache[a].d || 0) - (cache[b].d || 0))
  let totaal = sleutels.reduce((s, k) => s + String(cache[k].t || '').length, 0)
  while (sleutels.length > 0 && totaal > CACHE_MAX_TEKENS) {
    const k = sleutels.shift()
    totaal -= String(cache[k].t || '').length
    delete cache[k]
  }
  for (;;) {
    try {
      if (opslag) opslag.setItem(DEEPL_CACHE, JSON.stringify(cache))
      return
    } catch {
      if (sleutels.length === 0) return
      delete cache[sleutels.shift()]
    }
  }
}

/** Bewaarde vertaling, of null. */
export function uitCache(tekst, bron, doel, opslag = standaardOpslag()) {
  const r = leesCache(opslag)[cacheSleutel(tekst, bron, doel)]
  return r && typeof r.t === 'string' ? r.t : null
}

// --- Welk artikel en welke samenvattingen (V1a, V2a) ------------------------

/**
 * Artikel uit het land (D2a, V1a): het artikel in de landtaal van de POI,
 * als die taal niet voorleestaal 1 is en DeepL hem kent. Anders null (dan
 * de gewone keuze). Niet bij eigen POI's.
 * @returns {{url:string, taal:string}|null}
 */
export function kiesDeeplArtikel(poi, voorlees1) {
  if (!poi || poi.eigen) return null
  const land = basisTaal(poi.landTaal)
  if (!land || land === basisTaal(voorlees1) || !deeplCode(land, 'bron') || !deeplCode(voorlees1, 'doel')) {
    return null
  }
  const url = poi.articles && poi.articles[land]
  return url ? { url, taal: land } : null
}

/** Taal van een Wikipedia-URL ('https://de.wikipedia.org/…' → 'de'), of ''. */
export function taalVanUrl(url) {
  const m = /^https?:\/\/([a-z0-9-]+)\.wikipedia\.org\//i.exec(String(url || ''))
  return m ? basisTaal(m[1]) : ''
}

/**
 * Brontaal als deze samenvatting vertaald moet worden (V2a), anders ''.
 * Alleen een Wikipedia-samenvatting (niet de zin uit Wikidata), niet al
 * vertaald, niet al in voorleestaal 1.
 */
export function brontaalVoorVertaling(entry, poi, voorlees1) {
  const s = entry && entry.summary
  if (!s || s.viaWikidata || entry.vertaling || !String(s.extractShort || '').trim()) return ''
  if (poi && poi.eigen) return ''
  const bron =
    basisTaal(s.lang) || basisTaal(poi && poi.articleLanguage) || taalVanUrl(poi && poi.wikipediaUrl)
  if (!bron || bron === basisTaal(voorlees1)) return ''
  return bron
}

/**
 * Samenvattingen vertalen naar voorleestaal 1 (D2a, D3a, D4a). Eerst uit de
 * opslag; de rest per brontaal in één of meer verzoeken. Een mislukte taal
 * laat die samenvattingen zoals ze waren (T4a) en geeft `vertaalFout`.
 *
 * @param {Object<string,object>} entries - per POI-id { summary, … }
 * @param {Array<object>} pois - de POI's (voor landTaal, articleLanguage, eigen)
 * @param {{voorlees1:string, sleutel:string, http:function, opslag?:object, nu?:number}} opts
 * @returns {Promise<{entries:Object, vertaald:number, uitOpslag:number, zonder:number, fout:?string}>}
 *   `vertaald` = nieuw vertaald, `uitOpslag` = uit de opslag, `zonder` =
 *   POI's die vertaald hadden moeten worden maar het niet zijn, `fout` = de
 *   eerste soort fout (voor de melding in stap 6)
 */
export async function vertaalSamenvattingen(entries, pois, opts) {
  const opslag = opts.opslag !== undefined ? opts.opslag : standaardOpslag()
  const nu = opts.nu || Date.now()
  const doel = basisTaal(opts.voorlees1)
  const uit = { ...entries }
  const poiVan = new Map((pois || []).map((p) => [p.id, p]))
  const cache = leesCache(opslag)
  let vertaald = 0
  let uitOpslag = 0
  let zonder = 0
  let fout = null

  const zet = (id, bron, tekst) => {
    // Een eerdere mislukte vertaling (vertaalFout) vervalt (0.34.1-beta, S2a).
    const { vertaalFout: _oud, ...e } = uit[id]
    uit[id] = {
      ...e,
      summary: {
        ...e.summary,
        extractShort: tekst,
        lang: doel,
        origineel: { tekst: e.summary.extractShort, lang: bron },
      },
      vertaling: { van: bron, door: 'DeepL' },
    }
  }

  const perBron = new Map()
  Object.keys(uit).forEach((id) => {
    const bron = brontaalVoorVertaling(uit[id], poiVan.get(id), doel)
    if (!bron) return
    const tekst = uit[id].summary.extractShort
    const bewaard = cache[cacheSleutel(tekst, bron, doel)]
    if (bewaard && typeof bewaard.t === 'string') {
      bewaard.d = nu
      zet(id, bron, bewaard.t)
      uitOpslag += 1
      return
    }
    if (!perBron.has(bron)) perBron.set(bron, [])
    perBron.get(bron).push(id)
  })

  for (const [bron, ids] of perBron) {
    if (!deeplCode(bron, 'bron') || !deeplCode(doel, 'doel')) {
      ids.forEach((id) => (uit[id] = { ...uit[id], vertaalFout: 'taal' }))
      zonder += ids.length
      fout = fout || 'taal'
      continue
    }
    try {
      const teksten = ids.map((id) => uit[id].summary.extractShort)
      const vertalingen = await vertaalTeksten(teksten, bron, doel, opts.sleutel, opts.http)
      ids.forEach((id, i) => {
        cache[cacheSleutel(teksten[i], bron, doel)] = { t: vertalingen[i], d: nu }
        zet(id, bron, vertalingen[i])
      })
      vertaald += ids.length
    } catch (err) {
      const soort = (err && err.soort) || 'onbekend'
      ids.forEach((id) => (uit[id] = { ...uit[id], vertaalFout: soort }))
      zonder += ids.length
      // Een taalfout is minder belangrijk dan een probleem met sleutel of tegoed.
      if (!fout || fout === 'taal') fout = soort
    }
  }
  if (vertaald > 0 || uitOpslag > 0) bewaarCache(cache, opslag)
  return { entries: uit, vertaald, uitOpslag, zonder, fout }
}

/**
 * Samenvattingen waarvan de vertaling eerder mislukte (geen verbinding,
 * telefoon in stand-by, tegoed, …) en die opnieuw aan DeepL kunnen worden
 * gevraagd (0.34.1-beta, S2a). Niet bij soort 'taal' (DeepL kent de taal
 * niet: opnieuw vragen helpt dan niet). Geeft de ids, in de volgorde van ids
 * (of van entries als ids ontbreekt).
 */
export function nogTeVertalen(entries, ids) {
  const lijst = ids || Object.keys(entries || {})
  return lijst.filter((id) => {
    const e = entries && entries[id]
    return Boolean(e && e.summary && e.vertaalFout && e.vertaalFout !== 'taal' && !e.vertaling)
  })
}

/**
 * Dezelfde samenvattingen zonder het veld vertaalFout, klaar om opnieuw te
 * vertalen met vertaalSamenvattingen.
 */
export function zonderVertaalFout(entries, ids) {
  const uit = {}
  ids.forEach((id) => {
    const { vertaalFout: _oud, ...rest } = entries[id]
    uit[id] = rest
  })
  return uit
}

/**
 * Regel voor het logboek (altijd Nederlands, V8a), of null als er niets te
 * vertalen was: "vertaald (DeepL): 12 POI's, 2 zonder vertaling".
 */
export function deeplLogTekst(pois, samenvattingen) {
  let vertaald = 0
  let zonder = 0
  ;(pois || []).forEach((p) => {
    const e = samenvattingen && samenvattingen[p.id]
    if (e && e.vertaling) vertaald += 1
    else if (e && e.vertaalFout) zonder += 1
  })
  if (vertaald === 0 && zonder === 0) return null
  return `vertaald (DeepL): ${vertaald} POI's` + (zonder > 0 ? `, ${zonder} zonder vertaling` : '')
}
