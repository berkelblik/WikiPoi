/**
 * test-elevenlabs.js
 *
 * Netwerkloze test voor elevenlabs.js (0.33.0-beta, E1a–E10a; 0.33.1-beta: E12a, E13a, E13b, E14b; 0.33.2-beta: E16a): sleutel en stem
 * bewaren, controleren met een nagebootste ElevenLabs, soorten fouten, tekst en
 * sleutel per POI, wat nog gemaakt moet worden, volgorde langs de route, kiezen
 * binnen het tegoed, stemmen maken (ook "tegoed op"), de stem onderweg en de
 * logregels. Ook audioOpening zonder naam (voorleestekst.js).
 *
 * Uitvoeren vanuit app/:  node src/test-elevenlabs.js
 */
import assert from 'node:assert'

Object.defineProperty(globalThis, 'navigator', { value: { language: 'nl-NL' }, configurable: true })

const E = await import('./elevenlabs.js')
const { audioOpening } = await import('./onderweg/voorleestekst.js')

let geslaagd = 0
const testen = []
function test(naam, fn) {
  testen.push([naam, fn])
}

function nepOpslag() {
  const m = new Map()
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: (k) => m.delete(k),
  }
}

// Nagebootste ElevenLabs. tts: lijst van antwoorden per verzoek ('ok' of een status).
function nepEleven({ abonnement = 200, stem = 200, gebruikt = 2800, limiet = 10000, tts = [], detail } = {}) {
  const verzoeken = []
  let n = 0
  const http = async (v) => {
    verzoeken.push(v)
    const fout = (status) => ({ status, data: JSON.stringify({ detail: { status: detail || 'x' } }) })
    if (v.url.endsWith('/v1/user/subscription')) {
      if (abonnement !== 200) return fout(abonnement)
      return { status: 200, data: { character_count: gebruikt, character_limit: limiet } }
    }
    if (v.url.includes('/v1/voices/')) return stem === 200 ? { status: 200, data: {} } : fout(stem)
    const a = tts[n++] ?? 'ok'
    if (a === 'ok') return { status: 200, data: 'SUQz'.repeat(50) }
    if (a === 'quota') return { status: 401, data: JSON.stringify({ detail: { status: 'quota_exceeded' } }) }
    return fout(a)
  }
  return { http, verzoeken }
}

test('bewaren en lezen: standaardstem, aan/uit, stand voor het logboek zonder sleutel', () => {
  const o = nepOpslag()
  const leeg = E.leesEleven(o)
  assert.strictEqual(leeg.sleutel, '')
  assert.strictEqual(leeg.stem, 'JBFqnCBsd6RMkjVDRZzb')
  assert.strictEqual(E.elevenActief(leeg), false)
  E.bewaarEleven({ sleutel: ' sk_geheim ', stem: '  ', geldig: true, gebruikt: 10, limiet: 100 }, o)
  const e = E.leesEleven(o)
  assert.strictEqual(e.sleutel, 'sk_geheim')
  assert.strictEqual(e.stem, E.STANDAARD_STEM)
  assert.strictEqual(E.elevenActief(e), true)
  assert.strictEqual(E.elevenStandTekst(e), 'ElevenLabs: aan, stem JBFqnCBsd6RMkjVDRZzb')
  assert.ok(!E.elevenStandTekst(e).includes('sk_geheim'))
  assert.strictEqual(E.elevenStandTekst({ ...e, uit: true }), 'ElevenLabs: uit (sleutel bewaard)')
  assert.strictEqual(E.elevenActief({ ...e, uit: true }), false)
  assert.strictEqual(E.elevenStandTekst({ ...e, geldig: false }), 'ElevenLabs: sleutel niet geldig')
  E.wisEleven(o)
  assert.strictEqual(E.elevenStandTekst(E.leesEleven(o)), 'ElevenLabs: geen sleutel')
})

