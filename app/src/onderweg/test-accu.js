/**
 * test-accu.js
 *
 * Netwerkloze test voor accu.js (0.30.2-beta, Z1a): accupercentage bij de
 * start, hoogstens eens per minuut meten, eens per 10 min in het logboek,
 * samenvatting bij Stop.
 *
 * Uitvoeren vanuit app/:  node src/onderweg/test-accu.js
 */
import assert from 'node:assert'
import { ACCU_MEET_MS, ACCU_LOG_MS, leesAccu, accuRegel, accuSamenvatting, maakAccuMeter } from './accu.js'

let geslaagd = 0
async function test(naam, fn) {
  await fn()
  geslaagd += 1
  console.log('ok - ' + naam)
}

const MIN = 60000

await test('leesAccu: 0–1 → procent, laden, onbekend → null', () => {
  assert.deepStrictEqual(leesAccu({ batteryLevel: 0.873, isCharging: false }, 5), {
    niveau: 87,
    laden: false,
    tijd: 5,
  })
  assert.strictEqual(leesAccu({ batteryLevel: 1 }, 0).laden, null)
  assert.strictEqual(leesAccu({}, 0), null)
  assert.strictEqual(leesAccu(null, 0), null)
  assert.strictEqual(leesAccu({ batteryLevel: -1 }, 0), null)
  assert.strictEqual(leesAccu({ batteryLevel: 2 }, 0), null)
})

await test('accuRegel', () => {
  assert.strictEqual(accuRegel({ niveau: 87, laden: false }), '87% (laadt niet)')
  assert.strictEqual(accuRegel({ niveau: 87, laden: true }), '87% (laadt)')
  assert.strictEqual(accuRegel({ niveau: 87, laden: null }), '87%')
  assert.strictEqual(accuRegel(null), 'onbekend')
})

await test('samenvatting: verschil, duur, per uur, geladen', () => {
  const a = { niveau: 92, tijd: 0 }
  assert.strictEqual(
    accuSamenvatting(a, { niveau: 71, tijd: 95 * MIN }),
    '92% → 71% in 1 u 35 min (−21 procentpunt, ±13% per uur)'
  )
  assert.strictEqual(
    accuSamenvatting(a, { niveau: 90, tijd: 10 * MIN }),
    '92% → 90% in 10 min (−2 procentpunt)'
  )
  assert.strictEqual(
    accuSamenvatting(a, { niveau: 95, tijd: 60 * MIN }, true),
    '92% → 95% in 1 u 0 min (+3 procentpunt, telefoon heeft tussendoor geladen)'
  )
  assert.strictEqual(accuSamenvatting(null, a), 'onbekend')
  assert.strictEqual(accuSamenvatting(a, { niveau: 92, tijd: 5 * MIN }), '92% → 92% in 5 min (0 procentpunt)')
})

function opzet(niveaus) {
  let tijd = 0
  const regels = []
  let i = 0
  let aantalMetingen = 0
  const meter = maakAccuMeter({
    meet: () => {
      aantalMetingen += 1
      const n = niveaus[Math.min(i, niveaus.length - 1)]
      i += 1
      if (n instanceof Error) throw n
      return n === null ? {} : { batteryLevel: n / 100, isCharging: false }
    },
    noteer: (soort, tekst) => regels.push(`${soort}: ${tekst}`),
    nu: () => tijd,
  })
  return {
    meter,
    regels,
    zet: (t) => {
      tijd = t
    },
    metingen: () => aantalMetingen,
  }
}

await test('start: regel; tik: hoogstens eens per minuut meten, eens per 10 min loggen', async () => {
  const o = opzet([90, 90, 89, 89, 89, 89, 89, 89, 89, 89, 88, 88])
  await o.meter.start()
  assert.deepStrictEqual(o.regels, ['accu: 90% (laadt niet)'])
  o.zet(30000)
  assert.strictEqual(o.meter.tik(), null) // te vroeg
  for (let m = 1; m <= 11; m++) {
    o.zet(m * MIN)
    await o.meter.tik()
  }
  assert.strictEqual(o.metingen(), 12)
  assert.deepStrictEqual(o.regels, ['accu: 90% (laadt niet)', 'accu: 88% (laadt niet)']) // na 10 min
  o.meter.stop()
  assert.strictEqual(o.regels[2], 'accu: rit: 90% → 88% in 11 min (−2 procentpunt)')
  assert.ok(ACCU_LOG_MS === 10 * ACCU_MEET_MS)
})

await test('geen tik na stop; stop twee keer = één samenvatting', async () => {
  const o = opzet([80])
  await o.meter.start()
  o.meter.stop()
  o.meter.stop()
  o.zet(5 * MIN)
  assert.strictEqual(o.meter.tik(), null)
  assert.strictEqual(o.regels.length, 2)
})

await test('onbekende waarde of fout bij de start: één regel, geen samenvatting', async () => {
  const o = opzet([null])
  await o.meter.start()
  assert.deepStrictEqual(o.regels, ['accu: onbekend (geen waarde)'])
  o.meter.stop()
  assert.strictEqual(o.regels.length, 1)
  const f = opzet([new Error('geen plugin')])
  await f.meter.start()
  assert.deepStrictEqual(f.regels, ['accu: onbekend (geen plugin)'])
  f.zet(2 * MIN)
  await f.meter.tik() // fout bij een tik: stil
  assert.strictEqual(f.regels.length, 1)
})

await test('antwoord na stop of nieuwe start telt niet', async () => {
  let los
  const regels = []
  const meter = maakAccuMeter({
    meet: () => new Promise((r) => (los = r)),
    noteer: (s, t) => regels.push(t),
    nu: () => 0,
  })
  const p = meter.start()
  meter.stop()
  los({ batteryLevel: 0.5 })
  await p
  assert.deepStrictEqual(regels, [])
})

console.log(`${geslaagd} tests geslaagd.`)
