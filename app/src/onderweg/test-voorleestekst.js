/**
 * test-voorleestekst.js
 *
 * Netwerkloze test voor voorleestekst.js (0.13.0): staat de naam al in de
 * toelichting, de exporttekst "Naam. Toelichting" en de voorleesdelen
 * (klokzin → naam → toelichting, samenvoegen per taal, eco en terugval).
 *
 * Uitvoeren vanuit app/:  node src/onderweg/test-voorleestekst.js
 */
import assert from 'node:assert'

// Toestel op Nederlands zetten (Node meldt zelf 'en-US').
Object.defineProperty(globalThis, 'navigator', {
  value: { language: 'nl-NL' },
  configurable: true,
})

const {
  AFSTAND_NOEMEN_M,
  afstandNoemen,
  audioOpening,
  naamInTekst,
  naamZin,
  talenVanPois,
  leesbareToelichting,
  tekstMetNaam,
  toelichtingVan,
  voorleesDelen,
} = await import('./voorleestekst.js')
const { afstandAfgerond, afstandZin, klokZin } = await import('../taal.js')

let geslaagd = 0
function test(naam, fn) {
  fn()
  geslaagd += 1
  console.log('OK  ' + naam)
}

const ZIN = 'Oorlogsmonument, ter herdenking van de bemanning van een Lancaster.'

test('naamInTekst: hoofdletters, accenten en leestekens tellen niet', () => {
  assert.ok(naamInTekst('Sint-Janskerk', 'De sint janskerk is een kerk in Laren.'))
  assert.ok(naamInTekst('Château de Chambord', 'Het chateau de Chambord is een kasteel.'))
  assert.ok(naamInTekst("'t Hoge Huis", 'Het pand t Hoge Huis staat aan de markt.'))
  assert.ok(!naamInTekst('Neergestorte vlieger', ZIN))
})

test('naamInTekst: alleen hele woorden', () => {
  assert.ok(!naamInTekst('Kerk', 'Een kerkgebouw uit de 15e eeuw.'))
  assert.ok(naamInTekst('Kerk', 'Kerk uit de 15e eeuw.'))
})

test('naamInTekst: toevoeging tussen haakjes hoeft er niet in', () => {
  assert.ok(naamInTekst('Sint-Jan (Laren)', 'De Sint-Jan is een kerk.'))
  assert.ok(naamInTekst('Sint-Jan (Laren)', 'Sint-Jan (Laren) is een kerk.'))
  assert.ok(!naamInTekst('Sint-Jan (Laren)', 'Een kerk in Laren.'))
})

test('naamInTekst: zonder naam altijd waar', () => {
  assert.ok(naamInTekst('', ZIN))
  assert.ok(naamInTekst(undefined, ZIN))
})

test('naamZin: punt erbij, niet dubbel', () => {
  assert.strictEqual(naamZin('Neergestorte vlieger'), 'Neergestorte vlieger.')
  assert.strictEqual(naamZin('Kijk uit!'), 'Kijk uit!')
  assert.strictEqual(naamZin('St.'), 'St.')
  assert.strictEqual(naamZin('  '), '')
})

test('tekstMetNaam (export): naam ervoor als die ontbreekt, anders ongewijzigd', () => {
  assert.strictEqual(tekstMetNaam('Neergestorte vlieger', ZIN), `Neergestorte vlieger. ${ZIN}`)
  const wp = 'De Sint-Janskerk is een kerk in Laren.'
  assert.strictEqual(tekstMetNaam('Sint-Janskerk', wp), wp)
  assert.strictEqual(tekstMetNaam('Picknickplaats', ''), '')
  assert.strictEqual(tekstMetNaam('', ZIN), ZIN)
  // Opnieuw importeren van een export: geen dubbele naam.
  const eenmaal = tekstMetNaam('Neergestorte vlieger', ZIN)
  assert.strictEqual(tekstMetNaam('Neergestorte vlieger', eenmaal), eenmaal)
})

test('toelichtingVan: samenvatting, anders beschrijving', () => {
  const poi = { id: 'Q1', description: 'oorlogsmonument in Lochem' }
  assert.strictEqual(toelichtingVan(poi, {}), 'oorlogsmonument in Lochem')
  assert.strictEqual(toelichtingVan(poi, { Q1: { summary: { extractShort: ZIN } } }), ZIN)
  assert.strictEqual(toelichtingVan({ id: 'e1' }, null), '')
})

