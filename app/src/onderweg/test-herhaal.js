/**
 * test-herhaal.js
 *
 * Netwerkloze test voor herhaal.js (0.25.3, H1a/H2b): opnieuw voorlezen pas
 * na het verlaten van de cirkel én na de wachttijd.
 *
 * Uitvoeren vanuit app/:  node src/onderweg/test-herhaal.js
 */
import assert from 'node:assert'
import {
  HERHAAL_KEUZES,
  STANDAARD_HERHAAL_MIN,
  UIT_MARGE_M,
  wachtMs,
  werkBij,
  magOpnieuw,
  noteer,
} from './herhaal.js'

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log('ok - ' + naam)
}

const MIN = 60000
const poi = (afstand, straal = 100) => [{ id: 'Q1', afstandTriggerpunt: afstand, straal }]

test('keuzes en wachttijd: 10/30/60 min, 0 = nooit', () => {
  assert.deepStrictEqual(HERHAAL_KEUZES, [10, 30, 60, 0])
  assert.strictEqual(STANDAARD_HERHAAL_MIN, 10)
  assert.strictEqual(wachtMs(10), 10 * MIN)
  assert.strictEqual(wachtMs(0), 0)
  assert.strictEqual(wachtMs(7), 0)
  assert.strictEqual(wachtMs(undefined), 0)
})

test('heen en terug: na de cirkel uit en 30 min weer → opnieuw', () => {
  const s = {}
  noteer(s, 'Q1', 0)
  werkBij(s, poi(400))
  assert.strictEqual(magOpnieuw(s, 'Q1', 30 * MIN, wachtMs(10)), true)
})

test('pauze binnen de cirkel: na 30 min nog niet opnieuw', () => {
  const s = {}
  noteer(s, 'Q1', 0)
  werkBij(s, poi(50))
  assert.strictEqual(magOpnieuw(s, 'Q1', 30 * MIN, wachtMs(10)), false)
})

test('wel de cirkel uit, maar te vroeg terug → nog niet', () => {
  const s = {}
  noteer(s, 'Q1', 0)
  werkBij(s, poi(400))
  assert.strictEqual(magOpnieuw(s, 'Q1', 9 * MIN, wachtMs(10)), false)
  assert.strictEqual(magOpnieuw(s, 'Q1', 10 * MIN, wachtMs(10)), true)
})

test('net over de rand (GPS-ruis) telt niet als "uit de cirkel"', () => {
  const s = {}
  noteer(s, 'Q1', 0)
  werkBij(s, poi(100 + UIT_MARGE_M))
  assert.strictEqual(magOpnieuw(s, 'Q1', 60 * MIN, wachtMs(10)), false)
  werkBij(s, poi(100 + UIT_MARGE_M + 1))
  assert.strictEqual(magOpnieuw(s, 'Q1', 60 * MIN, wachtMs(10)), true)
})

test('instelling "nooit": nooit opnieuw', () => {
  const s = {}
  noteer(s, 'Q1', 0)
  werkBij(s, poi(5000))
  assert.strictEqual(magOpnieuw(s, 'Q1', 600 * MIN, wachtMs(0)), false)
})

test('na opnieuw voorlezen begint het opnieuw: eerst weer de cirkel uit', () => {
  const s = {}
  noteer(s, 'Q1', 0)
  werkBij(s, poi(400))
  noteer(s, 'Q1', 30 * MIN)
  assert.strictEqual(magOpnieuw(s, 'Q1', 60 * MIN, wachtMs(10)), false)
  werkBij(s, poi(400))
  assert.strictEqual(magOpnieuw(s, 'Q1', 60 * MIN, wachtMs(10)), true)
})

test('onbekende POI (nog nooit aan de beurt) of zonder afstand → niet opnieuw', () => {
  const s = {}
  assert.strictEqual(magOpnieuw(s, 'Q9', 60 * MIN, wachtMs(10)), false)
  noteer(s, 'Q1', 0)
  werkBij(s, [{ id: 'Q1', afstandTriggerpunt: null, straal: 100 }])
  assert.strictEqual(magOpnieuw(s, 'Q1', 60 * MIN, wachtMs(10)), false)
})

console.log(`${geslaagd} tests geslaagd.`)