test('soort fout: tegoed (quota_exceeded), sleutel, stem, rechten, druk', () => {
  const d = (s) => JSON.stringify({ detail: { status: s } })
  assert.strictEqual(E.foutSoort(401, d('quota_exceeded')), 'tegoed')
  assert.strictEqual(E.foutSoort(401, d('invalid_api_key')), 'sleutel')
  assert.strictEqual(E.foutSoort(404, d('voice_not_found')), 'stem')
  assert.strictEqual(E.foutSoort(401, { detail: { status: 'missing_permissions' } }), 'rechten')
  assert.strictEqual(E.foutSoort(429, ''), 'druk')
  assert.strictEqual(E.foutSoort(503, ''), 'druk')
  assert.strictEqual(E.foutSoort(400, ''), 'onbekend')
  // E13a: bibliotheekstem op het gratis abonnement → 'abonnement', niet 'tegoed'.
  const betaald = JSON.stringify({
    detail: {
      type: 'payment_required',
      code: 'paid_plan_required',
      message: 'Free users cannot use library voices via the API.',
    },
  })
  assert.strictEqual(E.foutSoort(402, betaald), 'abonnement')
  assert.strictEqual(E.foutSoort(402, ''), 'abonnement')
  assert.strictEqual(E.foutSoort(401, d('payment_required')), 'abonnement')
})

test('letterlijke melding (E12a): status + code + tekst, kort, nooit de sleutel', () => {
  const betaald = JSON.stringify({ detail: { status: 'payment_required', message: 'Upgrade your plan.' } })
  assert.strictEqual(E.foutDetail(402, betaald), '402 payment_required: Upgrade your plan.')
  assert.strictEqual(E.foutDetail(401, { detail: 'Invalid key' }), '401 Invalid key')
  assert.strictEqual(E.foutDetail(500, ''), '500')
  assert.ok(E.foutDetail(400, { detail: { message: 'x'.repeat(300) } }).length <= 145)
  assert.strictEqual(
    E.maakRegel({ gemaakt: 0, totaal: 4, tekens: 0, fout: 'abonnement', detail: '402 payment_required' }),
    'stem gemaakt: 0 van 4 (0 tekens); deze stem alleen met een betaald abonnement (402 payment_required)'
  )
})

test('controleren: tegoed en stem, kop xi-api-key, fouten', async () => {
  const n = nepEleven()
  const r = await E.controleerSleutel('sk', 'stem1', n.http)
  assert.deepStrictEqual(r, { geldig: true, gebruikt: 2800, limiet: 10000, stemFout: null, detail: null })
  assert.strictEqual(n.verzoeken[0].headers['xi-api-key'], 'sk')
  assert.ok(n.verzoeken[1].url.endsWith('/v1/voices/stem1'))
  // E13b: proefzin met de stem, daarna het tegoed opnieuw.
  assert.ok(n.verzoeken[2].url.endsWith('/v1/text-to-speech/stem1'))
  assert.strictEqual(n.verzoeken[2].body.text, E.PROEFZIN)
  assert.ok(n.verzoeken[3].url.endsWith('/v1/user/subscription'))
  // Proefzin mislukt (betaald abonnement nodig): sleutel blijft geldig, stem krijgt een waarschuwing.
  const betaald = await E.controleerSleutel(
    'sk',
    'bieb',
    nepEleven({ tts: [402], detail: 'payment_required' }).http
  )
  assert.strictEqual(betaald.geldig, true)
  assert.strictEqual(betaald.stemFout, 'abonnement')
  assert.strictEqual(betaald.detail, '402 payment_required')
  assert.strictEqual(betaald.gebruikt, 2800)
  assert.strictEqual(
    (await E.controleerSleutel('sk', '', nepEleven({ abonnement: 401 }).http)).fout,
    'sleutel'
  )
  assert.strictEqual((await E.controleerSleutel('sk', 'x', nepEleven({ stem: 404 }).http)).fout, 'stem')
  // Sleutel zonder toestemming voor het tegoed: wel geldig, tegoed onbekend.
  const zonder = await E.controleerSleutel(
    'sk',
    'x',
    nepEleven({ abonnement: 401, detail: 'missing_permissions' }).http
  )
  assert.deepStrictEqual(zonder, { geldig: true, gebruikt: null, limiet: null, stemFout: null, detail: null })
  const netwerk = await E.controleerSleutel('sk', 'x', async () => {
    throw new Error('weg')
  })
  assert.strictEqual(netwerk.fout, 'netwerk')
  assert.strictEqual((await E.controleerSleutel('  ', 'x', n.http)).fout, 'sleutel')
})

