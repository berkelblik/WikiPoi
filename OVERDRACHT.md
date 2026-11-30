# Overdracht WikiPoi — 30 november 2026

Overdrachtsdocument voor de volgende chat (Claude Code, cloudsessie). Lees eerst `CLAUDE.md` helemaal;
dit document vult dat aan met de stand van deze chat en het afgesproken ontwerp voor 0.24.x.

## 1. Stand

- Versie op GitHub: **0.23.5** (bediening nl/en/de/fr/es/it). Peter bouwt de APK zelf in zijn Codespace
  (`git pull`, daarna het bouwcommando uit `CLAUDE.md` zonder het `npm version`-deel).
- Gedaan in deze chat:
  - **0.23.4 Spaans** — https://github.com/berkelblik/WikiPoi/commit/f48503a ,
    https://github.com/berkelblik/WikiPoi/commit/d332f41
  - **0.23.5 Italiaans** (incl. Italiaanse categorienamen in `src/poi-categories.js`) —
    https://github.com/berkelblik/WikiPoi/commit/69e4b5e ,
    https://github.com/berkelblik/WikiPoi/commit/5764f3f
  - `CLAUDE.md` bijgewerkt (stand 0.23.5, afspraken es/it, checklist "nieuwe taal") —
    https://github.com/berkelblik/WikiPoi/commit/bf7ebed
- Nog open (ongewijzigd): **testrit 0.23.1** (Cammock/Twentekanaal, "ook bij de route melden"), daarna
  beslissen over **W1/E1**. Handig om die rit te combineren met de eerste test van 0.24.0.

## 2. Cloudsessie: wat wel en niet kan

- In de cloudsessie: code, alle tests, `oxlint`, webbuild, klikproeven (Playwright is voorgeïnstalleerd:
  `require('playwright')`, `chromium.launch()`), vastleggen en pushen (na akkoord).
- **Niet** in de cloudsessie: release-APK bouwen (de sleutel `wikipoi-release.jks` staat alleen in de
  Codespace en blijft daar). Peter bouwt na `git pull` in de Codespace.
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
| **L1** | **ElevenLabs later** (zit nog níet in WikiPoi; Peter dacht van wel). Wens van Peter: een ElevenLabs-stem leest de **DeepL-vertaling** voor. Zie §4, 0.24.4. |

## 4. Planning

| Versie | Inhoud |
|---|---|
| **0.24.0** | T2 + T4a: instelling Voorleestaal 1/2; tekstkeuze zonder sleutel; stap 2 "Taal van de teksten" vervalt |
| **0.24.1** | T1: aankondigingen in de telefoontaal (±30 talen) met terugval |
| **0.24.2** | T3: land en landtaal per POI; "artikel via de ligging" per landtaal |
| **0.24.3** | D1–D5: DeepL-sleutel, vertalen, cache, meldingen, privacytekst |
| **0.24.4** (of later, na overleg) | L1: ElevenLabs-sleutel in Instellingen; ElevenLabs-stem leest de (DeepL-vertaalde) toelichting; audio vooraf ophalen en offline bewaren (zoals mp3 van eigen POI's); terugval op de telefoonstem. Let op: per teken veel duurder dan DeepL — eerst een kostenvoorstel aan Peter. |
| 0.25.0 e.v. | Zoals gepland, één stap later: foutafhandeling + `Api-User-Agent` + Esri-voorwaarden, icoon en splash, handleiding + privacy + installatie-instructie, eerste Release **0.30.0-beta** |

Werkwijze blijft: per versie eerst een korte bevestiging/voorstel met codes waar nog iets open is,
dan bouwen, tests + `oxlint` + build + klikproef, dan pas na akkoord twee commits en push.

## 5. Technische aantekeningen voor de bouwer

Huidige werking (gecontroleerd in de code, 0.23.5):

- **Taalvolgorde** voor artikelen: `app/src/taalvolgorde.js` — `'auto'` = telefoontaal → landtaal → en → fr
  → de; `'eigen'` = lijst uit `TAAL_KEUZES`. Gebruikt in `App.jsx` (± r. 1062–1069):
  `fetchLandTaal(routeInfo.points[0])` (één land per route, eerste routepunt) en
  `effectieveVolgorde(taalKeuze, telefoonTaal(), landTaal)`. De eerste taal is ook de taal van
  "artikel via de ligging" (`src/artikel-via-ligging.js`).
- **Aankondigingstaal**: `app/src/taal.js` — `klokZin()`/`afstandZin()` gebruiken `zinTaal()` =
  `spreekTaal() || telefoonTaal()`; `spreekTaal()` (vertaal.js) is `null` bij taal 'auto', anders de stem
  van de gekozen bedieningstaal. `KLOK_ZINNEN`/`AFSTAND_ZINNEN` bestaan nu voor nl/en/de/fr/es/it.
  Keuzevenster-aankondiging (`keuze.aankondiging`, `keuze.pauzeTekst`) staat in `talen/*.js` en volgt de
  bedieningstaal → voor T1 een aparte, kleine zinnentabel per telefoontaal maken (los van de bediening).
- **Voorleesstem** van de toelichting: `toelichtingTaal(poi, entry)` en `labelTaal(poi)` in `taal.js`;
  spreken via `app/src/onderweg/spreek.js` (`@capacitor-community/text-to-speech`). Voor "heeft de
  telefoon een stem voor taal X" kan `TextToSpeech.getSupportedLanguages()` (plugin) worden gebruikt.
- **Instellingen**: `app/src/instellingen.js` (opslag in localStorage, `normaliseer`) +
  `app/src/over/Instellingen.jsx`. Geen `@capacitor/preferences` gebruiken (CLAUDE.md).
- **DeepL vanuit de app**: DeepL staat geen browser-CORS toe → in de app via `CapacitorHttp` (zit in
  `@capacitor/core`, alleen voor de DeepL-aanroepen, niet de globale fetch-patch aanzetten). Sleutels
  eindigend op `:fx` → `https://api-free.deepl.com`, anders `https://api.deepl.com`. Header
  `Authorization: DeepL-Auth-Key …`. In de browser-klikproef DeepL nabootsen (geen echte sleutel).
- `src/wikidata-search.js` r. ±277 noemt al "app kan later andere keuze maken (bijv. met DeepL-sleutel)".
- Elke nieuwe zichtbare tekst in **alle zes** talen (`test-vertaling.js` controleert dat).
- Nieuwe pure logica (taalrollen, DeepL-cache, zinnentabel) in losse modules met eigen `test-*.js`.
- Peter levert de DeepL-sleutel **zelf in de app** in; nooit in de chat laten plakken.

## 6. Startbericht voor de nieuwe chat (voorstel)

> We gaan verder met WikiPoi (repo berkelblik/WikiPoi), stand 0.23.5. Lees CLAUDE.md en OVERDRACHT.md.
> Begin met 0.24.0 (Voorleestaal 1/2 in Instellingen, T2 + T4a) volgens het afgesproken ontwerp.
