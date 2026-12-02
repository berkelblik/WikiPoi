# Overdracht WikiPoi — 1 december 2026

Overdrachtsdocument voor de volgende chat (Claude Code, cloudsessie). Lees eerst `CLAUDE.md` helemaal;
dit document vult dat aan met de stand van deze chat en het afgesproken ontwerp voor de rest van 0.24.x.

## 1. Stand

- Versie op GitHub: **0.25.4** (na push). Peter bouwt de APK zelf in zijn Codespace: `cd /workspaces/WikiPoi && git pull`,
  daarna het bouwcommando uit `CLAUDE.md` **zonder** het `npm version`-deel (het versienummer staat al in
  `app/package.json`). Let op: eerst pullen, anders bouwt hij de oude versie (gebeurde bij 0.24.2).
- **Webversie live**: https://wikipoi.europoi.nl (HTTPS afgedwongen, installeerbaar als PWA). Wordt
  automatisch bijgewerkt bij elke commit die `app/package.json` wijzigt (workflow "Webversie").
- Gedaan in deze chat:
  - **0.24.2 Aankondigingen in de telefoontaal** (T1a, A1a–A3a, K1a, T1a, T2a, I1a, L1a) —
    https://github.com/berkelblik/WikiPoi/commit/8fb8073 , …/37b98b2 , …/250037c
    - `aankondigtaal.js` (30 talen, `ZINNEN`), `stemmen.js` (stemmen van de telefoon, keuze + logregel),
      regel in Instellingen onder Voorleestaal, logboek `aankondigingen: es-ES (stem aanwezig)`.
  - **0.24.3 Naam in de taal van het land + categoriewoord** (N4a, N5a, N6a, C1a, C2b, C3a, C4a, C5a) —
    https://github.com/berkelblik/WikiPoi/commit/ef5aa03 , …/f6612ed , …/5fca1dd
    - Aanleiding: op een Spaanse telefoon sprak een Engelse/Spaanse stem "Hervormde kerk" (Wapserveen)
      onverstaanbaar uit. Oorzaak: labelvolgorde [es, mul, en, nl, …] en rijksmonument-item zonder
      eigen artikel (artikel via de ligging), zodat N1a niet greep.
    - N5a is bewust nauwer gebouwd dan voorgesteld: alleen namen **zonder taal** ('mul') krijgen de
      stem van de toelichting; "Monument aux morts" (fr) houdt de Franse stem.
  - **0.24.4 Webversie** (W1a–W6a) —
    https://github.com/berkelblik/WikiPoi/commit/67682aa , …/6c978e6 , …/97ff399
- **Proeven van Peter**:
  - 0.24.2, telefoon nl, bediening es: alles Nederlands bij Hervormde kerk Wapserveen (klopt: geen es/en-
    artikel). Instellingen toonde "Avisos en ruta …: neerlandés, el idioma del teléfono".
  - 0.24.3, telefoon es, simulatie Frederiksoord: klokrichting Spaans, naam + toelichting met de
    Nederlandse stem, 0 fouten. Geen categoriewoord: die POI's vallen onder Gebouwd erfgoed (C1a).
  - Nog te doen door Peter: APK 0.24.4 installeren en controleren dat de app opstart (sinds 0.24.4
    `base: './'` in `vite.config.js`); bij Wapserveen op een Spaanse telefoon "Iglesia:" horen
    (na "Zoek opnieuw" in stap 4).
- Nog open (ongewijzigd): **testrit 0.23.1** (Cammock/Twentekanaal, "ook bij de route melden"), daarna
  beslissen over **W1/E1**.

## 2. Cloudsessie: wat wel en niet kan

- In de cloudsessie: code, alle tests, `oxlint`, webbuild, klikproeven (Playwright is voorgeïnstalleerd:
  `require('playwright')`, `chromium.launch()`), vastleggen en pushen (na akkoord), GitHub Actions-runs
  bekijken (`gh api repos/berkelblik/WikiPoi/actions/runs`).
- **Pushen**: de repo moet met schrijfrechten aan de sessie hangen: `add_repo` (owner `berkelblik`, repo
  `WikiPoi`, access `push`), klonen naar `/home/user/wikipoi`, `cd app && npm ci`.
- **Niet** in de cloudsessie: release-APK bouwen (sleutel alleen in de Codespace); Pages-instellingen
  lezen of wijzigen (API geblokkeerd; Peter doet dat); websites openen (Wikidata, Wikipedia,
  wikipoi.europoi.nl: proxy 403). Klikproeven met nagebootste antwoorden via Playwright `context.route`
  (filter op `hostname`, niet op "wikipedia" in de URL: de SPARQL-vraag bevat `wikipedia.org`).
- Een stop-hook vraagt na elke beurt om te committen en pushen; **niet** doen zonder akkoord van Peter
  (afspraak in `CLAUDE.md`), alleen kort melden dat er op akkoord wordt gewacht.