test('maakStem: model, stemsettings, Accept audio/mpeg, binair', async () => {
  const n = nepEleven()
  const mp3 = await E.maakStem('Hallo.', 'stem1', 'sk', n.http)
  assert.ok(mp3.length > 100)
  const v = n.verzoeken[0]
  assert.strictEqual(v.method, 'POST')
  assert.ok(v.url.endsWith('/v1/text-to-speech/stem1'))
  assert.strictEqual(v.headers.Accept, 'audio/mpeg')
  assert.strictEqual(v.binair, true)
  assert.deepStrictEqual(v.body, {
    text: 'Hallo.',
    model_id: 'eleven_multilingual_v2',
    voice_settings: { stability: 0.5, similarity_boost: 0.75 },
  })
  await assert.rejects(
    E.maakStem('x', 's', 'sk', nepEleven({ tts: ['quota'] }).http),
    (e) => e.soort === 'tegoed'
  )
})

const pois = [
  { id: 'a', label: 'Hervormde kerk', lat: 52.16, lng: 6.31 },
  { id: 'b', label: 'Monument', lat: 52.1, lng: 6.2, eigen: true, description: 'Een gedenkteken.' },
  { id: 'c', label: 'Molen', lat: 52.2, lng: 6.4 },
  {
    id: 'd',
    label: 'Staringkoepel',
    lat: 52.15,
    lng: 6.3,
    eigen: true,
    mp3: 'https://x.nl/a.mp3',
    description: 'Koepel.',
  },
  { id: 'e', label: 'Zonder tekst', lat: 52.0, lng: 6.0 },
]
const samenvattingen = {
  a: { summary: { extractShort: 'De Hervormde kerk is een kerk in Almen.' } },
  c: { summary: { extractShort: 'Een korenmolen uit 1850.' } },
}

test('tekst per POI (E2a): naam + toelichting zoals de export; eigen mp3 en zonder tekst niet', () => {
  assert.strictEqual(E.elevenTekst(pois[0], samenvattingen), 'De Hervormde kerk is een kerk in Almen.')
  assert.strictEqual(E.elevenTekst(pois[2], samenvattingen), 'Molen. Een korenmolen uit 1850.')
  assert.strictEqual(E.elevenTekst(pois[4], samenvattingen), '')
  // Markering (0.37.0-beta, MK3a): eigen POI zonder haakjes; sleutel verandert alleen met haakjes.
  const markering = { id: 'm1', eigen: true, label: 'Bastogne', description: 'Hier in [{fr}Bastogne] staat een tank.' }
  assert.strictEqual(E.elevenTekst(markering, {}), 'Hier in Bastogne staat een tank.')
  const k = E.kandidaten(pois, samenvattingen, 'stem1', new Set())
  assert.deepStrictEqual(
    k.map((x) => x.id),
    ['a', 'b', 'c']
  )
  assert.ok(E.heeftEigenAudio(pois[3]))
})

test('sleutel (E4a): vast per stem + model + tekst', () => {
  const s1 = E.stemSleutel('stem1', 'tekst')
  assert.strictEqual(s1, E.stemSleutel('stem1', 'tekst'))
  assert.notStrictEqual(s1, E.stemSleutel('stem2', 'tekst'))
  assert.notStrictEqual(s1, E.stemSleutel('stem1', 'tekst.'))
  assert.notStrictEqual(s1, E.stemSleutel('stem1', 'tekst', 'ander_model'))
  assert.match(s1, /^[0-9a-f]{16}-[0-9a-z]+$/)
})

test('nog te maken: bewaarde overslaan, dezelfde tekst één keer', () => {
  const k = E.kandidaten(pois, samenvattingen, 'stem1', new Set())
  const bewaard = new Set([k[0].sleutel])
  const k2 = E.kandidaten(pois, samenvattingen, 'stem1', bewaard)
  const te = E.nogTeMaken([...k2, { ...k2[2] }])
  assert.strictEqual(te.aantal, 2)
  assert.strictEqual(te.tekens, k2[1].tekens + k2[2].tekens)
})

