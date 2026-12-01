/**
 * aankondigtaal.js
 *
 * Taal van de gesproken aankondigingen onderweg (0.24.2, taalrol T1a):
 * klokrichting, afstand, "Hier twee bezienswaardigheden: …" en de
 * pauzetekst. Die volgen de taal van de telefoon, niet de bediening.
 *
 * Keuzes (0.24.2):
 * - A1a: 30 talen (AANKONDIG_TALEN): de zes bedieningstalen, de overige
 *   EU-talen zonder Iers en Maltees, en no, tr, ru, uk, ar, ur, hi, zh.
 * - A2a: de zes bedieningstalen gebruiken de bestaande zinnen uit talen/*.js
 *   (met telwoorden); de andere talen hebben hier een eigen korte zin per
 *   rol, met cijfers (de stem spreekt die zelf goed uit).
 * - A3a: geen meervoudsregels voor de nieuwe talen: het getal staat achteraan
 *   ("Afstand in meters: 900.", "Bezienswaardigheden hier: 3. A, B en C.");
 *   bij meer dan AANKONDIGING_MAX namen "… en meer" zonder getal.
 * - K1a: klokrichting alleen waar "op 3 uur" gangbaar is: de zes
 *   bedieningstalen (taal.js) en Portugees (hier).
 * - T1a: staat de telefoontaal niet in de lijst, of heeft de telefoon er
 *   geen stem voor, dan de bedieningstaal (kiesAankondigTaal).
 *
 * De gekozen taal wordt bij de start van stap 8 gezet (zetAankondigTaal);
 * zolang dat niet is gebeurd (bijv. in de tests in Node) gelden de
 * bedieningstaal en de stem daarvan.
 *
 * Puur (geen React, geen Capacitor), zodat het in Node te testen is
 * (test-aankondigtaal.js).
 */

import { TALEN, bedieningsTaal, stemTaal, tIn, telwoordIn } from './vertaal.js'

// prettier-ignore
export const AANKONDIG_TALEN = [
  'nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'pl', 'cs', 'sk', 'sl', 'hr', 'hu', 'ro', 'bg',
  'el', 'da', 'sv', 'fi', 'et', 'lv', 'lt', 'no', 'tr', 'ru', 'uk', 'ar', 'ur', 'hi', 'zh',
]

// Zelfde grens als poiKeuze.js (AANKONDIGING_MAX): meer namen → "en nog …".
const MAX_NAMEN = 3

/** Basistaal, met Noors Bokmål/Nynorsk als 'no': 'nb-NO' → 'no'. */
export function aankondigBasis(code) {
  const b = String(code || '')
    .trim()
    .toLowerCase()
    .replace(/_/g, '-')
    .split('-')[0]
  return b === 'nb' || b === 'nn' ? 'no' : b
}

