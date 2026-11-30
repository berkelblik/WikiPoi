# Overdracht WikiPoi — 30 november 2026 (2)

Overdrachtsdocument voor de volgende chat (Claude Code, cloudsessie). Lees eerst `CLAUDE.md` helemaal;
dit document vult dat aan met de stand van deze chat en het afgesproken ontwerp voor 0.24.x.

## 1. Stand

- Versie op GitHub: **0.24.1**. Peter bouwt de APK zelf in zijn Codespace (`git pull`, daarna het
  bouwcommando uit `CLAUDE.md` zonder het `npm version`-deel).
- Gedaan in deze chat:
  - **0.24.0 Voorleestaal 1/2** (T2 + T4a, keuzes V1b, V2a, V3a, V4b, V5a) —
    https://github.com/berkelblik/WikiPoi/commit/7a2fb6a ,
    https://github.com/berkelblik/WikiPoi/commit/1fda3d1 ,
    https://github.com/berkelblik/WikiPoi/commit/569a03f (CLAUDE.md)
    - Instellingen → "Voorleestaal": keuzelijsten 1e keus ('bediening' of een van 31 talen) en 2e keus
      (taal of 'geen'); standaard bediening + Engels.
    - Zoekvolgorde: 1e → 2e → taal van het land (nog één per route) → en → fr → de.
    - Stap 2: blok "Taal van de teksten" vervallen, één regel "Voorleestaal: … (wijzigen via ⚙)";
      stap 4: "Voorleestaal: A → B, daarna de taal van het land (X)" + hint als de voorleestaal na het
      zoeken is gewijzigd (resultaten worden niet meer gewist).
    - Oude eigen volgorde uit stap 2 wordt één keer overgenomen (`migreerTaalKeuze`).
  - **0.24.1 Naam in de taal van het artikel** (N1a, N2a; N3b = keuzelijsten niet verbouwd) — zie de
    commits "Naam in de taal van het artikel (0.24.1)" en "Versie 0.24.1".
- **Proef van Peter met 0.24.0** (simulatie, `Stellingenpad.gpx`, telefoon Nederlands, bediening Español,
  voorleestaal es/en): klokrichting Spaans (volgt nog de bediening → wordt telefoontaal in 0.24.2),
  naam met Engelse stem (opgelost in 0.24.1), toelichting Nederlands (= T4a: alleen nl-artikel).
- Bekend, bewust zo gelaten (N3b): staand op de telefoon met grote letters wordt
  "Como la aplicación (español)" in de keuzelijst afgekapt; liggend past het.
- Nog open (ongewijzigd): **testrit 0.23.1** (Cammock/Twentekanaal, "ook bij de route melden"), daarna
  beslissen over **W1/E1**.

## 2. Cloudsessie: wat wel en niet kan

- In de cloudsessie: code, alle tests, `oxlint`, webbuild, klikproeven (Playwright is voorgeïnstalleerd:
  `require('playwright')`, `chromium.launch()`), vastleggen en pushen (na akkoord).
- **Pushen**: de repo moet met schrijfrechten aan de sessie hangen. Geeft `git push` een 403 van de
  git-proxy, dan eerst `add_repo` (owner `berkelblik`, repo `WikiPoi`, access `push`) en opnieuw pushen.
- **Niet** in de cloudsessie: release-APK bouwen (sleutel alleen in de Codespace).
- **Wikidata/Wikipedia zijn in de cloudsessie geblokkeerd** (proxy 403). Klikproeven met nagebootste
  antwoorden via Playwright `context.route`. Let op: een filter op "wikipedia" in de URL blokkeert ook de
  SPARQL-vraag (die bevat `wikipedia.org`); filter op `hostname`.
- Bij de start: `cd app && npm ci`. Kaarttegels geven in klikproeven netwerkfouten; dat is normaal.

## 3. Afgesproken ontwerp: drie taalrollen (Peters wens)

