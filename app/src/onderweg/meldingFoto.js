/**
 * meldingFoto.js (0.32.0-beta, N2d-b: F2a–F5a)
 *
 * Puur (zonder Capacitor), netwerkloos getest in test-meldingFoto.js:
 * - fotoUrlVan(entry): foto van een POI zoals het eco-scherm hem toont
 *   (Commons/Wikidata-foto, anders de thumbnail van het artikel), of null.
 * - fotoLijst(pois, samenvattingen): [{ id, url }] voor het vooraf ophalen
 *   (F3a) door het Android-onderdeel WikiPoiMelding; elke POI één keer.
 * - fotosRegel(e): logboekregel "foto's vooraf: 42 van 45 …" (F5a).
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

export function fotosRegel(e) {
  if (!e) return ''
  const bewaard = Number(e.bewaard) || 0
  const totaal = Number(e.totaal) || 0
  let regel = `foto's vooraf: ${bewaard} van ${totaal}`
  const mislukt = Number(e.mislukt) || 0
  if (mislukt > 0) regel += `; ${mislukt} mislukt${e.fout ? ' (' + e.fout + ')' : ''}`
  return regel
}

export function fotoAchtervoegsel(uitslag) {
  if (!uitslag || typeof uitslag !== 'object') return ''
  if (uitslag.foto) return ' [foto]'
  return ` [zonder foto: ${uitslag.reden || 'onbekend'}]`
}