// Zinnen voor de talen die geen bedieningstaal zijn. Per taal:
// - komma: decimale komma (anders punt);
// - meters/km: afstandszin, eindigt op een leesteken (daarna volgt de naam);
// - hier: begin van de aankondiging met het aantal;
// - en: woord tussen de laatste twee namen; sep: scheiding tussen namen;
// - meer: "en meer" na de eerste namen; pauze: pauzetekst met het aantal;
// - klok (alleen pt): klokrichting.
// Teksten met {n} krijgen het getal; {namen} de opsomming.
const ZINNEN = {
  pt: {
    komma: true,
    meters: 'A {n} metros:',
    km: (k) => (k === 1 ? 'A 1 quilómetro:' : 'A {n} quilómetros:'),
    hier: 'Pontos de interesse aqui: {n}. {namen}.',
    en: 'e',
    meer: 'e outros',
    pauze: 'Pontos de interesse por ouvir: {n}.',
    klok: (uur) => (uur === 1 ? 'À 1 hora.' : `Às ${uur} horas.`),
  },
  pl: {
    komma: true,
    meters: 'Odległość w metrach: {n}.',
    km: 'Odległość w kilometrach: {n}.',
    hier: 'Ciekawe miejsca w pobliżu: {n}. {namen}.',
    en: 'i',
    meer: 'i inne',
    pauze: 'Miejsca do odsłuchania: {n}.',
  },
  cs: {
    komma: true,
    meters: 'Vzdálenost v metrech: {n}.',
    km: 'Vzdálenost v kilometrech: {n}.',
    hier: 'Zajímavá místa v okolí: {n}. {namen}.',
    en: 'a',
    meer: 'a další',
    pauze: 'Místa k poslechu: {n}.',
  },
  sk: {
    komma: true,
    meters: 'Vzdialenosť v metroch: {n}.',
    km: 'Vzdialenosť v kilometroch: {n}.',
    hier: 'Zaujímavé miesta v okolí: {n}. {namen}.',
    en: 'a',
    meer: 'a ďalšie',
    pauze: 'Miesta na vypočutie: {n}.',
  },
  sl: {
    komma: true,
    meters: 'Razdalja v metrih: {n}.',
    km: 'Razdalja v kilometrih: {n}.',
    hier: 'Zanimivosti v bližini: {n}. {namen}.',
    en: 'in',
    meer: 'in druge',
    pauze: 'Zanimivosti za poslušanje: {n}.',
  },
  hr: {
    komma: true,
    meters: 'Udaljenost u metrima: {n}.',
    km: 'Udaljenost u kilometrima: {n}.',
    hier: 'Znamenitosti u blizini: {n}. {namen}.',
    en: 'i',
    meer: 'i druge',
    pauze: 'Znamenitosti za slušanje: {n}.',
  },
  hu: {
    komma: true,
    meters: 'Távolság méterben: {n}.',
    km: 'Távolság kilométerben: {n}.',
    hier: 'Látnivalók a közelben: {n}. {namen}.',
    en: 'és',
    meer: 'és továbbiak',
    pauze: 'Meghallgatásra váró látnivalók: {n}.',
  },
  ro: {
    komma: true,
    meters: 'Distanța în metri: {n}.',
    km: 'Distanța în kilometri: {n}.',
    hier: 'Obiective turistice în apropiere: {n}. {namen}.',
    en: 'și',
    meer: 'și altele',
    pauze: 'Obiective turistice de ascultat: {n}.',
  },
  bg: {
    komma: true,
    meters: 'Разстояние в метри: {n}.',
    km: 'Разстояние в километри: {n}.',
    hier: 'Забележителности наблизо: {n}. {namen}.',
    en: 'и',
    meer: 'и други',
    pauze: 'Забележителности за слушане: {n}.',
  },
  el: {
    komma: true,
    meters: 'Απόσταση σε μέτρα: {n}.',
    km: 'Απόσταση σε χιλιόμετρα: {n}.',
    hier: 'Αξιοθέατα κοντά: {n}. {namen}.',
    en: 'και',
    meer: 'και άλλα',
    pauze: 'Αξιοθέατα για ακρόαση: {n}.',
  },
  da: {
    komma: true,
    meters: 'Afstand i meter: {n}.',
    km: 'Afstand i kilometer: {n}.',
    hier: 'Seværdigheder her: {n}. {namen}.',
    en: 'og',
    meer: 'og flere',
    pauze: 'Seværdigheder at lytte til: {n}.',
  },
  sv: {
    komma: true,
    meters: 'Avstånd i meter: {n}.',
    km: 'Avstånd i kilometer: {n}.',
    hier: 'Sevärdheter här: {n}. {namen}.',
    en: 'och',
    meer: 'och fler',
    pauze: 'Sevärdheter att lyssna på: {n}.',
  },
  no: {
    komma: true,
    meters: 'Avstand i meter: {n}.',
    km: 'Avstand i kilometer: {n}.',
    hier: 'Severdigheter her: {n}. {namen}.',
    en: 'og',
    meer: 'og flere',
    pauze: 'Severdigheter å lytte til: {n}.',
  },
  fi: {
    komma: true,
    meters: 'Etäisyys metreinä: {n}.',
    km: 'Etäisyys kilometreinä: {n}.',
    hier: 'Nähtävyyksiä lähellä: {n}. {namen}.',
    en: 'ja',
    meer: 'ja muita',
    pauze: 'Kuunneltavia nähtävyyksiä: {n}.',
  },
  et: {
    komma: true,
    meters: 'Kaugus meetrites: {n}.',
    km: 'Kaugus kilomeetrites: {n}.',
    hier: 'Vaatamisväärsused lähedal: {n}. {namen}.',
    en: 'ja',
    meer: 'ja teised',
    pauze: 'Kuulamist ootavad vaatamisväärsused: {n}.',
  },
  lv: {
    komma: true,
    meters: 'Attālums metros: {n}.',
    km: 'Attālums kilometros: {n}.',
    hier: 'Apskates objekti tuvumā: {n}. {namen}.',
    en: 'un',
    meer: 'un citi',
    pauze: 'Apskates objekti noklausīšanai: {n}.',
  },
  lt: {
    komma: true,
    meters: 'Atstumas metrais: {n}.',
    km: 'Atstumas kilometrais: {n}.',
    hier: 'Lankytinos vietos netoliese: {n}. {namen}.',
    en: 'ir',
    meer: 'ir kitos',
    pauze: 'Lankytinos vietos klausymui: {n}.',
  },
  tr: {
    komma: true,
    meters: 'Metre cinsinden mesafe: {n}.',
    km: 'Kilometre cinsinden mesafe: {n}.',
    hier: 'Yakındaki görülecek yerler: {n}. {namen}.',
    en: 've',
    meer: 've diğerleri',
    pauze: 'Dinlenecek yerler: {n}.',
  },
  ru: {
    komma: true,
    meters: 'Расстояние в метрах: {n}.',
    km: 'Расстояние в километрах: {n}.',
    hier: 'Достопримечательности рядом: {n}. {namen}.',
    en: 'и',
    meer: 'и другие',
    pauze: 'Достопримечательности для прослушивания: {n}.',
  },
  uk: {
    komma: true,
    meters: 'Відстань у метрах: {n}.',
    km: 'Відстань у кілометрах: {n}.',
    hier: 'Пам’ятки поруч: {n}. {namen}.',
    en: 'та',
    meer: 'та інші',
    pauze: 'Пам’ятки для прослуховування: {n}.',
  },
  ar: {
    komma: false,
    sep: '، ',
    meters: 'المسافة بالأمتار: {n}.',
    km: 'المسافة بالكيلومترات: {n}.',
    hier: 'معالم قريبة: {n}. {namen}.',
    en: 'و',
    meer: 'وغيرها',
    pauze: 'معالم للاستماع: {n}.',
  },
  ur: {
    komma: false,
    sep: '، ',
    meters: 'فاصلہ میٹر میں: {n}۔',
    km: 'فاصلہ کلومیٹر میں: {n}۔',
    hier: 'قریبی مقامات: {n}۔ {namen}۔',
    en: 'اور',
    meer: 'اور دیگر',
    pauze: 'سننے کے لیے مقامات: {n}۔',
  },
  hi: {
    komma: false,
    meters: 'दूरी मीटर में: {n}।',
    km: 'दूरी किलोमीटर में: {n}।',
    hier: 'आसपास के दर्शनीय स्थल: {n}। {namen}।',
    en: 'और',
    meer: 'और अन्य',
    pauze: 'सुनने के लिए स्थल: {n}।',
  },
  zh: {
    komma: false,
    sep: '、',
    // Chinees: geen spatie rond 'en' (和) en 'meer' (等).
    vast: true,
    meters: '距离{n}米：',
    km: '距离{n}公里：',
    hier: '附近有{n}个景点：{namen}。',
    en: '和',
    meer: '等',
    pauze: '还有{n}个景点可以收听。',
  },
}