Voorbeeld van Peter: een Pakistaanse gebruiker, telefoon in het **Urdu**, op reis in **Spanje**,
voorleestaal in de app **Spaans** (1e keus) en **Engels** (2e keus).

| Rol | Wat | Taal |
|---|---|---|
| Aankondiging | klokrichting, afstand, "Hier zijn twee …", pauzetekst | **telefoontaal** (Urdu) |
| Bron | waar POI's en artikelen vandaan komen | **land waar de POI ligt** (Spaanse Wikipedia/Wikidata) |
| Voordracht | de toelichting die wordt voorgelezen | **voorleestaal 1 / 2 uit Instellingen** |

### Akkoord gegeven op (keuzes)

| Code | Besluit |
|---|---|
| **T1a** | Aankondiging altijd in de telefoontaal. Korte zinnetjes voor ±30 talen (o.a. Urdu, Arabisch, Turks, Hindi, Pools, Portugees, Chinees, de EU-talen). Taal niet in de lijst of geen stem op de telefoon → bedieningstaal. |
| **T2a** | Nieuwe instelling **"Voorleestaal"** in Instellingen: 1e en 2e keus (standaard: bedieningstaal, daarna Engels). Vervangt "Taal van de teksten" in stap 2. |
| **T3a** | Land **per POI** bepalen (Wikidata P17 → officiële taal), niet één keer per route; "artikel via de ligging" zoekt in de Wikipedia van het land van de POI (grensroutes NL–DE kloppen dan). |
| **T4** | **Met geldige DeepL-sleutel → c** (vertalen); **zonder sleutel → a**: artikel in voorleestaal 1, anders 2, anders het artikel uit het land in de landtaal met de stem van het land. |
| **T5a** | Versies: zie §4. |
| **D1a** | Veld "DeepL-sleutel" in Instellingen + knop "Controleren" (DeepL `/v2/usage`, toont resterende tekens). Alleen "geldig" na geslaagde controle. Sleutel alleen op de telefoon; nooit in logboek, "Logboek delen" of export. |
| **D2a** | Altijd het artikel **uit het land** vertalen naar voorleestaal 1 (is die gelijk aan de landtaal: niet vertalen). |
| **D3a** | Vertalingen op de telefoon bewaren (cache, nooit twee keer dezelfde tekst); vertalen bij het ophalen van de samenvattingen (stap 6 / bij de start), **niet** onderweg. Indicatie: DeepL API Free = 500.000 tekens/maand ≈ 500–1.000 POI's. |
| **D4a** | Mislukt vertalen (tegoed op, geen verbinding, taal niet ondersteund) → automatisch T4a + één regel in stap 6, bijv. "DeepL: tegoed op — 12 POI's zonder vertaling". |
| **D5a** | Zin over DeepL toevoegen in "Over WikiPoi → Privacy" (teksten, niet de locatie, gaan naar DeepL als er een sleutel is). |
| **L1** | **ElevenLabs later** (zit nog níet in WikiPoi; Peter dacht van wel). Wens van Peter: een ElevenLabs-stem leest de **DeepL-vertaling** voor. Zie §4, 0.24.5. |
| **N1a** | (0.24.1) Geen naam in voorleestaal 1 en artikel ook niet in voorleestaal 1 → artikeltitel als naam, in de taal van het artikel. |

## 4. Planning (na N2a één versie opgeschoven)

| Versie | Inhoud |
|---|---|
| 0.24.0 | ✔ T2 + T4a: Voorleestaal 1/2 |
| 0.24.1 | ✔ N1a: naam in de taal van het artikel |
| **0.24.2** | **T1: aankondigingen in de telefoontaal (±30 talen) met terugval** — eerstvolgende |
| 0.24.3 | T3: land en landtaal per POI; "artikel via de ligging" per landtaal |
| 0.24.4 | D1–D5: DeepL-sleutel, vertalen, cache, meldingen, privacytekst |
| 0.24.5 (of later, na overleg) | L1: ElevenLabs (eerst kostenvoorstel); leest de DeepL-vertaling; audio vooraf ophalen en offline bewaren; terugval op de telefoonstem |
| 0.25.0 e.v. | Foutafhandeling + `Api-User-Agent` + Esri-voorwaarden, icoon en splash, handleiding + privacy + installatie-instructie, eerste Release **0.30.0-beta** |

