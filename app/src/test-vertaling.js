/**
 * test-vertaling.js
 *
 * Netwerkloze tests voor de vertaling van de bediening (0.23.0, onderwerp 6):
 *   - elke sleutel staat in elke taal, met dezelfde {plaatshouders};
 *   - meervoud heeft 'een' en 'meer', vet (**) staat in paren;
 *   - elke sleutel die in de broncode genoemd wordt, bestaat;
 *   - t(), meervoud, terugval, getal(), telwoord(), taalkeuze en stem (E1).
 * Uitvoeren: node src/test-vertaling.js (vanuit app/)
 */
import assert from 'node:assert'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  TALEN,
  BEDIENINGS_TALEN,
  TAAL_INSTELLINGEN,
  EIGEN_NAAM,
  t,
  tIn,
  heeft,
  getal,
  telwoord,
  zetTaal,
  bedieningsTaal,
  automatischeTaal,
  taalVoorKeuze,
  stemTaal,
  spreekTaal,
} from './vertaal.js'
import { VERVOER_KEUZES } from './instellingen.js'
import { VOORLEES_TALEN } from './taalvolgorde.js'
import { BRONNEN, INSTALLEREN_URL, PRIVACY_URL, installerenUrl, privacyUrl } from './over/bronnen.js'

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log(`ok - ${naam}`)
}

const NL = TALEN.nl.teksten
const vormen = (w) => (w && typeof w === 'object' ? Object.values(w) : [w])
const plaatshouders = (w) => [...new Set(vormen(w).flatMap((v) => v.match(/\{\w+\}/g) || []))].sort()

test('talen: nl, en, de, fr, es en it, keuzes en eigen namen', () => {
  assert.deepStrictEqual(BEDIENINGS_TALEN, ['nl', 'en', 'de', 'fr', 'es', 'it'])
  assert.deepStrictEqual(TAAL_INSTELLINGEN, ['auto', 'nl', 'en', 'de', 'fr', 'es', 'it'])
  BEDIENINGS_TALEN.forEach((c) => assert.ok(EIGEN_NAAM[c], c))
})

test('elke sleutel in elke taal, en geen extra sleutels', () => {
  for (const taal of Object.keys(TALEN)) {
    const T = TALEN[taal].teksten
    const ontbreekt = Object.keys(NL).filter((k) => !(k in T))
    const extra = Object.keys(T).filter((k) => !(k in NL))
    assert.deepStrictEqual(ontbreekt, [], `${taal} mist`)
    assert.deepStrictEqual(extra, [], `${taal} heeft extra`)
  }
})

test('zelfde plaatshouders in elke taal', () => {
  for (const taal of Object.keys(TALEN)) {
    for (const [k, w] of Object.entries(TALEN[taal].teksten)) {
      assert.deepStrictEqual(plaatshouders(w), plaatshouders(NL[k]), `${taal}: ${k}`)
    }
  }
})

test('vorm: tekst of { een, meer } met {aantal}; vet in paren; meervoudsregel en telwoorden', () => {
  for (const taal of Object.keys(TALEN)) {
    const P = TALEN[taal]
    assert.strictEqual(typeof P.meervoud, 'function', taal)
    assert.ok(P.decimaal === ',' || P.decimaal === '.', taal)
    assert.strictEqual(P.telwoorden.length, 11, taal)
    for (const [k, w] of Object.entries(P.teksten)) {
      if (typeof w === 'object') {
        assert.deepStrictEqual(Object.keys(w).sort(), ['een', 'meer'], `${taal}: ${k}`)
        assert.ok(
          plaatshouders(w).includes('{aantal}') || k === 'keuze.pauzeTekst',
          `${taal}: ${k} zonder {aantal}`
        )
      } else {
        assert.strictEqual(typeof w, 'string', `${taal}: ${k}`)
      }
      vormen(w).forEach((v) => assert.strictEqual(v.split('**').length % 2, 1, `${taal}: ${k} vet`))
    }
  }
})

// Alle .js/.jsx-bestanden in src/ (behalve talen/ en tests).
function bronbestanden(map) {
  return readdirSync(map).flatMap((naam) => {
    const pad = join(map, naam)
    if (statSync(pad).isDirectory()) return naam === 'talen' ? [] : bronbestanden(pad)
    return /\.jsx?$/.test(naam) && !/^test-/.test(naam) ? [pad] : []
  })
}

