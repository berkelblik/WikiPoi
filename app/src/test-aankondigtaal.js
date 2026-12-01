/**
 * test-aankondigtaal.js
 *
 * Netwerkloze test voor aankondigtaal.js (0.24.2, T1a): keuze van de taal
 * (telefoon, terugval bij geen zinnen of geen stem), afstand, klokzin,
 * aankondiging en pauzetekst in de 30 talen.
 *
 * Uitvoeren vanuit app/:  node src/test-aankondigtaal.js
 */
import assert from 'node:assert'

Object.defineProperty(globalThis, 'navigator', { value: { language: 'nl-NL' }, configurable: true })

const {
  AANKONDIG_TALEN,
  aankondigBasis,
  aankondigTaal,
  aankondigingIn,
  afstandTekst,
  kiesAankondigTaal,
  klokTekst,
  pauzeIn,
  zetAankondigTaal,
  categorieWoord,
} = await import('./aankondigtaal.js')
const { afstandZin, klokZin } = await import('./taal.js')
const { heeft, t, zetTaal } = await import('./vertaal.js')
const { aankondigingTekst, pauzeTekst } = await import('./onderweg/poiKeuze.js')

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log('OK  ' + naam)
}

test('30 talen, zonder dubbele; elke taal heeft een naam in de bediening', () => {
  assert.strictEqual(AANKONDIG_TALEN.length, 30)
  assert.strictEqual(new Set(AANKONDIG_TALEN).size, 30)
  AANKONDIG_TALEN.forEach((c) => assert.ok(heeft(`taal.${c}`), c))
})

test('aankondigBasis: regio weg, Noors Bokmål/Nynorsk → no', () => {
  assert.strictEqual(aankondigBasis('ur-PK'), 'ur')
  assert.strictEqual(aankondigBasis('nb-NO'), 'no')
  assert.strictEqual(aankondigBasis('nn_NO'), 'no')
  assert.strictEqual(aankondigBasis('zh-Hans-CN'), 'zh')
})

test('kiesAankondigTaal: telefoontaal met stem', () => {
  const k = kiesAankondigTaal({ telefoon: 'ur-PK', terugval: 'en-GB', stemmen: ['en-GB', 'ur_PK'] })
  assert.deepStrictEqual(k, { taal: 'ur-PK', reden: 'telefoon', telefoon: 'ur' })
})

test('kiesAankondigTaal: stemmen onbekend → telefoontaal', () => {
  assert.strictEqual(kiesAankondigTaal({ telefoon: 'pl-PL', terugval: 'nl-NL', stemmen: null }).taal, 'pl-PL')
})

test('kiesAankondigTaal: geen stem → bedieningstaal', () => {
  const k = kiesAankondigTaal({ telefoon: 'ur-PK', terugval: 'en-GB', stemmen: ['en-GB', 'nl-NL'] })
  assert.deepStrictEqual(k, { taal: 'en-GB', reden: 'geenStem', telefoon: 'ur' })
})

test('kiesAankondigTaal: taal niet in de lijst → bedieningstaal', () => {
  const k = kiesAankondigTaal({ telefoon: 'ja-JP', terugval: 'es-ES', stemmen: ['ja-JP'] })
  assert.deepStrictEqual(k, { taal: 'es-ES', reden: 'nietInLijst', telefoon: 'ja' })
})

test('Proef van Peter: telefoon nl, bediening es → aankondigingen Nederlands', () => {
  zetTaal('es')
  const k = kiesAankondigTaal({ telefoon: 'nl-NL', terugval: 'es-ES', stemmen: ['nl-NL', 'es-ES'] })
  zetAankondigTaal(k.taal)
  assert.strictEqual(klokZin(3).tekst, 'Op 3 uur.')
  assert.strictEqual(klokZin(3).lang, 'nl-NL')
  assert.strictEqual(afstandZin(915).tekst, 'Op 900 meter:')
  assert.strictEqual(aankondigingTekst(['A', 'B']), 'Hier twee bezienswaardigheden: A en B.')
  assert.strictEqual(pauzeTekst(1), 'Je hebt één bezienswaardigheid om te beluisteren.')
  // De zichtbare bediening blijft Spaans.
  assert.strictEqual(t('keuze.opsomming', { lijst: 'A', laatste: 'B' }), 'A y B')
  zetAankondigTaal(null)
  zetTaal('nl')
})

test('Niet gezet: stem van de bediening', () => {
  zetAankondigTaal(null)
  assert.strictEqual(aankondigTaal(), 'nl-NL')
})

test('Bedieningstalen in de telefoontaal: telwoorden van die taal', () => {
  assert.strictEqual(aankondigingIn(['A', 'B'], 'de-DE'), 'Hier sind zwei Sehenswürdigkeiten: A und B.')
  assert.strictEqual(
    aankondigingIn(['A', 'B', 'C', 'D', 'E'], 'it-IT'),
    'Ecco cinque luoghi di interesse: A, B, C e altri due.'
  )
  assert.strictEqual(pauzeIn(3, 'es-ES'), 'Tienes tres lugares de interés pendientes de escuchar.')
})

