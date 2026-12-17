/**
 * test-deepl.js
 *
 * Netwerkloze test voor deepl.js (0.24.6, D1–D5, V1a–V9a): taalcodes,
 * sleutel bewaren en controleren, vertalen met een nagebootste DeepL,
 * opslag van vertalingen, keuze van het artikel uit het land, fouten en de
 * logregel.
 *
 * Uitvoeren vanuit app/:  node src/test-deepl.js
 */
import assert from 'node:assert'
import {
  deeplActief,
  deeplStandTekst,
  DEEPL_SLEUTEL,
  DEEPL_CACHE,
  PER_VERZOEK,
  deeplCode,
  apiBasis,
  leesDeepl,
  bewaarDeepl,
  wisDeepl,
  foutSoort,
  controleerSleutel,
  vertaalTeksten,
  uitCache,
  kiesDeeplArtikel,
  taalVanUrl,
  brontaalVoorVertaling,
  vertaalSamenvattingen,
  deeplLogTekst,
  nogTeVertalen,
  zonderVertaalFout,
} from './deepl.js'

let geslaagd = 0
const testen = []
function test(naam, fn) {
  testen.push([naam, fn])
}

// Opslag zoals localStorage, in het geheugen.
function nepOpslag(max = Infinity) {
  const m = new Map()
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => {
      if (String(v).length > max) throw new Error('QuotaExceededError')
      m.set(k, String(v))
    },
    removeItem: (k) => m.delete(k),
    _m: m,
  }
}

// Nagebootste DeepL: zet "[DE>NL] tekst" terug en onthoudt de verzoeken.
function nepDeepl({ status = 200, gebruikt = 1234, limiet = 500000 } = {}) {
  const verzoeken = []
  const http = async (v) => {
    verzoeken.push(v)
    if (status !== 200) return { status, data: '' }
    if (v.url.endsWith('/v2/usage'))
      return { status: 200, data: { character_count: gebruikt, character_limit: limiet } }
    const b = v.body
    return {
      status: 200,
      data: { translations: b.text.map((x) => ({ text: `[${b.source_lang}>${b.target_lang}] ${x}` })) },
    }
  }
  return { http, verzoeken }
}

test('taalcodes (V9a): EN-GB, PT-PT, NB; Fries/Luxemburgs niet', () => {
  assert.strictEqual(deeplCode('de', 'bron'), 'DE')
  assert.strictEqual(deeplCode('en', 'doel'), 'EN-GB')
  assert.strictEqual(deeplCode('en', 'bron'), 'EN')
  assert.strictEqual(deeplCode('pt-BR', 'doel'), 'PT-PT')
  assert.strictEqual(deeplCode('no', 'doel'), 'NB')
  assert.strictEqual(deeplCode('fy', 'bron'), null)
  assert.strictEqual(deeplCode('lb', 'doel'), null)
})

test('adres: :fx → api-free, anders api', () => {
  assert.strictEqual(apiBasis('abc:fx'), 'https://api-free.deepl.com')
  assert.strictEqual(apiBasis('abc'), 'https://api.deepl.com')
})

test('sleutel bewaren, lezen en wissen (V5a: eigen sleutel in de opslag)', () => {
  const o = nepOpslag()
  assert.deepStrictEqual(leesDeepl(o), {
    sleutel: '',
    geldig: false,
    gebruikt: null,
    limiet: null,
    fout: null,
    uit: false,
  })
  bewaarDeepl({ sleutel: ' x:fx ', geldig: true, gebruikt: 5, limiet: 10, fout: null }, o)
  assert.ok(o._m.has(DEEPL_SLEUTEL))
  assert.strictEqual(leesDeepl(o).sleutel, 'x:fx')
  assert.strictEqual(leesDeepl(o).geldig, true)
  o.setItem(DEEPL_SLEUTEL, '{kapot')
  assert.strictEqual(leesDeepl(o).sleutel, '')
  wisDeepl(o)
  assert.ok(!o._m.has(DEEPL_SLEUTEL))
})

test('foutsoorten (D4a)', () => {
  assert.strictEqual(foutSoort(403), 'sleutel')
  assert.strictEqual(foutSoort(456), 'tegoed')
  assert.strictEqual(foutSoort(429), 'druk')
  assert.strictEqual(foutSoort(503), 'druk')
  assert.strictEqual(foutSoort(400), 'onbekend')
})