test('elke sleutel uit de broncode bestaat', () => {
  const src = dirname(fileURLToPath(import.meta.url))
  const RE =
    /'((?:alg|kop|update|stap\d|vervoer|onderweg|ophalen|gps|eco|keuze|kaart|inst|welkom|over|bron|taal)\.[A-Za-z0-9.]+)'/g
  const gevonden = new Set()
  for (const pad of bronbestanden(src)) {
    for (const m of readFileSync(pad, 'utf8').matchAll(RE)) gevonden.add(m[1])
  }
  // Sleutels die in de code worden samengesteld.
  VERVOER_KEUZES.forEach((v) => gevonden.add(`vervoer.${v}`))
  ;['wiki', 'eigen', 'beide'].forEach((b) => {
    gevonden.add(`stap2.bron.${b}`)
    gevonden.add(`stap2.bron.${b}.uitleg`)
  })
  ;['geenFetch', 'wachten', 'status', 'verbinding'].forEach((c) => gevonden.add(`inst.update.reden.${c}`))
  BRONNEN.forEach((b) => gevonden.add(`bron.${b.sleutel}`))
  VOORLEES_TALEN.forEach((c) => gevonden.add(`taal.${c}`))
  const ontbreekt = [...gevonden].filter((k) => !(k in NL))
  assert.deepStrictEqual(ontbreekt, [])
  assert.ok(gevonden.size > 300, `maar ${gevonden.size} sleutels gevonden`)
})

test('t(): standaard Nederlands, plaatshouders, meervoud, onbekende sleutel', () => {
  assert.strictEqual(bedieningsTaal(), 'nl')
  assert.strictEqual(t('stap1.titel'), 'Route')
  assert.strictEqual(t('stap4.teVer', { aantal: 1, km: '2 km' }).slice(0, 18), '1 eigen POI ligt v')
  assert.ok(t('stap4.teVer', { aantal: 3, km: '2 km' }).startsWith("3 eigen POI's liggen"))
  assert.strictEqual(t('stap1.punten', { aantal: 1 }), '1 routepunten')
  assert.strictEqual(t('alg.fout'), 'Fout: {bericht}')
  assert.strictEqual(t('bestaat.niet'), 'bestaat.niet')
  assert.strictEqual(heeft('taal.de'), true)
  assert.strictEqual(heeft('taal.xx'), false)
  assert.strictEqual(tIn('en', 'stap1.punten', { aantal: 1 }), '1 route point')
  assert.strictEqual(tIn('en', 'stap1.punten', { aantal: 0 }), '0 route points')
  assert.strictEqual(tIn('xx', 'stap1.uitleg'), NL['stap1.uitleg'])
})

test('taalkeuze: automatisch uit de telefoontaal, anders Engels', () => {
  assert.strictEqual(automatischeTaal('nl-BE'), 'nl')
  assert.strictEqual(automatischeTaal('en-US'), 'en')
  assert.strictEqual(automatischeTaal('it-IT'), 'it')
  assert.strictEqual(automatischeTaal('it_CH'), 'it')
  assert.strictEqual(automatischeTaal('pt-PT'), 'en')
  assert.strictEqual(automatischeTaal('de-AT'), 'de')
  assert.strictEqual(automatischeTaal('de_CH'), 'de')
  assert.strictEqual(automatischeTaal('fr-BE'), 'fr')
  assert.strictEqual(automatischeTaal('fr_CH'), 'fr')
  assert.strictEqual(automatischeTaal('es-MX'), 'es')
  assert.strictEqual(automatischeTaal('es_ES'), 'es')
  assert.strictEqual(automatischeTaal(''), 'en')
  assert.strictEqual(taalVoorKeuze('nl', 'en-US'), 'nl')
  assert.strictEqual(taalVoorKeuze('auto', 'nl-NL'), 'nl')
  assert.strictEqual(taalVoorKeuze('onzin', 'nl-NL'), 'nl')
  for (const k of ['de', 'fr', 'es', 'it']) assert.strictEqual(taalVoorKeuze(k, 'nl-NL'), TALEN[k] ? k : 'en')
})

test('getal en telwoord volgen de bedieningstaal; zetTaal', () => {
  assert.strictEqual(getal(1.5, 1), '1,5')
  assert.strictEqual(getal(0.5), '0,5')
  assert.strictEqual(telwoord(2), 'twee')
  assert.strictEqual(telwoord(2, true), 'Twee')
  assert.strictEqual(telwoord(12), '12')
  assert.strictEqual(zetTaal('en'), 'en')
  assert.strictEqual(getal(1.5, 1), '1.5')
  assert.strictEqual(telwoord(3, true), 'Three')
  assert.strictEqual(t('stap4.gevonden', { aantal: 1 }), '**1** POI found')
  assert.strictEqual(zetTaal('nl'), 'nl')
  assert.strictEqual(t('stap4.gevonden', { aantal: 1 }), "**1** POI's gevonden")
})

