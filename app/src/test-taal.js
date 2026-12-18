/**
 * test-taal.js
 *
 * Netwerkloze test voor bekendeTekstTaal (taal.js, 0.35.1-beta, LC2a): de taal
 * van de toelichting zoals de bron hem opgeeft, zonder gok met de telefoontaal.
 *
 * Uitvoeren vanuit app/:  node src/test-taal.js
 */
import assert from 'node:assert'

Object.defineProperty(globalThis, 'navigator', { value: { language: 'nl-NL' }, configurable: true })

const { bekendeNaamTaal, bekendeTekstTaal, labelTaal, toelichtingTaal } = await import('./taal.js')

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log('ok - ' + naam)
}

test('samenvatting met taal (ook na DeepL)', () => {
  assert.strictEqual(bekendeTekstTaal({}, { summary: { lang: 'nl' } }), 'nl')
})
test('samenvatting zonder taal: artikel, dan URL', () => {
  assert.strictEqual(bekendeTekstTaal({ articleLanguage: 'de' }, { summary: {} }), 'de')
  assert.strictEqual(bekendeTekstTaal({ wikipediaUrl: 'https://fr.wikipedia.org/wiki/X' }, { summary: {} }), 'fr')
  assert.strictEqual(bekendeTekstTaal({ wikipediaUrl: 'https://simple.wikipedia.org/wiki/X' }, { summary: {} }), 'simple')
})
test('zonder samenvatting: taal van de Wikidata-omschrijving', () => {
  assert.strictEqual(bekendeTekstTaal({ descriptionLanguage: 'it' }, null), 'it')
})
test('onbekend of mul: null, geen telefoontaal (toelichtingTaal gokt wel)', () => {
  assert.strictEqual(bekendeTekstTaal({}, { summary: {} }), null)
  assert.strictEqual(bekendeTekstTaal({ descriptionLanguage: 'mul' }, null), null)
  assert.strictEqual(bekendeTekstTaal({}, null), null)
  assert.strictEqual(toelichtingTaal({}, null), 'nl-NL')
})

test('naamtaal: taal van het label of de titel', () => {
  assert.strictEqual(bekendeNaamTaal({ labelLanguage: 'fr' }, 'nl'), 'fr')
  assert.strictEqual(bekendeNaamTaal({ labelLanguage: 'de' }, null), 'de')
})
test('naamtaal mul of onbekend: taal van de tekst (NW2a), anders null', () => {
  assert.strictEqual(bekendeNaamTaal({ labelLanguage: 'mul' }, 'de'), 'de')
  assert.strictEqual(bekendeNaamTaal({}, 'cs'), 'cs')
  assert.strictEqual(bekendeNaamTaal({ labelLanguage: 'mul' }, ''), null)
  assert.strictEqual(bekendeNaamTaal(null, null), null)
})

test('eigen POI met namelang: naam met die stem (NW3a), zonder: telefoontaal', () => {
  assert.strictEqual(labelTaal({ eigen: true, labelLanguage: 'fr' }, 'nl-NL'), 'fr')
  assert.strictEqual(labelTaal({ eigen: true }, 'de'), 'nl-NL')
})

test('toelichtingTaal: eigen POI met kolom lang (0.37.0-beta, LV1a)', () => {
  assert.strictEqual(toelichtingTaal({ eigen: true, lang: 'de' }, null), 'de')
  assert.strictEqual(toelichtingTaal({ eigen: true, lang: 'nl' }, null), 'nl-NL')
  assert.strictEqual(toelichtingTaal({ eigen: true, lang: '' }, null), 'nl-NL')
  // Alleen bij eigen POI's.
  assert.strictEqual(toelichtingTaal({ lang: 'de' }, null), 'nl-NL')
})

console.log(`${geslaagd} tests geslaagd.`)
