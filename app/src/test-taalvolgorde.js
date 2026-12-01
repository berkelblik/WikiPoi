/**
 * test-taalvolgorde.js
 *
 * Netwerkloze test voor taalvolgorde.js (0.24.0, taalrollen T2 + T4a):
 * voorleestaal 1/2, de zoekvolgorde (1e → 2e → land → en → fr → de), de
 * keuzelijst en het overnemen van de oude eigen volgorde uit stap 2 (V4b).
 *
 * Uitvoeren vanuit app/:  node src/test-taalvolgorde.js
 */
import assert from 'node:assert'
import {
  MAX_TALEN,
  VOORLEES_TALEN,
  basis,
  taalNaam,
  geldigeVoorlees1,
  geldigeVoorlees2,
  voorleesTalen,
  zoekVolgorde,
  volgordeVoorPoi,
  routeVolgorde,
  voorleesOpties,
  volgordeTekst,
  lijstTekst,
  voorleesUitOudeKeuze,
} from './taalvolgorde.js'
import { heeft, zetTaal } from './vertaal.js'

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log(`ok - ${naam}`)
}

zetTaal('nl')

test('basis en taalNaam', () => {
  assert.strictEqual(basis('nl-NL'), 'nl')
  assert.strictEqual(basis('fr_BE'), 'fr')
  assert.strictEqual(taalNaam('de-CH'), 'Duits')
  assert.strictEqual(taalNaam('xx'), 'xx')
})

test('voorleestalen: ruim 30, uniek, elk met een naam (V1b)', () => {
  assert.ok(VOORLEES_TALEN.length >= 30)
  assert.strictEqual(new Set(VOORLEES_TALEN).size, VOORLEES_TALEN.length)
  VOORLEES_TALEN.forEach((c) => assert.ok(heeft(`taal.${c}`), c))
  assert.ok(!VOORLEES_TALEN.includes('nb'))
})

test('geldige keuzes: 1e = bediening of taal, 2e = taal of geen', () => {
  assert.strictEqual(geldigeVoorlees1('bediening'), 'bediening')
  assert.strictEqual(geldigeVoorlees1('es'), 'es')
  assert.strictEqual(geldigeVoorlees1('geen'), null)
  assert.strictEqual(geldigeVoorlees1('ja'), null)
  assert.strictEqual(geldigeVoorlees2('geen'), 'geen')
  assert.strictEqual(geldigeVoorlees2('pl'), 'pl')
  assert.strictEqual(geldigeVoorlees2('bediening'), null)
  assert.strictEqual(geldigeVoorlees2(undefined), null)
})

test('voorleestalen: bediening volgt de bedieningstaal; gelijke 2e keus telt niet', () => {
  assert.deepStrictEqual(voorleesTalen({ voorlees1: 'bediening', voorlees2: 'en' }, 'nl'), ['nl', 'en'])
  assert.deepStrictEqual(voorleesTalen({ voorlees1: 'bediening', voorlees2: 'en' }, 'en'), ['en'])
  assert.deepStrictEqual(voorleesTalen({ voorlees1: 'es', voorlees2: 'en' }, 'nl'), ['es', 'en'])
  assert.deepStrictEqual(voorleesTalen({ voorlees1: 'es', voorlees2: 'geen' }, 'nl'), ['es'])
  assert.deepStrictEqual(voorleesTalen({ voorlees1: 'de', voorlees2: 'de' }, 'nl'), ['de'])
  // Ontbrekend of ongeldig: standaard (bediening, geen 2e)
  assert.deepStrictEqual(voorleesTalen(null, 'fr'), ['fr'])
})

