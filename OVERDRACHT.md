# Overdracht WikiPoi — 3 december 2026 (bijgewerkt 18 december: 0.34.1-beta en 0.35.0-beta (CSV-export) gepubliceerd, 0.35.1-beta (taalcodes) gepubliceerd, daarna handleiding U1, seintje U2 `namelang` aan EuroPoi (EuroPoi v1.9.17) en 0.36.0-beta (namelang) gebouwd; 0.37.0-beta (LV1a + markering MK1c, MK2a–MK6a) gebouwd en gepubliceerd, proef 22 dec geslaagd; 8 december: 0.32.2-beta gepubliceerd, 0.33.0-beta ElevenLabs gebouwd, 0.33.1-beta getest, 0.33.2-beta gepubliceerd; 9 december: 0.33.3-beta gepubliceerd; 16 december: 0.34.0-beta gebouwd; 17 december: 0.34.0-beta gepubliceerd, 0.34.1-beta gebouwd)

Overdrachtsdocument voor de volgende chat (Claude Code, cloudsessie). Lees eerst `CLAUDE.md` helemaal;
dit document vult dat aan met de stand van deze chat.

## 1. Stand

- **0.39.1-beta GEPUBLICEERD (Peter, 23 dec), kaartproef geslaagd:** https://github.com/berkelblik/WikiPoi/releases/tag/v0.39.1-beta ·
  APK https://github.com/berkelblik/WikiPoi/releases/download/v0.39.1-beta/WikiPoi-0.39.1-beta-release.apk .
  Poco: OSM en SAT zichtbaar, straten op een nieuwe plek, vermelding naast de Legenda. Nog te doen: echte rit (V1a: scherm uit,
  eigen mp3, Soort stem Man), daarna 1.0.0 (V4a: zonder `--prerelease`).
- **0.39.1-beta GEBOUWD (23 dec, cloudsessie), akkoord Peter OK1a–OK4a, SAT houden (ES1c):** kaart volgens het OSM-beleid; bevat
  0.39.0-beta. Zie CLAUDE.md "Op weg naar 1.0.0". Releasetekst `docs/release/0.39.1-beta.md`.
- **0.39.0-beta GEBOUWD (23 dec, cloudsessie), akkoord Peter SI1a, SI2a, BE1a, DO1a, KA1a:** blok "Testen" heet Simulatie
  (functies blijven, ook in 1.0.0), "bèta" volgt de versie, documenten bijgewerkt; kaartvoorwaarden (KA1a) nog uitzoeken. Zie
  CLAUDE.md "Op weg naar 1.0.0". Releasetekst `docs/release/0.39.0-beta.md`. Sleutelkopieën (V2a) in orde.
  Na 1.0.0: W1/E1, gelijke mp3-namen bij dezelfde pluscode, gemiste kastelen, S1b.
- **0.38.1-beta GEPUBLICEERD (Peter, 23 dec 14:37 UTC), proef geslaagd:** https://github.com/berkelblik/WikiPoi/releases/tag/v0.38.1-beta ·
  APK https://github.com/berkelblik/WikiPoi/releases/download/v0.38.1-beta/WikiPoi-0.38.1-beta-release.apk .
  Simulatie op de Poco (23 dec 15:35, Soort stem = Man): `stemmen (soort: man): de = stem 3 (de-de-x-deb-local, man), en = stem 11
  (en-gb-x-gbb-local, man), fr = stem 8 (fr-fr-x-frb-local, man), nl = stem 5 (nl-nl-x-bmh-local, man)`; 0 fouten; Peter hoorde
  nl, de en fr alle drie als man (en kwam niet aan de beurt). Eerdere twee logs die middag tellen niet: 0.38.0-beta (15:22) en
  Soort stem nog op Zoals Android (15:30). 0.38.0-beta niet apart gepubliceerd.
- **0.38.1-beta GEBOUWD (23 dec, cloudsessie), GV1a–GV3a soort stem man/vrouw** (akkoord Peter "Akkoord GV1a, GV2a, GV3a"):
  proef 0.38.0 deels geslaagd: per taal kiezen is gokken. Nu Instellingen → Soort stem (Man / Vrouw / Zoals Android) voor elke
  taal, man/vrouw/"?" achter elke stem, talen "(in route)" bovenaan, logboek per taal en per voorgelezen stuk. Gecontroleerd: 43
  tests, oxlint, build, klikproef. Peter: APK (versionCode 3801), Soort stem → Man, eerder gekozen stemmen (✓) terug op
  "Vanzelf", rit en logboek. Zie CLAUDE.md "Soort stem man/vrouw".
- **0.38.0-beta GEBOUWD (23 dec, cloudsessie), ST1a/ST2a stem per taal:** Instellingen → Stem per taal (taal, Standaard /
  Stem N · streek, Proberen), bewaard op stemnaam, gebruikt bij elke telefoonstem; logboek `stemmen: …`. Gecontroleerd: 42
  tests, oxlint, build, klikproef (Proberen met de gekozen stem; rit: nl/fr met gekozen stem, en/de standaard). Peter: APK
  (versionCode 3800), uitproberen welke stemnummers op de Poco man/vrouw zijn. Zie CLAUDE.md "Stem per taal".