test('controleren (D1a/V6a): geldig met tekens, geweigerd, geen verbinding', async () => {
  const goed = nepDeepl({ gebruikt: 123456 })
  const r = await controleerSleutel('k:fx', goed.http)
  assert.deepStrictEqual(r, { geldig: true, gebruikt: 123456, limiet: 500000 })
  assert.strictEqual(goed.verzoeken[0].url, 'https://api-free.deepl.com/v2/usage')
  assert.strictEqual(goed.verzoeken[0].headers.Authorization, 'DeepL-Auth-Key k:fx')
  assert.deepStrictEqual(await controleerSleutel('k', nepDeepl({ status: 403 }).http), {
    geldig: false,
    fout: 'sleutel',
  })
  const stuk = async () => {
    throw new Error('offline')
  }
  assert.deepStrictEqual(await controleerSleutel('k', stuk), { geldig: false, fout: 'netwerk' })
  assert.deepStrictEqual(await controleerSleutel('  ', goed.http), { geldig: false, fout: 'sleutel' })
})

test('vertalen: hoogstens 50 teksten per verzoek, brontaal opgegeven (V9a)', async () => {
  const d = nepDeepl()
  const teksten = Array.from({ length: PER_VERZOEK + 3 }, (_, i) => 'T' + i)
  const uit = await vertaalTeksten(teksten, 'de', 'nl', 'k:fx', d.http)
  assert.strictEqual(uit.length, teksten.length)
  assert.strictEqual(uit[0], '[DE>NL] T0')
  assert.strictEqual(d.verzoeken.length, 2)
  assert.strictEqual(d.verzoeken[0].body.text.length, PER_VERZOEK)
  await assert.rejects(vertaalTeksten(['x'], 'fy', 'nl', 'k', d.http), (e) => e.soort === 'taal')
  await assert.rejects(
    vertaalTeksten(['x'], 'de', 'nl', 'k', nepDeepl({ status: 456 }).http),
    (e) => e.soort === 'tegoed'
  )
})

test('artikel uit het land (D2a/V1a)', () => {
  const poi = {
    id: 'Q2',
    landTaal: 'de',
    articles: { nl: 'https://nl.wikipedia.org/wiki/Kerk', de: 'https://de.wikipedia.org/wiki/Kirche' },
  }
  assert.deepStrictEqual(kiesDeeplArtikel(poi, 'nl'), {
    url: 'https://de.wikipedia.org/wiki/Kirche',
    taal: 'de',
  })
  // Voorleestaal 1 = landtaal: niet vertalen, gewone keuze.
  assert.strictEqual(kiesDeeplArtikel(poi, 'de'), null)
  // Geen artikel in de landtaal, eigen POI, landtaal die DeepL niet kent.
  assert.strictEqual(kiesDeeplArtikel({ ...poi, articles: { nl: 'x' } }, 'es'), null)
  assert.strictEqual(kiesDeeplArtikel({ ...poi, eigen: true }, 'nl'), null)
  assert.strictEqual(kiesDeeplArtikel({ ...poi, landTaal: 'fy', articles: { fy: 'y' } }, 'nl'), null)
  assert.strictEqual(taalVanUrl('https://de.wikipedia.org/wiki/X'), 'de')
})

test('wat wordt vertaald (V2a): alleen Wikipedia-tekst, niet in voorleestaal 1', () => {
  const s = (extra) => ({ summary: { extractShort: 'Tekst.', lang: 'de', ...extra } })
  assert.strictEqual(brontaalVoorVertaling(s(), { id: 1 }, 'nl'), 'de')
  assert.strictEqual(brontaalVoorVertaling(s(), { id: 1 }, 'de'), '')
  assert.strictEqual(brontaalVoorVertaling(s({ viaWikidata: true }), { id: 1 }, 'nl'), '')
  assert.strictEqual(brontaalVoorVertaling({ ...s(), vertaling: { van: 'de' } }, { id: 1 }, 'nl'), '')
  assert.strictEqual(brontaalVoorVertaling(s(), { id: 1, eigen: true }, 'nl'), '')
  assert.strictEqual(brontaalVoorVertaling({ summary: null }, { id: 1 }, 'nl'), '')
  // Zonder lang: taal uit het artikel van de POI.
  assert.strictEqual(
    brontaalVoorVertaling({ summary: { extractShort: 'x' } }, { articleLanguage: 'fr' }, 'nl'),
    'fr'
  )
})