let gekozen = null

/** Taal (met regio) voor de aankondigingen zetten; null = terug naar de bediening. */
export function zetAankondigTaal(code) {
  gekozen = code ? String(code) : null
}

/** Taal van de aankondigingen: de gekozen taal, anders de stem van de bediening. */
export function aankondigTaal() {
  return gekozen || stemTaal()
}

/**
 * Welke taal de aankondigingen krijgen (T1a).
 *
 * @param {object} p
 * @param {string} p.telefoon - taal van de telefoon, bijv. 'ur-PK'
 * @param {string} p.terugval - stem van de bedieningstaal, bijv. 'en-GB'
 * @param {string[]|null} p.stemmen - talen waarvoor de telefoon een stem heeft
 *   ('ur-PK', 'nl_NL', …), of null als dat niet bekend is (dan: aannemen van wel)
 * @returns {{taal:string, reden:'telefoon'|'nietInLijst'|'geenStem', telefoon:string}}
 */
export function kiesAankondigTaal({ telefoon, terugval, stemmen }) {
  const b = aankondigBasis(telefoon)
  if (!AANKONDIG_TALEN.includes(b)) return { taal: terugval, reden: 'nietInLijst', telefoon: b }
  if (Array.isArray(stemmen) && !stemmen.some((s) => aankondigBasis(s) === b)) {
    return { taal: terugval, reden: 'geenStem', telefoon: b }
  }
  return { taal: telefoon, reden: 'telefoon', telefoon: b }
}

