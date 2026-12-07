// Netwerkloze test van meldingFoto.js (0.32.0-beta, N2d-b). Gebruik: node src/onderweg/test-meldingFoto.js
import assert from 'node:assert/strict'
import { fotoUrlVan, fotoLijst, fotosRegel, fotoAchtervoegsel } from './meldingFoto.js'

let n = 0
function test(naam, fn) {
  fn()
  n++
}

test('fotoUrlVan: Commons-foto gaat voor de thumbnail', () => {
  assert.equal(
    fotoUrlVan({ foto: { url: 'https://c/a.jpg' }, summary: { thumbnailUrl: 'https://w/b.jpg' } }),
    'https://c/a.jpg'
  )
  assert.equal(fotoUrlVan({ summary: { thumbnailUrl: 'https://w/b.jpg' } }), 'https://w/b.jpg')
  assert.equal(fotoUrlVan({ summary: {} }), null)
  assert.equal(fotoUrlVan(null), null)
})

test('fotoLijst: elke POI één keer, alleen http(s), id als tekst', () => {
  const pois = [{ id: 'Q1' }, { id: 'Q2' }, { id: 'Q1' }, { id: 7 }, { id: 'Q3' }, {}]
  const sam = {
    Q1: { foto: { url: 'https://c/1.jpg' } },
    Q2: { summary: { thumbnailUrl: 'blob:xyz' } },
    7: { summary: { thumbnailUrl: 'https://w/7.jpg' } },
  }
  assert.deepEqual(fotoLijst(pois, sam), [
    { id: 'Q1', url: 'https://c/1.jpg' },
    { id: '7', url: 'https://w/7.jpg' },
  ])
  assert.deepEqual(fotoLijst(null, null), [])
})

test('fotosRegel', () => {
  assert.equal(fotosRegel({ totaal: 45, bewaard: 45, mislukt: 0 }), "foto's vooraf: 45 van 45")
  assert.equal(
    fotosRegel({ totaal: 45, bewaard: 42, mislukt: 3, fout: 'http 404' }),
    "foto's vooraf: 42 van 45; 3 mislukt (http 404)"
  )
  assert.equal(fotosRegel(null), '')
})

test('fotoAchtervoegsel', () => {
  assert.equal(fotoAchtervoegsel({ foto: true }), ' [foto]')
  assert.equal(
    fotoAchtervoegsel({ foto: false, reden: 'geen foto bij deze POI' }),
    ' [zonder foto: geen foto bij deze POI]'
  )
  assert.equal(fotoAchtervoegsel({ foto: false }), ' [zonder foto: onbekend]')
  assert.equal(fotoAchtervoegsel(undefined), '')
})

console.log(`${n} tests geslaagd.`)
