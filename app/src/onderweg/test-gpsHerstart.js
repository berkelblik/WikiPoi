/**
 * test-gpsHerstart.js
 *
 * Netwerkloze tests voor gpsHerstart.js (0.31.1-beta, G1a/G2a): achtergrond-GPS opnieuw
 * starten als hij met het scherm uit begon.
 * Uitvoeren: node src/onderweg/test-gpsHerstart.js (vanuit app/)
 */
import assert from 'node:assert'
import { startMetHerstart } from './gpsHerstart.js'

let geslaagd = 0
async function test(naam, fn) {
  await fn()
  geslaagd += 1
  console.log(`ok - ${naam}`)
}

// Nep-plugin en nep-pagina.
function omgeving({ zichtbaar = true, verbergBijStart = false } = {}) {
  const o = {
    zichtbaar,
    actief: [],
    volgnr: 0,
    luisteraars: new Set(),
    info: [],
    fouten: [],
    faalBijToevoegen: false,
  }
  o.voegToe = async () => {
    if (o.faalBijToevoegen) throw new Error('mislukt')
    o.volgnr += 1
    const id = 'w' + o.volgnr
    o.actief.push(id)
    if (verbergBijStart && o.volgnr === 1) o.zichtbaar = false
    return id
  }
  o.haalWeg = async (id) => {
    o.actief = o.actief.filter((x) => x !== id)
  }
  o.luister = (fn) => {
    o.luisteraars.add(fn)
    return () => o.luisteraars.delete(fn)
  }
  o.wissel = async (z) => {
    o.zichtbaar = z
    for (const fn of [...o.luisteraars]) await fn()
  }
  o.start = () =>
    startMetHerstart({
      voegToe: o.voegToe,
      haalWeg: o.haalWeg,
      zichtbaar: () => o.zichtbaar,
      luister: o.luister,
      onInfo: (t) => o.info.push(t),
      onFout: (e) => o.fouten.push(e),
    })
  return o
}

await test('gestart met het scherm aan: geen herstart, niet luisteren', async () => {
  const o = omgeving()
  const b = await o.start()
  assert.deepStrictEqual(o.info, ['achtergrond-GPS gestart met het scherm aan'])
  assert.strictEqual(b.herstartNodig(), false)
  assert.strictEqual(b.herstartGedaan(), false)
  assert.strictEqual(o.luisteraars.size, 0)
  assert.deepStrictEqual(o.actief, ['w1'])
})

await test('gestart met het scherm uit: herstart bij scherm aan, eerst nieuw dan oud weg', async () => {
  const o = omgeving({ zichtbaar: false })
  const b = await o.start()
  assert.strictEqual(o.info[0], 'achtergrond-GPS gestart met het scherm uit')
  assert.strictEqual(b.herstartNodig(), true)
  assert.strictEqual(b.herstartGedaan(), false)
  await o.wissel(false) // nog steeds verborgen: niets
  assert.deepStrictEqual(o.actief, ['w1'])
  await o.wissel(true)
  assert.deepStrictEqual(o.actief, ['w2'])
  assert.strictEqual(b.id(), 'w2')
  assert.strictEqual(b.herstartNodig(), false)
  assert.strictEqual(b.herstartGedaan(), true)
  assert.strictEqual(o.info[1], 'achtergrond-GPS opnieuw gestart (scherm aan)')
  assert.strictEqual(o.luisteraars.size, 0)
})

await test('maar één herstart', async () => {
  const o = omgeving({ zichtbaar: false })
  await o.start()
  await o.wissel(true)
  await o.wissel(false)
  await o.wissel(true)
  assert.strictEqual(o.volgnr, 2)
})

await test('scherm ging uit tijdens het starten: ook herstart', async () => {
  const o = omgeving({ verbergBijStart: true })
  const b = await o.start()
  assert.strictEqual(o.info[0], 'achtergrond-GPS gestart met het scherm uit')
  assert.strictEqual(b.herstartNodig(), true)
  await o.wissel(true)
  assert.deepStrictEqual(o.actief, ['w2'])
})

await test('stop vóór de herstart: watcher weg, niet meer luisteren', async () => {
  const o = omgeving({ zichtbaar: false })
  const b = await o.start()
  await b.stop()
  assert.deepStrictEqual(o.actief, [])
  assert.strictEqual(o.luisteraars.size, 0)
  await o.wissel(true)
  assert.deepStrictEqual(o.actief, [])
})

await test('stop na de herstart haalt de nieuwe watcher weg', async () => {
  const o = omgeving({ zichtbaar: false })
  const b = await o.start()
  await o.wissel(true)
  await b.stop()
  assert.deepStrictEqual(o.actief, [])
})

await test('fout bij de herstart: oude watcher blijft, fout gemeld, later opnieuw proberen', async () => {
  const o = omgeving({ zichtbaar: false })
  const b = await o.start()
  o.faalBijToevoegen = true
  await o.wissel(true)
  assert.deepStrictEqual(o.actief, ['w1'])
  assert.strictEqual(o.fouten.length, 1)
  assert.strictEqual(b.herstartNodig(), true)
  o.faalBijToevoegen = false
  await o.wissel(false)
  await o.wissel(true)
  assert.deepStrictEqual(o.actief, ['w2'])
})

console.log(`Alle ${geslaagd} tests geslaagd.`)