// Bedieningstaal waarvan de zinnen in talen/*.js staan, of null.
function bedieningsZinnen(b) {
  return TALEN[b] ? b : null
}

function getalTekst(waarde, komma) {
  const t = Number.isInteger(waarde) ? String(waarde) : waarde.toFixed(1)
  return komma ? t.replace('.', ',') : t
}

function vul(tekst, n, namen = '') {
  return tekst.replace('{n}', n).replace('{namen}', namen)
}

/**
 * Afstandszin voor een taal zonder eigen regel in taal.js (AFSTAND_ZINNEN).
 *
 * @param {string} taal - taalcode
 * @param {{eenheid:'m'|'km', waarde:number}} a - afgeronde afstand (taal.js)
 * @returns {string|null} null als er geen zin voor die taal is
 */
export function afstandTekst(taal, a) {
  const z = ZINNEN[aankondigBasis(taal)]
  if (!z || !a) return null
  const n = getalTekst(a.waarde, z.komma)
  if (a.eenheid === 'm') return vul(z.meters, n)
  return vul(typeof z.km === 'function' ? z.km(a.waarde) : z.km, n)
}

/**
 * Klokzin voor een taal zonder eigen regel in taal.js (KLOK_ZINNEN): alleen
 * Portugees (K1a).
 * @returns {string|null}
 */
export function klokTekst(taal, uur) {
  const z = ZINNEN[aankondigBasis(taal)]
  return z && z.klok ? z.klok(uur) : null
}

// "A", "A en B", "A, B en C" in de taal b.
function opsommingIn(b, namen) {
  if (namen.length <= 1) return namen[0] || ''
  const bed = bedieningsZinnen(b)
  if (bed) {
    return tIn(bed, 'keuze.opsomming', {
      lijst: namen.slice(0, -1).join(', '),
      laatste: namen[namen.length - 1],
    })
  }
  const z = ZINNEN[b]
  const sep = z.sep || ', '
  const tussen = z.vast ? z.en : ` ${z.en} `
  return namen.slice(0, -1).join(sep) + tussen + namen[namen.length - 1]
}

/**
 * Gesproken aankondiging van het keuzevenster: "Hier twee
 * bezienswaardigheden: A en B."; bij meer dan MAX_NAMEN namen "…, C en nog
 * twee" (bedieningstalen) of "…, C en meer" (overige talen).
 *
 * @param {string[]} namen
 * @param {string} [taal] - standaard aankondigTaal()
 * @returns {string}
 */
export function aankondigingIn(namen, taal = aankondigTaal()) {
  const n = (namen || []).filter(Boolean)
  const b = aankondigBasis(taal)
  const bed = bedieningsZinnen(b) || (ZINNEN[b] ? null : bedieningsTaal())
  if (bed) {
    const namenTekst =
      n.length <= MAX_NAMEN
        ? opsommingIn(bed, n)
        : tIn(bed, 'keuze.enNog', {
            lijst: n.slice(0, MAX_NAMEN).join(', '),
            telwoord: telwoordIn(bed, n.length - MAX_NAMEN),
          })
    return tIn(bed, 'keuze.aankondiging', { telwoord: telwoordIn(bed, n.length), namen: namenTekst })
  }
  const z = ZINNEN[b]
  const namenTekst =
    n.length <= MAX_NAMEN
      ? opsommingIn(b, n)
      : n.slice(0, MAX_NAMEN).join(z.sep || ', ') + (z.vast ? z.meer : ` ${z.meer}`)
  return vul(z.hier, String(n.length), namenTekst)
}

/**
 * Gesproken pauzetekst: "Je hebt drie bezienswaardigheden om te beluisteren."
 *
 * @param {number} aantal
 * @param {string} [taal] - standaard aankondigTaal()
 * @returns {string}
 */
export function pauzeIn(aantal, taal = aankondigTaal()) {
  const b = aankondigBasis(taal)
  const bed = bedieningsZinnen(b) || (ZINNEN[b] ? null : bedieningsTaal())
  if (bed) return tIn(bed, 'keuze.pauzeTekst', { aantal, telwoord: telwoordIn(bed, aantal) })
  return vul(ZINNEN[b].pauze, String(aantal))
}