const vlieger = { id: 'Q1', label: 'Neergestorte vlieger', labelLanguage: 'nl' }
const zinUitWikidata = { Q1: { summary: { extractShort: ZIN, lang: 'nl' } } }

test('voorleesDelen: klokzin → naam → toelichting in één deel', () => {
  assert.deepStrictEqual(voorleesDelen(vlieger, zinUitWikidata, 3), [
    { tekst: `Op 3 uur. Neergestorte vlieger. ${ZIN}`, lang: 'nl' },
  ])
})

test('voorleesDelen: eco/terugval zonder klokzin', () => {
  assert.deepStrictEqual(voorleesDelen(vlieger, zinUitWikidata, null), [
    { tekst: `Neergestorte vlieger. ${ZIN}`, lang: 'nl' },
  ])
})

test('voorleesDelen: naam al in de samenvatting → niet dubbel', () => {
  const kerk = { id: 'Q2', label: 'Sint-Janskerk', labelLanguage: 'nl' }
  const s = { Q2: { summary: { extractShort: 'De Sint-Janskerk is een kerk.', lang: 'nl' } } }
  assert.deepStrictEqual(voorleesDelen(kerk, s, 9), [
    { tekst: 'Op 9 uur. De Sint-Janskerk is een kerk.', lang: 'nl' },
  ])
})

test('voorleesDelen: zonder toelichting naam en dan klokzin (zoals voorheen)', () => {
  assert.deepStrictEqual(voorleesDelen(vlieger, {}, 3), [
    { tekst: 'Neergestorte vlieger. Op 3 uur.', lang: 'nl-NL' },
  ])
  assert.deepStrictEqual(voorleesDelen({ id: 'x' }, {}, 3), [{ tekst: 'Op 3 uur.', lang: 'nl-NL' }])
  assert.deepStrictEqual(voorleesDelen({ id: 'x' }, {}, null), [])
})

test('voorleesDelen: andere talen → aparte delen met eigen stem', () => {
  const chateau = { id: 'Q3', label: 'Château de Chambord', labelLanguage: 'fr' }
  const s = { Q3: { summary: { extractShort: 'Un château de la Loire.', lang: 'fr' } } }
  assert.deepStrictEqual(voorleesDelen(chateau, s, 2), [
    { tekst: 'Op 2 uur.', lang: 'nl-NL' },
    { tekst: 'Château de Chambord. Un château de la Loire.', lang: 'fr' },
  ])
  const monument = { id: 'Q4', label: 'Monument aux morts', labelLanguage: 'fr' }
  const z = { Q4: { summary: { extractShort: 'Oorlogsmonument in Bayeux.', lang: 'nl' } } }
  assert.deepStrictEqual(voorleesDelen(monument, z, 12), [
    { tekst: 'Op 12 uur.', lang: 'nl-NL' },
    { tekst: 'Monument aux morts.', lang: 'fr' },
    { tekst: 'Oorlogsmonument in Bayeux.', lang: 'nl' },
  ])
})

// 0.24.3: Wapserveen op een Spaanse telefoon (aankondigingen Spaans).
const { zetAankondigTaal } = await import('../aankondigtaal.js')
const wapserveen = (labelLanguage) => ({
  id: 'Q5',
  label: 'Hervormde kerk',
  labelLanguage,
  categoryKey: 'kerken',
})
const wapsS = { Q5: { summary: { extractShort: 'Zaalkerk uit 1803 in Wapserveen.', lang: 'nl' } } }

test('N5a: taalonafhankelijke naam (mul) → stem van de toelichting', () => {
  // Naam staat (zonder "Hervormde kerk" letterlijk) niet in de tekst → naam wordt genoemd.
  assert.deepStrictEqual(voorleesDelen(wapserveen('mul'), wapsS, null), [
    { tekst: 'Hervormde kerk. Zaalkerk uit 1803 in Wapserveen.', lang: 'nl' },
  ])
})

