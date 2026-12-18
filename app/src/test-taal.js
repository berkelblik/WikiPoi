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

const { bekendeTekstTaal, toelichtingTaal } = await import('./taal.js')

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

console.log(`${geslaagd} tests geslaagd.`)
