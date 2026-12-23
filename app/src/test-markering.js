/**
 * test-markering.js
 *
 * Netwerkloze test voor markering.js (0.37.0-beta, MK1c, MK5a): stukken
 * tekst in een andere taal in de beschrijving van een eigen POI.
 *
 * Uitvoeren vanuit app/:  node src/test-markering.js
 */
import assert from 'node:assert'

const { heeftMarkering, markeringCode, markeringDelen, ontleed, zonderMarkering } = await import(
  './markering.js'
)

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log('ok - ' + naam)
}

const ZIN1 = 'In deze stad met de naam [Charleville-Mézières] kan je een [{fr}tasse de thé] drinken.'
const ZIN2 =
  'hier in [{fr}Bastogne] staat u voor het [{en}statue of the chief commander] ofwel generaal Patton'

test('markeringCode: zoals de kolom lang', () => {
  assert.strictEqual(markeringCode('fr'), 'fr')
  assert.strictEqual(markeringCode('FR'), 'fr')
  assert.strictEqual(markeringCode('pt_br'), 'pt-BR')
  assert.strictEqual(markeringCode(' de '), 'de')
  assert.strictEqual(markeringCode('Frans'), '')
  assert.strictEqual(markeringCode('mul'), '')
  assert.strictEqual(markeringCode(''), '')
})

test('heeftMarkering', () => {
  assert.strictEqual(heeftMarkering(ZIN1), true)
  assert.strictEqual(heeftMarkering('Gewone tekst.'), false)
  assert.strictEqual(heeftMarkering(''), false)
})

test('ontleed: zonder code, met code, gewone tekst', () => {
  assert.deepStrictEqual(ontleed(ZIN1), [
    { tekst: 'In deze stad met de naam ', code: null },
    { tekst: 'Charleville-Mézières', code: '' },
    { tekst: ' kan je een ', code: null },
    { tekst: 'tasse de thé', code: 'fr' },
    { tekst: ' drinken.', code: null },
  ])
})

test('ontleed: meerdere talen in één tekst', () => {
  assert.deepStrictEqual(
    ontleed(ZIN2).map((s) => s.code),
    [null, 'fr', null, 'en', null]
  )
})

test('zonderMarkering: haakjes en codes weg', () => {
  assert.strictEqual(
    zonderMarkering(ZIN1),
    'In deze stad met de naam Charleville-Mézières kan je een tasse de thé drinken.'
  )
  assert.strictEqual(
    zonderMarkering(ZIN2),
    'hier in Bastogne staat u voor het statue of the chief commander ofwel generaal Patton'
  )
})

test('zonderMarkering: tekst zonder haakjes precies gelijk (stemsleutel ElevenLabs)', () => {
  const t = '  Bankjes  aan de Berkel.  '
  assert.strictEqual(zonderMarkering(t), t)
  assert.strictEqual(zonderMarkering(null), '')
})

test('MK5a: onbekende taalcode → gewone tekst zonder haakjes', () => {
  assert.deepStrictEqual(ontleed('een [{xx}term] hier'), [{ tekst: 'een term hier', code: null }])
  assert.strictEqual(zonderMarkering('een [{Frans}term] hier'), 'een term hier')
})

test('MK5a: haakje zonder sluithaakje of los sluithaakje → weg', () => {
  assert.strictEqual(zonderMarkering('in [{fr}Bastogne staat'), 'in Bastogne staat')
  assert.strictEqual(zonderMarkering('in [Bastogne staat'), 'in Bastogne staat')
  assert.strictEqual(zonderMarkering('in Bastogne] staat'), 'in Bastogne staat')
  assert.deepStrictEqual(ontleed('in [{fr}Bastogne staat'), [{ tekst: 'in Bastogne staat', code: null }])
})

test('lege markering valt weg', () => {
  assert.strictEqual(zonderMarkering('a [] b [{fr} ] c'), 'a b c')
})

test('notitie zonder code ([NB: …]) volgt de naam (advies: altijd de code erbij)', () => {
  assert.deepStrictEqual(ontleed('Open [NB: alleen zondag]'), [
    { tekst: 'Open ', code: null },
    { tekst: 'NB: alleen zondag', code: '' },
  ])
})

test('markeringDelen: stem per stuk, zonder code = taal van de naam', () => {
  assert.deepStrictEqual(markeringDelen(ZIN1, { tekstTaal: 'nl-NL', naamTaal: 'fr' }), [
    { tekst: 'In deze stad met de naam', lang: 'nl-NL' },
    { tekst: 'Charleville-Mézières', lang: 'fr' },
    { tekst: 'kan je een', lang: 'nl-NL' },
    { tekst: 'tasse de thé', lang: 'fr' },
    { tekst: 'drinken.', lang: 'nl-NL' },
  ])
})

test('markeringDelen: zonder naamtaal volgt [term] de tekst', () => {
  assert.deepStrictEqual(markeringDelen('in [Bastogne] staat', { tekstTaal: 'nl-NL' }), [
    { tekst: 'in', lang: 'nl-NL' },
    { tekst: 'Bastogne', lang: 'nl-NL' },
    { tekst: 'staat', lang: 'nl-NL' },
  ])
})

test('markeringDelen: stem-functie voor codes', () => {
  const stem = (c) => (c === 'nl' ? 'nl-NL' : c)
  assert.deepStrictEqual(markeringDelen('[{nl}Kerk] und [{de}Kirche]', { tekstTaal: 'de', stem }), [
    { tekst: 'Kerk', lang: 'nl-NL' },
    { tekst: 'und', lang: 'de' },
    { tekst: 'Kirche', lang: 'de' },
  ])
})

test('PT1a: leesteken na een markering gaat mee met het gemarkeerde stuk', () => {
  assert.deepStrictEqual(
    markeringDelen('of [{fr}Marché aux Puces de Saint-Ouen]. Ondanks dat', { tekstTaal: 'nl-NL' }),
    [
      { tekst: 'of', lang: 'nl-NL' },
      { tekst: 'Marché aux Puces de Saint-Ouen.', lang: 'fr' },
      { tekst: 'Ondanks dat', lang: 'nl-NL' },
    ]
  )
  assert.deepStrictEqual(markeringDelen('in [{fr}Bastogne], [{en}Patton]?', { tekstTaal: 'nl-NL' }), [
    { tekst: 'in', lang: 'nl-NL' },
    { tekst: 'Bastogne,', lang: 'fr' },
    { tekst: 'Patton?', lang: 'en' },
  ])
  // Tekst die met een leesteken begint (geen stuk ervoor) blijft zoals hij is.
  assert.deepStrictEqual(markeringDelen('… en [{fr}Lille]', { tekstTaal: 'nl-NL' })[0], {
    tekst: '… en',
    lang: 'nl-NL',
  })
  // Scherm/export ongewijzigd.
  assert.strictEqual(zonderMarkering('of [{fr}Saint-Ouen]. Ondanks'), 'of Saint-Ouen. Ondanks')
})

console.log(`\nAlle ${geslaagd} controles geslaagd.`)