test('langs de route en binnen het tegoed (E9a)', () => {
  const route = [
    { lat: 52.2, lng: 6.4 },
    { lat: 52.16, lng: 6.31 },
    { lat: 52.1, lng: 6.2 },
  ]
  const k = E.kandidaten(pois, samenvattingen, 'stem1', new Set())
  const volgorde = E.langsRoute(k, pois, route)
  assert.deepStrictEqual(
    volgorde.map((x) => x.id),
    ['c', 'a', 'b']
  )
  assert.deepStrictEqual(
    E.langsRoute(k, pois, null).map((x) => x.id),
    ['a', 'b', 'c']
  )
  const deel = E.kiesBinnenTegoed(volgorde, volgorde[0].tekens + volgorde[1].tekens + 1)
  assert.strictEqual(deel.aantal, 2)
  assert.strictEqual(E.kiesBinnenTegoed(volgorde, 1).aantal, 0)
  assert.strictEqual(E.tegoedOver({ gebruikt: 2800, limiet: 10000 }), 7200)
  assert.strictEqual(E.tegoedOver({ gebruikt: null, limiet: null }), null)
})

test('stemmen maken: alles goed, logregel met tekens', async () => {
  const k = E.kandidaten(pois, samenvattingen, 'stem1', new Set())
  const bewaard = {}
  const u = await E.maakStemmen(k, {
    stem: 'stem1',
    sleutel: 'sk',
    http: nepEleven().http,
    bewaar: async (s, b) => (bewaard[s] = b),
  })
  assert.strictEqual(u.gemaakt, 3)
  assert.strictEqual(Object.keys(bewaard).length, 3)
  assert.strictEqual(u.fout, null)
  const tekens = k.reduce((s, x) => s + x.tekens, 0)
  assert.strictEqual(E.maakRegel(u), `stem gemaakt: 3 van 3 (${tekens} tekens)`)
  assert.strictEqual(E.tekensNl(8400), '8.400')
})

test('stemmen maken: tegoed op → stoppen, rest telefoonstem', async () => {
  const k = E.kandidaten(pois, samenvattingen, 'stem1', new Set())
  const n = nepEleven({ tts: ['ok', 'quota', 'ok'] })
  const u = await E.maakStemmen(k, { stem: 's', sleutel: 'sk', http: n.http, bewaar: async () => {} })
  assert.strictEqual(u.gemaakt, 1)
  assert.strictEqual(u.fout, 'tegoed')
  assert.strictEqual(u.mislukt, 2)
  assert.strictEqual(n.verzoeken.length, 2)
  assert.match(E.maakRegel(u), /^stem gemaakt: 1 van 3 \(\d+ tekens\); tegoed op \(401 quota_exceeded\)$/)
  // Een drukke ElevenLabs: doorgaan met de volgende.
  const u2 = await E.maakStemmen(k, {
    stem: 's',
    sleutel: 'sk',
    http: nepEleven({ tts: [503, 'ok', 'ok'] }).http,
    bewaar: async () => {},
  })
  assert.strictEqual(u2.gemaakt, 2)
  assert.strictEqual(u2.fout, 'druk')
  // Betaald abonnement nodig: meteen stoppen, met de letterlijke melding.
  const n3 = nepEleven({ tts: [402, 'ok', 'ok'], detail: 'payment_required' })
  const u3 = await E.maakStemmen(k, { stem: 's', sleutel: 'sk', http: n3.http, bewaar: async () => {} })
  assert.strictEqual(u3.gemaakt, 0)
  assert.strictEqual(u3.fout, 'abonnement')
  assert.strictEqual(u3.detail, '402 payment_required')
  assert.strictEqual(n3.verzoeken.length, 1)
})

