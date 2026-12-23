/**
 * test-stemGeslacht.js
 *
 * Netwerkloze test voor stemGeslacht.js (0.38.1-beta, GV1a–GV3a): man of
 * vrouw per stem van de Google-spraakengine.
 *
 * Uitvoeren vanuit app/:  node src/test-stemGeslacht.js
 */
import assert from 'node:assert'

const { geslachtVan } = await import('./stemGeslacht.js')

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log('ok - ' + naam)
}

test('bekende stemmen, met en zonder internet', () => {
  assert.strictEqual(geslachtVan('nl-nl-x-bmh-local'), 'man')
  assert.strictEqual(geslachtVan('nl-nl-x-lfc-network'), 'vrouw')
  assert.strictEqual(geslachtVan('fr-fr-x-frd-local'), 'man')
  assert.strictEqual(geslachtVan('de-de-x-deb-local'), 'man')
  assert.strictEqual(geslachtVan('en-us-x-sfg-local'), 'vrouw')
  assert.strictEqual(geslachtVan('fil-ph-x-fid-local'), 'man')
})

test('oude namen met #male/#female', () => {
  assert.strictEqual(geslachtVan('en-us-x-sfg#male_1-local'), 'man')
  assert.strictEqual(geslachtVan('en-us-x-sfg#female_2-local'), 'vrouw')
})

test('onbekend → null: algemene stem, andere engine, zelfde letters in een andere streek', () => {
  assert.strictEqual(geslachtVan('nl-NL-language'), null)
  assert.strictEqual(geslachtVan('Google français'), null)
  assert.strictEqual(geslachtVan('de-de-x-bmh-local'), null)
  assert.strictEqual(geslachtVan(''), null)
  assert.strictEqual(geslachtVan(undefined), null)
})

console.log(`\nAlle ${geslaagd} controles geslaagd.`)
