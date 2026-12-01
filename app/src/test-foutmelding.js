/**
 * test-foutmelding.js
 *
 * Netwerkloze test voor foutmelding.js (0.25.0, F1a/F4a): soort fout,
 * dienst, melding in gewone taal, en de regels voor het logboek.
 *
 * Uitvoeren vanuit app/:  node src/test-foutmelding.js
 */
import assert from 'node:assert'
import {
  foutSoort,
  httpStatus,
  dienstVan,
  foutUitleg,
  isTijdelijk,
  technischeRegel,
  noteerNetwerkFout,
  noteerFoutRegel,
  samenvattingFoutRegel,
  netwerkFoutRegels,
  wisNetwerkFouten,
  MAX_NETWERK_FOUTEN,
} from './foutmelding.js'
import { tIn } from './vertaal.js'

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log('ok - ' + naam)
}

function httpFout(status, tekst) {
  const e = new Error(tekst || 'Wikidata-query mislukt: HTTP ' + status + ' x')
  e.status = status
  return e
}

test('geen verbinding: meldingen van Chrome, Firefox, Safari en Node', () => {
  for (const m of [
    'Failed to fetch',
    'NetworkError when attempting to fetch resource.',
    'Load failed',
    'fetch failed',
  ]) {
    assert.strictEqual(foutSoort(new TypeError(m)), 'verbinding', m)
  }
})

test('te traag: AbortError en timeout', () => {
  const a = new Error('The operation was aborted.')
  a.name = 'AbortError'
  assert.strictEqual(foutSoort(a), 'traag')
  assert.strictEqual(foutSoort(new Error('Request timeout')), 'traag')
})

test('HTTP-status: 429/5xx druk, 403/406 geweigerd, 404 niet gevonden, 400 onbekend', () => {
  assert.strictEqual(foutSoort(httpFout(429)), 'druk')
  assert.strictEqual(foutSoort(httpFout(503)), 'druk')
  assert.strictEqual(foutSoort(httpFout(403)), 'geweigerd')
  assert.strictEqual(foutSoort(httpFout(406)), 'geweigerd')
  assert.strictEqual(foutSoort(httpFout(404)), 'nietGevonden')
  assert.strictEqual(foutSoort(httpFout(400)), 'onbekend')
})

test('status uit de tekst (summaryError van een POI is een tekst)', () => {
  const t =
    'Wikipedia-samenvatting ophalen mislukt: HTTP 503 Service Unavailable (https://nl.wikipedia.org/api/x)'
  assert.strictEqual(httpStatus(t), 503)
  assert.strictEqual(foutSoort(t), 'druk')
  assert.strictEqual(foutSoort('Geen wikipediaUrl aanwezig voor dit item'), 'geenArtikel')
})

test('een gewone programmafout is geen verbindingsfout', () => {
  assert.strictEqual(
    foutSoort(new TypeError("Cannot read properties of undefined (reading 'x')")),
    'onbekend'
  )
  assert.strictEqual(foutSoort(null), 'onbekend')
})

test('tijdelijk: alleen verbinding, traag en druk', () => {
  assert.deepStrictEqual(
    ['verbinding', 'traag', 'druk', 'geweigerd', 'nietGevonden', 'geenArtikel', 'onbekend'].filter(
      isTijdelijk
    ),
    ['verbinding', 'traag', 'druk']
  )
})

test('dienst uit de melding, anders de standaard', () => {
  assert.strictEqual(
    dienstVan(new Error('Overpass-query mislukt op alle servers'), 'Wikidata'),
    'OpenStreetMap'
  )
  assert.strictEqual(dienstVan(new Error('Commons HTTP 503'), 'Wikidata'), 'Wikimedia Commons')
  assert.strictEqual(dienstVan(new Error('Geozoeken mislukt: HTTP 500'), 'Wikidata'), 'Wikipedia')
  assert.strictEqual(dienstVan(new Error('Wikidata (land per POI): HTTP 429'), 'Wikipedia'), 'Wikidata')
  assert.strictEqual(dienstVan(new TypeError('Failed to fetch'), 'Wikipedia'), 'Wikipedia')
})

