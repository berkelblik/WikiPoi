/**
 * test-instellingen.js
 *
 * Netwerkloze tests voor instellingen.js (0.22.0; taal sinds 0.23.0;
 * voorleestaal en overname oude taalkeuze sinds 0.24.0).
 * Uitvoeren: node src/test-instellingen.js (vanuit app/)
 */
import assert from 'node:assert'
import {
  INSTELLINGEN_SLEUTEL,
  STANDAARD_INSTELLINGEN,
  normaliseer,
  leesInstellingen,
  bewaarInstellingen,
  standaardTerug,
  migreerTaalKeuze,
  OUDE_TAALKEUZE_SLEUTEL,
  kmTekst,
} from './instellingen.js'
import { grensMeters, EIGEN_MAX_METERS } from './zoekbron.js'
import { zetTaal } from './vertaal.js'

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log('OK  ' + naam)
}

function nepOpslag() {
  const d = {}
  return {
    getItem: (k) => (k in d ? d[k] : null),
    setItem: (k, v) => (d[k] = String(v)),
    removeItem: (k) => delete d[k],
    d,
  }
}
const kapot = {
  getItem() {
    throw new Error('geen toegang')
  },
  setItem() {
    throw new Error('geen toegang')
  },
  removeItem() {
    throw new Error('geen toegang')
  },
}

test('standaard: 2 km, zonder tekst uit, 250 m, fietser, 10 s, update aan, taal automatisch, voorlezen bediening/en, opnieuw na 10 min', () => {
  assert.deepStrictEqual(leesInstellingen(nepOpslag()), {
    eigenMaxM: 2000,
    ookZonderTekst: false,
    corridorM: 250,
    vervoer: 'fietser',
    keuzeS: 10,
    updateAuto: true,
    taal: 'auto',
    voorlees1: 'bediening',
    voorlees2: 'en',
    herhaalMin: 10,
    stemSoort: 'android',
  })
  assert.strictEqual(STANDAARD_INSTELLINGEN.eigenMaxM, EIGEN_MAX_METERS)
})

test('bewaren en teruglezen', () => {
  const o = nepOpslag()
  const inst = {
    eigenMaxM: 1000,
    ookZonderTekst: true,
    corridorM: 150,
    vervoer: 'wandelaar',
    keuzeS: 15,
    updateAuto: false,
    taal: 'en',
    voorlees1: 'es',
    voorlees2: 'geen',
    herhaalMin: 30,
    stemSoort: 'man',
  }
  assert.deepStrictEqual(bewaarInstellingen(inst, o), inst)
  assert.deepStrictEqual(leesInstellingen(o), inst)
  assert.ok(o.d[INSTELLINGEN_SLEUTEL].includes('"eigenMaxM":1000'))
})

test('ongeldige waarden vallen per veld terug op de standaard', () => {
  const n = normaliseer({ eigenMaxM: 1500, ookZonderTekst: 'ja', corridorM: 260, vervoer: 'auto', keuzeS: 7, updateAuto: false })
  assert.deepStrictEqual(n, { ...STANDAARD_INSTELLINGEN, updateAuto: false })
  assert.strictEqual(normaliseer({ corridorM: 25 }).corridorM, 250)
  assert.strictEqual(normaliseer({ corridorM: 525 }).corridorM, 250)
  assert.strictEqual(normaliseer({ corridorM: 500 }).corridorM, 500)
})

test('opnieuw voorlezen (0.25.3, H2b): 10/30/60/0, anders 10', () => {
  for (const m of [10, 30, 60, 0]) assert.strictEqual(normaliseer({ herhaalMin: m }).herhaalMin, m)
  for (const m of [5, '10', null, -1]) assert.strictEqual(normaliseer({ herhaalMin: m }).herhaalMin, 10)
  assert.strictEqual(STANDAARD_INSTELLINGEN.herhaalMin, 10)
})

test('taal: auto, nl, en, de, fr, es, it; iets anders → auto', () => {
  for (const taal of ['auto', 'nl', 'en', 'de', 'fr', 'es', 'it']) assert.strictEqual(normaliseer({ taal }).taal, taal)
  for (const taal of ['pt', 'NL', '', null, 3]) assert.strictEqual(normaliseer({ taal }).taal, 'auto')
})

test('voorleestaal: ongeldige waarden → bediening / en', () => {
  assert.strictEqual(normaliseer({ voorlees1: 'tr' }).voorlees1, 'tr')
  assert.strictEqual(normaliseer({ voorlees1: 'geen' }).voorlees1, 'bediening')
  assert.strictEqual(normaliseer({ voorlees1: 'xx' }).voorlees1, 'bediening')
  assert.strictEqual(normaliseer({ voorlees2: 'geen' }).voorlees2, 'geen')
  assert.strictEqual(normaliseer({ voorlees2: 'bediening' }).voorlees2, 'en')
})