test('Nieuwe talen: afstand met getal achteraan (A3a), decimaalteken', () => {
  assert.strictEqual(afstandZin(915, 'ru-RU').tekst, 'Расстояние в метрах: 900.')
  assert.strictEqual(afstandZin(1234, 'pl-PL').tekst, 'Odległość w kilometrach: 1,2.')
  assert.strictEqual(afstandZin(2010, 'ur-PK').tekst, 'فاصلہ کلومیٹر میں: 2۔')
  assert.strictEqual(afstandZin(1530, 'hi-IN').tekst, 'दूरी किलोमीटर में: 1.5।')
  assert.strictEqual(afstandZin(915, 'zh-CN').tekst, '距离900米：')
  assert.strictEqual(afstandZin(1000, 'pt-PT').tekst, 'A 1 quilómetro:')
  assert.strictEqual(afstandZin(2500, 'pt-BR').tekst, 'A 2,5 quilómetros:')
  assert.strictEqual(afstandZin(915, 'nb-NO').tekst, 'Avstand i meter: 900.')
  assert.strictEqual(afstandZin(915, 'ja-JP'), null)
})

test('Klokzin: alleen bedieningstalen en Portugees (K1a)', () => {
  assert.strictEqual(klokZin(1, 'pt-PT').tekst, 'À 1 hora.')
  assert.strictEqual(klokZin(3, 'pt-BR').tekst, 'Às 3 horas.')
  assert.strictEqual(klokZin(3, 'ru-RU'), null)
  assert.strictEqual(klokZin(3, 'ur-PK'), null)
  assert.strictEqual(klokTekst('pl', 3), null)
})

test('Nieuwe talen: aankondiging en pauze', () => {
  assert.strictEqual(aankondigingIn(['A', 'B'], 'ru'), 'Достопримечательности рядом: 2. A и B.')
  assert.strictEqual(
    aankondigingIn(['A', 'B', 'C', 'D'], 'tr'),
    'Yakındaki görülecek yerler: 4. A, B, C ve diğerleri.'
  )
  assert.strictEqual(aankondigingIn(['A', 'B', 'C'], 'zh'), '附近有3个景点：A、B和C。')
  assert.strictEqual(aankondigingIn(['A', 'B', 'C', 'D'], 'zh'), '附近有4个景点：A、B、C等。')
  assert.strictEqual(aankondigingIn(['A', 'B'], 'ar'), 'معالم قريبة: 2. A و B.')
  assert.strictEqual(pauzeIn(12, 'ur'), 'سننے کے لیے مقامات: 12۔')
  assert.strictEqual(pauzeIn(1, 'sv'), 'Sevärdheter att lyssna på: 1.')
})

test('Elke taal: alle zinnen aanwezig, geen plaatshouders over', () => {
  AANKONDIG_TALEN.forEach((c) => {
    const delen = [
      afstandZin(915, c),
      afstandZin(1500, c),
      { tekst: aankondigingIn(['A', 'B'], c) },
      { tekst: aankondigingIn(['A', 'B', 'C', 'D', 'E'], c) },
      { tekst: aankondigingIn(['A'], c) },
      { tekst: pauzeIn(1, c) },
      { tekst: pauzeIn(7, c) },
    ]
    delen.forEach((d) => {
      assert.ok(d && d.tekst, c)
      assert.ok(!/[{}]|undefined/.test(d.tekst), `${c}: ${d.tekst}`)
    })
  })
})

test('categorieWoord: vijf categorieën in 30 talen, enkelvoud met dubbele punt (C1a, C2b)', () => {
  assert.strictEqual(categorieWoord('kerken', 'es-ES'), 'Iglesia:')
  assert.strictEqual(categorieWoord('molens', 'nl'), 'Molen:')
  assert.strictEqual(categorieWoord('kastelen', 'de-DE'), 'Burg:')
  assert.strictEqual(categorieWoord('musea', 'nb-NO'), 'Museum:')
  assert.strictEqual(categorieWoord('natuur', 'zh-CN'), '自然保护区：')
  assert.strictEqual(categorieWoord('gebouwd_erfgoed', 'es'), null)
  assert.strictEqual(categorieWoord('eigen', 'es'), null)
  assert.strictEqual(categorieWoord('kerken', 'ja'), null)
  AANKONDIG_TALEN.forEach((c) =>
    ['kerken', 'molens', 'musea', 'kastelen', 'natuur'].forEach((k) =>
      assert.ok(categorieWoord(k, c), `${c} ${k}`)
    )
  )
})

test('Afstand: onbekende taal en ongeldige afstand', () => {
  assert.strictEqual(afstandTekst('ja', { eenheid: 'm', waarde: 900 }), null)
  assert.strictEqual(afstandTekst('pl', null), null)
})

console.log(`\n${geslaagd} tests geslaagd.`)