test('samenvattingen vertalen, opslag hergebruiken (D3a/V3a)', async () => {
  const o = nepOpslag()
  const d = nepDeepl()
  const entries = {
    A: { summary: { extractShort: 'Eine Kirche.', lang: 'de', attribution: 'Wikipedia' } },
    B: { summary: { extractShort: 'Une église.', lang: 'fr' } },
    C: { summary: { extractShort: 'Een kerk.', lang: 'nl' } },
    D: { summary: { extractShort: 'Zin uit Wikidata.', lang: 'nl', viaWikidata: true } },
    E: { summary: null, summaryError: 'x' },
  }
  const pois = ['A', 'B', 'C', 'D', 'E'].map((id) => ({ id }))
  const r = await vertaalSamenvattingen(entries, pois, {
    voorlees1: 'nl',
    sleutel: 'k:fx',
    http: d.http,
    opslag: o,
    nu: 1,
  })
  assert.strictEqual(r.vertaald, 2)
  assert.strictEqual(r.uitOpslag, 0)
  assert.strictEqual(r.zonder, 0)
  assert.strictEqual(r.fout, null)
  assert.strictEqual(d.verzoeken.length, 2) // één per brontaal
  assert.strictEqual(r.entries.A.summary.extractShort, '[DE>NL] Eine Kirche.')
  assert.strictEqual(r.entries.A.summary.lang, 'nl')
  assert.deepStrictEqual(r.entries.A.summary.origineel, { tekst: 'Eine Kirche.', lang: 'de' })
  assert.deepStrictEqual(r.entries.A.vertaling, { van: 'de', door: 'DeepL' })
  assert.strictEqual(r.entries.A.summary.attribution, 'Wikipedia')
  assert.strictEqual(r.entries.C, entries.C) // al in voorleestaal 1
  assert.strictEqual(r.entries.D, entries.D) // zin uit Wikidata
  assert.strictEqual(entries.A.summary.extractShort, 'Eine Kirche.') // origineel onveranderd
  assert.ok(o._m.has(DEEPL_CACHE))
  assert.strictEqual(uitCache('Eine Kirche.', 'de', 'nl', o), '[DE>NL] Eine Kirche.')
  // Tweede keer: niets naar DeepL (nooit twee keer dezelfde tekst).
  const d2 = nepDeepl()
  const r2 = await vertaalSamenvattingen(entries, pois, {
    voorlees1: 'nl',
    sleutel: 'k:fx',
    http: d2.http,
    opslag: o,
  })
  assert.strictEqual(d2.verzoeken.length, 0)
  assert.strictEqual(r2.uitOpslag, 2)
  assert.strictEqual(r2.entries.B.summary.extractShort, '[FR>NL] Une église.')
  // Andere doeltaal: wel opnieuw.
  const d3 = nepDeepl()
  await vertaalSamenvattingen(entries, pois, { voorlees1: 'es', sleutel: 'k', http: d3.http, opslag: o })
  assert.strictEqual(d3.verzoeken.length, 3) // de, fr, nl → es
})

test('fouten (D4a): tegoed op, taal niet ondersteund → tekst blijft, telling en soort', async () => {
  const o = nepOpslag()
  const entries = {
    A: { summary: { extractShort: 'Eine Kirche.', lang: 'de' } },
    B: { summary: { extractShort: 'Tsjerke.', lang: 'fy' } },
  }
  const pois = [{ id: 'A' }, { id: 'B' }]
  const r = await vertaalSamenvattingen(entries, pois, {
    voorlees1: 'nl',
    sleutel: 'k',
    http: nepDeepl({ status: 456 }).http,
    opslag: o,
  })
  assert.strictEqual(r.zonder, 2)
  assert.strictEqual(r.fout, 'tegoed') // belangrijker dan 'taal'
  assert.strictEqual(r.entries.A.summary.extractShort, 'Eine Kirche.')
  assert.strictEqual(r.entries.A.vertaalFout, 'tegoed')
  assert.strictEqual(r.entries.B.vertaalFout, 'taal')
  assert.ok(!o._m.has(DEEPL_CACHE))
})

