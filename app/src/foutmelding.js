/**
 * foutmelding.js
 *
 * Netwerkfouten in gewone taal (0.25.0, F1a) en de technische details
 * voor het logboek (F4a). Puur: geen React, geen browser nodig (netwerkloos
 * getest in test-foutmelding.js).
 *
 * - foutSoort(err): 'verbinding' | 'traag' | 'druk' | 'geweigerd' |
 *   'nietGevonden' | 'geenArtikel' | 'onbekend'. Werkt met een Error én
 *   met een foutmelding als tekst (summaryError van een POI is een tekst).
 * - foutUitleg(err, dienst): sleutel + parameters voor t() met de melding in
 *   gewone taal; de redensleutel voor korte vermeldingen ("te druk");
 *   tijdelijk = opnieuw proberen heeft zin.
 * - Technische details: noteerNetwerkFout() houdt de laatste fouten bij;
 *   bij het begin van een rit gaan ze het logboek in (netwerkFoutRegels).
 *   Het logboek blijft Nederlands.
 */

export const MAX_NETWERK_FOUTEN = 30

// Statussen waarbij het later wel kan lukken.
const DRUK_STATUS = [429, 500, 502, 503, 504]

// Meldingen van fetch bij een verbroken of ontbrekende verbinding
// (Chrome/WebView, Firefox, Safari, Node).
const VERBINDING_RE =
  /failed to fetch|networkerror|network error|load failed|fetch failed|network request failed/i
const TRAAG_RE = /aborted|abort|timeout|timed out|time-out/i

/** HTTP-status uit een fout: err.status, anders "HTTP 503" in de tekst. */
export function httpStatus(err) {
  if (err && typeof err === 'object' && Number.isFinite(err.status)) return err.status
  const m = String(berichtVan(err)).match(/HTTP (\d{3})/)
  return m ? Number(m[1]) : null
}

function berichtVan(err) {
  if (err === null || err === undefined) return ''
  if (typeof err === 'string') return err
  return err.message ? String(err.message) : String(err)
}

/** Soort fout, zie boven. */
export function foutSoort(err) {
  const bericht = berichtVan(err)
  const naam = err && typeof err === 'object' ? err.name : ''
  if (/geen wikipediaurl/i.test(bericht)) return 'geenArtikel'
  const status = httpStatus(err)
  if (status !== null) {
    if (DRUK_STATUS.includes(status)) return 'druk'
    if (status === 403 || status === 406 || status === 401) return 'geweigerd'
    if (status === 404) return 'nietGevonden'
    return 'onbekend'
  }
  if (naam === 'AbortError' || naam === 'TimeoutError' || TRAAG_RE.test(bericht)) return 'traag'
  if (VERBINDING_RE.test(bericht)) return 'verbinding'
  return 'onbekend'
}

/** Heeft opnieuw proberen zin? */
export function isTijdelijk(soort) {
  return soort === 'verbinding' || soort === 'traag' || soort === 'druk'
}

/**
 * Dienst uit de foutmelding (de modules zetten die vooraan), anders de
 * meegegeven standaard.
 */
export function dienstVan(err, standaard) {
  const b = berichtVan(err)
  if (/overpass|openstreetmap|osm/i.test(b)) return 'OpenStreetMap'
  if (/commons/i.test(b)) return 'Wikimedia Commons'
  if (/wikipedia|geozoeken/i.test(b)) return 'Wikipedia'
  if (/wikidata/i.test(b)) return 'Wikidata'
  return standaard || 'Wikidata'
}

/**
 * Melding in gewone taal: { sleutel, params, redenSleutel, soort, tijdelijk }.
 * sleutel = 'fout.<soort>' (hele zin), redenSleutel = 'fout.reden.<soort>'
 * (kort, voor "Geen samenvatting (…)"). Bij 'onbekend' staat de oorspronkelijke
 * melding in params.bericht.
 */
export function foutUitleg(err, standaardDienst) {
  const soort = foutSoort(err)
  const dienst = dienstVan(err, standaardDienst)
  return {
    soort,
    tijdelijk: isTijdelijk(soort),
    sleutel: 'fout.' + soort,
    redenSleutel: 'fout.reden.' + soort,
    params: { dienst, bericht: kortBericht(err) },
  }
}

// Oorspronkelijke melding zonder het (lange) adres tussen haakjes.
function kortBericht(err) {
  return berichtVan(err)
    .replace(/\s*\(https?:\/\/[^)]*\)/g, '')
    .trim()
    .slice(0, 160)
}

/** Technische regel voor het logboek, bijv. "Wikipedia: HTTP 503 … (druk)". */
export function technischeRegel(waar, err, dienst) {
  const soort = foutSoort(err)
  const d = dienstVan(err, dienst)
  return `${waar}: ${d}: ${kortBericht(err) || 'onbekende fout'} (${soort})`
}

// Laatste netwerkfouten van deze sessie (in het geheugen). Gaan bij het
// begin van een rit het logboek in.
let fouten = []

/** Fout bewaren voor het logboek. `waar`: bijv. "zoeken", "samenvattingen". */
export function noteerNetwerkFout(waar, err, dienst, nu = Date.now()) {
  fouten.push({ tijd: nu, regel: technischeRegel(waar, err, dienst) })
  if (fouten.length > MAX_NETWERK_FOUTEN) fouten = fouten.slice(-MAX_NETWERK_FOUTEN)
}

/** Kant-en-klare regel bewaren (bijv. samenvattingFoutRegel). */
export function noteerFoutRegel(regel, nu = Date.now()) {
  if (!regel) return
  fouten.push({ tijd: nu, regel: String(regel) })
  if (fouten.length > MAX_NETWERK_FOUTEN) fouten = fouten.slice(-MAX_NETWERK_FOUTEN)
}

/**
 * Per-POI-fouten van de samenvattingen samengevat in één regel, bijv.
 * "samenvattingen: 3 mislukt — druk 2, nietGevonden 1 (Wikipedia: HTTP 503 …)".
 * Geeft null als er niets mislukte.
 */
export function samenvattingFoutRegel(fouttekstenPerPoi) {
  // Zonder artikel is geen netwerkfout: niet meetellen.
  const lijst = (fouttekstenPerPoi || []).filter((f) => f && foutSoort(f) !== 'geenArtikel')
  if (lijst.length === 0) return null
  const tel = {}
  lijst.forEach((f) => {
    const s = foutSoort(f)
    tel[s] = (tel[s] || 0) + 1
  })
  const delen = Object.keys(tel).map((s) => `${s} ${tel[s]}`)
  return `samenvattingen: ${lijst.length} mislukt — ${delen.join(', ')} (bijv. ${kortBericht(lijst[0])})`
}

/** Bewaarde regels, oudste eerst: [{ tijd, regel }]. */
export function netwerkFoutRegels() {
  return fouten.slice()
}

/** Alles vergeten (na overnemen in het logboek, en in de tests). */
export function wisNetwerkFouten() {
  fouten = []
}
