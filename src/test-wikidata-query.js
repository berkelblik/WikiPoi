/**
 * test-wikidata-query.js
 *
 * Netwerkloze test voor wikidata-search.js: taallijst (resolveLanguages),
 * querytekst (buildBoxQuery) en het kiezen van het beste artikel per item
 * (parseSparqlResults) met een nagebootste SPARQL-respons.
 *
 * Uitvoeren vanuit src/:  node test-wikidata-query.js
 */

'use strict';

const assert = require('assert');
const {
  resolveLanguages,
  buildBoxQuery,
  parseSparqlResults,
  dedupeById,
  kiesVoorLand,
} = require('./wikidata-search.js');

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log('OK  ' + name);
}

const bbox = { minLat: 47.1, maxLat: 47.3, minLng: 3.9, maxLng: 4.2 };

// --- resolveLanguages -------------------------------------------------------

test('standaard: nl + terugvaltalen', () => {
  assert.deepStrictEqual(resolveLanguages(), ['nl', 'en', 'fr', 'de']);
});

test('telefoontaal met regio wordt afgekapt', () => {
  assert.deepStrictEqual(resolveLanguages({ language: 'fr-FR' }), ['fr', 'en', 'de']);
});

test('telefoontaal en valt samen met terugvaltaal (geen dubbele)', () => {
  assert.deepStrictEqual(resolveLanguages({ language: 'EN' }), ['en', 'fr', 'de']);
});

test('ongeldige codes vallen weg', () => {
  assert.deepStrictEqual(
    resolveLanguages({ languages: ['nl', 'x" }', '', 42, 'de'] }),
    ['nl', 'de']
  );
});

test('lege of ongeldige lijst → standaard', () => {
  assert.deepStrictEqual(resolveLanguages({ languages: ['!!'] }), ['nl', 'en', 'fr', 'de']);
});

// --- buildBoxQuery ----------------------------------------------------------