test('onderweg (E6a): mp3 als die er is, anders telefoonstem met reden; logregel', () => {
  const e = { sleutel: 'sk', stem: 'stem1', geldig: true, uit: false }
  const tekst = E.elevenTekst(pois[0], samenvattingen)
  const map = { [E.stemSleutel('stem1', tekst)]: 'http://localhost/_capacitor_file_/a.mp3' }
  assert.deepStrictEqual(E.stemVoorPoi(pois[0], samenvattingen, e, map), {
    url: 'http://localhost/_capacitor_file_/a.mp3',
  })
  assert.deepStrictEqual(E.stemVoorPoi(pois[2], samenvattingen, e, map), { reden: 'geen stem gemaakt' })
  assert.strictEqual(E.stemVoorPoi(pois[3], samenvattingen, e, map), null) // eigen mp3
  assert.strictEqual(E.stemVoorPoi(pois[0], samenvattingen, { ...e, uit: true }, map), null)
  // Andere stem: de bewaarde mp3 past niet meer.
  assert.deepStrictEqual(E.stemVoorPoi(pois[0], samenvattingen, { ...e, stem: 'ander' }, map), {
    reden: 'geen stem gemaakt',
  })
  assert.strictEqual(E.ritRegel(pois, samenvattingen, e, map), "ElevenLabs: stem voor 1 van 3 POI's")
  assert.strictEqual(E.ritRegel(pois, samenvattingen, { ...e, uit: true }, map), null)
  E.zetStemUrls(map)
  assert.deepStrictEqual(E.stemVoorPoi(pois[0], samenvattingen, e), { url: map[Object.keys(map)[0]] })
})

test('laatste uitslag bewaard (E16a): ook na een herstart, met tijd', () => {
  const o = nepOpslag()
  const tijd = new Date(2026, 11, 8, 16, 10).getTime()
  E.zetLaatsteMaak({ gemaakt: 4, totaal: 4, tekens: 770, fout: null, mislukt: 0 }, o, tijd)
  // "Herstart": geheugen leeg (via een andere opslag), dan uit de bewaarde opslag lezen.
  E.zetLaatsteMaak(null, nepOpslag())
  const u = E.leesLaatsteMaak(o)
  assert.strictEqual(u.gemaakt, 4)
  assert.strictEqual(E.laatsteMaakRegel(u), 'stem gemaakt: 4 van 4 (770 tekens) (8-12 16:10)')
  E.zetLaatsteMaak(null, o)
  assert.strictEqual(E.leesLaatsteMaak(o), null)
  assert.strictEqual(E.laatsteMaakRegel(null), null)
})

test('audioOpening zonder naam (ElevenLabs): alleen de afstand', () => {
  const poi = { label: 'Hervormde kerk' }
  const met = audioOpening(poi, null, 900)
  const zonder = audioOpening(poi, null, 900, { zonderNaam: true })
  assert.strictEqual(zonder.length, 1)
  assert.ok(!zonder[0].tekst.includes('Hervormde'))
  assert.ok(
    met
      .map((d) => d.tekst)
      .join(' ')
      .includes('Hervormde')
  )
  assert.deepStrictEqual(audioOpening(poi, 3, null, { zonderNaam: true }), audioOpening(poi, 3, null))
})

test('stemmen voor de export naar EuroPoi (X6a)', () => {
  const sam = { a: { summary: { extractShort: 'Een oude kerk.' } }, b: { summary: { extractShort: 'Een molen.' } } }
  const pois = [
    { id: 'a', label: 'Kerk' },
    { id: 'b', label: 'Molen' },
    { id: 'c', label: 'Leeg' },
    { id: 'd', label: 'Eigen', eigen: true, description: 'Tekst', mp3: 'https://x.nl/a.mp3' },
  ]
  const e = { stem: 'JBFqnCBsd6RMkjVDRZzb', sleutel: '', geldig: false, uit: true }
  const kerk = E.stemSleutel(e.stem, E.elevenTekst(pois[0], sam))
  const uit = E.stemmenVoorExport(pois, sam, e, (k) => k === kerk)
  assert.deepStrictEqual(
    uit.map((x) => x.poi.id),
    ['a']
  )
  assert.strictEqual(uit[0].sleutel, kerk)
  assert.deepStrictEqual(E.stemmenVoorExport(pois, sam, null, () => true), [])
  assert.strictEqual(E.stemBestandsnaam('9f485822+222'), '9F485822222.mp3')
  assert.strictEqual(E.stemBestandsnaam(''), '')
})

for (const [naam, fn] of testen) {
  await fn()
  geslaagd += 1
  console.log('ok - ' + naam)
}
console.log(`${geslaagd} tests geslaagd.`)
