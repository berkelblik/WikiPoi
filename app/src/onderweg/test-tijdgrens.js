/**
 * test-tijdgrens.js
 *
 * Netwerkloze tests voor tijdgrens.js (0.30.0-beta, A2b/A3): wachttijden die
 * ook verlopen via tik() als de timers van de WebView bevroren zijn.
 * Uitvoeren: node src/onderweg/test-tijdgrens.js (vanuit app/)
 */
import assert from 'node:assert'
import { maakTijdgrenzen } from './tijdgrens.js'

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log(`ok - ${naam}`)
}

// Nepklok en "bevroren" timers: die gaan alleen af als de test dat zegt.
function omgeving() {
  let t = 1000
  const timers = new Map()
  let volgnr = 0
  const tg = maakTijdgrenzen({
    nu: () => t,
    zetTimer: (fn, ms) => {
      volgnr += 1
      timers.set(volgnr, { fn, ms })
      return volgnr
    },
    wisTimer: (id) => timers.delete(id),
  })
  return {
    tg,
    timers,
    verstrijk: (ms) => {
      t += ms
    },
    laatTimersAfgaan: () => Array.from(timers.values()).forEach((x) => x.fn()),
  }
}

test('tik() vóór de tijd doet niets; erna wordt fn één keer uitgevoerd', () => {
  const o = omgeving()
  let n = 0
  o.tg.na(4000, () => n++)
  o.verstrijk(3999)
  assert.strictEqual(o.tg.tik(), 0)
  assert.strictEqual(n, 0)
  o.verstrijk(1)
  assert.strictEqual(o.tg.tik(), 1)
  assert.strictEqual(n, 1)
  o.laatTimersAfgaan()
  assert.strictEqual(n, 1, 'de timer mag fn niet nog eens uitvoeren')
  assert.strictEqual(o.tg.aantal(), 0)
})

test('timer eerst: tik() daarna voert niet nog eens uit', () => {
  const o = omgeving()
  let n = 0
  o.tg.na(1000, () => n++)
  o.laatTimersAfgaan()
  o.verstrijk(5000)
  o.tg.tik()
  assert.strictEqual(n, 1)
})

test('annuleren: noch tik() noch de timer voert uit', () => {
  const o = omgeving()
  let n = 0
  const annuleer = o.tg.na(1000, () => n++)
  annuleer()
  assert.strictEqual(o.timers.size, 0, 'timer gewist')
  o.verstrijk(2000)
  o.tg.tik()
  assert.strictEqual(n, 0)
})

test('bevroren klokjes (proefrit 3 dec): alles verloopt bij de eerstvolgende positie, vroegste eerst', () => {
  const o = omgeving()
  const volgorde = []
  o.tg.na(4000, () => volgorde.push('bel'))
  o.tg.na(1000, () => volgorde.push('tussenpoze'))
  o.tg.na(60000, () => volgorde.push('later'))
  o.verstrijk(5 * 60 * 1000)
  assert.strictEqual(o.tg.tik(), 3)
  assert.deepStrictEqual(volgorde, ['tussenpoze', 'bel', 'later'])
})

test('een fn die zelf een nieuwe wachttijd zet, werkt (wachtrij gaat door)', () => {
  const o = omgeving()
  let n = 0
  o.tg.na(1000, () => o.tg.na(1000, () => n++))
  o.verstrijk(1000)
  o.tg.tik()
  assert.strictEqual(n, 0)
  o.verstrijk(1000)
  o.tg.tik()
  assert.strictEqual(n, 1)
})

console.log(`Alle ${geslaagd} tests geslaagd.`)
