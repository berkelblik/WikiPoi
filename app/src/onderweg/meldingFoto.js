/**
 * meldingFoto.js (0.32.0-beta, N2d-b: F2a–F5a)
 *
 * Puur (zonder Capacitor), netwerkloos getest in test-meldingFoto.js:
 * - fotoUrlVan(entry): foto van een POI zoals het eco-scherm hem toont
 *   (Commons/Wikidata-foto, anders de thumbnail van het artikel), of null.
 * - fotoLijst(pois, samenvattingen): [{ id, url }] voor het vooraf ophalen
 *   (F3a) door het Android-onderdeel WikiPoiMelding; elke POI één keer.
 * - fotosRegel(e): logboekregel "foto's vooraf: 42 van 45 …" (F5a).
 * - 0.32.2-beta (F7a/F8a): fotoHost, adressenTekst, schaalMaat, filePathBestand,
 *   thumbApiUrl, thumbUitApi (foto's ophalen via het browsergedeelte, fotoBrowser.js);
 *   fotosRegel(e, browser) noemt ook welke weg gelukt is en het adres.
 * - fotoAchtervoegsel(uitslag): " [foto]" / " [zonder foto: reden]" achter de
 *   logboekregel van een melding (F5a); '' als er geen uitslag is (oude melding).
 */

export function fotoUrlVan(entry) {
  if (!entry) return null
  if (entry.foto && entry.foto.url) return entry.foto.url
  if (entry.summary && entry.summary.thumbnailUrl) return entry.summary.thumbnailUrl
  return null
}

export function fotoLijst(pois, samenvattingen) {
  const gezien = new Set()
  const lijst = []
  ;(pois || []).forEach((poi) => {
    if (!poi || poi.id === undefined || poi.id === null) return
    const id = String(poi.id)
    if (gezien.has(id)) return
    const url = fotoUrlVan(samenvattingen ? samenvattingen[poi.id] : null)
    if (!url || !/^https?:\/\//.test(url)) return
    gezien.add(id)
    lijst.push({ id, url })
  })
  return lijst
}

// browser (0.32.2-beta, F8a): { gelukt, fout, adressen } van het browsergedeelte, of null.
export function fotosRegel(e, browser) {
  if (!e) return ''
  const bewaard = Number(e.bewaard) || 0
  const totaal = Number(e.totaal) || 0
  let regel = `foto's vooraf: ${bewaard} van ${totaal}`
  if (browser) {
    const viaBrowser = Number(browser.gelukt) || 0
    regel += ` (browser ${viaBrowser}, Android ${Math.max(0, bewaard - viaBrowser)})`
  }
  const mislukt = Number(e.mislukt) || 0
  if (mislukt > 0) regel += `; ${mislukt} mislukt${e.fout ? ' (' + e.fout + ')' : ''}`
  if (browser && browser.fout && (Number(browser.gelukt) || 0) < totaal) regel += `; browser: ${browser.fout}`
  if (browser && browser.adressen) regel += `; adres: ${browser.adressen}`
  return regel
}

/** Naam van de server uit een adres ("upload.wikimedia.org"), of '?'. */
export function fotoHost(url) {
  const m = /^https?:\/\/([^/?#:]+)/i.exec(String(url || ''))
  return m ? m[1].toLowerCase() : '?'
}

/** Alle verschillende servers van een fotolijst [{ url }], met komma's. */
export function adressenTekst(fotos) {
  return Array.from(new Set((fotos || []).map((f) => fotoHost(f && f.url)))).join(', ')
}

/** Maat na verkleinen: langste zijde hoogstens max (standaard 640), nooit vergroten. */
export function schaalMaat(breedte, hoogte, max = 640) {
  const b = Math.max(1, Math.round(Number(breedte) || 1))
  const h = Math.max(1, Math.round(Number(hoogte) || 1))
  const f = Math.min(1, max / Math.max(b, h))
  return { b: Math.max(1, Math.round(b * f)), h: Math.max(1, Math.round(h * f)) }
}

/** Bestandsnaam uit een Special:FilePath-adres van Commons, of null. */
export function filePathBestand(url) {
  const m = /^https?:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/([^?#]+)/i.exec(String(url || ''))
  if (!m) return null
  try {
    return decodeURIComponent(m[1]).replace(/_/g, ' ')
  } catch {
    return null
  }
}

/** Commons-API (met CORS: origin=*) die het directe adres van een verkleinde foto geeft. */
export function thumbApiUrl(bestand, breedte = 640) {
  return (
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*' +
    '&prop=imageinfo&iiprop=url&iiurlwidth=' +
    breedte +
    '&titles=' +
    encodeURIComponent('File:' + bestand)
  )
}

/** Adres van de verkleinde foto uit het antwoord van thumbApiUrl, of null. */
export function thumbUitApi(json) {
  const pages = (json && json.query && json.query.pages) || []
  for (const p of pages) {
    const info = p && p.imageinfo && p.imageinfo[0]
    if (info && (info.thumburl || info.url)) return info.thumburl || info.url
  }
  return null
}

export function fotoAchtervoegsel(uitslag) {
  if (!uitslag || typeof uitslag !== 'object') return ''
  if (uitslag.foto) return ' [foto]'
  return ` [zonder foto: ${uitslag.reden || 'onbekend'}]`
}
