/**
 * test-route-blokken.js
 *
 * Netwerkloze test voor route-blokken.js (0.34.0-beta, Q1c/Q3a): de route
 * in stukken verdelen, splitsen bij een time-out, opnieuw bij "te druk",
 * mislukte stukken en het geheugen voor "Opnieuw proberen".
 *
 * Uitvoeren vanuit de map `src/` met:
 *   node test-route-blokken.js
 */

const RB = require('./route-blokken.js');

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

// Rechte lijn naar het oosten op 52° NB, één punt per ± 500 m.
function lijn(km) {
  const punten = [];
  const stap = 0.5 / (111.32 * Math.cos((52 * Math.PI) / 180));
  for (let i = 0; i <= km * 2; i++) punten.push({ lat: 52, lng: 6 + i * stap });
  return punten;
}
const km = (m) => Math.round(m / 1000);
const geenWacht = () => Promise.resolve();
const tijdOp = () => Object.assign(new Error('afgebroken'), { name: 'AbortError' });
const druk = () => Object.assign(new Error('HTTP 429'), { status: 429, retryable: true });

(async () => {
  // --- verdeelRoute ---
  check('routeLengte: 10 km', km(RB.routeLengte(lijn(10))), 10);
  check('korte route (20 km): één stuk', RB.verdeelRoute(lijn(20)).length, 1);
  const kort = RB.verdeelRoute(lijn(20))[0];
  check('één stuk = hele route', [kort.van, kort.tot], [0, 40]);
  check('lege route: geen stukken', RB.verdeelRoute([]), []);
  check('80 km: één vraag (Q6a)', RB.verdeelRoute(lijn(80)).length, 1);
  check('150 km: nog één vraag (grens)', RB.verdeelRoute(lijn(150)).length, 1);
  check('200 km: 8 stukken van ± 25 km', RB.verdeelRoute(lijn(200)).length, 8);
  // Hieronder 100 km zonder de grens van 150 km (eenVraagTotM 0): 4 stukken.
  const lang = RB.verdeelRoute(lijn(100), undefined, 0);
  check('100 km: 4 stukken van ± 25 km', lang.map((b) => Math.abs((b.totM - b.vanM) / 1000 - 25) <= 1), [true, true, true, true]);
  check(
    'stukken sluiten aan (zelfde grenspunt), van begin tot eind',
    [lang[0].van, lang.every((b, i) => i === 0 || b.van === lang[i - 1].tot), lang[3].tot],
    [0, true, 200]
  );
  check('1.100 km: 44 stukken', RB.verdeelRoute(lijn(1100)).length, 44);

  // --- splitsBlok ---
  const helften = RB.splitsBlok(lijn(100), lang[0]);
  check('splitsen: twee helften van ± 12,5 km', helften.map((b) => Math.abs((b.totM - b.vanM) / 1000 - 12.5) <= 0.6), [true, true]);
  check('splitsen: helften sluiten aan', helften[0].tot === helften[1].van, true);
  const zes = RB.splitsBlok(lijn(100), helften[0]);
  check('12,5 km → twee van ± 6 km', zes.map((b) => Math.abs((b.totM - b.vanM) - (helften[0].totM - helften[0].vanM) / 2) <= 600), [true, true]);
  check('± 6 km: niet verder splitsen', RB.splitsBlok(lijn(100), zes[0]), null);

  // --- foutsoorten ---
  check('time-out: AbortError, 500, 504, timeout-vlag', [tijdOp(), { status: 500 }, { status: 504 }, { timeout: true }].map(RB.isTijdOp), [true, true, true, true]);
  check('geen time-out: 429, 400', [{ status: 429 }, { status: 400 }].map(RB.isTijdOp), [false, false]);
  check('tijdelijk: 429, 503, verbinding; niet 400', [druk(), { status: 503 }, { name: 'TypeError' }, { status: 400 }].map(RB.isTijdelijk), [true, true, true, false]);

  // --- zoekInBlokken: alles lukt ---
  const route = lijn(100);
  let vragen = [];
  const r1 = await RB.zoekInBlokken({
    points: route, eenVraagTotM: 0,
    wacht: geenWacht,
    zoek: async (punten, blok) => {
      vragen.push(km(blok.totM - blok.vanM));
      return [{ id: 'Q' + blok.van }];
    },
  });
  check('alles lukt: 4 vragen, 4 resultaten, niets mislukt', [vragen.length, r1.items.length, r1.mislukt.length, r1.stukken], [4, 4, 0, 4]);

  // --- korte route: één vraag, zoals vroeger ---
  vragen = [];
  const pauzes = [];
  await RB.zoekInBlokken({
    points: lijn(20),
    wacht: (ms) => (pauzes.push(ms), Promise.resolve()),
    zoek: async (punten) => {
      vragen.push(punten.length);
      return [];
    },
  });
  check('korte route: één vraag met alle punten, geen pauze', [vragen, pauzes], [[41], []]);

  // --- route van 100 km met de standaardgrens: één vraag; time-out → toch splitsen ---
  vragen = [];
  const r6 = await RB.zoekInBlokken({
    points: lijn(100),
    wacht: geenWacht,
    zoek: async (punten, blok) => {
      const lengte = km(blok.totM - blok.vanM);
      vragen.push(lengte);
      if (lengte > 30) throw tijdOp();
      return [{ id: 'Q' + blok.van }];
    },
  });
  check('100 km: eerst één vraag, bij time-out 100 → 2×50 → 4×25', [vragen[0], vragen.length, r6.items.length, r6.mislukt.length], [100, 7, 4, 0]);

  // --- time-out: splitsen tot het lukt ---
  vragen = [];
  const stand = [];
  const r2 = await RB.zoekInBlokken({
    points: route, eenVraagTotM: 0,
    wacht: geenWacht,
    voortgang: (s) => stand.push(s.stuk + '/' + s.stukken),
    // Nagebootste Wikidata: alles boven 15 km duurt te lang.
    zoek: async (punten, blok) => {
      const lengte = km(blok.totM - blok.vanM);
      vragen.push(lengte);
      if (lengte > 15) throw tijdOp();
      return [{ id: 'Q' + blok.van }];
    },
  });
  check('time-out: elk stuk van 25 km in twee, 12 vragen', vragen.length, 12);
  check('time-out: 8 stukken gelukt, niets mislukt, 4 keer gesplitst', [r2.items.length, r2.mislukt.length, r2.gesplitst, r2.stukken], [8, 0, 4, 8]);
  check('voortgang telt mee met het splitsen', [stand[0], stand[stand.length - 1]], ['1/4', '8/8']);

  // --- te druk: na een pauze opnieuw ---
  let keer = 0;
  const pauzes2 = [];
  const r3 = await RB.zoekInBlokken({
    points: lijn(20),
    wacht: (ms) => (pauzes2.push(ms), Promise.resolve()),
    zoek: async () => {
      keer += 1;
      if (keer < 3) throw druk();
      return [{ id: 'Q1' }];
    },
  });
  check('te druk: twee keer opnieuw na 5 en 15 s, dan gelukt', [keer, pauzes2, r3.items.length], [3, [5000, 15000], 1]);

  // --- blijft mislukken: stuk overslaan, rest gaat door ---
  const r4 = await RB.zoekInBlokken({
    points: route, eenVraagTotM: 0,
    wacht: geenWacht,
    zoek: async (punten, blok) => {
      if (km(blok.vanM) === 25) throw druk();
      return [{ id: 'Q' + blok.van }];
    },
  });
  check('één stuk blijft te druk: 3 resultaten, 1 mislukt (km 25–50)', [r4.items.length, r4.mislukt.length, km(r4.mislukt[0].vanM), km(r4.mislukt[0].totM)], [3, 1, 25, 50]);
  check('mislukt stuk bewaart de fout', r4.mislukt[0].fout.status, 429);

  const r5 = await RB.zoekInBlokken({
    points: route, eenVraagTotM: 0,
    wacht: geenWacht,
    zoek: async () => {
      throw Object.assign(new Error('HTTP 400'), { status: 400 });
    },
  });
  check('vaste fout (400): niet opnieuw, alle 4 mislukt', [r5.mislukt.length, r5.items.length, r5.laatsteFout.status], [4, 0, 400]);

  // --- geheugen: "Opnieuw proberen" vraagt alleen wat mislukt was ---
  const geheugen = new Map();
  let ronde = 1;
  vragen = [];
  const zoekMetGeheugen = async (punten, blok) => {
    const lengte = km(blok.totM - blok.vanM);
    vragen.push(ronde + ':' + blok.van + '-' + blok.tot);
    if (lengte > 15) throw tijdOp();
    if (ronde === 1 && km(blok.vanM) === 25) throw druk();
    return [{ id: 'Q' + blok.van }];
  };
  const a = await RB.zoekInBlokken({ points: route, eenVraagTotM: 0, wacht: geenWacht, geheugen, sleutel: 'wd|x', zoek: zoekMetGeheugen });
  ronde = 2;
  const voor = vragen.length;
  const b = await RB.zoekInBlokken({ points: route, eenVraagTotM: 0, wacht: geenWacht, geheugen, sleutel: 'wd|x', zoek: zoekMetGeheugen });
  check('ronde 1: 1 stuk mislukt', a.mislukt.length, 1);
  check('ronde 2: alleen het mislukte stuk opnieuw gevraagd', vragen.slice(voor), ['2:' + a.mislukt[0].van + '-' + a.mislukt[0].tot]);
  check('ronde 2: alles compleet (8 resultaten)', [b.items.length, b.mislukt.length], [8, 0]);
  const c = await RB.zoekInBlokken({ points: route, eenVraagTotM: 0, wacht: geenWacht, geheugen, sleutel: 'wd|andere vraag', zoek: async () => [] });
  check('andere vraag: geheugen niet gebruikt', c.items.length, 0);

  console.log(
    mislukt === 0 ? `\nAlle ${geslaagd} tests geslaagd.` : `\n${mislukt} van ${geslaagd + mislukt} tests mislukt.`
  );
  process.exit(mislukt === 0 ? 0 : 1);
})();