test('C1a–C3a: Spaanse aankondiging + Nederlandse naam → "Iglesia:" ervoor', () => {
  zetAankondigTaal('es-ES')
  assert.deepStrictEqual(voorleesDelen(wapserveen('nl'), wapsS, 3), [
    { tekst: 'A las 3. Iglesia:', lang: 'es-ES' },
    { tekst: 'Hervormde kerk. Zaalkerk uit 1803 in Wapserveen.', lang: 'nl' },
  ])
  // Op afstand: afstand, categoriewoord, naam.
  assert.deepStrictEqual(voorleesDelen(wapserveen('mul'), wapsS, null, 900), [
    { tekst: 'A 900 metros: Iglesia:', lang: 'es-ES' },
    { tekst: 'Hervormde kerk. Zaalkerk uit 1803 in Wapserveen.', lang: 'nl' },
  ])
  // Brede categorie (C1a) of eigen POI (C5a): geen woord.
  assert.deepStrictEqual(voorleesDelen({ ...wapserveen('nl'), categoryKey: 'gebouwd_erfgoed' }, wapsS, 3), [
    { tekst: 'A las 3.', lang: 'es-ES' },
    { tekst: 'Hervormde kerk. Zaalkerk uit 1803 in Wapserveen.', lang: 'nl' },
  ])
  zetAankondigTaal(null)
})

test('C3a: naam in de taal van de aankondiging → geen categoriewoord', () => {
  zetAankondigTaal('nl-NL')
  assert.deepStrictEqual(voorleesDelen(wapserveen('nl'), wapsS, 3), [
    { tekst: 'Op 3 uur. Hervormde kerk. Zaalkerk uit 1803 in Wapserveen.', lang: 'nl' },
  ])
  zetAankondigTaal(null)
})

test('voorleesDelen: eigen POI met beschrijving zonder naam', () => {
  const eigen = { id: 'e1', eigen: true, label: 'Picknickplaats', description: 'Bankjes aan de Berkel.' }
  assert.deepStrictEqual(voorleesDelen(eigen, {}, null), [
    { tekst: 'Picknickplaats. Bankjes aan de Berkel.', lang: 'nl-NL' },
  ])
})

// 0.37.0-beta: LV1a (stem uit kolom lang) en markering MK1c.
test('LV1a: eigen POI leest de tekst met de stem uit de kolom lang', () => {
  const eigen = { id: 'e2', eigen: true, label: 'Windmühle', description: 'Eine alte Mühle.', lang: 'de' }
  assert.deepStrictEqual(voorleesDelen(eigen, {}, null), [
    { tekst: 'Windmühle.', lang: 'nl-NL' },
    { tekst: 'Eine alte Mühle.', lang: 'de' },
  ])
  // Zelfde taal als het toestel: stem van het toestel; leeg: zoals vroeger.
  assert.deepStrictEqual(voorleesDelen({ ...eigen, description: 'Een molen.', lang: 'nl' }, {}, null), [
    { tekst: 'Windmühle. Een molen.', lang: 'nl-NL' },
  ])
  assert.deepStrictEqual(voorleesDelen({ ...eigen, description: 'Een molen.', lang: '' }, {}, null), [
    { tekst: 'Windmühle. Een molen.', lang: 'nl-NL' },
  ])
})

test('MK1c: proefzin 1 (lang nl, namelang fr)', () => {
  const p = {
    id: 'e3',
    eigen: true,
    label: 'Charleville-Mézières',
    labelLanguage: 'fr',
    namelang: 'fr',
    lang: 'nl',
    description: 'In deze stad met de naam [Charleville-Mézières] kan je een [{fr}tasse de thé] drinken.',
  }
  // Naam staat (zonder haakjes) al in de tekst → niet dubbel.
  assert.deepStrictEqual(voorleesDelen(p, {}, 3), [
    { tekst: 'Op 3 uur. In deze stad met de naam', lang: 'nl-NL' },
    { tekst: 'Charleville-Mézières', lang: 'fr' },
    { tekst: 'kan je een', lang: 'nl-NL' },
    { tekst: 'tasse de thé', lang: 'fr' },
    { tekst: 'drinken.', lang: 'nl-NL' },
  ])
})

