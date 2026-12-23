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

test('basis: Noors no → nb', () => {
  assert.strictEqual(S.basis('no'), 'nb')
  assert.strictEqual(S.basis('nb-NO'), 'nb')
})

test('kiesStem: zelf gekozen stem gaat voor; index in de hele lijst', () => {
  const keuze = { fr: 'fr-fr-x-frd-local', de: 'de-de-x-weg-local' }
  const k = S.kiesStem(STEMMEN, keuze, 'fr-FR', { soort: 'vrouw' })
  assert.deepStrictEqual([k.stem.index, k.bron], [5, 'zelf'])
  assert.strictEqual(S.kiesStem(STEMMEN, keuze, 'fr').stem.index, 5)
  // Gekozen stem weg: zonder soort de standaardstem, met soort een stem van die soort.
  assert.deepStrictEqual(S.kiesStem(STEMMEN, keuze, 'de-DE'), {
    stem: null,
    bron: 'standaard',
    weg: 'de-de-x-weg-local',
  })
  assert.strictEqual(S.kiesStem(STEMMEN, keuze, 'de', { soort: 'man' }).stem.uri, 'de-de-x-deb-local')
})

test('kiesStem: soort android of niets bekend → standaard', () => {
  assert.strictEqual(S.kiesStem(STEMMEN, {}, 'nl').stem, null)
  assert.strictEqual(S.kiesStem(STEMMEN, {}, 'nl', { soort: 'vrouw' }).stem, null)
  assert.strictEqual(S.kiesStem(STEMMEN, {}, 'pl', { soort: 'man' }).stem, null)
  assert.strictEqual(S.kiesStem(null, null, 'fr', { soort: 'man' }).stem, null)
})

test('kiesStem (GV1a): in elke taal dezelfde soort, liefst de juiste streek', () => {
  const uri = (taal, soort, extra = {}) => {
    const { stem } = S.kiesStem(STEMMEN, {}, taal, { soort, ...extra })
    return stem && stem.uri
  }
  assert.strictEqual(uri('nl-NL', 'man'), 'nl-nl-x-bmh-local')
  assert.strictEqual(uri('de', 'man'), 'de-de-x-deb-local')
  // fr zonder streek → Frankrijk, niet de eerste in de lijst (Canada).
  assert.strictEqual(uri('fr', 'man'), 'fr-fr-x-frd-local')
  assert.strictEqual(uri('fr-CA', 'man'), 'fr-ca-x-cab-local')
  assert.strictEqual(uri('fr', 'man', { telefoon: 'fr-CA' }), 'fr-ca-x-cab-local')
  assert.strictEqual(uri('fr', 'man', { telefoon: 'nl-NL' }), 'fr-fr-x-frd-local')
  assert.strictEqual(uri('fr', 'vrouw'), 'fr-fr-x-fra-local')
  // Geen stem in de gevraagde streek → een andere streek van die taal.
  assert.strictEqual(uri('nl-BE', 'man'), 'nl-nl-x-bmh-local')
})

test('kiesStem: Engels zonder streek → Brits; netwerkstem nooit in de app', () => {
  const l = [
    { voiceURI: 'en-gb-x-gbb-network', lang: 'en-GB', localService: false },
    { voiceURI: 'en-gb-x-gbd-local', lang: 'en-GB', localService: true },
    { voiceURI: 'en-us-x-iom-local', lang: 'en-US', localService: true },
    { voiceURI: 'nb-no-x-cmj-local', lang: 'nb-NO', localService: true },
  ]
  assert.strictEqual(S.kiesStem(l, {}, 'en', { soort: 'man' }).stem.uri, 'en-gb-x-gbd-local')
  assert.strictEqual(S.kiesStem(l, {}, 'en-US', { soort: 'man' }).stem.uri, 'en-us-x-iom-local')
  assert.strictEqual(S.kiesStem(l, {}, 'no', { soort: 'man' }).stem.uri, 'nb-no-x-cmj-local')
})

test('proefZin', () => {
  assert.strictEqual(S.proefZin('fr-FR'), 'Ceci est un essai de WikiPoi.')
  assert.strictEqual(S.proefZin('nl'), 'Dit is een proef van WikiPoi.')
  assert.ok(/^WikiPoi/.test(S.proefZin('pl')))
})

test('stemLogTekst (ST2a, GV3a)', () => {
  assert.strictEqual(S.stemLogTekst(STEMMEN, {}), 'stemmen (soort: zoals Android): standaard')
  assert.strictEqual(
    S.stemLogTekst(STEMMEN, { fr: 'fr-fr-x-fra-local' }, { soort: 'man', talen: ['nl', 'fr', 'cs'] }),
    'stemmen (soort: man): cs = standaard (geen mannenstem bekend), ' +
      'fr = stem 2 (fr-fr-x-fra-local, vrouw, zelf gekozen), nl = stem 1 (nl-nl-x-bmh-local, man)'
  )
  assert.strictEqual(
    S.stemLogTekst(STEMMEN, { de: 'de-de-x-weg-local' }, { talen: ['de', 'nl'] }),
    'stemmen (soort: zoals Android): de = standaard (gekozen stem niet gevonden: de-de-x-weg-local), ' +
      'nl = standaard'
  )
})

console.log(`\nAlle ${geslaagd} controles geslaagd.`)