test('query: geen verplicht artikel, wel OPTIONAL per taal', () => {
  const q = buildBoxQuery(bbox, { language: 'nl', instanceOf: ['Q16970'] });
  assert.ok(!/\?article/.test(q), 'oude ?article mag niet meer voorkomen');
  assert.strictEqual((q.match(/OPTIONAL \{ \?art\d/g) || []).length, 4);
  assert.ok(q.includes('<https://nl.wikipedia.org/>'));
  assert.ok(q.includes('<https://de.wikipedia.org/>'));
  assert.ok(!q.includes('FILTER(BOUND'), 'zonder requireArticle geen filter');
  assert.ok(q.includes('wikibase:language "nl,mul,en,fr,de"'));
  assert.ok(q.includes('ORDER BY DESC(?sitelinks)'));
  assert.ok(q.includes('VALUES ?type { wd:Q16970 }'));
});

test('N4a: naam in de taal van het land direct na voorleestaal 1, vóór mul', () => {
  const q = buildBoxQuery(bbox, { languages: ['es', 'en', 'nl', 'fr', 'de'], landLanguage: 'nl' });
  assert.ok(q.includes('wikibase:language "es,nl,mul,en,fr,de"'));
  // Land gelijk aan voorleestaal 1: geen dubbele.
  const q2 = buildBoxQuery(bbox, { languages: ['nl', 'en'], landLanguage: 'nl' });
  assert.ok(q2.includes('wikibase:language "nl,mul,en"'));
  // Ongeldige of geen landtaal: zoals vóór 0.24.3.
  const q3 = buildBoxQuery(bbox, { languages: ['es', 'en'], landLanguage: 'x"y' });
  assert.ok(q3.includes('wikibase:language "es,mul,en"'));
  const q4 = buildBoxQuery(bbox, { languages: ['es', 'en'] });
  assert.ok(q4.includes('wikibase:language "es,mul,en"'));
});

test('query: requireArticle voegt FILTER toe', () => {
  const q = buildBoxQuery(bbox, { language: 'fr', requireArticle: true });
  assert.ok(q.includes('FILTER(BOUND(?art0) || BOUND(?art1) || BOUND(?art2))'));
});

test('query: hasProperty-modus blijft werken', () => {
  const q = buildBoxQuery(bbox, { hasProperty: 'P359' });
  assert.ok(q.includes('?item wdt:P359 ?propertyValue'));
  assert.ok(q.includes('?propertyValue WHERE'));
});

// --- parseSparqlResults -----------------------------------------------------

const languages = ['nl', 'en', 'fr', 'de'];
const pt = (lng, lat) => ({ value: 'Point(' + lng + ' ' + lat + ')' });
const ent = (q) => ({ value: 'http://www.wikidata.org/entity/' + q });

const fake = {
  results: {
    bindings: [
      {
        // alleen fr-artikel → fr gekozen
        item: ent('Q1'),
        itemLabel: { value: 'Église Saint-Martin' },
        location: pt(4.0, 47.2),
        sitelinks: { value: '3' },
        art2: { value: 'https://fr.wikipedia.org/wiki/%C3%89glise_Saint-Martin' },
        type: ent('Q16970'),
      },
      {
        // en én fr → en gekozen (eerder in voorkeursvolgorde)
        item: ent('Q2'),
        itemLabel: { value: 'Château de Chastellux' },
        location: pt(3.9, 47.3),
        sitelinks: { value: '5' },
        art1: { value: 'https://en.wikipedia.org/wiki/Ch%C3%A2teau_de_Chastellux' },
        art2: { value: 'https://fr.wikipedia.org/wiki/Ch%C3%A2teau_de_Chastellux' },
        type: ent('Q23413'),
      },
      {
        // geen enkel artikel → meenemen zonder wikipediaUrl
        item: ent('Q3'),
        itemLabel: { value: 'Croix de chemin', 'xml:lang': 'fr' },
        itemDescription: { value: 'croix de chemin en Bourgogne', 'xml:lang': 'fr' },
        location: pt(4.1, 47.15),
        sitelinks: { value: '0' },
        type: ent('Q16970'),
      },
      {
        // zelfde item nogmaals via ander type → dedupeById voegt samen
        item: ent('Q2'),
        itemLabel: { value: 'Château de Chastellux' },
        location: pt(3.9, 47.3),
        sitelinks: { value: '5' },
        art1: { value: 'https://en.wikipedia.org/wiki/Ch%C3%A2teau_de_Chastellux' },
        type: ent('Q57831'),
      },
    ],
  },
};

test('parse: beste artikel per item in voorkeursvolgorde', () => {
  const r = parseSparqlResults(fake, languages);
  assert.strictEqual(r.length, 4);
  assert.strictEqual(r[0].articleLanguage, 'fr');
  assert.ok(r[0].wikipediaUrl.startsWith('https://fr.wikipedia.org/'));
  assert.strictEqual(r[0].sitelinks, 3);
  assert.strictEqual(r[1].articleLanguage, 'en');
  assert.ok(r[1].wikipediaUrl.startsWith('https://en.wikipedia.org/'));
});

test('parse: articles bevat alle gevonden talen', () => {
  const r = parseSparqlResults(fake, languages);
  assert.deepStrictEqual(Object.keys(r[1].articles), ['en', 'fr']);
  assert.ok(r[1].articles.fr.startsWith('https://fr.wikipedia.org/'));
  assert.deepStrictEqual(r[2].articles, {});
});

test('parse: item zonder artikel blijft, met naam en omschrijving', () => {
  const r = parseSparqlResults(fake, languages);
  assert.strictEqual(r[2].wikipediaUrl, null);
  assert.strictEqual(r[2].articleLanguage, null);
  assert.strictEqual(r[2].label, 'Croix de chemin');
  assert.strictEqual(r[2].description, 'croix de chemin en Bourgogne');
  assert.strictEqual(r[2].sitelinks, 0);
});

test('parse: taal van label en omschrijving uit xml:lang', () => {
  const r = parseSparqlResults(fake, languages);
  assert.strictEqual(r[2].labelLanguage, 'fr');
  assert.strictEqual(r[2].descriptionLanguage, 'fr');
  assert.strictEqual(r[0].labelLanguage, null);
  assert.strictEqual(r[0].descriptionLanguage, null);
});

test('parse + dedupeById: matchedTypes samengevoegd', () => {
  const r = dedupeById(parseSparqlResults(fake, languages));
  assert.strictEqual(r.length, 3);
  const q2 = r.find((x) => x.id === 'Q2');
  assert.deepStrictEqual(q2.matchedTypes, ['Q23413', 'Q57831']);
});

test('parse: oud formaat met ?article (taal uit URL)', () => {
  const r = parseSparqlResults({
    results: {
      bindings: [
        {
          item: ent('Q9'),
          itemLabel: { value: 'Walburgiskerk' },
          location: pt(6.19, 52.14),
          article: { value: 'https://nl.wikipedia.org/wiki/Walburgiskerk_(Zutphen)' },
        },
      ],
    },
  });
  assert.strictEqual(r[0].articleLanguage, 'nl');
  assert.ok(r[0].wikipediaUrl.includes('Walburgiskerk'));
});

// --- 0.17.1: naam uit de titel van het artikel (keuze 7A) ------------------

const keppel = (labelLang, extra) => ({
  results: {
    bindings: [
      Object.assign(
        {
          item: ent('Q2769348'),
          itemLabel: labelLang ? { value: 'Keppel Castle', 'xml:lang': labelLang } : { value: 'Keppel Castle' },
          location: pt(6.22714, 51.99354),
          art0: { value: 'https://nl.wikipedia.org/wiki/Kasteel_Keppel' },
          art1: { value: 'https://en.wikipedia.org/wiki/Keppel_Castle' },
        },
        extra || {}
      ),
    ],
  },
});

test('7A: Engelse naam + nl-artikel → naam uit titel, taal nl, oude naam bewaard', () => {
  const r = parseSparqlResults(keppel('en'), languages)[0];
  assert.strictEqual(r.label, 'Kasteel Keppel');
  assert.strictEqual(r.labelLanguage, 'nl');
  assert.strictEqual(r.naamWikidata, 'Keppel Castle');
});

test("7A: naam 'mul' + nl-artikel → naam uit titel", () => {
  const r = parseSparqlResults(keppel('mul'), languages)[0];
  assert.strictEqual(r.label, 'Kasteel Keppel');
});

test('7A: Nederlandse naam blijft staan', () => {
  const r = parseSparqlResults(keppel('nl'), languages)[0];
  assert.strictEqual(r.label, 'Keppel Castle');
  assert.strictEqual(r.naamWikidata, undefined);
});

test('7A: taal van de naam onbekend → naam blijft staan', () => {
  const r = parseSparqlResults(keppel(null), languages)[0];
  assert.strictEqual(r.label, 'Keppel Castle');
});

test('7A: artikel niet in de eerste taal → naam blijft staan (0.24.1: taal van het artikel)', () => {
  const r = parseSparqlResults(keppel('de', { art0: undefined }), languages)[0];
  assert.strictEqual(r.articleLanguage, 'en');
  assert.strictEqual(r.label, 'Keppel Castle');
  assert.strictEqual(r.labelLanguage, 'en');
  assert.strictEqual(r.naamWikidata, undefined);
});

test('7A: toevoeging tussen haakjes vervalt, codering wordt ontcijferd', () => {
  const r = parseSparqlResults(
    keppel('fr', { art0: { value: 'https://nl.wikipedia.org/wiki/Kasteel_van_Ch%C3%A2tillon_(Bourgogne)' } }),
    languages
  )[0];
  assert.strictEqual(r.label, 'Kasteel van Châtillon');
});

test('7A: geen naam (label = QID) → naam uit titel, geen naamWikidata', () => {
  const r = parseSparqlResults(keppel(null, { itemLabel: { value: 'Q2769348' } }), languages)[0];
  assert.strictEqual(r.label, 'Kasteel Keppel');
  assert.strictEqual(r.naamWikidata, undefined);
});

// --- 0.17.3: alleen hoofdletters anders (keuze A1) --------------------------

const bredevoort = (label, labelLang, artikel) => ({
  results: {
    bindings: [
      {
        item: ent('Q2280425'),
        itemLabel: labelLang ? { value: label, 'xml:lang': labelLang } : { value: label },
        location: pt(6.62, 51.94),
        art0: { value: artikel },
      },
    ],
  },
});

test('A1: Franse naam met kleine letter → artikeltitel, geen naamWikidata', () => {
  const r = parseSparqlResults(
    bredevoort('château de Bredevoort', 'fr', 'https://fr.wikipedia.org/wiki/Ch%C3%A2teau_de_Bredevoort'),
    ['fr', 'de', 'nl', 'en']
  )[0];
  assert.strictEqual(r.label, 'Château de Bredevoort');
  assert.strictEqual(r.labelLanguage, 'fr');
  assert.strictEqual(r.naamWikidata, undefined);
});

test('A1: ook bij onbekende taal van de naam', () => {
  const r = parseSparqlResults(
    bredevoort('château de Bredevoort', null, 'https://fr.wikipedia.org/wiki/Ch%C3%A2teau_de_Bredevoort'),
    ['fr', 'nl']
  )[0];
  assert.strictEqual(r.label, 'Château de Bredevoort');
});

test('A1: andere naam in dezelfde taal blijft staan', () => {
  const r = parseSparqlResults(
    bredevoort('kasteel Bredevoort', 'nl', 'https://nl.wikipedia.org/wiki/Kasteel_van_Bredevoort'),
    ['nl']
  )[0];
  assert.strictEqual(r.label, 'kasteel Bredevoort');
});

test('A1 (0.17.4): artikel in tweede taal, naam in dezelfde taal → titel', () => {
  const data = bredevoort('château de Bredevoort', 'fr', undefined);
  delete data.results.bindings[0].art0;
  data.results.bindings[0].art1 = { value: 'https://fr.wikipedia.org/wiki/Ch%C3%A2teau_de_Bredevoort' };
  const r = parseSparqlResults(data, ['nl', 'fr'])[0];
  assert.strictEqual(r.articleLanguage, 'fr');
  assert.strictEqual(r.label, 'Château de Bredevoort');
  assert.strictEqual(r.naamWikidata, undefined);
});

test('N1a (0.24.1): artikel niet in de eerste taal, naam in derde taal → titel in artikeltaal', () => {
  const data = bredevoort('chateau Bredevoort', 'en', undefined);
  delete data.results.bindings[0].art0;
  data.results.bindings[0].art1 = { value: 'https://fr.wikipedia.org/wiki/Ch%C3%A2teau_de_Bredevoort' };
  const r = parseSparqlResults(data, ['nl', 'fr'])[0];
  assert.strictEqual(r.label, 'Château de Bredevoort');
  assert.strictEqual(r.labelLanguage, 'fr');
  assert.strictEqual(r.naamWikidata, 'chateau Bredevoort');
});

test('0.17.4: artikel niet in de eerste taal, echt andere naam → blijft', () => {
  const data = bredevoort('église Sainte-Amélie', 'fr', undefined);
  delete data.results.bindings[0].art0;
  data.results.bindings[0].art1 = { value: 'https://fr.wikipedia.org/wiki/%C3%89glise_Sainte-Am%C3%A9lie_de_Dun-les-Places' };
  const r = parseSparqlResults(data, ['nl', 'fr'])[0];
  assert.strictEqual(r.label, 'église Sainte-Amélie');
  assert.strictEqual(r.naamWikidata, undefined);
});

// --- 0.24.1: naam in de taal van het artikel (keuze N1a) --------------------

// Peters proef: voorleestaal es/en, Nederlandse dorpskerk met alleen een
// nl-artikel (taal van het land) en een Engelse Wikidata-naam.
const kerk = (label, labelLang) => ({
  results: {
    bindings: [
      {
        item: ent('Q100'),
        itemLabel: labelLang ? { value: label, 'xml:lang': labelLang } : { value: label },
        location: pt(4.95, 52.46),
        art2: { value: 'https://nl.wikipedia.org/wiki/Hervormde_kerk_(Ilpendam)' },
      },
    ],
  },
});
const esEn = ['es', 'en', 'nl', 'fr', 'de'];

test('N1a: Engelse naam, nl-artikel, voorleestaal es → "Hervormde kerk" in het Nederlands', () => {
  const r = parseSparqlResults(kerk('Hervormde Kerk', 'en'), esEn)[0];
  assert.strictEqual(r.articleLanguage, 'nl');
  assert.strictEqual(r.label, 'Hervormde kerk');
  assert.strictEqual(r.labelLanguage, 'nl');
  assert.strictEqual(r.naamWikidata, undefined);
});

test("N1a: naam 'mul' of echt andere Engelse naam → titel, oude naam bewaard", () => {
  const a = parseSparqlResults(kerk('Hervormde Kerk', 'mul'), esEn)[0];
  assert.strictEqual(a.label, 'Hervormde kerk');
  assert.strictEqual(a.labelLanguage, 'nl');
  const b = parseSparqlResults(kerk('Reformed Church of Ilpendam', 'en'), esEn)[0];
  assert.strictEqual(b.label, 'Hervormde kerk');
  assert.strictEqual(b.labelLanguage, 'nl');
  assert.strictEqual(b.naamWikidata, 'Reformed Church of Ilpendam');
});

test('N1a: naam in voorleestaal 1 of onbekende taal blijft staan', () => {
  const a = parseSparqlResults(kerk('Iglesia reformada', 'es'), esEn)[0];
  assert.strictEqual(a.label, 'Iglesia reformada');
  assert.strictEqual(a.labelLanguage, 'es');
  const b = parseSparqlResults(kerk('Reformed Church', null), esEn)[0];
  assert.strictEqual(b.label, 'Reformed Church');
});

test('N1a: geen naam (label = QID) → titel in artikeltaal', () => {
  const r = parseSparqlResults(kerk('Q100', null), esEn)[0];
  assert.strictEqual(r.label, 'Hervormde kerk');
  assert.strictEqual(r.labelLanguage, 'nl');
  assert.strictEqual(r.naamWikidata, undefined);
});

// --- 0.24.5 (T3a): landtaal per POI ------------------------------------------

test('T3a: landLanguages → naamveld per landtaal, eerste telt als landLanguage', () => {
  const q = buildBoxQuery(bbox, { languages: ['es', 'nl', 'de', 'en'], landLanguages: ['nl', 'de', 'x"y'] });
  assert.ok(q.includes('?land0 ?land1'));
  assert.ok(q.includes('OPTIONAL { ?item rdfs:label ?land0 . FILTER(LANG(?land0) = "nl") }'));
  assert.ok(q.includes('OPTIONAL { ?item rdfs:label ?land1 . FILTER(LANG(?land1) = "de") }'));
  assert.ok(!q.includes('?land2'));
  assert.ok(q.includes('wikibase:language "es,nl,mul,de,en"'));
  // Zonder landLanguages: geen extra velden (zoals vóór 0.24.5).
  assert.ok(!buildBoxQuery(bbox, { languages: ['es', 'en'] }).includes('?land0'));
});

// Grenskerk in Duitsland, gevonden met route-landtalen nl → de.
const route = ['es', 'nl', 'de', 'en', 'fr'];
const grens = (label, lang, arts, landen) => ({
  results: {
    bindings: [
      Object.assign(
        {
          item: { value: 'http://www.wikidata.org/entity/Q7' },
          itemLabel: lang ? { value: label, 'xml:lang': lang } : { value: label },
          location: { value: 'Point(7.0 52.2)' },
          sitelinks: { value: '3' },
        },
        arts,
        landen
      ),
    ],
  },
});

test('T3a: parse bewaart naamBron en landLabels', () => {
  const r = parseSparqlResults(
    grens('Kerk Gronau', 'nl', {}, { land0: { value: 'Kerk Gronau' }, land1: { value: 'Kirche Gronau' } }),
    route,
    ['nl', 'de']
  )[0];
  assert.deepStrictEqual(r.naamBron, { label: 'Kerk Gronau', labelLanguage: 'nl' });
  assert.deepStrictEqual(r.landLabels, { nl: 'Kerk Gronau', de: 'Kirche Gronau' });
});

test('T3a: kiesVoorLand → Duitse naam en Duits artikel voor een POI in Duitsland', () => {
  const r = parseSparqlResults(
    grens(
      'Kerk Gronau',
      'nl',
      {
        art1: { value: 'https://nl.wikipedia.org/wiki/Kerk_(Gronau)' },
        art2: { value: 'https://de.wikipedia.org/wiki/Stadtkirche_Gronau' },
      },
      { land0: { value: 'Kerk Gronau' }, land1: { value: 'Kirche Gronau' } }
    ),
    route,
    ['nl', 'de']
  )[0];
  assert.strictEqual(r.articleLanguage, 'nl'); // route-volgorde: nl vóór de
  const d = kiesVoorLand(r, ['es', 'de', 'en', 'fr'], 'de');
  assert.strictEqual(d.landTaal, 'de');
  assert.strictEqual(d.articleLanguage, 'de');
  assert.strictEqual(d.wikipediaUrl, 'https://de.wikipedia.org/wiki/Stadtkirche_Gronau');
  // Naam: niet in taal 1 (es), wel in de landtaal → Duitse naam; daarna N1a niet nodig (zelfde taal).
  assert.strictEqual(d.labelLanguage, 'de');
  assert.strictEqual(d.label, 'Kirche Gronau');
  // Origineel onveranderd.
  assert.strictEqual(r.articleLanguage, 'nl');
});

test('T3a: kiesVoorLand → naam in voorleestaal 1 blijft', () => {
  const r = parseSparqlResults(
    grens('Iglesia de Gronau', 'es', {}, { land1: { value: 'Kirche Gronau' } }),
    route,
    ['nl', 'de']
  )[0];
  const d = kiesVoorLand(r, ['es', 'de', 'en', 'fr'], 'de');
  assert.strictEqual(d.label, 'Iglesia de Gronau');
  assert.strictEqual(d.labelLanguage, 'es');
});

test('T3a: kiesVoorLand → geen naam in de landtaal: N1a met het artikel van het land', () => {
  const r = parseSparqlResults(
    grens('Gronau church', 'en', { art2: { value: 'https://de.wikipedia.org/wiki/Stadtkirche_Gronau' } }, {}),
    route,
    ['nl', 'de']
  )[0];
  const d = kiesVoorLand(r, ['es', 'de', 'en', 'fr'], 'de');
  assert.strictEqual(d.label, 'Stadtkirche Gronau');
  assert.strictEqual(d.labelLanguage, 'de');
  assert.strictEqual(d.naamWikidata, 'Gronau church');
});

test('T3a: kiesVoorLand zonder landtaal en zonder naamBron', () => {
  const d = kiesVoorLand(
    { id: 'Q1', label: 'X', articles: { en: 'https://en.wikipedia.org/wiki/X' } },
    ['es', 'en'],
    null
  );
  assert.strictEqual(d.landTaal, null);
  assert.strictEqual(d.articleLanguage, 'en');
  assert.strictEqual(d.label, 'X');
});

console.log('\nAlle ' + passed + ' tests geslaagd.');