test('MK1c: proefzin 2 (twee talen) en buren in dezelfde taal samen', () => {
  const p = {
    id: 'e4',
    eigen: true,
    label: 'Patton',
    lang: 'nl',
    description: 'hier in [{fr}Bastogne] staat u voor het [{en}statue of the chief commander] ofwel generaal Patton',
  }
  assert.deepStrictEqual(voorleesDelen(p, {}, null), [
    { tekst: 'hier in', lang: 'nl-NL' },
    { tekst: 'Bastogne', lang: 'fr' },
    { tekst: 'staat u voor het', lang: 'nl-NL' },
    { tekst: 'statue of the chief commander', lang: 'en' },
    { tekst: 'ofwel generaal Patton', lang: 'nl-NL' },
  ])
  const samen = { ...p, label: 'Markt', description: '[{fr}Place] [{fr}du Marché] is mooi.' }
  assert.deepStrictEqual(voorleesDelen(samen, {}, null), [
    { tekst: 'Markt.', lang: 'nl-NL' },
    { tekst: 'Place du Marché', lang: 'fr' },
    { tekst: 'is mooi.', lang: 'nl-NL' },
  ])
})

test('markering alleen bij eigen POI\'s; leesbareToelichting zonder haakjes', () => {
  const wiki = { id: 'w9', label: 'X', description: 'Tekst [{fr}a] b.' }
  assert.deepStrictEqual(voorleesDelen(wiki, {}, null), [{ tekst: 'X. Tekst [{fr}a] b.', lang: 'nl-NL' }])
  assert.strictEqual(leesbareToelichting(wiki, {}), 'Tekst [{fr}a] b.')
  const eigen = { ...wiki, eigen: true }
  assert.strictEqual(leesbareToelichting(eigen, {}), 'Tekst a b.')
  // Export (toelichtingVan) houdt de haakjes (MK4a).
  assert.strictEqual(toelichtingVan(eigen, {}), 'Tekst [{fr}a] b.')
})

// 0.19.3, T3b: afstand in de aankondiging.
test('afstandAfgerond: onder 1 km op 50 m, daarboven op 0,1 km', () => {
  assert.deepStrictEqual(afstandAfgerond(915), { eenheid: 'm', waarde: 900 })
  assert.deepStrictEqual(afstandAfgerond(330), { eenheid: 'm', waarde: 350 })
  assert.deepStrictEqual(afstandAfgerond(980), { eenheid: 'km', waarde: 1 })
  assert.deepStrictEqual(afstandAfgerond(1234), { eenheid: 'km', waarde: 1.2 })
  assert.strictEqual(afstandAfgerond(NaN), null)
})

test('afstandZin: zes talen, decimale komma, enkelvoud', () => {
  assert.deepStrictEqual(afstandZin(915, 'nl-NL'), { tekst: 'Op 900 meter:', lang: 'nl-NL' })
  assert.strictEqual(afstandZin(1234, 'nl').tekst, 'Op 1,2 kilometer:')
  assert.strictEqual(afstandZin(2010, 'nl').tekst, 'Op 2 kilometer:')
  assert.strictEqual(afstandZin(915, 'de-DE').tekst, 'In 900 Metern:')
  assert.strictEqual(afstandZin(1000, 'de').tekst, 'In 1 Kilometer:')
  assert.strictEqual(afstandZin(1530, 'de').tekst, 'In 1,5 Kilometern:')
  assert.strictEqual(afstandZin(915, 'en-GB').tekst, '900 metres away:')
  assert.strictEqual(afstandZin(1234, 'en').tekst, '1.2 kilometres away:')
  assert.strictEqual(afstandZin(1000, 'en').tekst, '1 kilometre away:')
  assert.strictEqual(afstandZin(915, 'fr').tekst, 'À 900 mètres :')
  assert.strictEqual(afstandZin(1234, 'fr').tekst, 'À 1,2 kilomètre :')
  assert.strictEqual(afstandZin(2500, 'fr').tekst, 'À 2,5 kilomètres :')
  assert.strictEqual(afstandZin(915, 'es-ES').tekst, 'A 900 metros:')
  assert.strictEqual(afstandZin(1000, 'es').tekst, 'A 1 kilómetro:')
  assert.strictEqual(afstandZin(1530, 'es').tekst, 'A 1,5 kilómetros:')
  assert.strictEqual(afstandZin(915, 'it-IT').tekst, 'A 900 metri:')
  assert.strictEqual(afstandZin(1000, 'it').tekst, 'A 1 chilometro:')
  assert.strictEqual(afstandZin(1530, 'it').tekst, 'A 1,5 chilometri:')
  assert.strictEqual(afstandZin(915, 'pt').tekst, 'A 900 metros:') // 0.24.2: aankondigtaal.js
  assert.strictEqual(afstandZin(915, 'ja'), null)
})