test('Duits (0.23.2): komma, telwoorden, meervoud, du-vorm en zachte afbreekpunten', () => {
  assert.strictEqual(zetTaal('de'), 'de')
  assert.strictEqual(getal(1.5, 1), '1,5')
  assert.strictEqual(telwoord(2), 'zwei')
  assert.strictEqual(telwoord(5, true), 'Fünf')
  assert.strictEqual(t('stap4.gevonden', { aantal: 1 }), '**1** POI gefunden')
  assert.strictEqual(t('stap4.gevonden', { aantal: 3 }), '**3** POIs gefunden')
  assert.strictEqual(
    t('keuze.aankondiging', { telwoord: 'zwei', namen: 'A und B' }),
    'Hier sind zwei Sehenswürdigkeiten: A und B.'
  )
  assert.ok(/Sehens\u00adwürdig\u00adkeiten/.test(t('kop.ondertitel')))
  assert.ok(/^de/.test(stemTaal()))
  // Geen u-vorm (Sie/Ihr) in de bediening (G1: du).
  const sie = Object.entries(TALEN.de.teksten).filter(([, w]) =>
    vormen(w).some((v) => /\b(Sie|Ihre?[nmrs]?)\b/.test(v))
  )
  assert.deepStrictEqual(
    sie.map(([k]) => k),
    []
  )
  zetTaal('nl')
})

test('Frans (0.23.3): komma, telwoorden, meervoud 0/1, vous-vorm en vaste spaties', () => {
  const NBSP = '\u00a0'
  assert.strictEqual(zetTaal('fr'), 'fr')
  assert.strictEqual(getal(1.5, 1), '1,5')
  assert.strictEqual(telwoord(2), 'deux')
  assert.strictEqual(telwoord(3, true), 'Trois')
  // F4a: 0 en 1 enkelvoud; "POI" onveranderlijk (F2a).
  assert.strictEqual(t('stap4.gevonden', { aantal: 0 }), '**0** POI trouvé')
  assert.strictEqual(t('stap4.gevonden', { aantal: 1 }), '**1** POI trouvé')
  assert.strictEqual(t('stap4.gevonden', { aantal: 3 }), '**3** POI trouvés')
  // F3a: "lieu d'intérêt" in gesproken tekst, met vaste spatie vóór de dubbele punt (F5a).
  assert.strictEqual(
    t('keuze.aankondiging', { telwoord: 'deux', namen: 'A et B' }),
    `Voici deux lieux d’intérêt${NBSP}: A et B.`
  )
  assert.ok(/^fr/.test(stemTaal()))
  const F = Object.entries(TALEN.fr.teksten)
  // F1a: geen tu-vorm.
  const tu = F.filter(([, w]) =>
    vormen(w).some((v) => /(?<!\p{L})(tu|te|toi|ton|ta|tes)(?!\p{L})|(?<!\p{L})t’/iu.test(v))
  )
  assert.deepStrictEqual(
    tu.map(([k]) => k),
    []
  )
  // F5a: nooit een gewone spatie vóór : ; ! ? of binnen « ».
  const spatie = F.filter(([, w]) => vormen(w).some((v) => / [:;!?]|« | »/.test(v)))
  assert.deepStrictEqual(
    spatie.map(([k]) => k),
    []
  )
  // Wel een vaste spatie vóór ; ! ? (dubbele punt: zie aankondiging).
  assert.ok(t('onderweg.track.weggooienVraag').endsWith(`trace${NBSP}?`))
  zetTaal('nl')
})