- Klikproef stap 8 zonder netwerk: eigen GPX + CSV (twee POI's ±20 m uit elkaar voor het keuzevenster),
  "Alleen eigen POI's", testopties (`details summary` laatste) → "Simulation", ×10, nep-`speechSynthesis`
  die `{tekst, lang}` bewaart. Let op de taal van de knoppen (locale).

## 3. Afgesproken ontwerp: drie taalrollen (Peters wens)

| Rol | Wat | Taal |
|---|---|---|
| Aankondiging | klokrichting, afstand, "Hier twee …", pauzetekst, categoriewoord | **telefoontaal** ✔ (0.24.2/0.24.3) |
| Bron | waar POI's en artikelen vandaan komen | **land waar de POI ligt** (0.24.5) |
| Voordracht | de toelichting die wordt voorgelezen | **voorleestaal 1 / 2 uit Instellingen** ✔ (0.24.0); met DeepL vertaald (0.24.6) |
| Naam | naam van de POI | voorleestaal 1, anders **taal van het land** ✔ (0.24.3); **nooit vertaald** (N6a) |

### Nog te bouwen, akkoord al gegeven

| Code | Besluit |
|---|---|
| **T3a** | Land **per POI** bepalen (Wikidata P17 → officiële taal), niet één keer per route; "artikel via de ligging" zoekt in de Wikipedia van het land van de POI (grensroutes NL–DE kloppen dan). Ook `landLanguage` (N4a) per POI. |
| **T4** | **Met geldige DeepL-sleutel → c** (vertalen); **zonder sleutel → a**: artikel in voorleestaal 1, anders 2, anders het artikel uit het land in de landtaal met de stem van het land. |
| **D1a** | Veld "DeepL-sleutel" in Instellingen + knop "Controleren" (DeepL `/v2/usage`, toont resterende tekens). Alleen "geldig" na geslaagde controle. Sleutel alleen op de telefoon; nooit in logboek, "Logboek delen" of export. |
| **D2a** | Altijd het artikel **uit het land** vertalen naar voorleestaal 1 (is die gelijk aan de landtaal: niet vertalen). De **naam** wordt niet vertaald (N6a). |
| **D3a** | Vertalingen op de telefoon bewaren (cache, nooit twee keer dezelfde tekst); vertalen bij het ophalen van de samenvattingen (stap 6 / bij de start), **niet** onderweg. Indicatie: DeepL API Free = 500.000 tekens/maand ≈ 500–1.000 POI's. |
| **D4a** | Mislukt vertalen (tegoed op, geen verbinding, taal niet ondersteund) → automatisch T4a + één regel in stap 6, bijv. "DeepL: tegoed op — 12 POI's zonder vertaling". |
| **D5a** | Zin over DeepL toevoegen in "Over WikiPoi → Privacy" (teksten, niet de locatie, gaan naar DeepL als er een sleutel is). |
| **L1** | **ElevenLabs later** (eerst kostenvoorstel). Een ElevenLabs-stem leest de **DeepL-vertaling** voor; audio vooraf ophalen en offline bewaren; terugval op de telefoonstem. Peter verwacht dit als "audiobestand in de betreffende taal"; met alleen DeepL leest de telefoonstem de vertaling. |

## 4. Planning

| Versie | Inhoud |
|---|---|
| 0.24.0 | ✔ T2 + T4a: Voorleestaal 1/2 |
| 0.24.1 | ✔ N1a: naam in de taal van het artikel |
| 0.24.2 | ✔ T1a: aankondigingen in de telefoontaal (30 talen) |
| 0.24.3 | ✔ N4a–N6a + C1a–C5a: naam in de taal van het land, categoriewoord |
| 0.24.4 | ✔ Webversie wikipoi.europoi.nl |
| 0.24.5 | ✔ T3a: land en landtaal per POI (L1c, L2a, L3a, L4a, L6a, L7a, L8a); "artikel via de ligging" per landtaal |
| 0.24.6 | ✔ D1–D5 + V1a–V9a: DeepL-sleutel, vertalen, opslag, meldingen, privacytekst |
| 0.24.7 | ✔ S2a: melding "Nog niet opgeslagen — tik op Controleren" bij de DeepL-sleutel |
| 0.25.0 | ✔ F1a–F4a (foutmeldingen in gewone taal, "Opnieuw proberen", Wikipedia opnieuw proberen, details in het logboek), A1a + A2a (Api-User-Agent, alleen GitHub-link), E1a + E2a (Esri-naamsvermelding, zonder sleutel) |
| 0.25.1 | ✔ X1a/X2a (exportknop telt alleen POI's met tekst + regel "… zonder tekst gaan niet mee"), K3b (kop zelf als duidelijke knop "Uitklappen ▼"/"Inklappen ▲", stap 5 en 6; i.p.v. K1a), K2a (lijst stap 6 inklapbaar, begint ingeklapt), X3a ("1 POI" in het Nederlands) |
| 0.25.2 | ✔ K4a: lijst "Doen mee" in stap 5 in- en uitklapbaar (begint ingeklapt) |
| 0.25.3 | ✔ H1a/H2b/H3a/H4a: opnieuw voorlezen na de cirkel uit (+25 m marge) én wachttijd (Instellingen: 10/30/60 min/nooit, standaard 10); V1a: versie in het logboek. Aanleiding: proefrit Almen 2 dec (logboek: 10 triggers, 0 fouten, DeepL 21 POI's, voordracht Duits klopte) |
| 0.25.4 | ✔ S1a: "Alles aanvinken" bij Niet opgenomen; S2a: waarschuwing alleen bij overlappende cirkels (tekst van Peter) |
| 0.26.0 e.v. | Icoon en splash, handleiding + privacy + installatie-instructie, eerste Release **0.30.0-beta** |
| na de bèta | **L1: ElevenLabs** (uitgesteld, keuze Peter 1 dec) |

Voor de **installatie-instructie (0.27.0)**, op verzoek van Peter (2 dec): een nieuwe APK **over de oude
heen** installeren, niet eerst verwijderen. Verwijderen wist alle bewaarde gegevens (DeepL-sleutel,
instellingen, vertalingen, eigen mp3's). Het versienummer moet hoger zijn; bij "App niet geïnstalleerd" niet
verwijderen maar melden (andere ondertekening). Aanleiding: Peter moest de DeepL-sleutel opnieuw invoeren na
handmatig verwijderen.

Ideeën voor later (nog geen akkoord): categoriewoord ook voor Gebouwd erfgoed (C1b) of het soort gebouw
uit Wikidata (P31: "school", "woonhuis") in de telefoontaal; plaatsnaam bij de naam (C4b, via Wikidata);
privacytekst aanpassen voor de webversie (noemt nu "je telefoon" en de updatecontrole).

Werkwijze blijft: per versie eerst een korte bevestiging/voorstel met codes, dan bouwen, tests +
`oxlint` + build + klikproef, dan pas na akkoord de commits (code, "Versie x.y.z", evt. CLAUDE.md) en push.
Na een push: links naar de commits, het bouwcommando voor de Codespace en wat Peter kan testen.

## 5. Technische aantekeningen voor de bouwer

- **Kostenvoorstel ElevenLabs (1 dec, nog niet gekozen):** ±750 tekens per POI → rit van 50 POI's ≈ 37.500
  tekens. Prijzen volgens sites van derden (niet officieel, onderling verschillend; vóór een besluit
  elevenlabs.io/pricing nakijken): Free $0 ≈ 10–20k tekens (vermelding verplicht, niet-commercieel), Starter
  ±$6 ≈ 75–150k (2–4 ritten), Creator ±$22 ≈ 275–550k (7–15 ritten); ±$0,04–0,08 per 1.000 tekens ≈ 3–6 ct
  per POI. Eigen sleutel per gebruiker (zoals DeepL), alleen in de app; audio ±0,5–1 MB per POI bewaren.
- **0.25.0** gebouwd: zie CLAUDE.md (Netwerkfouten, Api-User-Agent, Esri). Klikproef met nagebootste 503 van
  Wikidata en Wikipedia: meldingen, knoppen en kop `api-user-agent` klopten; SAT-vermelding past op 360 px.
  Esri: voorwaarden voor tegels zonder sleutel niet eenduidig gevonden → E2a (zoals nu) voor de bèta, vóór
  1.0.0 opnieuw bekijken.

- **Proef 0.24.6 (Peter, 1 dec, telefoon):** sleutel geldig (tegoed 1.000.000 tekens/maand), Burg Altena
  (Schüttorf) uit de Duitse Wikipedia correct vertaald met "Vertaald uit het Duits met DeepL.". Peter miste
  een bewaarknop → 0.24.7 S2a. Niet gekozen: S1a (knop "Opslaan en controleren"), S3a (uitleg zonder
  "500.000"). Let op: Peter deelde een schermafdruk met (een deel van) de sleutel zichtbaar; geadviseerd
  een nieuwe sleutel te maken.
- **0.24.6 (DeepL)** gebouwd: zie CLAUDE.md (Taalvolgorde → DeepL). Klikproef alleen met nagebootste DeepL
  (tijdelijk `deeplBeschikbaar = true` + fetch in `deeplHttp.js`, niet vastgelegd). Echte proef: Peter met
  eigen sleutel in de app. Proef 0.24.5 (De Lutte–Schüttorf–Ochtrup, 1 dec): zoeken en landtaal klopten
  (50 POI's, 29 de); maar 4 in de rit door de corridor van 250 m (Duitse kerken op 340–460 m) — advies
  500 m, geen codefout.
- **0.24.5 (T3a)** gebouwd: `src/land-per-poi.js` (meetpunten, P17, `kiesLandTaal`, `telLandTalen`,
  `landTalenLogTekst`), `wikidata-search.js` (`landLanguages`, `landLabels`, `naamBron`, `kiesVoorLand`,
  `MAX_LANGUAGES` 8), `taalvolgorde.js` (`volgordeVoorPoi`, `routeVolgorde`, `MAX_TALEN` 8),
  `artikel-via-ligging.js` (talen per POI, per ronde). L5 (gemeente-terugval) vervallen: die module wordt
  in de app niet gebruikt. Bekend: mislukken alle meetpunten maar lukt P17, dan staan de artikelen in de
  landtalen niet in de zoekvraag (alleen voorleestalen + en/fr/de); "artikel via de ligging" zoekt dan wel
  in de landtaal. DeepL (0.24.6) vertaalt "het artikel uit het land" = het artikel in `poi.landTaal`.

- **Taalvolgorde**: `app/src/taalvolgorde.js` — `voorleesTalen`, `zoekVolgorde(inst, bediening, landTaal)`.
  In `App.jsx` (zoeken, ±r. 1025): `fetchLandTaal(routeInfo.points[0])` (nog één land per route) →
  `zoekVolgorde` → `taalInfo`; zoekvragen krijgen `languages: talen, landLanguage: landTaal`. Voor T3a
  moet dit per POI (P17 in de SPARQL meenemen, of per POI na het zoeken), en `artikel-via-ligging.js`
  per landtaal.
- **Naam**: `naamUitArtikel` (`src/wikidata-search.js`, regels 7A, A1, N1a); labeltalen in
  `buildBoxQuery`: [taal 1, `landLanguage`, 'mul', overige]. Tests: `src/test-wikidata-query.js`.
- **Stem van de naam**: `labelTaal(poi, toelichtingTaal)` in `app/src/taal.js` (N5a: 'mul'/onbekend →
  stem van de toelichting, niet bij eigen POI's). `voorleesDelen` / `audioOpening` in
  `app/src/onderweg/voorleestekst.js`, categoriewoord via `metCategorie` (C3a: alleen als de naam in een
  andere taal klinkt dan de aankondiging).
- **Aankondigingen**: `app/src/aankondigtaal.js` (`AANKONDIG_TALEN`, `ZINNEN`, `kiesAankondigTaal`,
  `aankondigingIn`, `pauzeIn`, `afstandTekst`, `klokTekst`, `categorieWoord`); `app/src/stemmen.js`
  (`stemTalen`, `bepaalAankondigTaal`, `aankondigLogTekst`). Taal wordt gezet bij de start van stap 8
  (`beginLogboek` in `useOnderweg.js`).
- **Webversie**: `.github/workflows/web.yml`, `app/src/platform.js` (`isWeb`, `webAchtervoegsel`),
  `app/public/manifest.webmanifest` + `icon-48/180/192/512.png`, `vite.config.js` `base: './'`. Geen
  service worker (bewust). Pages: Source "GitHub Actions", custom domain `wikipoi.europoi.nl`,
  Enforce HTTPS aan; DNS bij Mijndomein: CNAME `wikipoi.europoi.nl` → `berkelblik.github.io.`
  (zelfde opzet als `app.europoi.nl`, dat via de openbare repo `berkelblik/EuroPoi`, branch `gh-pages`,
  wordt gepubliceerd).
- **Instellingen**: `app/src/instellingen.js` + `app/src/over/Instellingen.jsx` (updatecontrole verborgen
  in de webversie). Geen `@capacitor/preferences`.
- **DeepL** (0.24.6): geen browser-CORS → in de app via `CapacitorHttp` (alleen voor DeepL, niet de
  globale fetch-patch). In de webversie werkt DeepL dus niet rechtstreeks: daar T4a (zonder vertaling),
  of later een eigen tussenstation. Sleutel op `:fx` → `api-free.deepl.com`, anders `api.deepl.com`.
  Header `Authorization: DeepL-Auth-Key …`. In de klikproef nabootsen. Peter levert de sleutel **zelf
  in de app** in; nooit in de chat.
- Elke nieuwe zichtbare tekst in **alle zes** talen (`test-vertaling.js` controleert dat).
- Tests: 30 bestanden (12 in `src/`, 18 in `app/src/`), alle "geslaagd".

## 6. Startbericht voor de nieuwe chat (voorstel)

> We gaan verder met WikiPoi (repo berkelblik/WikiPoi), stand 0.25.4. Lees CLAUDE.md en OVERDRACHT.md.
> Volgende: 0.26.0 (eigen icoon en splash); eerst een voorstel met codes.
