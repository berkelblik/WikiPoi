/**
 * markering.js
 *
 * Markering van stukken tekst in een andere taal in de beschrijving (desc)
 * van een eigen POI (0.37.0-beta, MK1c, MK5a). Pure functies, netwerkloos
 * getest in test-markering.js.
 *
 * Vorm:
 * - `[{fr}Bastogne]` → "Bastogne" met een Franse stem; elke taalcode volgens
 *   de afspraak met EuroPoi (zoals de kolom lang: `fr`, `en`, `pt-BR`, …);
 * - `[Charleville-Mézières]` (zonder code) → in de taal van de naam
 *   (kolom namelang); zonder namelang gewoon in de taal van de tekst.
 * Meerdere markeringen (ook in verschillende talen) in één tekst mogen.
 * Bewust niet `[fr:…]` (MK1a): dat botst met notities als `[NB: …]`.
 *
 * Fouten (MK5a) worden gewone tekst, zonder haakjes: een onbekende taalcode
 * (`[{xx}term]` → "term"), een haakje zonder sluithaakje of een los
 * sluithaakje.
 *
 * Op het scherm en voor ElevenLabs gaat de tekst zonder haakjes
 * (zonderMarkering, MK2a/MK3a); de CSV-export houdt de haakjes (MK4a).
 */

// Codes die geen taal van een tekst zijn: meertalig, onbepaald, geen taal.
const GEEN_TEKSTTAAL = ['mul', 'und', 'zxx', 'mis']

// Bestaat de taal? Via Intl.DisplayNames (Android-WebView, Node); zonder
// die mogelijkheid telt alleen de vorm van de code.
let taalNamen = null
function bestaandeTaal(basis) {
  try {
    if (!taalNamen) taalNamen = new Intl.DisplayNames(['en'], { type: 'language', fallback: 'none' })
    return Boolean(taalNamen.of(basis))
  } catch {
    return true
  }
}

/**
 * Taalcode uit een markering, zoals de kolom lang (afspraak met EuroPoi):
 * `FR` → `fr`, `pt_br` → `pt-BR`. Ongeldig of onbekend (`xx`) → ''.
 *
 * @param {string} code
 * @returns {string}
 */
export function markeringCode(code) {
  const klein = String(code || '')
    .trim()
    .replace(/_/g, '-')
    .toLowerCase()
  if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})*$/.test(klein)) return ''
  const delen = klein.split('-')
  if (GEEN_TEKSTTAAL.includes(delen[0]) || !bestaandeTaal(delen[0])) return ''
  return delen.map((d, i) => (i > 0 && /^[a-z]{2}$/.test(d) ? d.toUpperCase() : d)).join('-')
}

/** Staat er een haakje [ of ] in de tekst? */
export function heeftMarkering(tekst) {
  return /[[\]]/.test(String(tekst || ''))
}

// [ eventueel {code} en dan tekst zonder haakjes ]
const MARKERING_RE = /\[(?:\{([^{}[\]]*)\})?([^[\]]*)\]/g

// Losse haakjes (zonder partner) weg; ook een {code} direct na een los [.
function losseHaakjesWeg(tekst) {
  return tekst.replace(/\[\{[^{}[\]]*\}/g, '').replace(/[[\]]/g, '')
}

/**
 * Tekst in stukken. Elk stuk: { tekst, code }, met code:
 * - null: gewone tekst (taal van de tekst);
 * - '':   gemarkeerd zonder code (taal van de naam);
 * - 'fr', 'en', …: gemarkeerd met die taal.
 * Spaties blijven bij de stukken staan, zodat de stukken achter elkaar weer
 * de tekst zonder haakjes geven. Lege stukken vallen weg.
 *
 * @param {string} tekst
 * @returns {{tekst:string, code:(string|null)}[]}
 */
export function ontleed(tekst) {
  const t = String(tekst || '')
  const stukken = []
  const gewoon = (s) => {
    const schoon = losseHaakjesWeg(s)
    if (!schoon) return
    const vorig = stukken[stukken.length - 1]
    if (vorig && vorig.code === null) vorig.tekst += schoon
    else stukken.push({ tekst: schoon, code: null })
  }
  let vanaf = 0
  for (const m of t.matchAll(MARKERING_RE)) {
    gewoon(t.slice(vanaf, m.index))
    vanaf = m.index + m[0].length
    const inhoud = m[2]
    if (!inhoud.trim()) continue
    if (m[1] === undefined) {
      stukken.push({ tekst: inhoud, code: '' })
    } else {
      const code = markeringCode(m[1])
      // Onbekende taalcode (MK5a): gewone tekst, zonder haakjes en code.
      if (code) stukken.push({ tekst: inhoud, code })
      else gewoon(inhoud)
    }
  }
  gewoon(t.slice(vanaf))
  return stukken
}

/**
 * Tekst zonder haakjes en taalcodes (MK2a/MK3a): voor het scherm, de melding
 * en ElevenLabs. Een tekst zonder haakjes blijft precies gelijk (dus ook de
 * ElevenLabs-stemsleutel); anders worden dubbele spaties enkel.
 *
 * @param {string} tekst
 * @returns {string}
 */
export function zonderMarkering(tekst) {
  const t = String(tekst || '')
  if (!heeftMarkering(t)) return t
  return ontleed(t)
    .map((s) => s.tekst)
    .join('')
    .replace(/[ \t]{2,}/g, ' ')
    .trim()
}

/**
 * Stukken om voor te lezen, elk met de stem van zijn taal: { tekst, lang }.
 * Gemarkeerd zonder code → naamTaal (of tekstTaal als die er niet is).
 * Stukken worden bijgesneden; lege vallen weg. Leestekens vooraan een stuk
 * gaan naar het stuk ervoor (PT1a). Samenvoegen van buren in
 * dezelfde taal doet voorleestekst.js (voegSamen).
 *
 * @param {string} tekst
 * @param {{tekstTaal:string, naamTaal?:?string, stem?:function(string):string}} talen
 *   stem: maakt van een taalcode de stem (bijv. 'nl' → 'nl-NL'); standaard ongewijzigd
 * @returns {{tekst:string, lang:string}[]}
 */
export function markeringDelen(tekst, { tekstTaal, naamTaal = null, stem = (c) => c }) {
  const delen = []
  ontleed(tekst).forEach((s) => {
    let t = s.tekst.replace(/\s+/g, ' ').trim()
    // Leestekens vooraan (0.37.1-beta, PT1a): "…Saint-Ouen]. Ondanks" → de punt gaat mee
    // met het stuk ervoor, anders spreekt de stem hem uit ("punt").
    const vorig = delen[delen.length - 1]
    const m = vorig ? LEESTEKENS_VOORAAN.exec(t) : null
    if (m) {
      vorig.tekst += m[1]
      t = t.slice(m[0].length)
    }
    if (t)
      delen.push({
        tekst: t,
        lang: s.code === null ? tekstTaal : s.code === '' ? naamTaal || tekstTaal : stem(s.code),
      })
  })
  return delen
}

// Leestekens aan het begin van een stuk (met spaties ertussen), bijv. ". " of "?! ".
const LEESTEKENS_VOORAAN = /^([.,;:!?…)»”"']+)\s*/