test('Spaans (0.23.4): komma, telwoorden, meervoud, tú-vorm en openingstekens', () => {
  assert.strictEqual(zetTaal('es'), 'es')
  assert.strictEqual(getal(1.5, 1), '1,5')
  assert.strictEqual(telwoord(2), 'dos')
  assert.strictEqual(telwoord(3, true), 'Tres')
  // S3a: alleen 1 enkelvoud; "POI" onveranderlijk (S2a).
  assert.strictEqual(t('stap4.gevonden', { aantal: 0 }), '**0** POI encontrados')
  assert.strictEqual(t('stap4.gevonden', { aantal: 1 }), '**1** POI encontrado')
  assert.strictEqual(t('stap4.gevonden', { aantal: 3 }), '**3** POI encontrados')
  // S2a: "lugar de interés" in gesproken tekst.
  assert.strictEqual(
    t('keuze.aankondiging', { telwoord: 'dos', namen: 'A y B' }),
    'Aquí hay dos lugares de interés: A y B.'
  )
  assert.strictEqual(stemTaal(), 'es-ES')
  const E = Object.entries(TALEN.es.teksten)
  // S1a: geen usted-vorm.
  const usted = E.filter(([, w]) => vormen(w).some((v) => /(?<!\p{L})(usted|ustedes)(?!\p{L})/iu.test(v)))
  assert.deepStrictEqual(
    usted.map(([k]) => k),
    []
  )
  // Elke vraag of uitroep begint met ¿ of ¡.
  const zonderOpening = E.filter(([, w]) =>
    vormen(w).some((v) => (v.includes('?') && !v.includes('¿')) || (v.includes('!') && !v.includes('¡')))
  )
  assert.deepStrictEqual(
    zonderOpening.map(([k]) => k),
    []
  )
  zetTaal('nl')
})

test('Italiaans (0.23.5): komma, telwoorden, meervoud, tu-vorm en categorieën', () => {
  assert.strictEqual(zetTaal('it'), 'it')
  assert.strictEqual(getal(1.5, 1), '1,5')
  assert.strictEqual(telwoord(2), 'due')
  assert.strictEqual(telwoord(3, true), 'Tre')
  // I3a: alleen 1 enkelvoud; "POI" onveranderlijk (I2a).
  assert.strictEqual(t('stap4.gevonden', { aantal: 0 }), '**0** POI trovati')
  assert.strictEqual(t('stap4.gevonden', { aantal: 1 }), '**1** POI trovato')
  assert.strictEqual(t('stap4.gevonden', { aantal: 3 }), '**3** POI trovati')
  // I2a: "luogo di interesse" in gesproken tekst.
  assert.strictEqual(
    t('keuze.aankondiging', { telwoord: 'due', namen: 'A e B' }),
    'Ecco due luoghi di interesse: A e B.'
  )
  assert.strictEqual(stemTaal(), 'it-IT')
  const I = Object.entries(TALEN.it.teksten)
  // I1a: geen Lei-vorm.
  const lei = I.filter(([, w]) => vormen(w).some((v) => /(?<!\p{L})(Lei|Suo|Sua|Suoi|Sue)(?!\p{L})/u.test(v)))
  assert.deepStrictEqual(
    lei.map(([k]) => k),
    []
  )
  // Typografische apostrof, geen rechte.
  const recht = I.filter(([, w]) => vormen(w).some((v) => v.includes("'")))
  assert.deepStrictEqual(
    recht.map(([k]) => k),
    []
  )
  zetTaal('nl')
})

test('stem (E1): gekozen taal → stem van die taal; automatisch → geen voorkeur (telefoon)', () => {
  zetTaal('nl')
  assert.ok(/^nl/.test(stemTaal()))
  assert.ok(/^nl/.test(spreekTaal()))
  zetTaal('en')
  assert.ok(/^en/.test(stemTaal()))
  assert.ok(/^en/.test(spreekTaal()))
  zetTaal('auto')
  assert.strictEqual(spreekTaal(), null)
  zetTaal('nl')
})

test('privacy (0.27.1) + installeren (0.27.2): nl → NL, overige → EN; bestanden bestaan', () => {
  assert.strictEqual(privacyUrl('nl'), PRIVACY_URL.nl)
  for (const taal of ['en', 'de', 'fr', 'es', 'it']) assert.strictEqual(privacyUrl(taal), PRIVACY_URL.en)
  assert.strictEqual(installerenUrl('nl'), INSTALLEREN_URL.nl)
  for (const taal of ['en', 'de', 'fr', 'es', 'it']) {
    assert.strictEqual(installerenUrl(taal), INSTALLEREN_URL.en)
  }
  const docs = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'docs')
  for (const url of [...Object.values(PRIVACY_URL), ...Object.values(INSTALLEREN_URL)]) {
    const naam = url.split('/docs/')[1]
    assert.ok(statSync(join(docs, naam)).isFile(), naam)
  }
})

console.log(`Alle ${geslaagd} controles geslaagd.`)
