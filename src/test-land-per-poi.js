/**
 * test-land-per-poi.js
 *
 * Netwerkloze test voor land-per-poi.js (0.24.5, taalrollen T3a, L1c):
 * meetpunten langs de route, taal per meetpunt, de P17-query en de keuze
 * van de landtaal per POI.
 *
 * Uitvoeren vanuit de map `src/` met:
 *   node test-land-per-poi.js
 */

const LP = require('./land-per-poi.js');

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

// Rechte lijn naar het oosten op 52° NB: 0,01° lengte ≈ 685 m.
function lijn(km) {
  const punten = [];
  const stappen = Math.round(km / 0.685);
  for (let i = 0; i <= stappen; i++) punten.push({ lat: 52, lng: 6.5 + i * 0.01 });
  return punten;
}

(async () => {
  // Meetpunten
  check('meetpunten: geen punten → leeg', LP.meetpunten([]), []);
  check('meetpunten: één punt → één meetpunt', LP.meetpunten([{ lat: 52, lng: 6 }]).length, 1);
  const kort = LP.meetpunten(lijn(5));
  check('meetpunten: route van 5 km → begin + eind', kort.length, 2);
  const m50 = LP.meetpunten(lijn(50));
  check('meetpunten: 50 km → begin, 20, 40, eind', m50.length, 4);
  check('meetpunten: eerste = beginpunt', m50[0], { lat: 52, lng: 6.5 });
  const m1000 = LP.meetpunten(lijn(1000));
  check('meetpunten: 1000 km → hoogstens 15', m1000.length <= LP.MAX_MEETPUNTEN, true);
  check('meetpunten: 1000 km → minstens 14', m1000.length >= 14, true);
  check('meetpunten: ongeldige punten genegeerd', LP.meetpunten([{ lat: 'x' }, { lat: 52, lng: 6 }]).length, 1);

  // Taal per meetpunt
  const punten = [
    { lat: 52.2, lng: 6.9 },
    { lat: 52.2, lng: 7.0 },
    { lat: 52.2, lng: 7.1 },
  ];
  const meet = await LP.talenVanMeetpunten(punten, async (p) => {
    if (p.lng === 6.9) return 'nl';
    if (p.lng === 7.0) throw new Error('403');
    return 'de-DE';
  });
  check(
    'talenVanMeetpunten: fout → null, regio afgekapt',
    meet.map((m) => m.taal),
    ['nl', null, 'de']
  );
  check('talenLangsRoute: volgorde van eerste voorkomen', LP.talenLangsRoute(meet), ['nl', 'de']);
  check('talenLangsRoute: leeg', LP.talenLangsRoute([{ taal: null }]), []);

  // P17-query
  const q = LP.bouwP17Query(['Q1', 'x', 'Q22']);
  check('P17-query: VALUES met geldige QID', q.includes('VALUES ?item { wd:Q1 wd:Q22 }'), true);
  check('P17-query: P17/P37/P424', ['P17', 'P37', 'P424'].every((p) => q.includes(p)), true);
  let fout = null;
  try {
    LP.bouwP17Query(['x']);
  } catch (e) {
    fout = e.message;
  }
  check('P17-query: geen geldige QID → fout', fout !== null, true);
  const rij = (id, code) => ({
    item: { value: 'http://www.wikidata.org/entity/' + id },
    code: { value: code },
  });
  check(
    'leesP17: per QID unieke talen, mul genegeerd',
    LP.leesP17({ results: { bindings: [rij('Q1', 'nl'), rij('Q2', 'nl'), rij('Q2', 'fr'), rij('Q2', 'nl'), rij('Q3', 'mul')] } }),
    { Q1: ['nl'], Q2: ['nl', 'fr'] }
  );

  // Keuze per POI
  const meetGrens = [
    { lat: 52.2, lng: 6.9, taal: 'nl' },
    { lat: 52.2, lng: 7.1, taal: 'de' },
  ];
  const poiNL = { lat: 52.2, lng: 6.95 };
  const poiDE = { lat: 52.2, lng: 7.02 };
  check('kies: land met één taal wint van het meetpunt', LP.kiesLandTaal(poiNL, ['de'], meetGrens), {
    taal: 'de',
    bron: 'land',
  });
  check('kies: zonder land → dichtstbijzijnd meetpunt (nl)', LP.kiesLandTaal(poiNL, null, meetGrens), {
    taal: 'nl',
    bron: 'meetpunt',
  });
  check('kies: zonder land → dichtstbijzijnd meetpunt (de)', LP.kiesLandTaal(poiDE, [], meetGrens), {
    taal: 'de',
    bron: 'meetpunt',
  });
  const meetBelgie = [
    { lat: 50.85, lng: 4.35, taal: 'fr' }, // Brussel
    { lat: 51.05, lng: 3.72, taal: 'nl' }, // Gent
  ];
  check(
    'kies: België (nl/fr/de) bij Gent → nl via meetpunt',
    LP.kiesLandTaal({ lat: 51.04, lng: 3.7 }, ['nl', 'fr', 'de'], meetBelgie),
    { taal: 'nl', bron: 'land' }
  );
  check(
    'kies: meertalig land, meetpunt in ander land → eerste taal van het land',
    LP.kiesLandTaal(poiDE, ['fr', 'it'], meetGrens),
    { taal: 'fr', bron: 'land' }
  );
  check('kies: niets bekend → null', LP.kiesLandTaal(poiNL, null, []), { taal: null, bron: null });
  check('kies: POI zonder positie, land met één taal', LP.kiesLandTaal({}, ['nl'], meetGrens), {
    taal: 'nl',
    bron: 'land',
  });

  // Telling en logregel
  const pois = [
    { landTaal: 'nl' },
    { landTaal: 'de' },
    { landTaal: 'nl' },
    { landTaal: null },
    { landTaal: 'de', eigen: true },
  ];
  check('telLandTalen: grootste eerst, eigen POI\'s niet', LP.telLandTalen(pois), [
    { taal: 'nl', aantal: 2 },
    { taal: 'de', aantal: 1 },
  ]);
  check('landTalenLogTekst', LP.landTalenLogTekst(pois), "landtalen POI's: nl 2, de 1");
  check('landTalenLogTekst: leeg → null', LP.landTalenLogTekst([]), null);

  console.log(
    mislukt === 0 ? `\nAlle ${geslaagd} tests geslaagd.` : `\n${mislukt} van ${geslaagd + mislukt} tests mislukt.`
  );
  process.exit(mislukt === 0 ? 0 : 1);
})();