Werkwijze blijft: per versie eerst een korte bevestiging/voorstel met codes, dan bouwen, tests +
`oxlint` + build + klikproef, dan pas na akkoord de commits (code, "Versie x.y.z", evt. CLAUDE.md) en push.

## 5. Technische aantekeningen voor de bouwer

- **Taalvolgorde** (0.24.0): `app/src/taalvolgorde.js` — `voorleesTalen(inst, bediening)`,
  `zoekVolgorde(inst, bediening, landTaal)`, `VOORLEES_TALEN`, `voorleesOpties()`. In `App.jsx`:
  `fetchLandTaal(routeInfo.points[0])` (één land per route) → `zoekVolgorde(...)` → `taalInfo`
  `{ voorlees, talen, landTaal, landFout }`. De eerste taal is ook die van "artikel via de ligging".
- **Naam**: `naamUitArtikel` in `src/wikidata-search.js` (regels 7A, A1, N1a; tests in
  `src/test-wikidata-query.js`). Labeltalen in de SPARQL: [taal 1, 'mul', overige talen].
- **Voor T1 (0.24.2)**: aankondigingstaal zit in `app/src/taal.js`: `klokZin()`/`afstandZin()` gebruiken
  `zinTaal()` = `spreekTaal() || telefoonTaal()`; `spreekTaal()` (vertaal.js) is `null` bij bediening
  'auto', anders de stem van de bedieningstaal. `KLOK_ZINNEN`/`AFSTAND_ZINNEN` bestaan nu voor
  nl/en/de/fr/es/it. Keuzevenster-aankondiging (`keuze.aankondiging`, `keuze.pauzeTekst`) staat in
  `talen/*.js` en volgt de bediening (`useOnderweg.js` r. ±784 en ±854) → voor T1 een aparte, kleine
  zinnentabel per telefoontaal maken (pure module + test), los van de bediening. "Heeft de telefoon een
  stem voor taal X": `TextToSpeech.getSupportedLanguages()` (plugin `@capacitor-community/text-to-speech`,
  `app/src/onderweg/spreek.js`); in de browser `speechSynthesis.getVoices()`.
  Vooraf met Peter afstemmen: welke ±30 talen, terugval (bedieningstaal), en of "Op 3 uur" in talen
  zonder vaste klok-uitdrukking vervalt (zoals nu).
- **Voorleesstem** toelichting: `toelichtingTaal(poi, entry)` en `labelTaal(poi)` in `taal.js`.
- **Instellingen**: `app/src/instellingen.js` (`voorlees1`, `voorlees2`, `migreerTaalKeuze`) +
  `app/src/over/Instellingen.jsx` (component `Taallijst`). Geen `@capacitor/preferences`.
- **DeepL** (0.24.4): geen browser-CORS → in de app via `CapacitorHttp` (alleen voor DeepL, niet de
  globale fetch-patch). Sleutel op `:fx` → `api-free.deepl.com`, anders `api.deepl.com`. Header
  `Authorization: DeepL-Auth-Key …`. In de klikproef nabootsen. Peter levert de sleutel **zelf in de
  app** in; nooit in de chat.
- Elke nieuwe zichtbare tekst in **alle zes** talen (`test-vertaling.js` controleert dat).

## 6. Startbericht voor de nieuwe chat (voorstel)

> We gaan verder met WikiPoi (repo berkelblik/WikiPoi), stand 0.24.1. Lees CLAUDE.md en OVERDRACHT.md.
> Begin met 0.24.2 (aankondigingen in de telefoontaal, T1) volgens het afgesproken ontwerp: eerst een
> voorstel met de talenlijst en de terugval.