test('melding in gewone taal, in alle zes talen zonder technische tekst', () => {
  const u = foutUitleg(httpFout(503), 'Wikidata')
  assert.strictEqual(u.sleutel, 'fout.druk')
  assert.strictEqual(u.tijdelijk, true)
  assert.strictEqual(
    tIn('nl', u.sleutel, u.params),
    'Wikidata is even te druk. Probeer het over een minuut opnieuw.'
  )
  for (const taal of ['nl', 'en', 'de', 'fr', 'es', 'it']) {
    const zin = tIn(taal, u.sleutel, u.params)
    assert.ok(zin.includes('Wikidata') && !zin.includes('HTTP') && !zin.includes('{'), taal + ': ' + zin)
    assert.ok(!tIn(taal, u.redenSleutel, u.params).includes('{'), taal)
  }
  const v = foutUitleg(new TypeError('Failed to fetch'), 'Wikipedia')
  assert.strictEqual(tIn('nl', v.redenSleutel, v.params), 'geen verbinding')
})

test('onbekende fout: oorspronkelijke melding zonder het lange adres', () => {
  const u = foutUitleg(
    'Wikipedia-samenvatting ophalen mislukt: HTTP 400 Bad (https://nl.wikipedia.org/api/x)',
    'Wikipedia'
  )
  assert.strictEqual(u.soort, 'onbekend')
  assert.strictEqual(u.params.bericht, 'Wikipedia-samenvatting ophalen mislukt: HTTP 400 Bad')
})

test('logboek: technische regel, bewaren en wissen, hoogstens MAX_NETWERK_FOUTEN', () => {
  wisNetwerkFouten()
  assert.strictEqual(
    technischeRegel('zoeken', httpFout(503), 'Wikidata'),
    'zoeken: Wikidata: Wikidata-query mislukt: HTTP 503 x (druk)'
  )
  noteerNetwerkFout('zoeken', httpFout(503), 'Wikidata', 1000)
  noteerFoutRegel('samenvattingen: 1 mislukt', 2000)
  noteerFoutRegel(null, 3000)
  assert.deepStrictEqual(netwerkFoutRegels(), [
    { tijd: 1000, regel: 'zoeken: Wikidata: Wikidata-query mislukt: HTTP 503 x (druk)' },
    { tijd: 2000, regel: 'samenvattingen: 1 mislukt' },
  ])
  for (let i = 0; i < MAX_NETWERK_FOUTEN + 5; i++) noteerFoutRegel('r' + i, i)
  assert.strictEqual(netwerkFoutRegels().length, MAX_NETWERK_FOUTEN)
  assert.strictEqual(netwerkFoutRegels()[MAX_NETWERK_FOUTEN - 1].regel, 'r' + (MAX_NETWERK_FOUTEN + 4))
  wisNetwerkFouten()
  assert.deepStrictEqual(netwerkFoutRegels(), [])
})

test('samenvattingen per POI in één regel; zonder artikel telt niet mee', () => {
  assert.strictEqual(samenvattingFoutRegel([null, 'Geen wikipediaUrl aanwezig voor dit item']), null)
  assert.strictEqual(
    samenvattingFoutRegel([
      'Wikipedia-samenvatting ophalen mislukt: HTTP 503 x (https://a)',
      null,
      'Wikipedia-samenvatting ophalen mislukt: HTTP 404 y (https://b)',
      'Wikipedia-samenvatting ophalen mislukt: HTTP 503 x (https://c)',
    ]),
    'samenvattingen: 3 mislukt — druk 2, nietGevonden 1 (bijv. Wikipedia-samenvatting ophalen mislukt: HTTP 503 x)'
  )
})

console.log(`${geslaagd} tests geslaagd.`)