- **0.37.1-beta GEPUBLICEERD (Peter, 23 dec 12:37 UTC), proef geslaagd.** Eerder: GEBOUWD (23 dec, cloudsessie), akkoord Peter "akkoord met advies" (PT1a; daarna ST1a/ST2a in 0.38.0-beta).**
  Aanleiding: oefenbestand Peter `20261222_WikiPoiV37d.csv` (4 POI's, alleen pluscodes, markeringen de/fr/en): werkt, maar
  na `…Saint-Ouen]. Ondanks` zei de Nederlandse stem "punt". PT1a: `markeringDelen` (markering.js) zet leestekens vooraan
  een stuk achter het stuk ervoor ("Saint-Ouen." in de Franse stem); test-markering +1 (14). Gecontroleerd: 41 tests,
  oxlint, build. Handleiding 8.1 + versie, releasetekst `docs/release/0.37.1-beta.md`. Peter: APK bouwen zonder
  `npm version` (versionCode 3701), proef met zijn oefenbestand. Tips aan Peter: spelling telt (Christkindlmarkt,
  Rothenburg ob der Tauber); Bastogne zonder `lang` → voor EuroPoi `nl` invullen.
  **Volgende: 0.38.0-beta** stem per taal kiezen (ST1a, ST2a), zie CLAUDE.md "Open / eerstvolgend" 0.
- **0.37.0-beta GEPUBLICEERD (Peter, 18 dec 18:40 UTC), proef geslaagd (Peter, 22 dec):**
  https://github.com/berkelblik/WikiPoi/releases/tag/v0.37.0-beta · APK
  https://github.com/berkelblik/WikiPoi/releases/download/v0.37.0-beta/WikiPoi-0.37.0-beta-release.apk .
  0.36.0-beta niet apart gepubliceerd. Opmerking Peter: even wennen dat een Nederlandse mannenstem de tekst leest en een
  Franse vrouwenstem de plaatsnaam (standaardstem per taal van de Google-spraakengine); tip: per taal een stem kiezen via
  Spraakgegevens installeren. Idee later (alleen na voorstel): voorkeur man/vrouw in WikiPoi (TextToSpeech `voice`).
  Vraag Peter 22 dec (Groninger kerken, telefoon/WikiPoi "in het Duits"): toelichting bleef Nederlands → eigen POI's worden
  bewust nooit met DeepL vertaald, en Android zelf stond nog op Nederlands (alleen de standaardstem van de spraakengine op
  Duits). Voorstel DV1a–DV5a (eigen POI's optioneel vertalen) **niet gekozen**: Peter vertaalt zo nodig vooraf (een CSV per
  taal; dan `lang` = doeltaal, `namelang` ongewijzigd). Zijn CSV bevatte de lijst twee keer (tweede kopregel regel 117);
  WikiPoi slaat die regel over en voegt de dubbele samen (114 POI's).
- **0.37.0-beta GEBOUWD (18 dec, cloudsessie), akkoord Peter "akkoord met advies" (LV1a, MK1c, MK2a–MK6a).** Nieuw:
  `app/src/markering.js` + `test-markering.js` (13 controles); taal.js (LV1a), voorleestekst.js (`toelichtingDelen`,
  `leesbareToelichting`), elevenlabs.js (`elevenTekst` zonder haakjes), useOnderweg.js (melding), App.jsx (stap 6);
  tests test-taal +1, test-voorleestekst +4, test-elevenlabs +1. Gecontroleerd in de cloud: 41 tests, oxlint (geen nieuwe
  meldingen), build, klikproef web 360 px (GPX bij Almen + CSV met de proefzinnen, simulatie ×10, nep-speechSynthesis):
  `Op 12 uur. In deze stad met de naam` nl-NL · `Charleville-Mézières` fr · `kan je een` nl-NL · `tasse de thé` fr ·
  `drinken.` nl-NL; `hier in` nl-NL · `Bastogne` fr · `staat u voor het` nl-NL · `statue of the chief commander` en ·
  `ofwel generaal Patton` nl-NL; molen met lang `de`: `Eine alte Mühle in Almen.` de (`[{xx}…]` en los `[` → gewone tekst);
  geen haakjes op het scherm; export → inlezen → export byte-voor-byte gelijk. **Niet** getest: APK, uitspraak/pauzes op de
  telefoon, ElevenLabs met markering, melding met het scherm uit. Releasetekst `docs/release/0.37.0-beta.md`; handleiding
  6.5, 6.9, 8.1 ("Woorden in een andere taal"), §15 (+1 vraag, 1 aangevuld). Peter: `git pull`, APK bouwen zonder
  `npm version` (versionCode 3700), proef met de proefzinnen hieronder (eigen CSV), let op hakkelen bij stemwissels.
  Infodocument voor EuroPoi (MK4a/MK6a, verzoek met keuzes EM1a/EM1b, EM2a, EM3a, EM4a; Peter geeft het door):
  https://claude.ai/artifact/N99LESB9BvsvVBp5hufo8M
- **Voorstel 0.37.0-beta (Peter, 18 dec): stem per stuk tekst bij eigen POI's (LV1a + MK1c, MK2a–MK6a).** Voorstel met
  advies; Peter: "zet het in de overdracht"; in de volgende chat bevestigd ("akkoord met advies") en gebouwd.
  Aanleiding: vraag Peter of een Franse term in desc Frans klinkt als namelang `fr` is → nee (namelang geldt alleen voor de
  naam). Bij het nakijken gevonden: **eigen POI's gebruiken de kolom `lang` niet voor de stem**: `toelichtingTaal` (taal.js)
  kijkt naar `entry.summary.lang` / `descriptionLanguage`, eigen POI's hebben geen van beide → altijd de telefoontaal
  (`lang` gaat alleen mee in de export). EuroPoi gebruikt `lang` wel (v1.9.14). Idee Peter: termen markeren in desc.
  | Code | Wijziging | Advies |
  |---|---|---|
  | **LV1a** | Tekst van een eigen POI met de stem uit de kolom `lang` (bijv. `descriptionLanguage: p.lang` bij het inlezen in App.jsx, of eigen tak in `toelichtingTaal`); leeg = telefoontaal zoals nu. | Ja |
  | **MK1c** | Markering in desc: `[{fr}Bastogne]`, `[{en}statue of the chief commander]` = die taal (elke code volgens de afspraak, `taalCode`; meerdere talen in één tekst); `[term]` zonder code = taal van `namelang`. Gemarkeerde stukken worden eigen `{tekst, lang}`-delen in `voorleestekst.js` (net als naam/aankondiging); zelfde taal als buren → samenvoegen (bestaande `voegSamen`). Advies aan Peter: altijd de code erbij (zonder code volgt de term de taal van de naam, bijv. Engels bij een Engelse naam). | Ja, gekozen (Peter 18 dec; vervangt MK1a `[fr:term]`: botst met notities als `[NB: …]`, `nb` = Noors) |
  | **MK2a** | Op het scherm (lijst stap 5/6, eco-scherm, keuzevenster, melding) zonder haakjes en codes. | Ja |
  | **MK3a** | ElevenLabs-tekst zonder haakjes (let op: verandert de stemsleutel alleen voor teksten met haakjes). | Ja |
  | **MK4a** | Export naar EuroPoi: haakjes ongewijzigd mee (round trip blijft gelijk) + seintje/infodocument aan EuroPoi om hetzelfde te bouwen. (MK4b weghalen: nee.) | Ja |
  | **MK5a** | Haakje zonder sluithaakje of onbekende taalcode → gewone tekst, haakjes weg. | Ja |
  | **MK6a** | Handleiding §8.1 (voorbeelden) + §6.5, releasetekst, CLAUDE.md, OVERDRACHT.md, infodocument EuroPoi. | Ja |
  Alleen eigen POI's (Wikipedia-teksten hebben geen markering; eigen POI's worden nooit vertaald). Pure logica in een eigen
  module met `test-*.js` (bijv. `app/src/markering.js`: ontleden, tekst zonder haakjes). Risico: korte pauze bij elke
  stemwissel kan hakkelig klinken bij losse woorden → proef Peter. Voorbeelden voor de proef:
  `In deze stad met de naam [Charleville-Mézières] kan je een [{fr}tasse de thé] drinken.` (`lang` `nl`, `namelang` `fr`);
  `hier in [{fr}Bastogne] staat u voor het [{en}statue of the chief commander] ofwel generaal Patton` (`lang` `nl`).
  Peter publiceert 0.36.0-beta intussen gewoon (APK bouwen, proef, `gh release create`).
- **0.36.0-beta GEBOUWD (18 dec, cloudsessie), akkoord Peter "NW1a, NW2a, NW3a, NW4a".** Aanleiding: bevestiging uit de
  EuroPoi-chat ("Bevestiging aan WikiPoi v1.9.17"): EuroPoi v1.9.17 (build 65, Lite build 66) leest/bewaart/exporteert
  `namelang`, NL1a/NL2a/NL3a zonder afwijking; aanvulling: bij samenvoegen zonder kolom namelang blijft een bewaarde
  waarde staan. Verzoeken EuroPoi beantwoord: (1) namelang = taal van label/titel (`labelLanguage`); (2) DeepL raakt de
  naam niet (N6a); (3) inlezen op kolomnaam, ongeldig leeg, hoofdletters, 8/9 kolommen werken; (4) export v1.9.17 komt
  binnen en (vanaf 0.36.0) ongewijzigd terug; in 0.35.1 viel namelang weg.
  | Code | Besluit |
  |---|---|
  | **NW1a** | Export: tiende kolom `namelang` = taal van de naam (`bekendeNaamTaal`), geen gok met de telefoontaal. |
  | **NW2a** | Naam zonder vaste taal (`mul`/onbekend) → taal van de tekst (kolom lang), zoals WikiPoi onderweg (N5a). (NW2b leeg: niet gekozen.) |
  | **NW3a** | Eigen POI's: `namelang` (ook `name_lang`/`naamtaal`) inlezen → naam onderweg met die stem (`labelLanguage`), export ongewijzigd. |
  | **NW4a** | Handleiding (versie 0.36.0-beta, §6.5, §8.1, stap 7, vraag §15), releasetekst `docs/release/0.36.0-beta.md`, CLAUDE.md, OVERDRACHT.md. |
  Gecontroleerd in de cloud: 40 tests (test-europoi-csv-import + 14a–14j, test-taal + 3), oxlint (geen nieuwe meldingen),
  build, klikproef web 360 px (CSV als EuroPoi-export met namelang `fr`/`de`/leeg → export byte-voor-byte gelijk, geen
  fouten). **Niet** getest: APK, uitspraak op de telefoon, Wikidata-route met namelang (alleen in Node getest).
  Peter: `git pull`, APK bouwen zonder `npm version` (versionCode 3600), proef: (a) eigen CSV met "Charleville-Mézières"
  namelang `fr` → naam Frans; (b) export van een buitenlandse route → kolom namelang; (c) inlezen in EuroPoi v1.9.17.
  Bevestiging aan EuroPoi (antwoorden op verzoek 1–4, NW2a, samenvoegregel): https://claude.ai/artifact/4k38UEMYAnmBwK5Qh18jkP
  (Peter geeft hem door).
- **Uitspraak van POI-namen (18 dec, na 0.35.1-beta).** Vraag Peter: wordt een Franse naam ("Charleville-Mézières")
  goed uitgesproken als de kolom lang `nl` is? Antwoord: nee. Eén stem leest een stuk tekst in één taal; een plaatsnaam
  midden in desc klinkt met de stem van `lang`. WikiPoi zegt de **naam** van de POI wel met de stem van zijn eigen taal
  (handleiding §6.5); EuroPoi zegt de naam met de stem van zijn bedieningstaal. "Zonder accenten" maakt het erger
  ("Mezieres").
  | Code | Besluit |
  |---|---|
  | **U1** | Gedaan (commit `688c239`, alleen docs, geen nieuwe versie): handleiding tabel 6.9 (Franse plaatsnaam in Nederlandse tekst) + §15 "Waarom klinkt een Franse plaatsnaam … niet Frans?" + §15 "Na opslaan in Google Spreadsheets staan de POI's op de verkeerde plek" (landinstelling Verenigd Koninkrijk). |
  | **U2** | Seintje aan EuroPoi, **beantwoord: EuroPoi v1.9.17 bouwde NL1a, NL2a, NL3a** (zie 0.36.0-beta hierboven): optionele kolom `namelang` (achteraan, na `lang`; taal van `name`, zelfde afspraak als `lang`; leeg = zoals nu; geen stem → bedieningstaal). Keuzes voor EuroPoi: NL1a kolom gebruiken (advies), NL1b niets doen, NL2a keuzelijst "Taal van de naam" in het bewerkscherm, NL3a pauze bij stemwissel (testen). Infodocument met verzoek "in lijn brengen met WikiPoi": https://claude.ai/artifact/J79o7atFQ5WmEfPbk91fYS (Peter geeft het door). |
  | **U3** | Niet gekozen: plaatsnamen in desc herkennen en met een andere stem lezen (te ingewikkeld, haperende zinnen). |
  Vervolg: gedaan in 0.36.0-beta (NW1a–NW4a; `mul` → taal van de tekst i.p.v. leeg, NW2a).
  Ook nog na te gaan (overdracht 18 dec): in de proef-CSV van de Praag-route waren Duitse/Tsjechische teksten onvertaald
  (DeepL uit of mislukt?); twee POI's met dezelfde 11-tekens-pluscode geven meegestuurde stemmen dezelfde bestandsnaam
  (zeldzaam). Oude branches `claude/wikipoi-0.33.0-beta` en `claude/0.30.7-beta` door Peter te verwijderen
  (https://github.com/berkelblik/WikiPoi/branches).
- **Volgende onderwerp (Peter, 18 dec): CSV-export optimaliseren voor de uitwisseling met EuroPoi** (0.35.0-beta).
  Vergeleken met EuroPoi (`src/hooks/useGpx.js` `importCSV`/`exportCSV`, `src/hooks/useTrigger.js`,
  `src/audioEngine.js`, `src/geoUtils.js` `decPlus`), stand EuroPoi `010fdc9` (15 dec). Bevindingen:
  (1) EuroPoi zegt bij elke POI zelf al de naam ("Naam. Op 80 meter. Op 2 uur.") en leest dan `desc`; WikiPoi zet
  de naam vóór de toelichting ("Naam. Toelichting") → naam twee keer. (2) EuroPoi voegt rijen met dezelfde
  pluscode samen (sleutel = pluscode, 10 tekens ≈ 14 × 14 m): twee POI's in hetzelfde vakje → één POI, de tweede
  naam/tekst gaat verloren; bestaande EuroPoi-POI's met die code worden overschreven. (3) EuroPoi zet de positie
  uit de pluscode (hoekpunt van het vakje, niet het midden) en negeert lat/lng → tot ± 14 m verschoven. (4) EuroPoi
  leest `desc` met de stem van de EuroPoi-bedieningstaal; een niet-vertaalde Duitse tekst klinkt met een
  Nederlandse stem (geen taalkolom). (5) ElevenLabs-stemmen gaan niet mee (mp3 leeg); EuroPoi heeft wél
  "Bulk audio": mp3-bestanden met de pluscode als naam worden aan de POI gekoppeld en offline bewaard.
  (6) Google Spreadsheets op de telefoon leest de BOM verkeerd (bekend; bestand is goed).
- **0.35.1-beta GEPUBLICEERD (Peter, 18 dec 11:59), proef geslaagd:** https://github.com/berkelblik/WikiPoi/releases/tag/v0.35.1-beta ·
  APK https://github.com/berkelblik/WikiPoi/releases/download/v0.35.1-beta/WikiPoi-0.35.1-beta-release.apk .
  Schermkopie Peter (Praag-route, CSV op de computer in Google Spreadsheets): accenten goed (BOM wordt daar wel gelezen),
  kolom lang `de`/`nl`/`cs` klopt (Tsjechische en Duitse teksten onvertaald, vertaalde `nl`). Let op: Spreadsheets met
  Nederlandse landinstelling leest lat `51.651384` als 51.651.384; opslaan vanuit Spreadsheets maakt lat/lng dus fout
  (beide apps vallen dan terug op de pluscode). Tip aan Peter gegeven (landinstelling Verenigd Koninkrijk); eventueel
  later in de handleiding opnemen.
- **0.35.1-beta GEBOUWD (18 dec, cloudsessie), akkoord Peter "akkoord met advies".** Aanleiding: document "Info voor de
  WikiPoi-chat: taalcodes in de kolom lang" uit de EuroPoi-chat (EuroPoi v1.9.14–v1.9.16; v1.9.15 = positie uit lat/lng,
  ook het tweede seintje is dus verwerkt). Al goed in 0.35.0: Wikipedia-code, `no`, DeepL-doeltaal.
  | Code | Besluit |
  |---|---|
  | **LC1a** | `taalCode` bij inlezen en exporteren: `DE` → `de`, `pt_br` → `pt-BR`, ongeldig → leeg. |
  | **LC2a** | Geen gok: `bekendeTekstTaal` (geen terugval op de telefoontaal) → onbekend = leeg. |
  | **LC3a** | `simple` → `en`; `als`, `zh-min-nan` e.d. → leeg. |
  | **LC4a** | Kolomnaam bij inlezen ook `language` of `taal`. |
  | **LC5a** | Handleiding 8.1 + stap 7, releasetekst `docs/release/0.35.1-beta.md`, CLAUDE.md. |
  Gecontroleerd in de cloud: 40 tests (nieuw `app/src/test-taal.js`; test-europoi-csv-import + 23 controles), oxlint
  (geen nieuwe meldingen), build, klikproef web (eigen CSV met `DE` en `fr_be` → `de` en `fr-BE`). **Niet** getest: APK.
  Peter: `git pull`, APK bouwen zonder `npm version` (versionCode 3501), proef: export van een buitenlandse route → kolom
  lang, inlezen in EuroPoi.
- **0.35.0-beta GEPUBLICEERD (Peter, 18 dec 09:45), proef geslaagd:** https://github.com/berkelblik/WikiPoi/releases/tag/v0.35.0-beta ·
  APK https://github.com/berkelblik/WikiPoi/releases/download/v0.35.0-beta/WikiPoi-0.35.0-beta-release.apk .
  Infodocument voor EuroPoi (kolom lang, X8a): https://claude.ai/artifact/M4AmEZYENSkgbG7EEJ6d8B .
  **EuroPoi v1.9.14 (18 dec) leest, bewaart en exporteert `lang`** en leest desc met die stem (aankondiging in de
  bedieningstaal); gezien in `berkelblik/EuroPoi` commit `dc39902` (chatbotkennis; app-code in de privé-repo, niet
  nagekeken). Nog open seintje X8a: positie uit lat/lng of het midden van het pluscodevakje.
- **0.35.0-beta GEBOUWD (18 dec, cloudsessie), akkoord Peter "akkoord met advies":**
  | Code | Besluit |
  |---|---|
  | **X4a** | Kolom desc zonder naam vooraan (EuroPoi zegt de naam zelf). ElevenLabs-tekst blijft "Naam. Toelichting". |
  | **X5a** | Berekende pluscode 11 tekens (± 3 m); eigen pluscode ongewijzigd. Oude export opnieuw in EuroPoi → dubbel. |
  | **X6a** | Gemaakte ElevenLabs-stemmen als `<PLUSCODE zonder +>.mp3` mee in het deelmenu (vinkje, standaard aan), voor "Bulk audio" in EuroPoi. |
  | **X7a** | Kolom `lang` (taal van desc) achteraan; WikiPoi leest hem bij eigen POI's in en geeft hem door. |
  | **X8a** | Seintjes EuroPoi (Peter): positie uit lat/lng of midden van het vakje (nu hoekpunt, tot ± 14 m ernaast); kolom `lang` gebruiken voor de stem. |
  | **X9b** | Vinkje "Zonder accenten (voor Google Spreadsheets)", standaard uit: ü → ue, ß → ss, é → e; zonder BOM; `-zonder-accenten.csv`. (X9a alleen tip, X9c Peters "Windmuhle" altijd: niet gekozen.) |
  Gecontroleerd in de cloud: 39 tests (test-europoi-csv-import + 18 controles, test-elevenlabs + 1), oxlint (geen
  nieuwe meldingen), build, klikproef web 360 px (eigen CSV met accenten: kerk en molen 7 m uit elkaar → …+HJ9 en
  …+HJQ; kolom lang; zonder accenten zonder BOM; geen fouten). **Niet** getest: APK, delen van de mp3's op de
  telefoon (Filesystem.copy + Share met meerdere bestanden) en de import in EuroPoi. Peter: `git pull`, `npm ci`
  niet nodig, APK bouwen zonder `npm version` (versionCode 3500), proef: stap 7 met stemmen → bestanden in EuroPoi
  inlezen (CSV + Bulk audio), en "Zonder accenten" in Google Spreadsheets openen.

- **0.34.1-beta GEBOUWD (17 dec, cloudsessie), akkoord Peter S1a, S2a, S3a; S1b later als proef.** Proef 0.34.0 (Peter,
  17 dec, simulatie Praag-route): (1) zoeken/samenvattingen stoppen als de telefoon in stand-by gaat (WebView stilgezet);
  (2) Windmühle Heintrop bleef Duits ondanks DeepL. Analyse: in die simulatie was de molen een eigen POI uit een
  geëxporteerde CSV (bewust nooit vertaald); maar in de export van de eerste scan stond al Duitse tekst → vertaling
  toen mislukt (vermoedelijk stand-by) en werd nooit opnieuw geprobeerd (`fetchMissingSummaries` pakt alleen POI's
  zonder entry). Nieuwe scan: "vertaald (DeepL): 3 POI's", molens in het Nederlands voorgelezen, geen fouten.
  (3) CSV in Google Spreadsheets (telefoon): "WindmÃ¼hle"/"ï»¿lat" = UTF-8-BOM verkeerd gelezen; bestand goed (bewust zo
  voor EuroPoi); desc bevat naam + toelichting (cel te smal); mp3 leeg (ElevenLabs-stemmen niet in de export; evt. later
  een voorstel).
  | Code | Besluit |
  |---|---|
  | **S1a** | Scherm aan (`KeepAwake`) zolang `searchLoading \|\| summaryLoading` (effect in App.jsx) + tekst `alg.schermAan` in stap 4 en 6. |
  | **S2a** | `deepl.js`: `nogTeVertalen` (vertaalFout ≠ 'taal'), `zonderVertaalFout`; `zet` haalt `vertaalFout` weg. App.jsx: `vertaalOpnieuwIds`, `vertaalMisluktOpnieuw` in `fetchMissingSummaries` (ook als er niets op te halen is) → "Opnieuw proberen" (stap 6, telt mee), "Route starten" en export. |
  | **S3a** | Handleiding (stap 4, §7.5, 2 vragen in §15), releasetekst `docs/release/0.34.1-beta.md`. |
  | **S1b** (later, proef) | Eigen Android-onderdeel (voorgronddienst + wake lock, melding "WikiPoi zoekt …") zodat zoeken met het scherm uit doorgaat; onzeker of de WebView dan doorloopt. |
  Gecontroleerd in de cloud: 39 tests (test-deepl.js +1), oxlint, build. Peter: `git pull`, APK bouwen (zonder `npm version`,
  versionCode 3401), proef: lange route zoeken en het scherm laten uitgaan (moet aan blijven), daarna publiceren.
- **0.34.1-beta gepubliceerd (Peter, 18 dec 08:30)**: https://github.com/berkelblik/WikiPoi/releases/tag/v0.34.1-beta
  (APK 4,6 MB: https://github.com/berkelblik/WikiPoi/releases/download/v0.34.1-beta/WikiPoi-0.34.1-beta-release.apk).
  Proef S1a geslaagd (Peter, 18 dec): het scherm bleef aan tot het zoeken klaar was.
  Peter (18 dec) over punt 6: diakrieten in Google Spreadsheets onleesbaar; naam moet herkenbaar blijven
  (bijv. "Windmuhle") → keuze X9 uitgebreid (X9a–X9c).
- **0.34.0-beta gepubliceerd (Peter, 17 dec)**: https://github.com/berkelblik/WikiPoi/releases/tag/v0.34.0-beta .

- **0.34.0-beta GEBOUWD (16 dec, cloudsessie), akkoord Peter Q1c, Q2a, Q3a, Q4a, Q5a, Q6a; vastgelegd en gepusht.** Aanleiding: Peter vond voor zijn
  fietstocht Arnhem–Praag (`PRA-hoofd.gpx`, MapSource, 1 track, 10.866 punten, 57 waypoints, 1.096 km) geen enkele POI.
  Oorzaak: één Wikidata-vraag voor de rechthoek om de hele route (± 600 × 240 km) → > 40 s → afgebroken (nagespeeld met
  de echte Wikidata; ook een etappe van 100 km faalt, 30 km lukt in 1–37 s; Wikidata geeft per IP beperkt rekentijd per
  minuut). Peter wilde: bij een time-out automatisch per blok van 25–30 km en de uitkomsten optellen.
  | Code | Besluit |
  |---|---|
  | **Q1c** | Route > ± 25 km meteen in stukken van ± 25 km; time-out → stuk vanzelf in tweeën (tot ± 6 km); korte route één vraag (ook gesplitst bij time-out). Uitkomsten opgeteld, dubbele samengevoegd. |
  | **Q2a** | Voortgang in stap 4: "Wikidata: … (1 van 1), stuk 12 van 44"; na afloop "Lange route (1096 km): gezocht in 44 stukken." |
  | **Q3a** | Te druk → na 5 s en 15 s opnieuw; blijft mislukken → overslaan, melding "N van de M stukken … niet gelukt (reden)" + knop "Ontbrekende stukken opnieuw zoeken" (alleen die stukken). |
  | **Q4a** | OpenStreetMap ook in stukken. |
  | **Q5a** | Handleiding (stap 4 + vraag in §15), releasetekst `docs/release/0.34.0-beta.md`, test, proef met de Praag-route. |
  | **Q6a** | Grens: route ≤ 150 km één vraag (zoals vroeger, geen regel "Lange route"; time-out → toch splitsen); pas > 150 km stukken van ± 25 km. Peter fietst vaak ± 80 km. Proef 16 dec (echte Wikidata, losse stukken Praag-route): 80 km 12–13 s, 150 km 15–32 s. Mogelijk punt: LIMIT 300 per categorie kan bij 150 km in drukke streken net te krap zijn. |
  Q1a (zelfde zonder automatisch splitsen) niet gekozen. Gecontroleerd in de cloud: 39 tests (nieuw
  `src/test-route-blokken.js`, 31 controles), oxlint (geen nieuwe meldingen), build; proef echte Wikidata met de
  Praag-route: 528 s, 45 stukken, 0 mislukt, 637 POI's binnen 400 m; klikproeven (nagebootste Wikidata): Praag-route
  44 vragen + voortgang + regel; met fouten: "5 van de 44 … niet gelukt" → knop → 5 vragen, 39 → 43 POI's; korte
  route (11 km): 1 vraag, geen regel. **Niet** getest: APK en de telefoon; OSM in stukken alleen via de code (geen
  Overpass in de cloud). Peter: `git pull`, APK bouwen (versie staat al op 0.34.0-beta, dus zonder `npm version`),
  proef: Praag-route zoeken (thuis, wifi; ± 10 min), daarna eventueel stap 6 (samenvattingen voor ± 600 POI's).
  Let op voor later: bij ± 600 POI's kan "Stem maken" (ElevenLabs) het gratis tegoed ruim overschrijden; DeepL idem.
- **0.33.3-beta gepubliceerd (Peter, 9 dec), proefrit 9 dec 13:35 geslaagd:** `mp3-start ElevenLabs Hervormde kerk [android]`
  → `mp3-einde ElevenLabs` (13 s) met het scherm uit, geen terugval; 0 fouten. Release:
  https://github.com/berkelblik/WikiPoi/releases/tag/v0.33.3-beta . Oude branches nog door Peter te verwijderen.

- **0.33.3-beta GEBOUWD (9 dec, cloudsessie), akkoord Peter A1a, A2a, A3a, A4a.** Proefrit 0.33.2 (Poco, 9 dec
  12:01–12:03, Almen.gpx, scherm uit): "stem voor 1 van 1" (E15a werkt), foto vooraf 1 van 1, melding [foto], muziek
  zachter; maar `mp3-start ElevenLabs Hervormde kerk [android]` → `mp3-fout … begon niet binnen 7 s` → telefoonstem.
  Na tik op de melding (scherm aan, HTML-audio) speelde de ElevenLabs-stem wél. Oorzaak: Capacitor 8 `androidScheme`
  standaard https (gecontroleerd in CapConfig.java van @capacitor/android 8.5.2) → `https://localhost/_capacitor_file_/…`;
  WikiPoiAudioPlugin.java herkende alleen `http://localhost` en opende het als internetadres. Zelfde fout als de
  Staringkoepel-mp3 (5 dec): mp3 op de achtergrond (M9a) heeft nooit gewerkt.
  | Code | Besluit |
  |---|---|
  | **A1a** | Java herkent bewaarde bestanden met http én https (en poort). |
  | **A2a** | JS geeft het pad mee (`androidPad` in achtergrondAudio.js, getest; `speel({src, pad})`). |
  | **A3a** | Ander localhost-adres of bestand weg → meteen weigeren → directe terugval, reden bij `mp3-fout`. |
  | **A4a** | Releasetekst `docs/release/0.33.3-beta.md`, handleiding (hoofdstuk 5 + vraag over mp3 met scherm uit). |
  Gecontroleerd in de cloud: 38 tests (test-achtergrondAudio 7), oxlint (geen nieuwe meldingen), build, `javac` tegen
  android-all 16 + stubs, losse Java-proef van de adresherkenning. **Niet** getest: APK-bouw en de telefoon.
  Peter: in de Codespace `git pull`, bouwen (CLAUDE.md, versie 0.33.3-beta, versionCode 3303), op de Poco zetten.
  Proefrit: zelfde als 9 dec, scherm uit; verwacht `mp3-start ElevenLabs Hervormde kerk [android]` → `mp3-einde
  ElevenLabs`, geen `mp3-terugval`. Goed → publiceren. "stem gemaakt" ontbrak bij de rit van 9 dec omdat de stem vóór de
  installatie van 0.33.2 gemaakt was (verschijnt na de volgende keer "Stem maken").
  K2a: oude branches `claude/wikipoi-0.33.0-beta` (al in main) en `claude/0.30.7-beta` (eerste, vervangen versie van
  4 dec) mogen weg; verwijderen vanuit de cloudsessie gaf 403 → Peter via https://github.com/berkelblik/WikiPoi/branches.

- **0.33.2-beta GEPUBLICEERD (8 dec, pre-release met APK; main = `099dfe7`), akkoord Peter E15a/E16a.** Proefrit 0.33.1 (simulatie 16:21–16:45, Poco): George werkt,
  tegoed "9.215 van 10.000" klopt (770 + 15 proefzin), Hervormde kerk en monument met [ElevenLabs], herhaal en keuzevenster
  goed. Fout: logboek bij de start "stem voor 0 van 4" (oude samenvattingen in de ref, zelfde soort als foto's 0.32.0) en
  geen regel "stem gemaakt" (app herstart). E15a: regel pas in een effect tijdens de rit, opnieuw bij een ander aantal.
  E16a: laatste uitslag van "Stem maken" bewaard (localStorage, met tijd). Simulatie stond stil met het scherm uit (bekend).
  Gepubliceerd: https://github.com/berkelblik/WikiPoi/releases/tag/v0.33.2-beta (APK:
  https://github.com/berkelblik/WikiPoi/releases/download/v0.33.2-beta/WikiPoi-0.33.2-beta-release.apk). Eerste poging
  `gh release create` was niet uitgevoerd (updatecheck Motorola vond alleen 0.32.2); daarna opnieuw, nu goed; Motorola
  bijgewerkt. Tijdelijke branch `claude/wikipoi-0.33.0-beta` is niet meer nodig (mag weg).
  Volgende stap: echte rit met ElevenLabs (scherm uit, buiten); logboek controleren op "stem voor N van M" (na de
  samenvattingen) en "stem gemaakt: … (datum tijd)".

- **0.33.1-beta GEBOUWD (8 dec, cloudsessie), akkoord Peter: E11a, E12a, E13a, E13b, E14b.** Aanleiding: proefrit 0.33.0
  met stem `AVIlLDn2TVmdaDycgbo3` → "stem gemaakt: 0 van 4; tegoed op" terwijl het tegoed 10.000 van 10.000 was
  (ElevenLabs-beleid: bibliotheekstemmen niet via de API op het gratis abonnement). Met George `JBFqnCBsd6RMkjVDRZzb`
  werkte alles (aankondiging telefoonstem, naam + toelichting ElevenLabs). Bevestigd: de "0 van 4" bij de ritstart was
  oud, de stemmen waren tijdens de rit gemaakt → uitslag van "Stem maken" gaat nu meteen in het lopende logboek.
  | Code | Besluit |
  |---|---|
  | **E11a** | Knop "Stem maken" ook bij "Alleen eigen POI's" (stap 6 alleen met het ElevenLabs-blok). |
  | **E12a** | Letterlijke melding van ElevenLabs in logboek, stap 6 en Instellingen ("402 payment_required: …"). |
  | **E13a** | Eigen soort fout "abonnement" (betaald abonnement nodig) i.p.v. "tegoed op". |
  | **E13b** | Controleren maakt een korte proefzin ("Hallo, WikiPoi."); mislukt → sleutel geldig, stem met waarschuwing. |
  | **E14b** | Standaardstem George `JBFqnCBsd6RMkjVDRZzb`. |
  Extra (schermkopie Peter): tegoed na het maken toonde nog "10.000 van 10.000" (ElevenLabs telt later mee) → nu
  minstens oud verbruik + gemaakte tekens. Releasetekst `docs/release/0.33.1-beta.md` (incl. 0.33.0).

- **0.33.0-beta — ElevenLabs (L1) GEBOUWD (8 dec, cloudsessie).** Gecontroleerd in de cloud: 38 tests (nieuw
  `app/src/test-elevenlabs.js`, 12 tests), oxlint (geen nieuwe meldingen), webbuild, klikproef met nagebootste
  ElevenLabs + Wikidata (Instellingen → Controleren → "Geldig — tegoed: …"; stap 6 knop, tegoedkeuze "Alleen de eerste
  POI" / "Afzien", maken 2 van 2; simulatie: bel → "Op 12 uur." telefoonstem → ElevenLabs-mp3; logboekregels). Geen
  Java gewijzigd (WikiPoiAudio speelt de bewaarde mp3 op de achtergrond, zoals eigen mp3's). **Niet** getest: echte
  api.elevenlabs.io (cloud geblokkeerd), APK-bouw, binair antwoord van CapacitorHttp (`responseType: 'blob'` → base64,
  zoals bij de mp3-kopieën in `audioOpslag.js`). Afwijking van de aanknopingspunten: stemmen in
  `wikipoi/eleven/` i.p.v. `wikipoi/audio/eleven/` (die map wordt bij een nieuwe CSV-import gewist).
  Open punt (nog niet voorgelegd): bij "Alleen eigen POI's" is stap 6 uitgeschakeld, dus geen knop "Stem maken".
  Proefrit (Poco): Instellingen → sleutel + Controleren (verwacht "Geldig — tegoed: … van 10.000"); stap 6 "Stem maken";
  rit met scherm uit; logboek: "ElevenLabs: aan, stem AVIlLDn2TVmdaDycgbo3", "stem voor N van M POI's",
  "stem gemaakt: …", per POI "[ElevenLabs]" en "mp3-start ElevenLabs … [android]".

  | Code | Besluit |
  |---|---|
  | **E1a** | Instellingen → blok **"Voorlezen met ElevenLabs"** direct **onder DeepL**, zelfde opzet als DeepL: sleutelveld + **Controleren** (pas daarna bewaren; "Nog niet opgeslagen — tik op Controleren"), veld **Stem-ID** (standaard **`AVIlLDn2TVmdaDycgbo3`**, kleine l na AVI; bevestigd door Peter), vinkje **"Voorlezen met ElevenLabs"** aan/uit (alleen bij geldige sleutel). |
  | **E2a** | ElevenLabs leest **naam + toelichting** (ook de DeepL-vertaling); de **aankondiging** (klok/afstand) blijft de telefoonstem. |
  | **E3a** | Stap 6: knop **"Stem maken met ElevenLabs (N POI's, ± X tekens)"**; niet automatisch (kosten in de hand). |
  | **E4a** | mp3's **offline bewaard** per stem + tekst (sleutel = hash van stem-ID + model + tekst): dezelfde route nog eens kost niets. Instellingen: gebruikt geheugen + knop "Bewaarde stemmen wissen". |
  | **E5a** | Model **`eleven_multilingual_v2`** (zoals EuroPoi), `voice_settings: { stability: 0.5, similarity_boost: 0.75 }`. |
  | **E6a** | Onderweg: ElevenLabs-mp3 aanwezig → die spelen (ook op de achtergrond via WikiPoiAudio, net als eigen mp3's), anders telefoonstem zoals nu. Eigen POI's met eigen mp3 houden hun eigen mp3. |
  | **E7a** | Alleen in de app (niet in de webversie), zoals DeepL; sleutel nooit in logboek/export. |
  | **E8a** | Logboek: "ElevenLabs: aan, stem …" bij de start, "stem gemaakt: 12 van 12 (8.400 tekens)", bij voorlezen "[ElevenLabs]" / "[telefoonstem: reden]". Handleiding, privacy NL/EN (nieuwe dienst: tekst gaat naar ElevenLabs), Over → Privacy, alle **zes** talen. |
  | **E9a** | **Tegoed** via `GET /v1/user/subscription` (`character_count`, `character_limit`): tonen bij Controleren en bij de knop in stap 6 ("Tegoed: 7.200 van 10.000 tekens deze maand"); te weinig voor de hele route → melden en kiezen: alleen de eerste POI's die passen, of afzien. Tegoed onderweg/tijdens maken op → telefoonstem + "tegoed op" in het logboek. |
  | **E10a** | Naamsvermelding in Over: "Stem: ElevenLabs (elevenlabs.io)" (gratis abonnement vraagt dat). |

  Achtergrond Peter: eigen ElevenLabs-account; standaard het **gratis** maandtegoed, op reis zet hij soms een betaald
  abonnement aan en daarna weer uit (bewaarde stemmen blijven dan bruikbaar).
  **Voorbeeld EuroPoi** (openbare repo `berkelblik/EuroPoi`, alleen lezen): `src/index.jsx` (standaard voiceId),
  `src/components/sheets/SettingsSheet.jsx` (test), `src/audioEngine.js` `_elevenLabsTts` (rit-tijd, online):
  `POST https://api.elevenlabs.io/v1/text-to-speech/<voiceId>`, kop `xi-api-key`, `Accept: audio/mpeg`, body
  `{ text, model_id, voice_settings }`. WikiPoi doet het **vooraf** (E3a) en bewaart (E4a).
  **Aanknopingspunten WikiPoi:** `app/src/deepl.js` + `deeplHttp.js` (puur deel + CapacitorHttp, geen CORS; sleutel
  apart in localStorage `wikipoi.deepl`, `deeplActief`) als model voor `elevenlabs.js` + `elevenlabsHttp.js`
  (CapacitorHttp kan binaire antwoorden als base64 geven: `responseType: 'blob'`/'arraybuffer' nakijken);
  `app/src/onderweg/audioOpslag.js` (Filesystem Directory.Data `wikipoi/audio/…`, `audio.json`, `afspeelUrl`) voor
  een map `wikipoi/audio/eleven/<hash>.mp3`; `onderweg/voorleestekst.js` (`voorleesDelen`, `audioOpening`) en
  `spreek.js` `speelAudio({ bronnen, terugval })` (zoals eigen mp3: opening via telefoonstem, dan de mp3);
  `instellingen.js` + `over/Instellingen.jsx`; stap 6 in `App.jsx` (`fetchMissingSummaries`, DeepL-vertaling).
  In de cloud is api.elevenlabs.io niet bereikbaar: nabootsen in een klikproef; de echte test doet Peter met
  "Controleren". Versie: **0.33.0-beta** (minor; versionCode 3300). Releasetekst `docs/release/0.33.0-beta.md`.
- **0.32.2-beta gepubliceerd (Peter, 8 dec):** https://github.com/berkelblik/WikiPoi/releases/tag/v0.32.2-beta ·
  APK: https://github.com/berkelblik/WikiPoi/releases/download/v0.32.2-beta/WikiPoi-0.32.2-beta-release.apk ·
  op de Poco geïnstalleerd. Tijdelijke tak weg; oude tak `claude/0.30.7-beta` staat nog (niet nagekeken).
- **0.31.2-beta: testrit geslaagd (Poco én Motorola, R10a) en gepubliceerd als Release (Peter, 7 dec, vanuit de Codespace met `gh release create`).**
  Daarna test Peter alleen op de Poco; de Motorola doet weer mee als dat nodig is.
- **0.32.0-beta gebouwd (N2d-b, akkoord Peter 7 dec: F1a, F2a, F3a, F4a, F5a, F6a):** foto in de melding per POI.

  | Code | Besluit |
  |---|---|
  | **F1a** | Eigen Android-onderdeel WikiPoiMelding zet de melding neer, met foto; bel, geen pop-up, weg na de cirkel en tik → eco-scherm blijven; bij een fout de oude melding zonder foto. |
  | **F2a** | Dichtgeklapt klein fotootje rechts, uitgeklapt grote foto (toelichting dan niet in de melding; wordt voorgelezen). |
  | **F3a** | Foto's vooraf bij de start van de rit (scherm aan), verkleind bewaard in de app; ontbreekt er een: hoogstens ± 2 s ophalen bij de melding. |
  | **F4a** | Bewaarde foto's gewist bij de start van de volgende rit. |
  | **F5a** | Logboek: "foto's vooraf: 42 van 45", bij de melding "[foto]" / "[zonder foto: reden]". |
  | **F6a** | Handleiding hoofdstuk 5, privacy NL/EN (tijdelijk bewaarde foto's), releasetekst `docs/release/0.32.0-beta.md`. |

  Gecontroleerd in de cloud: 37 tests, oxlint (geen nieuwe meldingen), webbuild, webversie laadt zonder fouten,
  `javac` van alle Java-code tegen android-all 14 met stubs van de Capacitor-klassen (alleen meldingen over oude
  API's voor Android 7). **Niet** getest: APK-bouw (in de Codespace) en de melding met foto op de telefoon.
  Proefrit (Poco): scherm uit en andere app vooraan; foto dicht- en uitgeklapt; tik → eco-scherm; melding weg na de
  cirkel; logboekregels "foto's vooraf" en "[foto]". Faalt de bouw: foutmelding naar de chat.
- **Proefrit 0.32.0-beta (Poco, 7 dec 16:07–16:17, versionCode 3200):** GPS, trigger Hervormde kerk, bel, voorlezen,
  muziek zachter, tik → eco-scherm: goed. **Geen foto**: (1) "foto's vooraf: 0 van 0" — Route starten haalde vlak
  vóór de start de 3 samenvattingen op ("samenvattingen: 3 opgehaald") en `start()` zag nog de oude (lege) stand;
  (2) bij de melding (scherm uit) "[zonder foto: ophalen mislukt (Unable to resolve host "thumb.wikimedia.org" …)]":
  Na de tik stond de foto wél op het eco-scherm (Peter). Met het scherm uit kon de telefoon de naam niet opzoeken (waarschijnlijk geen netwerk voor WikiPoi op de
  achtergrond, HyperOS) — juist daarom vooraf ophalen. Ook nagaan: komt de foto-URL echt van thumb.wikimedia.org?
- **0.32.1-beta gebouwd (akkoord Peter 7 dec, ook H1a):** foto's vooraf in een effect na de samenvattingen (bij
  het begin wissen, daarna aanvullen); H1a: de foto's voor het eco-scherm (WebView-cache) ook pas na de
  samenvattingen, bij elke rit (ook simulatie/web). Releasetekst `docs/release/0.32.1-beta.md` (bevat 0.32.0). Proefrit nog te doen: verwacht
  "foto's vooraf ophalen: 3" en "foto's vooraf: 3 van 3", bij de melding "[foto]".
- **Proefrit 0.32.1-beta (Poco, 8 dec 10:56–11:05, 551 posities, 3 triggers, 0 fouten, accu 91 → 91%):** "foto's vooraf
  ophalen: 2" (reparatie werkt), maar "foto's vooraf: 0 van 2; 2 mislukt (Unable to resolve host "thumb.wikimedia.org": No
  address associated with hostname)" om 10:56:52 **met het scherm aan**; eco-scherm toonde de foto wél. Privé-DNS op de Poco:
  Automatisch (geen blokker). Kerk: start bij de kerk met het scherm aan → terecht geen melding. Monument en POIClaude: melding
  "[zonder foto: geen foto bij deze POI]" (terecht). Het plaatje linksboven in de uitgeklapte melding was waarschijnlijk het
  WikiPoi-icoon. Oorzaak niet bewezen: het Java-deel vindt thumb.wikimedia.org niet, de WebView wel.
- **0.32.2-beta gebouwd (akkoord Peter 8 dec: F7a, F8a, F9a):** F7a foto's vooraf via het browsergedeelte
  (`onderweg/fotoBrowser.js`, native `fotosWissen`/`fotoBewaar`), Android-onderdeel vult alleen aan; F8a logboekregel met
  "(browser N, Android M)" en "adres: host"; F9a proefrit: start ± 500 m vóór een POI met foto (bijv. de kerk), scherm uit vóór
  de POI. Gecontroleerd in de cloud: 37 tests, oxlint (geen nieuwe meldingen), build, `javac` (android-all 14 + stubs),
  browserproef van `fotoAlsJpeg` (met CORS → JPEG; zonder CORS/404 → nette fout). **Niet** getest: APK-bouw en de echte
  Wikimedia-adressen (cloud geblokkeerd). Risico: geeft Wikimedia geen CORS, dan valt het terug op het Android-onderdeel
  (dan staat er "browser: laden mislukt (host)" in het logboek). Verwacht: "foto's vooraf: 2 van 2 (browser 2, Android 0)".
  Releasetekst `docs/release/0.32.2-beta.md` (bevat 0.32.0 en 0.32.1).
- **Proefrit 0.32.2-beta (Poco, 8 dec 11:54–11:58, start ± 500 m vóór de kerk, F9a): geslaagd.** "foto's vooraf: 2 van 2
  (browser 2, Android 0); adres: thumb.wikimedia.org" (binnen 1 s); 11:57:22 melding Hervormde kerk "[foto]" met het scherm
  uit; bel, muziek zachter, voorlezen goed; 253 posities, gat max. 1,3 s; accu 87 → 87%. Meldingenpaneel: fotootje links van
  de titel (HyperOS); vergrendelscherm compact zonder foto (HyperOS). Uitgeklapt: grote foto (Peter bevestigd).
  "fouten: 1" = Wikidata-timeout om 11:50 bij het klaarzetten (taal van het land), los van de foto. Akkoord Peter:
  **P1a** publiceren (Peter, Codespace), D1a documentatie, D2a tijdelijke tak `claude/wikipoi-0.32.2-beta` verwijderd.
  Releasepagina: https://github.com/berkelblik/WikiPoi/releases/tag/v0.31.2-beta
  Directe APK-download: https://github.com/berkelblik/WikiPoi/releases/download/v0.31.2-beta/WikiPoi-0.31.2-beta-release.apk
  (4,35 MB; SHA-256 van het certificaat op de releasepagina klopt met CLAUDE.md). Webversie: https://wikipoi.europoi.nl
- **0.30.0-beta** is gepubliceerd als Release (Peter, 3 dec): https://github.com/berkelblik/WikiPoi/releases/tag/v0.30.0-beta
- **0.30.1-beta** gebouwd (chat 3 dec, N1a/N1b/N2a–N2e/N4a, zie hieronder en CLAUDE.md "Meldingen per POI"):
  fietsbel als meldingsgeluid + melding per POI op de achtergrond. Peter bouwt de APK in de Codespace:
  `cd /workspaces/WikiPoi && git pull`, daarna het bouwcommando uit `CLAUDE.md` **zonder** het
  `npm version`-deel (APK-naam `WikiPoi-0.30.1-beta-release.apk`, versionCode 3001). Releasetekst:
  `docs/release/0.30.1-beta.md`.
- **Webversie**: https://wikipoi.europoi.nl (automatisch bijgewerkt bij een commit die `app/package.json` wijzigt).
- Gedaan in de chat van 2–3 december:
  - **0.27.1 Privacyverklaring** (P1a, P2b, P3a–P7a) — https://github.com/berkelblik/WikiPoi/commit/ce723ee , …/818c859
    `docs/PRIVACY.md` + `docs/PRIVACY.en.md`; Over → Privacy (app/web apart) + link.
  - **0.27.2 Installatie-instructie** (I1a–I8a) — https://github.com/berkelblik/WikiPoi/commit/3e11b90 , …/63c1d98
    `docs/INSTALLEREN.md` + `docs/INSTALL.en.md`; link "Hoe bijwerken?" in updatemelding en Instellingen.
  - **0.30.0-beta** (zie CLAUDE.md): B1c (Achtergrond-GPS blijft proefoptie), B2a ("Proefrit thuis
    (simulatie)"), B3a (logboek buiten Testen), B4b (eco-scherm meteen bij de start), B5a–B10a (README,
    releasetekst `docs/release/0.30.0-beta.md`, handleiding), kop/Over tonen "0.30.0 · bèta" (zonder dubbel
    "-beta"), en **A1–A4**: reparatie triggers op de achtergrond.
- **Proefrit Almen 3 dec (0.27.2, Achtergrond-GPS, Filemanager vooraan)**: 493 posities (gat max. 3,7 s), maar
  hartslag 5,1 min stil en de trigger van de Hervormde kerk kwam pas toen WikiPoi weer zichtbaar werd
  (14:55:03, 19 m). Oorzaak: Android bevriest timers en de render van React; de triggercontrole zat in een
  useEffect. Reparatie A1–A4 in 0.30.0-beta (zie CLAUDE.md "Achtergrond"); **in de cloud niet op een
  telefoon te testen**.

- **Proefrit 2, Almen 3 dec 16:02 (0.30.0-beta, Achtergrond-GPS, Filemanager vooraan): A1 werkt.** Kerk (16:06:12,
  100 m) en Canadezen-monument (16:07:15, 124 m) getriggerd met "[scherm verborgen]"; voorlezen volledig
  (spreek-einde). Hartslag nog steeds stil (3,8 min) — verwacht, geen probleem. **Fietsbel klonk niet**
  ("bel-tijd": HTML-audio speelt niet op de achtergrond; dankzij tijdgrens.js ging het voorlezen na 4 s door).
  Wijzerplaat niet te zien (andere app vooraan). Peter wil de wijzerplaat met Wikipedia-foto als popup zolang
  je in de cirkel bent (vooral bij kleine POI's).
- **Voorstel 0.30.1-beta (akkoord Peter 3 dec, V2a):**

  | Code | Besluit |
  |---|---|
  | **N1a** | Fietsbel op de achtergrond als **meldingsgeluid** (native, via Android), bijv. fietsbel in `res/raw` als geluid van een eigen meldingskanaal. |
  | **N2a** | **Melding per POI** zolang je in de cirkel bent: naam, "op 2 uur · 100 m", zo mogelijk de foto (groot icoon/plaatje — uitzoeken wat `@capacitor/local-notifications` kan); heads-up over andere apps; tik → WikiPoi met eco-scherm/wijzerplaat; weg bij het verlaten van de cirkel. Alles aangestuurd vanuit `controleerTriggers` (niet via timers/effecten, zie CLAUDE.md "Achtergrond"). |
  | **N3** | Echte zwevende popup over andere apps (SYSTEM_ALERT_WINDOW, eigen native code): **later**, alleen als N2 niet volstaat. |
  | **V2a** | 0.30.0-beta nu publiceren; N1/N2 worden 0.30.1-beta. |

  Bij N1/N2: privacyverklaring/handleiding bijwerken (meldingen), alle zes talen, proefrit door Peter.

- **Gebouwd in 0.30.1-beta (akkoord Peter 3 dec):** N1a (kanaal "POI in de buurt" met fietsbel), N1b (op de
  achtergrond één bel i.p.v. dubbel), N1c (meldingsvolume, in de handleiding), N2a (melding "🕑 naam — op 2 uur ·
  100 m", uitgeklapt het begin van de toelichting; bijgewerkt zonder opnieuw bellen), N2b (weg na straal + 25 m,
  bij Stop/nieuwe rit), N2c (tik → eco-scherm voor die POI), N2d-a (zonder foto: de plugin kan alleen plaatjes
  uit de app zelf tonen, geen foto van internet; foto in de melding later met eigen Android-code = **N2d-b**,
  Peter vindt een foto "best wel ondersteunend"), N2e (logboek `melding`, `bel-melding`, `melding-fout`), N4a
  (privacy NL+EN, handleiding, releasetekst; Over in de app niet gewijzigd: er gaat niets naar buiten).
  Klikproef web (simulatie, eigen POI): bel + voorlezen ongewijzigd, geen fouten. **Op de telefoon nog niet
  getest.**
- **0.30.2-beta: Z1a** (akkoord Peter 3 dec): accupercentage in het logboek (start, ±elke 10 min, samenvatting
  bij Stop), via `@capacitor/device`. Aanleiding: Peters vraag of Achtergrond-GPS de accu spaart. Antwoord: het
  scherm uit scheelt waarschijnlijk flink, de GPS blijft het meeste kosten; meten. Later eventueel **Z2** (GPS
  minder vaak, bijv. pas na 5 m) en **B1a**. Peter vroeg ook of standby (geen andere app) werkt: zou hetzelfde
  moeten zijn (WikiPoi niet zichtbaar), maar het eco-scherm houdt het scherm aan → zelf de aan/uit-knop drukken;
  nog niet apart beproefd. Peter installeerde 0.30.1-beta over 0.30.0-beta: ging goed, DeepL-sleutel bleef.
- **Startkeuze R1a–R6a (akkoord Peter 4 dec, bouwen ná de proefrit, 0.30.3-beta of 0.31.0-beta).** Aanleiding: bij
  de simulatie wordt het scherm na "Route starten" zwart (eco-scherm, `ECO_BIJ_START`); Peter dacht dat WikiPoi
  dan op de achtergrond draaide.

  | Code | Besluit |
  |---|---|
  | **R1a** | Na een tik op Route starten (nog niets gestart) een venster "Hoe wil je onderweg kijken?" met 4 knoppen + korte uitleg: **Scherm uit of andere app** (bel en melding; daarna aan/uit-knop drukken), **Eco-scherm** (zwart, wijzer en foto; 3× tikken = terug), **Kaart en lijst** (scherm blijft aan), **Terug** (niets gestart). |
  | **R2a** | Simulatie: zelfde vraag zonder de eerste knop (simulatie loopt op timers, stopt met het scherm uit). |
  | **R3a** | Echte rit: Achtergrond-GPS altijd aan (= B1a); knoppen kiezen alleen de weergave. Alleen als de proefrit goed is (bel, melding, accu); anders **R3b**: alleen de eerste knop zet Achtergrond-GPS aan. |
  | **R4a** | Vinkje Achtergrond-GPS onder Testen vervalt (R3a) of blijft als terugval (R3b). |
  | **R5b** | Geen "Onthoud mijn keuze" (eerst kijken of de vraag hindert). |
  | **R6a** | Handleiding hoofdstuk 5, zes talen, klikproef. Handleiding heeft al een alinea "Eco-scherm is niet hetzelfde als op de achtergrond" (4 dec). |

- **Proefrit Almen 4 dec (0.30.2-beta, Achtergrond-GPS):** twee logboeken. **09:38** = heenweg met het scherm uit
  (aan/uit-knop): kerk met bel + melding op het vergrendelscherm. **09:47** = terugweg met Spotify vooraan
  (Peter stuurde dit logboek later na). (Eerder stond hier ten onrechte dat 09:38 de terugweg was.) Op de
  achtergrond: kerk en Canadezen-monument getriggerd [scherm verborgen] en volledig voorgelezen,
  maar `melding-fout geen antwoord binnen 2 s` + direct `melding weggeveegd`; melding pas om 09:44:37 (WikiPoi
  weer zichtbaar). Oorzaak: plugin vraagt bij `isExactNotification` (standaard true) op Android 14+ eerst het
  scherm "Wekkers en herinneringen" → hangt op de achtergrond; plus mijn fout (te vroeg "weggeveegd"). Spotify
  werd niet zachter (geen audio focus/ducking). Accu 92 → 92% in 6 min (Peter: 93 → 90% totaal).
  Peter: meldingen moeten de aandacht niet van de weg halen → **M5a**.
- **0.30.3-beta (akkoord Peter 4 dec):** **M1a** `isExactNotification: false`; **M2a** "getoond" pas na plaatsen;
  **M3a** opnieuw proefrit; **M5a** kanaal `wikipoi-poi-2` belang 3 (bel, statusbalk, vergrendelscherm, geen
  pop-up), oud kanaal verwijderd. Later: **M4** muziek zachter tijdens voorlezen (eigen native code, samen met
  N2d-b); **M6** keuze "alleen geluid / met pop-up" in Instellingen (nu niet).
- **Proefrit Almen 4 dec middag (0.30.3-beta, logboek 14:16–15:07, 51 min, scherm verborgen, deels Spotify):**
  GPS foutloos (3149 posities, gat max. 2,7 s, 0 weggegooid); accu 72 → 65% in 50 min (±8%/uur); meldingen
  meteen geplaatst (M1a/M2a werken), geen `melding-fout`; triggers + voorlezen op de achtergrond goed, ook met
  Spotify. **Problemen:** (1) ± 10 bellen bij 2 POI's (kerk + monument): `toonMelding` bij elke zichtbare
  verandering (10 m) → plugin `LocalNotificationManager.schedule()` doet `dismissVisibleNotification(id)` +
  opnieuw bouwen → belt opnieuw; (2) melding bleef staan na "weg (cirkel uit)": `LocalNotifications.cancel()`
  haalt alleen geplande meldingen weg (storage), niet een getoonde; (3) Staringkoepel (eigen POI, mp3-link,
  429 m van de route, trigger via routepunt op 441 m, klopt): aankondiging goed, daarna `mp3-fout` kopie én
  link "begon niet binnen 7 s" → terugval voorlezen (23 tekens). HTML-audio speelt niet in een verborgen
  WebView (zelfde oorzaak als de fietsbel). Met WikiPoi zichtbaar (14:48, handmatig) speelde de kopie volledig.
- **0.30.4-beta (akkoord Peter 4 dec):** **M7a** melding niet meer bijwerken (tekst = moment van de trigger,
  één bel per POI; `werkMeldingBij` en `bijwerken` in `bijPositie` vervallen); **M8a** `haalWeg` via
  `removeDeliveredNotificationsById({ ids })` (plugin 8.3.0+). M7b (stil bijwerken via eigen native code)
  niet gekozen. Handleiding: FAQ "De mp3 van mijn eigen POI speelt niet met het scherm uit".
- **0.30.5-beta (akkoord Peter 4 dec): W2a** webversie in één bundel (`codeSplitting: false`). Peter hoorde in
  de webversie (Chromebook, simulatie) wel de bel maar geen aankondiging/toelichting; logboek (2 dec, 0.26.0, zelfde
  beeld): `spreek-fout … Failed to fetch dynamically imported module …/assets/web-….js`. Oorzaak: de webdelen van de
  Capacitor-plugins (7 losse `web-*.js`: TTS, Geolocation, Device, KeepAwake, Share, Filesystem, LocalNotifications)
  werden pas bij het eerste gebruik opgehaald; een tabblad van vóór een nieuwe versie vindt ze niet meer. Na opnieuw
  laden werkte het. **W2b** (melding "herlaad de pagina") vervallen: met één bundel kan deze fout niet meer optreden.
  W1a (tijdslimiet op voorlezen) niet nodig. De ± 30 "herhaal"-regels in dat logboek: Peter tikte zelf meermaals.
- **0.30.6-beta (akkoord Peter 4 dec): S1b** `ECO_BIJ_START = false` (Onderweg.jsx): het eco-scherm gaat niet
  meer vanzelf open bij Route/Simulatie starten (Peter, webversie: "onverklaarbaar zwart scherm"; knop
  Eco-scherm blijft). S1a (alleen bij simulatie) niet gekozen. Handleiding hoofdstuk 5 aangepast. R1a–R6a
  (startkeuze) blijft gepland; daar wordt "Eco-scherm" een van de keuzes.
- **Volgende: 0.30.7-beta = M9a + M4** (voorstel, nog geen akkoord op de uitvoering): eigen kleine native
  Capacitor-plugin (Kotlin, `MediaPlayer`) voor mp3's van eigen POI's (bewaarde kopie, anders link), zodat ze
  ook met het scherm uit spelen, met **audio focus** (`AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK`) zodat Spotify
  zachter gaat tijdens voorlezen en mp3 (M4). M9b (plugin van derden) niet aangeraden. **Peter (4 dec): alleen voor Achtergrond-GPS met WikiPoi niet zichtbaar; eco-scherm en WikiPoi zichtbaar blijven ongewijzigd** (dus HTML-audio daar laten, net als bij de meldingen). Daarna R1a–R6a als
  0.31.0-beta. Proefrit 0.30.4: één bel per POI? melding weg na de cirkel? (mp3 op de achtergrond nog niet.)
- **EuroPoi vergeleken (4 dec, op vraag van Peter):** `src/audioEngine.js` + `src/hooks/useTrigger.js`. Volgorde
  per POI: bel (AudioContext) → 1,8 s → aankondiging (TTS) → 0,4 s → bel → 1,8 s → toelichting: mp3-link
  (online, `fixDrop`) → `audioBulk` → `audioData` (inline) → ElevenLabs → TTS; 7 s starttijd. Meerdere POI's:
  dichtstbij eerst, rest zonder vragen in een wachtrij (geen controle of je nog in de cirkel bent). Speelt mp3
  ook via HTML-audio en heeft geen achtergrond-GPS-plugin (alleen in `capacitor.config.js`) → biedt geen
  oplossing voor M9. Overnemen: E1 inline audio (nee, WikiPoi bewaart al een kopie), E2 ElevenLabs (= L1,
  later, pas zinvol na M9a), E3 wachtrij zonder vragen (nee, bewust O1–O7).
- **Proefrit 0.30.1/0.30.2-beta (Peter):** ook: accu bij start/einde (staat nu in het logboek), een stuk met alleen
  het scherm uit (aan/uit-knop) en een stuk met een andere app vooraan. Achtergrond-GPS aan, Route starten, dan een andere app vooraan / scherm uit.
  Letten op: klinkt de bel (meldingsvolume aan, geen Niet storen)? Verschijnt de melding bovenin over de andere
  app, met klokje, naam, "op x uur · y m"? Werkt de afstand bij? Verdwijnt hij na de cirkel? Tik → eco-scherm
  met foto? Na afloop het logboek delen (regels `melding`, `bel-melding`, `melding-fout`). Bij de eerste start:
  Android kan om toestemming voor meldingen vragen.

- **Proefrit Almen 5 dec (0.30.6-beta, Achtergrond-GPS, 09:45–10:37, 12,9 km, scherm verborgen):** één bel per POI
  (kerk, monument, Staringkoepel) ✔; melding weg na de cirkel (monument) of na tikken ✔; meldingen zonder
  `melding-fout` ✔; kaart zichtbaar na de start (S1b) ✔; GPS 3213 posities, gat max. 1,6 s ✔; accu 89 → 82% in 52 min
  (±8%/uur, zelfde als 4 dec). ✘ Staringkoepel-mp3 op de achtergrond: kopie en link "begon niet binnen 7 s" →
  voorgelezen. Na tikken (WikiPoi zichtbaar) speelde de kopie volledig, óók nadat het scherm weer uitging: een
  lopende HTML-mp3 gaat door, alleen *starten* op de achtergrond lukt niet. Klein: een simulatie (4 dec 21:50)
  had de track van de laatste echte rit overschreven (→ S3a). Peters bevindingen per testpunt ontbraken in het
  bericht ("…"); beoordeeld op logboek, GPX en twee schermafdrukken.
- **0.30.7-beta (akkoord Peter 5 dec: P1a, M9a, M9-j, M4a, M10a, M11a, S3a), gebouwd 5 dec:**

  | Code | Besluit |
  |---|---|
  | **P1a** | 0.30.6-beta publiceren als Release (Peter, Codespace), vóór 0.30.7. |
  | **M9a** | Eigen Android-onderdeel WikiPoiAudio (MediaPlayer): mp3 eigen POI op de achtergrond (kopie, anders link), alleen Achtergrond-GPS + WikiPoi niet zichtbaar; 7 s en terugval blijven. |
  | **M9-j** | In Java (geen Kotlin-instellingen in Gradle). |
  | **M4a** | Muziek zachter (audio focus MAY_DUCK) van de bel tot het einde van de wachtrij; alleen op de achtergrond. M4b (pauzeren) en M4c (ook zichtbaar) niet gekozen. |
  | **M10a** | Logboek `… [android]`, `muziek zachter` / `zachter geweigerd` / `weer normaal`. |
  | **M11a** | Handleiding (hoofdstuk 5 + 2 vragen), releasetekst `docs/release/0.30.7-beta.md`; privacy ongewijzigd. |
  | **S3a** | Simulatie bewaart geen track (`track.begin(bron, { bewaren: false })`). |

  Techniek: zie CLAUDE.md "Eigen Android-onderdeel WikiPoiAudio". Gecontroleerd in de cloud: 35 tests, oxlint
  (geen nieuwe meldingen), webbuild (één bundel), `javac` van de Java-code tegen android-all 16 (Maven Central)
  met stubs van de Capacitor-klassen (alleen de verouderde-API-melding voor Android 7), klikproef web
  (simulatie, eigen POI met mp3-link via `context.route`: bel, aankondiging, mp3-start/einde link zonder
  `[android]`, geen `muziek`-regels, geen fouten, geen track in de opslag). **Niet** getest: de echte APK-bouw
  (dl.google.com geblokkeerd in de cloud) en het onderdeel op de telefoon. Als de bouw in de Codespace faalt:
  foutmelding naar de volgende chat.
- **Proefrit Almen 5 dec middag (0.30.7-beta, Achtergrond-GPS, scherm uit, Spotify aan; regen):** rit 14:27–14:38:
  kerk, monument en test-POI "POIClaude" (eigen CSV, zonder mp3/tekst) elk één `bel-melding`, melding weg na de
  cirkel, `muziek zachter` bij de trigger en `muziek weer normaal` na het voorlezen. **Peter: Spotify hoorbaar
  zachter en daarna weer harder — M4a werkt**; bel en melding goed. 0 fouten. Accu 69 → 68% in 11 min. Rit
  14:58–15:07: per ongeluk een ander Almen.gpx (kerk/monument ± 900 m van die route, als "zelf gekozen" met grote
  cirkel meteen bij de start, keuzevenster → Later beluisteren); de "850 m" die Peter in de lijst zag was de
  afstand tot die route, geen GPS-fout (GPX: grootste stap 7 m). **Nog open:** M9a (mp3 met het scherm uit; tip:
  POIClaude met de Staringkoepel-link in de kolom mp3) en S3a (simulatie).
- **0.30.7-beta gepubliceerd** (Peter, 5 dec 15:28): https://github.com/berkelblik/WikiPoi/releases/tag/v0.30.7-beta ,
  APK https://github.com/berkelblik/WikiPoi/releases/download/v0.30.7-beta/WikiPoi-0.30.7-beta-release.apk .
  **Updatemelding getest: werkt** (tweede telefoon met 0.30.6 kreeg de melding, ook bovenaan in de app).
- **Proefrit 0.30.7-beta (Peter):** Achtergrond-GPS aan, Spotify (of andere muziek) aan, Route starten, scherm uit.
  Langs kerk/monument (voorlezen) en de Staringkoepel (mp3). Letten op: gaat de muziek zachter tijdens bel +
  voorlezen en daarna weer normaal? Speelt de Staringkoepel-mp3 met het scherm uit? Logboek: `mp3-start kopie …
  [android]`, `mp3-einde kopie`, `muziek zachter`, `muziek weer normaal`. Daarna Proefrit thuis: "Track laatste rit"
  moet de echte rit blijven. **Updatemelding:** 0.30.6-beta is gepubliceerd (5 dec, APK 4,6 MB); beide telefoons
  hebben 0.30.6 (geen toestel meer met 0.30.0). Na publicatie van 0.30.7-beta controleren of de updatemelding
  op een telefoon met 0.30.6 verschijnt (de updatecontrole telt pre-releases mee).

- **0.31.0-beta (akkoord Peter 5 dec: R3a, R4a, R1b, R2a, R5b, R6a, R7a, R8a, R9a, R10a), gebouwd 5 dec:**

  | Code | Besluit |
  |---|---|
  | **R3a/R4a** | Echte rit in de Android-app: Achtergrond-GPS altijd aan; vinkje onder Testen weg. Peter: "werkt Achtergrond-GPS, dan hindert het het eco-scherm niet" — klopt (zichtbaar: zelfde werking, HTML-audio). |
  | **R1b** | Venster na Route starten: Kaart en lijst · Eco-scherm · Terug, met één zin "Je mag ook gewoon het scherm uitzetten …" (R1a met 4 knoppen niet gekozen: met R3a deed "Scherm uit" hetzelfde als Kaart en lijst). |
  | **R2a** | Simulatie/webversie: zelfde venster, zin "Houd het scherm aan …". |
  | **R5b** | Geen "Onthoud mijn keuze". |
  | **R6a** | Handleiding hoofdstuk 5 + FAQ, 6 talen, klikproef 360 px (nl, fr): geen fouten, geen afgekapte tekst. |
  | **R7a** | Achtergrond-GPS mislukt (fout vóór de eerste positie) → gewone GPS neemt over + melding "Met het scherm uit werkt WikiPoi nu niet; houd het scherm aan." |
  | **R8a** | Privacy NL+EN en Over → Privacy: locatie ook met het scherm uit, blijft op de telefoon. |
  | **R9a** | Releasetekst `docs/release/0.31.0-beta.md`; README had geen "proefoptie"-tekst. |
  | **R10a** | Proefrit door Peter, ook één rit op de Motorola G56 (Android 15). |

  Gecontroleerd: 35 tests, oxlint, webbuild, klikproef. Niet in de cloud: APK en de terugval R7a (alleen op een
  telefoon te zien, bijv. door locatietoestemming op "Alleen deze keer"/weigeren te zetten).
- **Proefrit 0.31.0-beta (Peter):** Route starten → venster; Kaart en lijst, dan scherm uit: bel, melding, muziek
  zachter; logboek `bron actief: achtergrond`. Eco-scherm-knop in het venster. Terug: niets gestart. Simulatie:
  venster met "Houd het scherm aan". Motorola: zelfde rit. Ook nog: mp3 van een eigen POI met het scherm uit
  (POIClaude met de Staringkoepel-link in de kolom mp3) en "Track laatste rit" na een simulatie.
- **Proefrit Almen 6 dec (0.31.0-beta, Poco, 12:47–13:01, logboek + GPX):** venster "Hoe wil je onderweg kijken?"
  goed (tekst achtergrond-uitleg, knoppen passen). **Met het scherm uit kwamen geen posities binnen** (per minuut 0
  bij "verborgen"; alleen posities met het scherm aan); kerk en monument pas getriggerd toen Peter het scherm aanzette;
  bij de 3e POI niets. **Oorzaak (analyse):** `scherm verborgen` 12:47:58 vóór `bron actief: achtergrond` 12:47:59:
  Peter zette het scherm direct na "Kaart en lijst" uit. De plugin (`BackgroundGeolocationService.addWatcher`) roept
  dan `startForeground` aan terwijl de app op de achtergrond is → Android 12+ weigert (exceptie wordt door de plugin
  stil afgevangen, "Failed to foreground service") → geen voorgrondservice → geen posities met het scherm uit. Scherm
  weer aan zet de service niet alsnog in de voorgrond. Bij eerdere ritten bleef het scherm langer aan.
  Bevestigd door Peter (6 dec): ja, direct na "Kaart en lijst" op de aan/uit-knop gedrukt. Vaste melding: antwoord
  nog niet ingevuld (sjabloon meegestuurd) — bij de proefrit 0.31.1 nog even navragen.
  Tijdelijk: scherm pas uit als de positie op de kaart staat. Kleine tekstopmerking: "Kaart en lijst — Het scherm
  blijft aan" botst met "je mag het scherm uitzetten".
- **0.31.1-beta gebouwd (chat 6 dec, akkoord Peter):** zie CLAUDE.md "Herstart achtergrond-GPS". Gecontroleerd: 36
  tests (nieuw `test-gpsHerstart.js`), oxlint, webbuild; handleiding hoofdstuk 5 (stap 5 "Klaar") + FAQ; releasetekst
  `docs/release/0.31.1-beta.md`. Niet in de cloud: APK en de herstart zelf (alleen op een telefoon te zien).
  Beslissing in de code: bij de herstart eerst de nieuwe watcher, dan de oude weg (geen gat, de voorgrondservice blijft).
  In het logboek na te kijken: `info achtergrond-GPS gestart met het scherm uit` en daarna bij scherm aan
  `info achtergrond-GPS opnieuw gestart (scherm aan)`; posities met "verborgen" moeten daarna binnenkomen.
- **K1a–K4a erbij in 0.31.1-beta (Peter 6 dec: "gelijk meenemen"; zorg: andere gebruikers niet op het
  verkeerde been zetten):** K1a gele/groene balk bovenaan (ook boven het eco-scherm), K2a korte trilling bij
  "Klaar" (`@capacitor/haptics`; **Codespace: na `git pull` eerst `npm ci`**), K3a startvenster "Zodra er "Klaar"
  staat …", K4a "GPS opnieuw gestart — je kunt het scherm nu uitzetten." K2b (belletje) niet gekozen: verwarrend
  met de fietsbel. Klikproef balk 360 px in 6 talen: past. Uitgelegd aan Peter: G1a is een reparatie achteraf;
  G3a/K1a–K3a voorkomen het probleem.
- **0.31.1-beta vastgelegd en gepusht** (6fdaafb, 49c73bc); Peter bouwde de APK (versionCode 3101) en testte droog:
  groene balk goed; trilling maar één keer licht gevoeld; het startvenster (gele rand) + de balk was dubbel.
- **0.31.2-beta gebouwd (V1a–V5a, T2a, akkoord Peter 6 dec):** Route starten start meteen (venster weg, geen Terug);
  groene balk "Klaar: je kunt het scherm nu uitzetten of een andere app openen." + knop Eco-scherm + ×; gele balk
  "GPS wordt gestart" blijft; simulatie/web: gele balk "Houd het scherm aan …" + Eco-knop; twee trillingen van 0,4 s.
  Klikproef (simulatie, 360 px): geen venster, balk met Eco-knop, knop opent eco-scherm, balk weg. Groene balk
  in 6 talen nagebouwd op 360 px: past. Releasetekst `docs/release/0.31.2-beta.md` (bevat ook 0.31.1).
- **Voorstel 0.31.1-beta (akkoord Peter 6 dec):**

  | Code | Wijziging |
  |---|---|
  | **G1a** | Startte de achtergrond-GPS met het scherm uit (`document.visibilityState === 'hidden'` bij addWatcher), dan bij de eerstvolgende `visibilitychange` → zichtbaar de watcher opnieuw starten (removeWatcher + addWatcher, nu met de app zichtbaar → `startForeground` lukt). Via de gebeurtenis, niet via een timer. |
  | **G2a** | Logboek: `info achtergrond-GPS gestart met het scherm aan/uit` en `info achtergrond-GPS opnieuw gestart (scherm aan)`. |
  | **G3a** | In stap 8 tijdens het starten "GPS wordt gestart — even het scherm aan laten"; na de eerste positie "Klaar: je kunt het scherm nu uitzetten." (6 talen; alleen bij bron achtergrond). |
  | **T1a** | `start.kaartUitleg`: "Het scherm gaat niet vanzelf uit." (6 talen). |

  Daarna proefrit 0.31.1 (scherm direct uit na de start → bij scherm aan herstart, daarna werkt het; en scherm pas uit na
  "Klaar") en de overige testpunten van 0.31.0 (Eco, Terug, simulatie, Motorola, mp3, track na simulatie).

### Eerstvolgende stappen (in deze volgorde)

1. ✔ APK 0.30.0-beta gebouwd en geïnstalleerd (Peter, 3 dec).
2. ✔ Proefrit (zie hierboven: triggers en voorlezen werken op de achtergrond; bel niet → N1). Oorspronkelijke opzet: Achtergrond-GPS aan (Testen), Route starten, vaste melding controleren, dan
   Filemanager/Spotify vooraan en scherm uit. Na afloop: GPX, "Track laatste rit …", "Filter laatste rit …",
   logboek. Beoordelen: triggers met "[scherm verborgen]", bel-einde/bel-tijd, spreek-einde, hartslag-gat.
   Testinstructie staat in de chat van 3 dec (samengevat in deze stap). Poco: batterijbesparing "Geen
   beperkingen"; let ook op muziek + voorlezen (dempt of pauzeert Spotify?).
3. ✔ **0.30.1-beta: N1a + N2a** en **0.30.2-beta: Z1a** gebouwd (3 dec). **Nu: APK 0.30.2-beta bouwen en proefrit (Peter)**;
   daarna **R1a–R6a** (startkeuze) bouwen, met R3a of R3b afhankelijk van de proefrit.
   ✔ Proefrit 4 dec gedaan → **0.30.3-beta** (M1a/M2a/M5a) gebouwd; ✔ proefrit 0.30.3 (4 dec middag) →
   **0.30.4-beta** (M7a/M8a) gebouwd; ✔ **0.30.5-beta** (W2a, web) en **0.30.6-beta** (S1b, geen eco bij de start) gebouwd; ✔ proefrit 0.30.6 (5 dec, goed); ✔ **0.30.7-beta** (M9a/M4a/S3a) gebouwd; **nu: 0.30.6-beta publiceren (P1a), APK 0.30.7-beta bouwen + proefrit**, dan R1a–R6a. Daarna
   beslissen over B1a (Achtergrond-GPS als gewone keuze, standaard aan) en N2d-b (foto in de melding).
4. ✔ **0.30.0-beta gepubliceerd** (3 dec). 0.30.6-beta (bevat ook 0.30.1–0.30.5) publiceren na een geslaagde proefrit:
   `gh release create v0.30.6-beta app/android/app/build/outputs/apk/release/WikiPoi-0.30.6-beta-release.apk
   --prerelease --title "WikiPoi 0.30.6-beta" --notes-file docs/release/0.30.6-beta.md`; daarna op een telefoon
   met 0.30.0-beta controleren of de updatemelding verschijnt. Derde offline kopie van `wikipoi-release.jks`
   (Peter, nog open?).
5. Peter wil de APK-grootte doorgeven (`ls -lh`): klopt "minstens 100 MB" in INSTALLEREN.md?
6. Nog open (ongewijzigd): **testrit 0.23.1** (Cammock/Twentekanaal), daarna beslissen over **W1/E1**.

Links voor Peter (bij elke update volledig geven): commits zoals hierboven; Release
https://github.com/berkelblik/WikiPoi/releases/tag/v0.30.0-beta en de directe APK
https://github.com/berkelblik/WikiPoi/releases/download/v0.30.0-beta/WikiPoi-0.30.0-beta-release.apk ;
na publicatie van 0.30.6-beta: …/releases/tag/v0.30.6-beta en …/releases/download/v0.30.6-beta/WikiPoi-0.30.6-beta-release.apk ;
webversie https://wikipoi.europoi.nl .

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

### Besluiten taalrollen (gebouwd in 0.24.x; L1 nog open)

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
| 0.26.0 | ✔ Eigen icoon en splash (P1b) |
| 0.26.1 | ✔ D6a/D7a: DeepL aan/uit, stand in het logboek; icoon in de kop |
| 0.27.0 | ✔ Handleiding `docs/HANDLEIDING.md` (H1a–H7a) |
| 0.27.1 | ✔ Privacyverklaring (P1a, P2b, P3a–P7a) |
| 0.27.2 | ✔ Installatie-instructie (I1a–I8a) |
| 0.30.0-beta | ✔ gepubliceerd (B1c, B2a, B3a, B4b, B5a–B10a, A1–A4); proefrit 2: triggers op de achtergrond werken |
| 0.30.1-beta | ✔ gebouwd: N1a/N1b (bel als meldingsgeluid), N2a–N2e (melding per POI), N4a; **proefrit Peter nog te doen** |
| 0.30.2-beta | ✔ gebouwd: Z1a (accupercentage in het logboek); proefrit 4 dec |
| 0.30.3-beta | ✔ gebouwd: M1a/M2a (melding hing), M5a (geen pop-up); releasetekst `docs/release/0.30.3-beta.md` (incl. 0.30.1/0.30.2) |
| 0.30.4-beta | ✔ gebouwd: M7a (één bel per POI, melding niet bijwerken), M8a (melding echt weg); releasetekst `docs/release/0.30.4-beta.md` (incl. 0.30.1–0.30.3) |
| 0.30.5-beta | ✔ gebouwd: W2a webversie in één bundel (voorlezen faalde na een update) |
| 0.30.6-beta | ✔ gebouwd: S1b eco-scherm niet meer vanzelf bij de start |
| 0.30.6-beta | ✔ proefrit 5 dec goed; publiceren (P1a) |
| 0.30.7-beta | ✔ gebouwd: M9a/M9-j/M4a/M10a/M11a (eigen Android-onderdeel: mp3 op de achtergrond, muziek zachter), S3a; **proefrit Peter nog te doen** |
| 0.31.0-beta | ✔ gebouwd: R1b/R2a/R3a/R4a/R5b/R6a/R7a/R8a/R9a: startkeuze + Achtergrond-GPS altijd aan; **proefrit nog te doen** (R10a) |
| 0.31.2-beta | ✔ testrit geslaagd, **gepubliceerd 7 dec** (bevat 0.31.0 en 0.31.1) |
| 0.32.0-beta | ✔ gebouwd: N2d-b F1a–F6a (foto in de melding); proefrit 7 dec: nog geen foto |
| 0.32.1-beta | ✔ gebouwd: foto's vooraf na de samenvattingen; proefrit 8 dec: "0 van 2" (Unable to resolve host) |
| 0.32.2-beta | ✔ F7a foto's via het browsergedeelte, F8a logboek; proefrit 8 dec geslaagd (foto in de melding); **gepubliceerd 8 dec** |
| 0.33.0-beta | **bouwen: ElevenLabs (E1a–E10a, akkoord 8 dec)** |
| daarna | voorstel nodig: Z2 (GPS zuiniger?), W1/E1 |
| later | N3: zwevende popup (alleen als N2 niet volstaat) |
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
- Tests: 35 bestanden (12 in `src/`, 23 in `app/src/`), alle "geslaagd".

## 6. Startbericht voor de nieuwe chat (voorstel)

> We gaan verder met WikiPoi (repo berkelblik/WikiPoi), stand 0.35.1-beta (gepubliceerd 18 dec). Lees CLAUDE.md
> en OVERDRACHT.md.