test('S2a: mislukte vertaling later opnieuw, daarna zonder vertaalFout', async () => {
  const o = nepOpslag()
  const pois = [{ id: 'A' }, { id: 'B' }]
  const eerst = await vertaalSamenvattingen(
    {
      A: { summary: { extractShort: 'Eine Kirche.', lang: 'de' } },
      B: { summary: { extractShort: 'Tsjerke.', lang: 'fy' } },
    },
    pois,
    { voorlees1: 'nl', sleutel: 'k', http: nepDeepl({ status: 456 }).http, opslag: o }
  )
  // 'taal' (Fries kent DeepL niet) heeft geen zin om opnieuw te vragen.
  assert.deepStrictEqual(nogTeVertalen(eerst.entries), ['A'])
  assert.deepStrictEqual(nogTeVertalen(eerst.entries, ['B', 'A', 'X']), ['A'])
  assert.deepStrictEqual(nogTeVertalen({ C: { summary: null, vertaalFout: 'tegoed' } }), [])
  const invoer = zonderVertaalFout(eerst.entries, ['A'])
  assert.strictEqual(invoer.A.vertaalFout, undefined)
  assert.strictEqual(eerst.entries.A.vertaalFout, 'tegoed') // origineel ongewijzigd
  const daarna = await vertaalSamenvattingen(invoer, pois, {
    voorlees1: 'nl',
    sleutel: 'k',
    http: nepDeepl().http,
    opslag: o,
  })
  assert.strictEqual(daarna.vertaald, 1)
  assert.strictEqual(daarna.entries.A.vertaling.van, 'de')
  assert.strictEqual(daarna.entries.A.vertaalFout, undefined)
  // Ook als vertaalFout er nog in zat, verdwijnt hij bij een geslaagde vertaling.
  const direct = await vertaalSamenvattingen(eerst.entries, pois, {
    voorlees1: 'nl',
    sleutel: 'k',
    http: nepDeepl().http,
    opslag: nepOpslag(),
  })
  assert.strictEqual(direct.entries.A.vertaalFout, undefined)
  assert.deepStrictEqual(nogTeVertalen(direct.entries), [])
})

test('opslag vol: oudste vertalingen eruit, vertalen gaat door', async () => {
  const o = nepOpslag(400)
  const lang = (n) => 'x'.repeat(60) + n
  const entries = {}
  for (let i = 0; i < 6; i++) entries['P' + i] = { summary: { extractShort: lang(i), lang: 'de' } }
  const pois = Object.keys(entries).map((id) => ({ id }))
  const r = await vertaalSamenvattingen(entries, pois, {
    voorlees1: 'nl',
    sleutel: 'k',
    http: nepDeepl().http,
    opslag: o,
  })
  assert.strictEqual(r.vertaald, 6)
  assert.ok(o._m.get(DEEPL_CACHE).length <= 400)
})

test('logregel (V8a, Nederlands, nooit de sleutel)', () => {
  const pois = [{ id: 'A' }, { id: 'B' }, { id: 'C' }]
  assert.strictEqual(deeplLogTekst(pois, {}), null)
  assert.strictEqual(
    deeplLogTekst(pois, { A: { vertaling: { van: 'de' } }, B: { vertaalFout: 'tegoed' }, C: {} }),
    "vertaald (DeepL): 1 POI's, 1 zonder vertaling"
  )
  assert.strictEqual(deeplLogTekst(pois, { A: { vertaling: { van: 'de' } } }), "vertaald (DeepL): 1 POI's")
})

test('aan/uit zonder de sleutel te wissen (0.26.1, D6a/D7a)', () => {
  const o = nepOpslag()
  bewaarDeepl({ sleutel: 'k:fx', geldig: true, uit: true }, o)
  const d = leesDeepl(o)
  assert.strictEqual(d.sleutel, 'k:fx')
  assert.strictEqual(d.uit, true)
  assert.strictEqual(deeplActief(d), false)
  assert.strictEqual(deeplActief({ ...d, uit: false }), true)
  assert.strictEqual(deeplActief({ sleutel: 'k', geldig: false }), false)
  assert.strictEqual(leesDeepl(nepOpslag()).uit, false)
  assert.strictEqual(deeplStandTekst(d), 'DeepL: uit (sleutel bewaard)')
  assert.strictEqual(deeplStandTekst({ ...d, uit: false }), 'DeepL: aan')
  assert.strictEqual(deeplStandTekst({ sleutel: 'k', geldig: false }), 'DeepL: sleutel niet geldig')
  assert.strictEqual(deeplStandTekst(leesDeepl(nepOpslag())), 'DeepL: geen sleutel')
  assert.ok(!deeplStandTekst(d).includes('k:fx'))
})

for (const [naam, fn] of testen) {
  await fn()
  geslaagd += 1
  console.log('ok - ' + naam)
}
console.log(`${geslaagd} tests geslaagd.`)