test('klokZin: Spaans (0.23.4) en Italiaans (0.23.5)', () => {
  assert.deepStrictEqual(klokZin(1, 'es-ES'), { tekst: 'A la 1.', lang: 'es-ES' })
  assert.strictEqual(klokZin(3, 'es').tekst, 'A las 3.')
  assert.strictEqual(klokZin(3, 'fr').tekst, 'À 3 heures.')
  assert.strictEqual(klokZin(1, 'it-IT').tekst, 'A ore 1.')
  assert.strictEqual(klokZin(3, 'pt').tekst, 'Às 3 horas.') // 0.24.2, K1a
  assert.strictEqual(klokZin(3, 'ru'), null)
})

test('afstandNoemen: pas boven 300 m', () => {
  assert.strictEqual(AFSTAND_NOEMEN_M, 300)
  assert.strictEqual(afstandNoemen(300), false)
  assert.strictEqual(afstandNoemen(301), true)
  assert.strictEqual(afstandNoemen(null), false)
  assert.strictEqual(afstandNoemen(undefined), false)
})

const hervormd = { id: 'Q9', label: 'Hervormde kerk', labelLanguage: 'nl' }
const kerkTekst = { Q9: { summary: { extractShort: 'De Hervormde kerk is een kerk in Almen.', lang: 'nl' } } }

test('voorleesDelen ver weg: afstand i.p.v. klok, naam altijd (ook als die in de tekst staat)', () => {
  assert.deepStrictEqual(voorleesDelen(hervormd, kerkTekst, 2, 915), [
    { tekst: 'Op 900 meter: Hervormde kerk. De Hervormde kerk is een kerk in Almen.', lang: 'nl' },
  ])
  // dichtbij: zoals voorheen
  assert.deepStrictEqual(voorleesDelen(hervormd, kerkTekst, 2, 120), [
    { tekst: 'Op 2 uur. De Hervormde kerk is een kerk in Almen.', lang: 'nl' },
  ])
  // eco (klok null): afstand wordt ook genoemd
  assert.deepStrictEqual(voorleesDelen(hervormd, kerkTekst, null, 915), [
    { tekst: 'Op 900 meter: Hervormde kerk. De Hervormde kerk is een kerk in Almen.', lang: 'nl' },
  ])
  // zonder toelichting
  assert.deepStrictEqual(voorleesDelen(hervormd, {}, 2, 1234), [
    { tekst: 'Op 1,2 kilometer: Hervormde kerk.', lang: 'nl-NL' },
  ])
})

test('voorleesDelen ver weg: naam in andere taal → eigen stem', () => {
  const chateau = { id: 'Q3', label: 'Château de Chambord', labelLanguage: 'fr' }
  const s = { Q3: { summary: { extractShort: 'Un château de la Loire.', lang: 'fr' } } }
  assert.deepStrictEqual(voorleesDelen(chateau, s, 2, 650), [
    { tekst: 'Op 650 meter:', lang: 'nl-NL' },
    { tekst: 'Château de Chambord. Un château de la Loire.', lang: 'fr' },
  ])
})

test('audioOpening: ver weg afstand + naam, anders klokzin', () => {
  assert.deepStrictEqual(audioOpening(hervormd, 2, 915), [{ tekst: 'Op 900 meter: Hervormde kerk.', lang: 'nl-NL' }])
  assert.deepStrictEqual(audioOpening(hervormd, null, 915), [
    { tekst: 'Op 900 meter: Hervormde kerk.', lang: 'nl-NL' },
  ])
  assert.deepStrictEqual(audioOpening(hervormd, 2, 80), [{ tekst: 'Op 2 uur.', lang: 'nl-NL' }])
  assert.deepStrictEqual(audioOpening(hervormd, null, 80), [])
})

test('talenVanPois (GV2a): aankondiging, naam, tekst en markering, zonder dubbele', () => {
  const eigen = {
    id: 'E1',
    label: 'Bastogne',
    eigen: true,
    lang: 'nl',
    description: 'Slag om [{fr}Bastogne] en [{en}Battle of the Bulge].',
  }
  assert.deepStrictEqual(talenVanPois([hervormd, eigen], kerkTekst).sort(), ['en', 'fr', 'nl'])
  assert.deepStrictEqual(talenVanPois([], {}), [])
  assert.deepStrictEqual(talenVanPois(null, null), [])
})

console.log(`\nAlle ${geslaagd} controles geslaagd.`)
