/**
 * test-achtergrondAudio.js
 *
 * Netwerkloze test voor achtergrondAudio.js (0.30.7-beta, M9a + M4a): welke
 * mp3 via Android speelt en het zachter/normaal zetten van andere muziek.
 *
 * Uitvoeren vanuit app/:  node src/onderweg/test-achtergrondAudio.js
 */
import assert from 'node:assert'
import { androidBron, androidPad, kiesAfspelen, maakFocus, FOCUS_ANTWOORD_MS } from './achtergrondAudio.js'

let geslaagd = 0
async function test(naam, fn) {
  await fn()
  geslaagd += 1
  console.log('ok - ' + naam)
}

const KOPIE = 'http://localhost/_capacitor_file_/data/user/0/nl.berkelblik.wikipoi/files/wikipoi/kopie/1a2b3c4d.mp3'
const LINK = 'https://www.spannendegeschiedenis.nl/wp-content/uploads/2021/05/B-8-Staringkoepel-DEF-NL.mp3'

await test('androidBron: link en bewaard bestand wel, blob/data/andere localhost niet', () => {
  assert.strictEqual(androidBron(KOPIE), true)
  assert.strictEqual(androidBron('https://localhost/_capacitor_file_/x.mp3'), true)
  assert.strictEqual(androidBron(LINK), true)
  assert.strictEqual(androidBron('http://example.org/a.mp3'), true)
  assert.strictEqual(androidBron('blob:http://localhost/1234'), false)
  assert.strictEqual(androidBron('data:audio/mpeg;base64,AAAA'), false)
  assert.strictEqual(androidBron('http://localhost/assets/fietsbel.mp3'), false)
  assert.strictEqual(androidBron(''), false)
  assert.strictEqual(androidBron(null), false)
})

await test('androidPad: http en https (Capacitor 8), met poort en %-tekens; anders null', () => {
  const PAD = '/data/user/0/nl.berkelblik.wikipoi/files/wikipoi/kopie/1a2b3c4d.mp3'
  assert.strictEqual(androidPad(KOPIE), PAD)
  assert.strictEqual(androidPad(KOPIE.replace('http://', 'https://')), PAD)
  assert.strictEqual(
    androidPad('https://localhost/_capacitor_file_/data/user/0/nl.berkelblik.wikipoi/files/wikipoi/eleven/ab12.mp3'),
    '/data/user/0/nl.berkelblik.wikipoi/files/wikipoi/eleven/ab12.mp3'
  )
  assert.strictEqual(androidPad('http://localhost:8080/_capacitor_file_/a/b%20c.mp3'), '/a/b c.mp3')
  assert.strictEqual(androidPad('https://localhost/_capacitor_file_/a/b.mp3?v=2'), '/a/b.mp3')
  assert.strictEqual(androidPad('https://localhost/_capacitor_file_/a/100%.mp3'), '/a/100%.mp3')
  assert.strictEqual(androidPad(LINK), null)
  assert.strictEqual(androidPad('http://localhost/assets/fietsbel.mp3'), null)
  assert.strictEqual(androidPad('https://example.org/_capacitor_file_/a.mp3'), null)
  assert.strictEqual(androidPad('blob:https://localhost/1234'), null)
  assert.strictEqual(androidPad(''), null)
  assert.strictEqual(androidPad(null), null)
})

await test('kiesAfspelen: alleen op de achtergrond, met het onderdeel en een geschikte bron', () => {
  assert.strictEqual(kiesAfspelen({ src: KOPIE, achtergrond: true, androidMogelijk: true }), 'android')
  assert.strictEqual(kiesAfspelen({ src: LINK, achtergrond: true, androidMogelijk: true }), 'android')
  // ElevenLabs-stem zoals Capacitor 8 hem geeft (proefrit 9 dec).
  const ELEVEN = 'https://localhost/_capacitor_file_/data/user/0/nl.berkelblik.wikipoi/files/wikipoi/eleven/ab12.mp3'
  assert.strictEqual(kiesAfspelen({ src: ELEVEN, achtergrond: true, androidMogelijk: true }), 'android')
  // Zichtbaar of eco-scherm: ongewijzigd (Peter, 4 dec).
  assert.strictEqual(kiesAfspelen({ src: KOPIE, achtergrond: false, androidMogelijk: true }), 'html')
  // Webversie of oud toestel zonder het onderdeel.
  assert.strictEqual(kiesAfspelen({ src: KOPIE, achtergrond: true, androidMogelijk: false }), 'html')
  assert.strictEqual(kiesAfspelen({ src: 'blob:x', achtergrond: true, androidMogelijk: true }), 'html')
})

function nepFocus({ antwoord = { gekregen: true }, nooit = false, fout = null } = {}) {
  const log = []
  const aanroepen = []
  let wachters = []
  const f = maakFocus({
    aan: () => {
      aanroepen.push('aan')
      if (fout) return Promise.reject(new Error(fout))
      return nooit ? new Promise(() => {}) : Promise.resolve(antwoord)
    },
    uit: () => {
      aanroepen.push('uit')
      return Promise.resolve()
    },
    noteer: (soort, tekst) => log.push(soort + ' ' + tekst),
    wacht: (ms) =>
      new Promise((klaar) => {
        wachters.push({ ms, klaar })
      }),
  })
  const verloop = () => {
    const w = wachters
    wachters = []
    w.forEach((x) => x.klaar())
  }
  return { f, log, aanroepen, verloop, wachters: () => wachters }
}

await test('maakFocus: zachter en weer normaal, één keer', async () => {
  const n = nepFocus()
  assert.strictEqual(n.f.actief(), false)
  await n.f.begin()
  await n.f.begin()
  assert.strictEqual(n.f.actief(), true)
  await n.f.klaar()
  await n.f.klaar()
  assert.strictEqual(n.f.actief(), false)
  assert.deepStrictEqual(n.aanroepen, ['aan', 'uit'])
  assert.deepStrictEqual(n.log, ['muziek zachter', 'muziek weer normaal'])
})

await test('maakFocus: geweigerd → geen "weer normaal" in het logboek, wel teruggeven', async () => {
  const n = nepFocus({ antwoord: { gekregen: false } })
  await n.f.begin()
  await n.f.klaar()
  assert.deepStrictEqual(n.aanroepen, ['aan', 'uit'])
  assert.deepStrictEqual(n.log, ['muziek zachter geweigerd'])
})

await test('maakFocus: geen antwoord binnen de tijdgrens hindert niet', async () => {
  const n = nepFocus({ nooit: true })
  const p = n.f.begin()
  assert.strictEqual(n.wachters()[0].ms, FOCUS_ANTWOORD_MS)
  n.verloop()
  await p
  assert.deepStrictEqual(n.log, ['muziek zachter: geen antwoord binnen 2 s'])
  await n.f.klaar()
  assert.deepStrictEqual(n.aanroepen, ['aan', 'uit'])
})

await test('maakFocus: fout bij aanvragen wordt genoteerd, geen uitzondering', async () => {
  const n = nepFocus({ fout: 'not implemented' })
  await n.f.begin()
  assert.deepStrictEqual(n.log, ['muziek zachter mislukt: not implemented'])
  await n.f.klaar()
})

console.log(`\n${geslaagd} tests geslaagd.`)
