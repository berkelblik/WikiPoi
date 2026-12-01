/**
 * test-artikel-via-ligging.js
 *
 * Netwerkloze test voor artikel-via-ligging.js (0.17.0): welk artikel uit
 * het geozoeken bij een POI hoort (keuze 3C), plus URL en antwoord.
 *
 * Uitvoeren vanuit de map `src/` met:
 *   node test-artikel-via-ligging.js
 */

const L = require('./artikel-via-ligging.js');

let geslaagd = 0;
let mislukt = 0;
function check(naam, werkelijk, verwacht) {
  if (JSON.stringify(werkelijk) === JSON.stringify(verwacht)) {
    geslaagd += 1;
    console.log('OK    ' + naam);
  } else {
    mislukt += 1;
    console.log('FOUT  ' + naam);
    console.log('      verwacht:  ' + JSON.stringify(verwacht));
    console.log('      werkelijk: ' + JSON.stringify(werkelijk));
  }
}
const titel = (k) => (k ? k.titel : null);

// Woorden
check('woorden: Kasteel Keppel', L.woorden('Kasteel Keppel'), { kern: ['keppel'], soorten: ['kasteel'] });
check('woorden: Sint-Dionysiuskerk', L.woorden('Sint-Dionysiuskerk'), { kern: ['dionysius'], soorten: ['kerk'] });
check('woorden: Boetselaersborg', L.woorden('Boetselaersborg'), { kern: ['boetselaers'], soorten: ['kasteel'] });
check('woorden: Château de Chambord', L.woorden('Château de Chambord'), { kern: ['chambord'], soorten: ['kasteel'] });
check('woorden: Laag-Keppel', L.woorden('Laag-Keppel'), { kern: ['keppel'], soorten: [] });
check('woorden: Kerkhof → begraafplaats, niet kerk', L.woorden('Kerkhof Almen').soorten, ['begraafplaats']);
check('woorden: Schloß Neuschwanstein', L.woorden('Schloß Neuschwanstein'), { kern: ['neuschwanstein'], soorten: ['kasteel'] });
check('titelVanUrl', L.titelVanUrl('https://en.wikipedia.org/wiki/Keppel_Castle'), 'Keppel Castle');
check('titelVanUrl met codering', L.titelVanUrl('https://fr.wikipedia.org/wiki/Ch%C3%A2teau_de_Chambord'), 'Château de Chambord');

// Keppel: twee Wikidata-items, gevonden item heeft alleen een Engels artikel.
const keppel = {
  id: 'Q2769348',
  label: 'Keppel Castle',
  lat: 52.0,
  lng: 6.2,
  wikipediaUrl: 'https://en.wikipedia.org/wiki/Keppel_Castle',
  articles: { en: 'https://en.wikipedia.org/wiki/Keppel_Castle' },
};
const keppelKandidaten = [
  { titel: 'Laag-Keppel', qid: 'Q1', afstand: 40 },
  { titel: 'Kasteel Keppel', qid: 'Q99', afstand: 12 },
  { titel: 'Oude IJssel', qid: 'Q2', afstand: 60 },
];
check('Keppel → Kasteel Keppel (niet het dorp)', titel(L.kiesArtikel(keppel, keppelKandidaten)), 'Kasteel Keppel');
check(
  'Keppel: alleen het dorp in de buurt → geen vondst',
  titel(L.kiesArtikel(keppel, [{ titel: 'Laag-Keppel', qid: 'Q1', afstand: 40 }])),
  null
);
check(
  'Artikel van een andere POI → overgeslagen',
  titel(L.kiesArtikel(keppel, keppelKandidaten, { andereIds: new Set(['Q99']) })),
  null
);
check(
  'Artikel van de POI zelf → altijd goed, ook zonder gedeeld woord',
  titel(L.kiesArtikel(keppel, [{ titel: 'Iets heel anders', qid: 'Q2769348', afstand: 5 }])),
  'Iets heel anders'
);
check(
  'Artikel van een samengevoegd item → goed',
  titel(
    L.kiesArtikel({ ...keppel, mergedFrom: [{ id: 'Q77', label: 'X' }] }, [{ titel: 'Y', qid: 'Q77', afstand: 5 }], {
      andereIds: ['Q77'],
    })
  ),
  'Y'
);
check(
  'Verder dan 100 m → niet',
  titel(L.kiesArtikel(keppel, [{ titel: 'Kasteel Keppel', qid: 'Q99', afstand: 150 }])),
  null
);