test('zoekvolgorde: 1e → 2e → land → en → fr → de (T4a, V3a)', () => {
  // Peters voorbeeld: Spaans en Engels, in Spanje
  assert.deepStrictEqual(zoekVolgorde({ voorlees1: 'es', voorlees2: 'en' }, 'en', 'es'), [
    'es',
    'en',
    'fr',
    'de',
  ])
  // Nederlands/Engels in Italië
  assert.deepStrictEqual(zoekVolgorde({ voorlees1: 'bediening', voorlees2: 'en' }, 'nl', 'it'), [
    'nl',
    'en',
    'it',
    'fr',
    'de',
  ])
  // Land onbekend
  assert.deepStrictEqual(zoekVolgorde({ voorlees1: 'pl', voorlees2: 'geen' }, 'nl', null), [
    'pl',
    'en',
    'fr',
    'de',
  ])
  // Hoogstens MAX_TALEN
  const v = zoekVolgorde({ voorlees1: 'pl', voorlees2: 'cs' }, 'nl', 'hu')
  assert.deepStrictEqual(v, ['pl', 'cs', 'hu', 'en', 'fr', 'de'])
  assert.ok(v.length <= MAX_TALEN)
})

test('0.24.5 (T3a): volgorde per POI en voor de hele route', () => {
  assert.deepStrictEqual(volgordeVoorPoi(['es', 'en'], 'de'), ['es', 'en', 'de', 'fr'])
  assert.deepStrictEqual(volgordeVoorPoi(['es'], null), ['es', 'en', 'fr', 'de'])
  assert.deepStrictEqual(routeVolgorde(['es', 'it'], ['nl', 'de']), ['es', 'it', 'nl', 'de', 'en', 'fr'])
  assert.deepStrictEqual(routeVolgorde(['pl', 'cs'], ['nl', 'fr', 'de']), [
    'pl',
    'cs',
    'nl',
    'fr',
    'de',
    'en',
  ])
  assert.deepStrictEqual(routeVolgorde(['nl'], []), ['nl', 'en', 'fr', 'de'])
  // zoekVolgorde blijft gelijk aan volgordeVoorPoi met de voorleestalen
  assert.deepStrictEqual(
    zoekVolgorde({ voorlees1: 'es', voorlees2: 'en' }, 'nl', 'it'),
    volgordeVoorPoi(['es', 'en'], 'it')
  )
})

test('keuzelijst op alfabet van de naam in de bedieningstaal', () => {
  const o = voorleesOpties()
  assert.strictEqual(o.length, VOORLEES_TALEN.length)
  const namen = o.map((x) => x.naam)
  assert.deepStrictEqual(
    namen,
    [...namen].sort((a, b) => a.localeCompare(b))
  )
  assert.strictEqual(o[0].naam, 'Baskisch')
  zetTaal('en')
  assert.strictEqual(voorleesOpties()[0].naam, 'Basque')
  zetTaal('nl')
})

test('teksten: "Spaans → Engels" en "Spaans, Engels"', () => {
  assert.strictEqual(volgordeTekst(['es', 'en']), 'Spaans → Engels')
  assert.strictEqual(lijstTekst(['es', 'en']), 'Spaans, Engels')
  assert.strictEqual(lijstTekst([]), '')
})

test('oude eigen volgorde → 1e en 2e keus (V4b)', () => {
  assert.deepStrictEqual(voorleesUitOudeKeuze({ modus: 'eigen', talen: ['de', 'nl', 'en'] }), {
    voorlees1: 'de',
    voorlees2: 'nl',
  })
  assert.deepStrictEqual(voorleesUitOudeKeuze({ modus: 'eigen', talen: ['sv'] }), {
    voorlees1: 'sv',
    voorlees2: 'geen',
  })
  assert.deepStrictEqual(voorleesUitOudeKeuze({ modus: 'eigen', talen: ['xx', 'it'] }), {
    voorlees1: 'it',
    voorlees2: 'geen',
  })
  assert.strictEqual(voorleesUitOudeKeuze({ modus: 'auto', talen: ['de'] }), null)
  assert.strictEqual(voorleesUitOudeKeuze({ modus: 'eigen', talen: [] }), null)
  assert.strictEqual(voorleesUitOudeKeuze(null), null)
  assert.strictEqual(voorleesUitOudeKeuze('kapot'), null)
})

console.log(`\n${geslaagd} tests geslaagd.`)
