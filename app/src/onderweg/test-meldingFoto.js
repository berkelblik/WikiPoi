// Netwerkloze test van meldingFoto.js (0.32.0-beta, N2d-b). Gebruik: node src/onderweg/test-meldingFoto.js
import assert from 'node:assert/strict'
import {
  fotoUrlVan,
  fotoLijst,
  fotosRegel,
  fotoAchtervoegsel,
  fotoHost,
  adressenTekst,
  schaalMaat,
  filePathBestand,
  thumbApiUrl,
  thumbUitApi,
} from './meldingFoto.js'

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

test('fotosRegel met browser (F8a)', () => {
  const host = 'upload.wikimedia.org'
  assert.equal(
    fotosRegel({ totaal: 2, bewaard: 2, mislukt: 0 }, { gelukt: 2, fout: null, adressen: host }),
    "foto's vooraf: 2 van 2 (browser 2, Android 0); adres: upload.wikimedia.org"
  )
  assert.equal(
    fotosRegel(
      { totaal: 2, bewaard: 0, mislukt: 2, fout: 'Android: Unable to resolve host' },
      { gelukt: 0, fout: 'laden mislukt (thumb.wikimedia.org)', adressen: host }
    ),
    "foto's vooraf: 0 van 2 (browser 0, Android 0); 2 mislukt (Android: Unable to resolve host); " +
      'browser: laden mislukt (thumb.wikimedia.org); adres: upload.wikimedia.org'
  )
  assert.equal(
    fotosRegel({ totaal: 3, bewaard: 3, mislukt: 0 }, { gelukt: 1, fout: 'x', adressen: '' }),
    "foto's vooraf: 3 van 3 (browser 1, Android 2); browser: x"
  )
})

test('fotoHost en adressenTekst', () => {
  assert.equal(fotoHost('https://Upload.Wikimedia.org/a/b.jpg'), 'upload.wikimedia.org')
  assert.equal(fotoHost('blob:xyz'), '?')
  assert.equal(
    adressenTekst([{ url: 'https://a.org/1' }, { url: 'https://b.org/2' }, { url: 'https://a.org/3' }]),
    'a.org, b.org'
  )
  assert.equal(adressenTekst([]), '')
})

test('schaalMaat', () => {
  assert.deepEqual(schaalMaat(1280, 960), { b: 640, h: 480 })
  assert.deepEqual(schaalMaat(300, 1200), { b: 160, h: 640 })
  assert.deepEqual(schaalMaat(320, 240), { b: 320, h: 240 })
  assert.deepEqual(schaalMaat(0, 0), { b: 1, h: 1 })
})

test('filePathBestand, thumbApiUrl, thumbUitApi', () => {
  assert.equal(
    filePathBestand('https://commons.wikimedia.org/wiki/Special:FilePath/Almen%2C_kerk_2.jpg?width=320'),
    'Almen, kerk 2.jpg'
  )
  assert.equal(filePathBestand('https://upload.wikimedia.org/x.jpg'), null)
  const u = thumbApiUrl('Almen, kerk.jpg')
  assert.ok(u.startsWith('https://commons.wikimedia.org/w/api.php?'))
  assert.ok(u.includes('origin=*') && u.includes('iiurlwidth=640'))
  assert.ok(u.endsWith('&titles=File%3AAlmen%2C%20kerk.jpg'))
  assert.equal(
    thumbUitApi({
      query: { pages: [{ imageinfo: [{ url: 'https://u/o.jpg', thumburl: 'https://u/t.jpg' }] }] },
    }),
    'https://u/t.jpg'
  )
  assert.equal(thumbUitApi({ query: { pages: [{ missing: true }] } }), null)
  assert.equal(thumbUitApi(null), null)
})

console.log(`${n} tests geslaagd.`)