test('oude eigen volgorde uit stap 2 wordt één keer voorleestaal 1/2 (V4b)', () => {
  const o = nepOpslag()
  // Instellingen zoals 0.23.5 ze bewaarde: zonder voorleestaal.
  o.setItem(INSTELLINGEN_SLEUTEL, JSON.stringify({ keuzeS: 15, taal: 'auto' }))
  o.setItem(OUDE_TAALKEUZE_SLEUTEL, JSON.stringify({ modus: 'eigen', talen: ['de', 'nl'] }))
  assert.strictEqual(migreerTaalKeuze(o), true)
  const i = leesInstellingen(o)
  assert.strictEqual(i.voorlees1, 'de')
  assert.strictEqual(i.voorlees2, 'nl')
  assert.strictEqual(i.keuzeS, 15)
  assert.ok(!(OUDE_TAALKEUZE_SLEUTEL in o.d))
  // tweede keer: niets meer te doen
  assert.strictEqual(migreerTaalKeuze(o), false)
})

test('oude keuze automatisch, kapot of voorleestaal al ingesteld: alleen opruimen', () => {
  const a = nepOpslag()
  a.setItem(OUDE_TAALKEUZE_SLEUTEL, JSON.stringify({ modus: 'auto', talen: [] }))
  assert.strictEqual(migreerTaalKeuze(a), false)
  assert.ok(!(OUDE_TAALKEUZE_SLEUTEL in a.d))
  assert.ok(!(INSTELLINGEN_SLEUTEL in a.d))
  const b = nepOpslag()
  b.setItem(OUDE_TAALKEUZE_SLEUTEL, '{kapot')
  assert.strictEqual(migreerTaalKeuze(b), false)
  assert.ok(!(OUDE_TAALKEUZE_SLEUTEL in b.d))
  const c = nepOpslag()
  bewaarInstellingen({ voorlees1: 'fr' }, c)
  c.setItem(OUDE_TAALKEUZE_SLEUTEL, JSON.stringify({ modus: 'eigen', talen: ['de'] }))
  assert.strictEqual(migreerTaalKeuze(c), false)
  assert.strictEqual(leesInstellingen(c).voorlees1, 'fr')
  assert.strictEqual(migreerTaalKeuze(nepOpslag()), false)
  assert.strictEqual(migreerTaalKeuze(kapot), false)
  assert.strictEqual(migreerTaalKeuze(null), false)
})

test('kapotte JSON of opslag zonder toegang → standaard', () => {
  const o = nepOpslag()
  o.setItem(INSTELLINGEN_SLEUTEL, '{kapot')
  assert.deepStrictEqual(leesInstellingen(o), { ...STANDAARD_INSTELLINGEN })
  assert.deepStrictEqual(leesInstellingen(kapot), { ...STANDAARD_INSTELLINGEN })
  assert.strictEqual(bewaarInstellingen({ keuzeS: 5 }, kapot).keuzeS, 5)
  assert.deepStrictEqual(leesInstellingen(null), { ...STANDAARD_INSTELLINGEN })
})

test('standaardwaarden terugzetten wist de sleutel', () => {
  const o = nepOpslag()
  bewaarInstellingen({ keuzeS: 20 }, o)
  assert.deepStrictEqual(standaardTerug(o), { ...STANDAARD_INSTELLINGEN })
  assert.ok(!(INSTELLINGEN_SLEUTEL in o.d))
})

test('kmTekst: 0,5 km / 1 km / 2 km / 5 km', () => {
  assert.deepStrictEqual([500, 1000, 2000, 5000].map(kmTekst), ['0,5 km', '1 km', '2 km', '5 km'])
  zetTaal('en')
  assert.strictEqual(kmTekst(500), '0.5 km')
  zetTaal('nl')
})

test('grensMeters volgt de ingestelde grens eigen POI\'s', () => {
  assert.strictEqual(grensMeters(true, 'altijd', 250, 1000), 1000)
  assert.strictEqual(grensMeters(true, 'altijd', 250), EIGEN_MAX_METERS)
  assert.strictEqual(grensMeters(true, 'corridor', 250, 1000), 250)
  assert.strictEqual(grensMeters(false, 'altijd', 300, 5000), 300)
})

test('soort stem (GV1a): ongeldig → android', () => {
  assert.strictEqual(normaliseer({ stemSoort: 'vrouw' }).stemSoort, 'vrouw')
  assert.strictEqual(normaliseer({ stemSoort: 'robot' }).stemSoort, 'android')
})

console.log(`Alle ${geslaagd} controles geslaagd.`)