// Kerk en kapel naast elkaar: soort moet passen.
const kerk = { id: 'Q10', label: 'Dionysiuskerk', lat: 52, lng: 6.5 };
check(
  'Kerk: school met dezelfde naam → niet',
  titel(L.kiesArtikel(kerk, [{ titel: 'Dionysiusschool', qid: 'Q11', afstand: 20 }])),
  null
);
check(
  'Kerk: "Sint-Dionysiuskerk (Markelo)" → wel',
  titel(L.kiesArtikel(kerk, [{ titel: 'Sint-Dionysiuskerk (Markelo)', qid: 'Q12', afstand: 8 }])),
  'Sint-Dionysiuskerk (Markelo)'
);
check(
  'Kerk: verwante soort (kapel) → wel',
  titel(L.kiesArtikel({ id: 'Q1', label: 'Mariakerk' }, [{ titel: 'Mariakapel', qid: 'Q2', afstand: 10 }])),
  'Mariakapel'
);
check(
  'Engelse naam, Duits artikel: "St. Mary\'s Church" ↔ "Marienkirche" → geen gedeeld woord, niet',
  titel(L.kiesArtikel({ id: 'Q1', label: "St. Mary's Church" }, [{ titel: 'Marienkirche', qid: 'Q2', afstand: 10 }])),
  null
);
check(
  'Taalonafhankelijke eigennaam: "Château de Chambord" ↔ "Kasteel van Chambord"',
  titel(L.kiesArtikel({ id: 'Q1', label: 'Château de Chambord' }, [{ titel: 'Kasteel van Chambord', qid: 'Q2', afstand: 30 }])),
  'Kasteel van Chambord'
);
check(
  'Naam zonder soort: gedeeld woord volstaat',
  titel(L.kiesArtikel({ id: 'Q1', label: 'Hackfort' }, [{ titel: 'Kasteel Hackfort', qid: 'Q2', afstand: 20 }])),
  'Kasteel Hackfort'
);
check(
  'Meer gedeelde woorden wint van dichterbij',
  titel(
    L.kiesArtikel({ id: 'Q1', label: 'Huis Ruurlo Bergh' }, [
      { titel: 'Huis Bergh', qid: 'Q2', afstand: 5 },
      { titel: 'Kasteel Ruurlo Bergh', qid: 'Q3', afstand: 50 },
    ])
  ),
  'Kasteel Ruurlo Bergh'
);
check(
  'Tussen-s: "Boetselaersborg" ↔ "Kasteel Boetselaer"',
  titel(L.kiesArtikel({ id: 'Q1', label: 'Boetselaersborg' }, [{ titel: 'Kasteel Boetselaer', qid: 'Q2', afstand: 10 }])),
  'Kasteel Boetselaer'
);
check('Geen kandidaten → null', L.kiesArtikel(keppel, []), null);

// URL, antwoord, naam
const url = L.bouwGeozoekUrl('nl', 52.0, 6.2);
check('URL: nl.wikipedia, geosearch, 100 m', url.startsWith('https://nl.wikipedia.org/w/api.php?') && url.includes('generator=geosearch') && url.includes('ggsradius=100'), true);
let fout = null;
try {
  L.bouwGeozoekUrl('nl"; drop', 52, 6);
} catch (e) {
  fout = e.message;
}
check('URL: ongeldige taal → fout', fout !== null, true);
const antwoord = {
  query: {
    pages: [
      { pageid: 1, ns: 0, title: 'Laag-Keppel', pageprops: { wikibase_item: 'Q1' }, coordinates: [{ lat: 0, lon: 0, primary: true, dist: 40.2 }] },
      { pageid: 2, ns: 0, title: 'Kasteel Keppel', pageprops: { wikibase_item: 'Q99' }, coordinates: [{ lat: 0, lon: 0, primary: true, dist: 11.7 }] },
      { pageid: 3, ns: 0, title: 'Zonder coördinaat' },
    ],
  },
};
check(
  'Antwoord lezen: dichtstbijzijnde eerst',
  L.leesGeozoekResultaat(antwoord),
  [
    { titel: 'Kasteel Keppel', qid: 'Q99', afstand: 11.7 },
    { titel: 'Laag-Keppel', qid: 'Q1', afstand: 40.2 },
    { titel: 'Zonder coördinaat', qid: null, afstand: 100 },
  ]
);
check('Leeg antwoord → []', L.leesGeozoekResultaat({}), []);
check('artikelUrl', L.artikelUrl('nl', 'Kasteel Keppel'), 'https://nl.wikipedia.org/wiki/Kasteel_Keppel');
check('naamVanTitel: haakjes vervallen', L.naamVanTitel('Sint-Dionysiuskerk (Markelo)'), 'Sint-Dionysiuskerk');
check('naamVanTitel: zonder haakjes', L.naamVanTitel('Kasteel Keppel'), 'Kasteel Keppel');

// --- 0.17.3: via de ligging in meer talen (keuze B1) ----------------------

