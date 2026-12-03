/**
 * test-poiMelding.js
 *
 * Netwerkloze test voor poiMelding.js (0.30.1-beta, N2a–N2e): inhoud van de
 * melding, vaste nummers, bijwerken alleen bij een zichtbare verandering en
 * weghalen na de cirkel uit (straal + marge).
 *
 * Uitvoeren vanuit app/:  node src/onderweg/test-poiMelding.js
 */
import assert from 'node:assert'
import {
  EERSTE_ID,
  BEL_MELDING_MS,
  klokTeken,
  maakStaat,
  meldingId,
  afstandKort,
  meldingInhoud,
  noteerGetoond,
  noteerWeg,
  heeftMelding,
  bijPositie,
} from './poiMelding.js'
import { UIT_MARGE_M } from './herhaal.js'

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log('ok - ' + naam)
}

const opUur = (u) => `op ${u} uur`

test('klokteken 1–12, anders leeg', () => {
  assert.strictEqual(klokTeken(1), '🕐')
  assert.strictEqual(klokTeken(2), '🕑')
  assert.strictEqual(klokTeken(12), '🕛')
  assert.strictEqual(klokTeken(0), '')
  assert.strictEqual(klokTeken(13), '')
  assert.strictEqual(klokTeken(null), '')
  assert.strictEqual(klokTeken(2.5), '')
})

test('bel-wachttijd langer dan de fietsbel (2,4 s)', () => {
  assert.ok(BEL_MELDING_MS >= 2400 && BEL_MELDING_MS <= 4000)
})

test('vast nummer per POI, oplopend vanaf EERSTE_ID', () => {
  const s = maakStaat()
  assert.strictEqual(meldingId(s, 'Q1'), EERSTE_ID)
  assert.strictEqual(meldingId(s, 'Q2'), EERSTE_ID + 1)
  assert.strictEqual(meldingId(s, 'Q1'), EERSTE_ID)
  assert.strictEqual(meldingId(s, 5), EERSTE_ID + 2)
  assert.strictEqual(meldingId(s, '5'), EERSTE_ID + 2)
})

test('afstand kort: op 10 m, vanaf 1 km met komma', () => {
  assert.strictEqual(afstandKort(96), '100 m')
  assert.strictEqual(afstandKort(4), '0 m')
  assert.strictEqual(afstandKort(1234), '1,2 km')
  assert.strictEqual(afstandKort(1234, false), '1.2 km')
  assert.strictEqual(afstandKort(null), '')
  assert.strictEqual(afstandKort(-5), '')
})

test('inhoud: klokteken + naam, "op 2 uur · 100 m", korte toelichting', () => {
  const i = meldingInhoud(
    { label: 'Hervormde kerk', klok: 2, afstandPoi: 98 },
    { opUur, toelichting: 'Een kerk.  Gebouwd in 1400.' }
  )
  assert.strictEqual(i.titel, '🕑 Hervormde kerk')
  assert.strictEqual(i.tekst, 'op 2 uur · 100 m')
  assert.strictEqual(i.lang, 'Een kerk. Gebouwd in 1400.')
})

test('inhoud zonder klokrichting of afstand', () => {
  const i = meldingInhoud({ label: 'Molen', klok: null, afstandPoi: null }, { opUur })
  assert.strictEqual(i.titel, 'Molen')
  assert.strictEqual(i.tekst, '')
  assert.strictEqual(i.lang, '')
  const j = meldingInhoud({ label: 'Molen', klok: 3, afstandPoi: 40 }, {})
  assert.strictEqual(j.tekst, '40 m')
})

test('lange toelichting: afgekapt op een zin of met …', () => {
  const zin = 'Dit is een lange zin over de geschiedenis van de kerk en het dorp eromheen. '
  const i = meldingInhoud({ label: 'X' }, { toelichting: zin.repeat(10) })
  assert.ok(i.lang.length <= 240)
  assert.ok(i.lang.endsWith('.'))
  const lang = 'woord '.repeat(100)
  const j = meldingInhoud({ label: 'X' }, { toelichting: lang })
  assert.ok(j.lang.endsWith(' …'))
  assert.ok(j.lang.length <= 242)
})

test('getoond / weg / heeftMelding', () => {
  const s = maakStaat()
  assert.strictEqual(heeftMelding(s, 'Q1'), false)
  noteerGetoond(s, 'Q1', 'a|b')
  assert.strictEqual(heeftMelding(s, 'Q1'), true)
  noteerWeg(s, 'Q1')
  assert.strictEqual(heeftMelding(s, 'Q1'), false)
})

const inhoud = (p) => meldingInhoud(p, { opUur })
const poi = (afstand, klok = 2, straal = 100) => ({
  id: 'Q1',
  label: 'Kerk',
  klok,
  afstandPoi: afstand,
  afstandTriggerpunt: afstand,
  straal,
})

test('bij positie: niets als er geen melding staat', () => {
  const r = bijPositie(maakStaat(), [poi(50)], inhoud)
  assert.deepStrictEqual(r, { weg: [], bijwerken: [] })
})

test('bij positie: alleen bijwerken als klok of afstand zichtbaar verandert', () => {
  const s = maakStaat()
  const i = inhoud(poi(98))
  noteerGetoond(s, 'Q1', i.titel + '|' + i.tekst)
  assert.strictEqual(bijPositie(s, [poi(101)], inhoud).bijwerken.length, 0) // beide "100 m"
  const r = bijPositie(s, [poi(80)], inhoud)
  assert.strictEqual(r.bijwerken.length, 1)
  assert.strictEqual(r.bijwerken[0].inhoud.tekst, 'op 2 uur · 80 m')
  assert.strictEqual(bijPositie(s, [poi(98, 3)], inhoud).bijwerken.length, 1) // andere klok
  assert.deepStrictEqual(bijPositie(s, [poi(98)], inhoud).weg, [])
})

test('bij positie: weg pas buiten straal + marge', () => {
  const s = maakStaat()
  noteerGetoond(s, 'Q1', 'x')
  assert.deepStrictEqual(bijPositie(s, [poi(100 + UIT_MARGE_M)], inhoud).weg, [])
  assert.deepStrictEqual(bijPositie(s, [poi(100 + UIT_MARGE_M + 1)], inhoud).weg, ['Q1'])
})

test('bij positie: weg als de POI ontbreekt of geen afstand heeft', () => {
  const s = maakStaat()
  noteerGetoond(s, 'Q7', 'x')
  noteerGetoond(s, 'Q1', 'x')
  const r = bijPositie(s, [{ ...poi(50), afstandTriggerpunt: null }], inhoud)
  assert.deepStrictEqual(r.weg.map(String).sort(), ['Q1', 'Q7'])
})

test('bij positie: getal-id blijft een getal', () => {
  const s = maakStaat()
  noteerGetoond(s, 5, 'x')
  const r = bijPositie(s, [{ ...poi(500), id: 5 }], inhoud)
  assert.deepStrictEqual(r.weg, [5])
})

console.log(`${geslaagd} tests geslaagd.`)
