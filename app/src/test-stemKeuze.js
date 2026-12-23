/**
 * test-stemKeuze.js
 *
 * Netwerkloze test voor stemKeuze.js (0.38.0-beta, ST1a, ST2a): stem per taal.
 *
 * Uitvoeren vanuit app/:  node src/test-stemKeuze.js
 */
import assert from 'node:assert'

const S = await import('./stemKeuze.js')

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log('ok - ' + naam)
}

function geheugen(begin = {}) {
  const m = new Map(Object.entries(begin))
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
    m,
  }
}

// Zoals de Android-plugin ze geeft: gesorteerd op naam (voiceURI).
const STEMMEN = [
  { voiceURI: 'de-de-x-deb-local', name: 'Deutsch Deutschland', lang: 'de-DE', localService: true },
  { voiceURI: 'de-de-x-deb-network', name: 'Deutsch Deutschland', lang: 'de-DE', localService: false },
  { voiceURI: 'de-de-x-deg-local', name: 'Deutsch Deutschland', lang: 'de-DE', localService: true },
  { voiceURI: 'fr-ca-x-cab-local', name: 'Français Canada', lang: 'fr-CA', localService: true },
  { voiceURI: 'fr-fr-x-fra-local', name: 'Français France', lang: 'fr-FR', localService: true },
  { voiceURI: 'fr-fr-x-frd-local', name: 'Français France', lang: 'fr-FR', localService: true },
  { voiceURI: 'nl-nl-x-bmh-local', name: 'Nederlands Nederland', lang: 'nl-NL', localService: true },
]

test('basis', () => {
  assert.strictEqual(S.basis('fr-BE'), 'fr')
  assert.strictEqual(S.basis('pt_BR'), 'pt')
  assert.strictEqual(S.basis(''), '')
})

test('bewaren en lezen per basistaal; leeg = standaard', () => {
  const o = geheugen()
  assert.deepStrictEqual(S.leesStemKeuze(o), {})
  S.bewaarStemKeuze('fr-FR', 'fr-fr-x-frd-local', o)
  S.bewaarStemKeuze('nl', 'nl-nl-x-bmh-local', o)
  assert.deepStrictEqual(S.leesStemKeuze(o), { fr: 'fr-fr-x-frd-local', nl: 'nl-nl-x-bmh-local' })
  S.bewaarStemKeuze('fr', null, o)
  assert.deepStrictEqual(S.leesStemKeuze(o), { nl: 'nl-nl-x-bmh-local' })
  S.bewaarStemKeuze('nl', '', o)
  assert.strictEqual(o.m.has(S.STEM_SLEUTEL), false)
})

test('ongeldige opslag → {}', () => {
  assert.deepStrictEqual(S.leesStemKeuze(geheugen({ [S.STEM_SLEUTEL]: 'geen json' })), {})
  assert.deepStrictEqual(S.leesStemKeuze(geheugen({ [S.STEM_SLEUTEL]: '{"fr":3,"Frans":"x","de":"d"}' })), {
    de: 'd',
  })
  assert.deepStrictEqual(S.leesStemKeuze(null), {})
})

test('stemmenVoorTaal: alleen zonder internet in de app, met index en volgnummer', () => {
  assert.deepStrictEqual(
    S.stemmenVoorTaal(STEMMEN, 'de').map((s) => [s.index, s.nr, s.uri]),
    [
      [0, 1, 'de-de-x-deb-local'],
      [2, 2, 'de-de-x-deg-local'],
    ]
  )
  // Alle streken van de taal (Frankrijk en Canada).
  assert.deepStrictEqual(
    S.stemmenVoorTaal(STEMMEN, 'fr-FR').map((s) => s.uri),
    ['fr-ca-x-cab-local', 'fr-fr-x-fra-local', 'fr-fr-x-frd-local']
  )
  // Webversie: ook online stemmen.
  assert.strictEqual(S.stemmenVoorTaal(STEMMEN, 'de', { web: true }).length, 3)
  assert.deepStrictEqual(S.stemmenVoorTaal(null, 'de'), [])
})

test('talenMetStemmen', () => {
  assert.deepStrictEqual(S.talenMetStemmen(STEMMEN), ['de', 'fr', 'nl'])
  assert.deepStrictEqual(S.talenMetStemmen([]), [])
})

test('stemIndex: nummer in de hele lijst, null zonder keuze of als de stem weg is', () => {
  const keuze = { fr: 'fr-fr-x-frd-local', de: 'de-de-x-weg-local' }
  assert.strictEqual(S.stemIndex(STEMMEN, keuze, 'fr-FR'), 5)
  assert.strictEqual(S.stemIndex(STEMMEN, keuze, 'fr'), 5)
  assert.strictEqual(S.stemIndex(STEMMEN, keuze, 'de-DE'), null)
  assert.strictEqual(S.stemIndex(STEMMEN, keuze, 'nl-NL'), null)
  assert.strictEqual(S.stemIndex(null, keuze, 'fr'), null)
  assert.strictEqual(S.stemIndex(STEMMEN, null, 'fr'), null)
})

test('proefZin', () => {
  assert.strictEqual(S.proefZin('fr-FR'), 'Ceci est un essai de WikiPoi.')
  assert.strictEqual(S.proefZin('nl'), 'Dit is een proef van WikiPoi.')
  assert.ok(/^WikiPoi/.test(S.proefZin('pl')))
})

test('stemLogTekst (ST2a)', () => {
  assert.strictEqual(S.stemLogTekst(STEMMEN, {}), 'stemmen: standaard')
  assert.strictEqual(
    S.stemLogTekst(STEMMEN, { nl: 'nl-nl-x-bmh-local', fr: 'fr-fr-x-frd-local' }),
    'stemmen: fr = stem 3 (fr-fr-x-frd-local), nl = stem 1 (nl-nl-x-bmh-local)'
  )
  assert.strictEqual(
    S.stemLogTekst(STEMMEN, { de: 'de-de-x-weg-local' }),
    'stemmen: de = standaard (gekozen stem niet gevonden: de-de-x-weg-local)'
  )
})

console.log(`\nAlle ${geslaagd} controles geslaagd.`)