const talen = ['fr', 'de', 'nl', 'en'];
check('Talen: artikel in en (4e) → fr, de, nl', L.talenVoorLigging({ articleLanguage: 'en' }, talen), ['fr', 'de', 'nl']);
check('Talen: artikel in de (2e) → fr', L.talenVoorLigging({ articleLanguage: 'de' }, talen), ['fr']);
check('Talen: artikel in fr (1e) → geen', L.talenVoorLigging({ articleLanguage: 'fr' }, talen), []);
check('Talen: geen artikel → alle talen', L.talenVoorLigging({}, talen), talen);
check('Talen: artikel buiten de lijst → alle talen', L.talenVoorLigging({ articleLanguage: 'es' }, talen), talen);
check('Talen: regiocode telt als taal', L.talenVoorLigging({ articleLanguage: 'de-AT' }, talen), ['fr']);

(async () => {
  // Nagebootst geozoeken: per taal welke POI's een vondst hebben.
  const vondstenPerTaal = {
    fr: { kerk: { taal: 'fr', titel: 'Église' } },
    de: { keppel: { taal: 'de', titel: 'Schloss Keppel' }, kerk: { taal: 'de', titel: 'Kirche' } },
    nl: { molen: { taal: 'nl', titel: 'Molen' } },
  };
  const rondes = [];
  const zoeker = async (lijst, taal) => {
    rondes.push(taal + ':' + lijst.map((p) => p.id).join(','));
    const uit = {};
    lijst.forEach((p) => {
      if (vondstenPerTaal[taal] && vondstenPerTaal[taal][p.id]) uit[p.id] = vondstenPerTaal[taal][p.id];
    });
    return uit;
  };
  const pois = [
    { id: 'keppel', articleLanguage: 'en' },
    { id: 'kerk' },
    { id: 'frans', articleLanguage: 'fr' },
    { id: 'duits', articleLanguage: 'de' },
    { id: 'molen', articleLanguage: 'en' },
    { id: 'eigen', eigen: true },
  ];
  const v = await L.zoekArtikelenViaLiggingInTalen(pois, talen, {}, zoeker);
  check('Meer talen: Keppel krijgt Duits (fr niets)', v.keppel && v.keppel.titel, 'Schloss Keppel');
  check('Meer talen: eerste vondst wint (fr vóór de)', v.kerk && v.kerk.titel, 'Église');
  check('Meer talen: molen pas in nl gevonden', v.molen && v.molen.titel, 'Molen');
  check('Meer talen: artikel in eerste taal → niet gezocht', 'frans' in v, false);
  check('Meer talen: rondes', rondes, ['fr:keppel,kerk,duits,molen', 'de:keppel,molen', 'nl:molen']);
  check('Meer talen: eigen POI nooit gezocht', rondes.some((r) => r.includes('eigen')), false);
  const leeg = await L.zoekArtikelenViaLiggingInTalen([], talen, {}, zoeker);
  check('Meer talen: geen POI\'s → {}', leeg, {});

  // 0.24.5 (T3a): taalvolgorde per POI (grensroute NL–DE, voorleestaal es).
  const rondes2 = [];
  const vondsten2 = {
    de: { gronau: { taal: 'de', titel: 'Stadtkirche Gronau' } },
    en: { gronau: { taal: 'en', titel: 'Gronau church' }, losser: { taal: 'en', titel: 'Losser church' } },
    nl: { losser: { taal: 'nl', titel: 'Kerk Losser' } },
  };
  const zoeker2 = async (lijst, taal) => {
    rondes2.push(taal + ':' + lijst.map((p) => p.id).join(','));
    const uit = {};
    lijst.forEach((p) => {
      if (vondsten2[taal] && vondsten2[taal][p.id]) uit[p.id] = vondsten2[taal][p.id];
    });
    return uit;
  };
  const grensPois = [
    { id: 'losser', landTaal: 'nl' },
    { id: 'gronau', landTaal: 'de' },
  ];
  const volgorde = (p) => ['es', p.landTaal, 'en', 'fr', 'de'];
  const v2 = await L.zoekArtikelenViaLiggingInTalen(grensPois, volgorde, {}, zoeker2);
  check('Per POI: Duitse POI → Duitse Wikipedia (vóór Engels)', v2.gronau && v2.gronau.titel, 'Stadtkirche Gronau');
  check('Per POI: Nederlandse POI → Nederlandse Wikipedia', v2.losser && v2.losser.titel, 'Kerk Losser');
  check('Per POI: rondes per taal gegroepeerd', rondes2, ['es:losser,gronau', 'nl:losser', 'de:gronau']);

  console.log(
    mislukt === 0 ? `\nAlle ${geslaagd} tests geslaagd.` : `\n${mislukt} van ${geslaagd + mislukt} tests mislukt.`
  );
  process.exit(mislukt === 0 ? 0 : 1);
})();