// Categoriewoord vóór een anderstalige naam (0.24.3, C1a–C5a): "Iglesia:
// Hervormde kerk." Alleen de vijf categorieën met een duidelijk woord (C1a),
// in alle 30 talen (C2b), enkelvoud. Volgorde: zie CATEGORIE_SLEUTELS.
const CATEGORIE_SLEUTELS = ['kerken', 'molens', 'musea', 'kastelen', 'natuur']
// prettier-ignore
const CATEGORIE_WOORDEN = {
  nl: ['Kerk', 'Molen', 'Museum', 'Kasteel', 'Natuurgebied'],
  en: ['Church', 'Mill', 'Museum', 'Castle', 'Nature reserve'],
  de: ['Kirche', 'Mühle', 'Museum', 'Burg', 'Naturschutzgebiet'],
  fr: ['Église', 'Moulin', 'Musée', 'Château', 'Réserve naturelle'],
  es: ['Iglesia', 'Molino', 'Museo', 'Castillo', 'Reserva natural'],
  it: ['Chiesa', 'Mulino', 'Museo', 'Castello', 'Riserva naturale'],
  pt: ['Igreja', 'Moinho', 'Museu', 'Castelo', 'Reserva natural'],
  pl: ['Kościół', 'Młyn', 'Muzeum', 'Zamek', 'Rezerwat przyrody'],
  cs: ['Kostel', 'Mlýn', 'Muzeum', 'Hrad', 'Přírodní rezervace'],
  sk: ['Kostol', 'Mlyn', 'Múzeum', 'Hrad', 'Prírodná rezervácia'],
  sl: ['Cerkev', 'Mlin', 'Muzej', 'Grad', 'Naravni rezervat'],
  hr: ['Crkva', 'Mlin', 'Muzej', 'Dvorac', 'Prirodni rezervat'],
  hu: ['Templom', 'Malom', 'Múzeum', 'Vár', 'Természetvédelmi terület'],
  ro: ['Biserică', 'Moară', 'Muzeu', 'Castel', 'Rezervație naturală'],
  bg: ['Църква', 'Мелница', 'Музей', 'Замък', 'Природен резерват'],
  el: ['Εκκλησία', 'Μύλος', 'Μουσείο', 'Κάστρο', 'Φυσικό καταφύγιο'],
  da: ['Kirke', 'Mølle', 'Museum', 'Slot', 'Naturreservat'],
  sv: ['Kyrka', 'Kvarn', 'Museum', 'Slott', 'Naturreservat'],
  no: ['Kirke', 'Mølle', 'Museum', 'Slott', 'Naturreservat'],
  fi: ['Kirkko', 'Mylly', 'Museo', 'Linna', 'Luonnonsuojelualue'],
  et: ['Kirik', 'Veski', 'Muuseum', 'Loss', 'Looduskaitseala'],
  lv: ['Baznīca', 'Dzirnavas', 'Muzejs', 'Pils', 'Dabas rezervāts'],
  lt: ['Bažnyčia', 'Malūnas', 'Muziejus', 'Pilis', 'Gamtos rezervatas'],
  tr: ['Kilise', 'Değirmen', 'Müze', 'Kale', 'Doğa koruma alanı'],
  ru: ['Церковь', 'Мельница', 'Музей', 'Замок', 'Заповедник'],
  uk: ['Церква', 'Млин', 'Музей', 'Замок', 'Заповідник'],
  ar: ['كنيسة', 'طاحونة', 'متحف', 'قلعة', 'محمية طبيعية'],
  ur: ['گرجا گھر', 'چکی', 'عجائب گھر', 'قلعہ', 'قدرتی محفوظ علاقہ'],
  hi: ['चर्च', 'चक्की', 'संग्रहालय', 'किला', 'प्रकृति अभयारण्य'],
  zh: ['教堂', '磨坊', '博物馆', '城堡', '自然保护区'],
}

/**
 * Categoriewoord met dubbele punt in de taal van de aankondigingen, bijv.
 * 'Iglesia:' (es) of '教堂：' (zh); null voor andere categorieën (ook eigen
 * POI's, C5a) of een taal zonder woorden.
 *
 * @param {string} sleutel - categoryKey van de POI, bijv. 'kerken'
 * @param {string} [taal] - standaard aankondigTaal()
 * @returns {string|null}
 */
export function categorieWoord(sleutel, taal = aankondigTaal()) {
  const i = CATEGORIE_SLEUTELS.indexOf(sleutel)
  const b = aankondigBasis(taal)
  const woorden = CATEGORIE_WOORDEN[b]
  if (i < 0 || !woorden) return null
  return woorden[i] + (b === 'zh' ? '：' : ':')
}
