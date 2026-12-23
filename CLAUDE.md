# CLAUDE.md — WikiPoi

Werkinstructies voor Claude Code in deze repository. Lees dit bestand bij elke start helemaal.
Stand: 23 december 2026, versie **0.39.1-beta** gepubliceerd 23 dec, kaartproef geslaagd, echte rit nog te doen (OK1a–OK4a: kaart volgens het OSM-beleid; SAT blijft; https://github.com/berkelblik/WikiPoi/releases/tag/v0.39.1-beta); 0.39.0-beta gebouwd 23 dec, niet apart gepubliceerd, zit in 0.39.1-beta (SI1a, SI2a, BE1a, DO1a, KA1a: Testen heet Simulatie, "bèta" volgt de versie); **0.38.1-beta** gepubliceerd 23 dec, proef geslaagd (GV1a–GV3a: Soort stem man/vrouw in elke taal; https://github.com/berkelblik/WikiPoi/releases/tag/v0.38.1-beta); 0.38.0-beta gebouwd 23 dec (ST1a/ST2a: stem per taal kiezen in Instellingen), proef deels geslaagd; **0.37.1-beta** gepubliceerd 23 dec, proef geslaagd (PT1a: leesteken na een markering niet meer uitgesproken); **0.37.0-beta** gepubliceerd 18 dec, proef geslaagd 22 dec (https://github.com/berkelblik/WikiPoi/releases/tag/v0.37.0-beta; eigen POI's: tekst met de stem van kolom `lang` (LV1a) en markering `[{fr}term]` in desc (MK1c, MK2a–MK6a)); 0.36.0-beta gebouwd 18 dec, niet apart gepubliceerd (zit in 0.37.0-beta) (kolom `namelang`: NW1a–NW4a; EuroPoi v1.9.17 gebruikt hem); handleiding U1 (uitspraak buitenlandse namen, tip landinstelling Spreadsheets); 0.35.1-beta gepubliceerd 18 dec (taalcodes in de kolom lang volgens de afspraak met EuroPoi: LC1a–LC5a); 0.35.0-beta gepubliceerd 18 dec (CSV-export voor EuroPoi: X4a–X9b; proef geslaagd); 0.34.1-beta gepubliceerd 18 dec (scherm aan tijdens het zoeken, mislukte DeepL-vertaling opnieuw; proef geslaagd); 0.34.0-beta gepubliceerd 17 dec (routes langer dan 150 km in stukken van ± 25 km zoeken; Arnhem–Praag gaf niets); 0.33.3-beta gepubliceerd (mp3 en ElevenLabs-stem met het scherm uit: adres https://localhost herkend; proefrit 9 dec geslaagd); 0.33.2-beta gepubliceerd 8 dec (ElevenLabs-logboek: stem voor N van M na de samenvattingen, laatste uitslag bewaard; 0.33.1-beta ElevenLabs: letterlijke melding, 'abonnement', proefzin, standaardstem George, stap 6 bij eigen POI's; 0.33.0-beta voorlezen met ElevenLabs, E1a–E10a; 0.32.2-beta gepubliceerd: foto's vooraf via het browsergedeelte + logboek met weg en adres; 0.32.1-beta: foto's vooraf pas na de samenvattingen; 0.32.0-beta: foto in de melding per POI via eigen Android-onderdeel WikiPoiMelding; 0.31.2-beta: testrit geslaagd, gepubliceerd als Release 7 dec; Route starten zonder startvenster, GPS-balk met Eco-knop en trilling; achtergrond-GPS opnieuw starten als hij met het scherm uit begon; Achtergrond-GPS altijd aan met terugval; mp3 eigen POI en muziek zachter op de achtergrond via eigen Android-onderdeel; simulatie bewaart geen track; eco-scherm niet meer vanzelf bij de start; webversie in één bundel; één bel per POI, melding echt weg; melding zonder pop-up, reparatie meldingen op de achtergrond; accupercentage in het logboek; fietsbel en melding per POI op de achtergrond; 0.30.0-beta = eerste bèta-Release; installatie-instructie; privacyverklaring; handleiding; eigen icoon en splash, DeepL aan/uit; bediening nl/en/de/fr/es/it; Voorleestaal 1/2 in Instellingen;
aankondigingen in de telefoontaal; naam in de taal van het land, categoriewoord; webversie; landtaal per POI; vertalen met DeepL;
foutmeldingen in gewone taal + Api-User-Agent).

## Wat is WikiPoi

- Android-app (React + Vite + Capacitor) die bezienswaardigheden (POI's) langs een GPX-fiets-/wandelroute
  vindt via Wikidata/Wikipedia (OpenStreetMap optioneel), **eigen POI's uit een CSV** opneemt (met mp3,
  offline bewaard) en ze onderweg voorleest (stap 8 "Onderweg", eco-scherm, keuzevenster, track/GPX).
  Export naar EuroPoi-CSV blijft als neventaak bestaan.
- Spin-off van **EuroPoi** (`berkelblik/EuroPoi`); einddoel: zelfstandige app.
- Eigenaar: Peter Drukker (GitHub `berkelblik`). Licentie **GPL-3.0-only**; uitzondering
  `app/src/onderweg/fietsbel.mp3` (Pixabay Content License).
- Distributie: **APK via GitHub Releases** (geen Google Play). **Nooit APK's in de repo.**
  Eerste Release: **0.30.0-beta** (pre-release, tag `v0.30.0-beta`, releasetekst NL+EN in
  `docs/release/<versie>.md`). Peter publiceert vanuit de Codespace na het bouwen:
  `gh release create v<versie> app/android/app/build/outputs/apk/release/WikiPoi-<versie>-release.apk
  --prerelease --title "WikiPoi <versie>" --notes-file docs/release/<versie>.md` (terugval: met de hand op github.com).
  Bèta-versies: `x.y.z-beta` (versionCode uit x.y.z; een volgende bèta krijgt dus een hogere patch, bijv. 0.30.1-beta).
- **Webversie** (0.24.4): https://wikipoi.europoi.nl (GitHub Pages; tussentijds
  https://berkelblik.github.io/WikiPoi/). `.github/workflows/web.yml` draait bij elke wijziging van
  `app/package.json` (dus de commit "Versie x.y.z") of met de hand ("Run workflow"): netwerkloze tests →
  `npm run build` → publiceren. DNS: CNAME `wikipoi` → `berkelblik.github.io.` bij Mijndomein (Peter);
  Settings → Pages → Source "GitHub Actions" + Custom domain (Peter). `vite.config.js` `base: './'`
  (werkt op beide adressen en in de app). **Eén bundel** (0.30.5-beta, W2a: `codeSplitting: false`
  in `vite.config.js`): de webdelen van de Capacitor-plugins (TextToSpeech, Geolocation, Device, …) werden
  anders pas bij het eerste gebruik opgehaald; een tabblad van vóór een nieuwe versie vond dat bestand dan
  niet meer → "Failed to fetch dynamically imported module", wel bel, geen voorlezen. Niet terugzetten. `app/src/platform.js` (`isWeb`): geen updatecontrole, logboek
  als download, scherm aan via Wake Lock tijdens een rit, " · web" achter de versie, regel in Over.
  PWA: `public/manifest.webmanifest` + `icon-*.png` (uit `resources/icoon.svg`); **bewust geen service
  worker** (altijd de nieuwste versie, geen Ctrl+Shift+R zoals bij EuroPoi).
- applicationId `nl.berkelblik.wikipoi`. Testtoestellen: Poco M7 Pro (Android 16), Motorola G56 (Android 15). Sinds 7 dec test Peter
  alleen op de Poco; de Motorola doet weer mee als dat nodig is (Peter beslist; zo nodig voorstellen).

## Werkwijze (vaste afspraken)

1. **Nederlands** in alle communicatie met Peter. Commentaar in de code: Nederlands.
2. **Eerst een voorstel met genummerde keuzes** (tabel: code, wijziging, advies), pas na akkoord bouwen.
   Peter antwoordt vaak met "akkoord" of met de codes (bijv. "G1a, G2a").
3. Kleine, afgeronde stappen; per stap een eigen versie (patch of minor).
4. Na het bouwen: alle tests, `oxlint`, build, APK en controles (zie onder); daarna pas vastleggen.
5. **Vastleggen en pushen alleen na akkoord van Peter.** Twee commits per versie:
   `"<omschrijving> (x.y.z)"` met `app/src` (en evt. andere gewijzigde bestanden), daarna
   `"Versie x.y.z"` met `app/package.json` en `app/package-lock.json`.
6. Proefritten op de telefoon doet Peter. Vraag na een rit om: het GPX-bestand, de regels
   "Track laatste rit …" en "Filter laatste rit …", en het logboek ("Logboek delen").
7. Controleer eerst welke versie op de telefoon staat voordat je een test beoordeelt.
8. Peter is geen ontwikkelaar: leg kort en concreet uit, zonder jargon waar het kan.

## Geheimen — strikt

- Release-sleutel: `~/wikipoi-release.jks` (PKCS12, alias `wikipoi`), gegevens in
  `app/android/keystore.properties` (chmod 600). Beide staan in `.gitignore`.
- **Nooit** de inhoud van `keystore.properties` tonen, loggen, kopiëren of vastleggen. Nooit om het
  wachtwoord vragen in de chat. Opnieuw aanmaken: Peter voert zelf uit (met `read -rs`):
  `cd app/android && IFS= read -rs -p "Wachtwoord: " PW && echo && keytool -list -keystore ~/wikipoi-release.jks -storepass "$PW" 2>&1 | grep -c PrivateKeyEntry && printf 'storeFile=/home/codespace/wikipoi-release.jks\nstorePassword=%s\nkeyAlias=wikipoi\nkeyPassword=%s\n' "$PW" "$PW" > keystore.properties && unset PW && chmod 600 keystore.properties`
- Controle sleutel: md5 `.jks` = `bf45e7909fdb0f6f411f28ac01a29bd6`; APK-handtekening SHA-256 =
  `1376d56dbed3c03480574a753e1ba1561f52ae239af5650d77f856a60c55e3ff`.
- `git add -A` of `git add .` **niet** gebruiken; altijd gericht toevoegen.

## Omgeving (Codespace)

- Na elke (her)start van de Codespace: `source ~/setup-android-env.sh` (Java 21 + Android-SDK in
  `~/android-sdk`). Standaard staat Java 25 aan; Gradle 8.14.3 heeft **Java 21** nodig.
- Een Codespace wordt na **30 dagen** zonder gebruik verwijderd. Dan opnieuw inrichten: Java 21
  (`~/java/21.*`), cmdline-tools in `~/android-sdk/cmdline-tools/latest`, `sdkmanager "platform-tools"
  "platforms;android-36" "build-tools;36.0.0"`, `npm ci` in `app/`, sleutel terugzetten (Peter).
- Wikidata/Overpass blokkeren soms het gedeelde Codespace-IP (403/406): eerst daaraan denken.
- Cloudsessie: omgeving **"WikiPoi"** (persoonlijk) geeft toegang tot query/www.wikidata.org en
  nl/de/en/fr.wikipedia.org. Node-scripts: `NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt`
  en een eigen `User-Agent` (anders 403 van Wikidata).

## Structuur

- `src/` — gedeelde pure modules (CommonJS/UMD, ook in Node te testen): `wikidata-search.js`,
  `osm-fallback.js`, `route-blokken.js`, `wikipedia-summary.js`, `artikel-via-ligging.js`, `poi-categories.js`,
  `route-buffer.js`, `europoi-csv.js`, `commons-foto.js`, `land-per-poi.js`, `gemeente-terugval.js` (niet in
  gebruik in de app), … UMD-patroon:
  `module.exports` en `window.X` in **twee losse `if`-blokken**, nooit `if/else if` (Vite-bug).
- **Icoon en splash** (0.26.0, P1b, I1a–I4a, S1a, S2a, W1a, O1a): bron `app/resources/icoon.svg` (speld met
  geluidsgolven, delen `achtergrond` en `tekening`); `node resources/maak-iconen.cjs` (vanuit `app/`, met sharp)
  maakt alle mipmaps (adaptief zonder inset + `ic_launcher_monochrome` voor Thema-iconen), alle `splash.png`
  (donkerblauw #0b1430 + rond icoon), `public/icon-*.png` en `src/assets/icoon.svg` (kop, Welkom, Over; tekening 1,3× groter). Android 12+:
  `windowSplashScreenBackground`/`AnimatedIcon` in `styles.xml`. Niet `npx capacitor-assets generate` gebruiken
  (overschrijft de xml zonder monochrome).
- **Handleiding** (0.27.0, H1a–H7a): `docs/HANDLEIDING.md`, alleen Nederlands (H2a), losse hoofdstukken met
  vraagkoppen + begrippen + veelgestelde vragen (ook bedoeld als bron voor een latere chatbot, H3a); link in Over
  (`HANDLEIDING_URL` in `over/bronnen.js`, `over.handleiding`) en in README. **Bij elke zichtbare wijziging de
  handleiding meenemen** (versie bovenaan bijwerken).
- **Privacyverklaring** (0.27.1, P1a, P2b, P3a–P7a): `docs/PRIVACY.md` (NL) + `docs/PRIVACY.en.md` (EN), tabel met
  alle diensten (Wikimedia, Overpass, tegels OSM/Esri, DeepL, GitHub, CSV-links, GitHub Pages), contact via GitHub
  Issues. Over → Privacy: `over.privacyKort` (beide), `over.privacyApp` + `over.privacyDeepl` (app) of
  `over.privacyWeb` (webversie), link `over.privacyVolledig` via `privacyUrl(bedieningsTaal())` (`over/bronnen.js`:
  nl → NL, overige → EN). **Bij een nieuwe dienst of opgeslagen gegeven beide verklaringen, Over en handleiding
  hoofdstuk 13 bijwerken.**
- **Installatie-instructie** (0.27.2, I1a–I8a): `docs/INSTALLEREN.md` (NL) + `docs/INSTALL.en.md` (EN): Android 7.0+
  (minSdk 24), onbekende apps, Play Protect ("Toch installeren"), Xiaomi/HyperOS, over de oude heen bijwerken,
  "App niet geïnstalleerd", webversie, SHA-256 van het certificaat. Handleiding hoofdstuk 2 is een samenvatting
  met link. Link "Hoe bijwerken?" (`update.hoe`, `installerenUrl(bedieningsTaal())`) in de updatemelding (App.jsx)
  en in Instellingen → Updates.
- `app/` — de app. `app/src/App.jsx` (stappen 1–7), `app/src/onderweg/` (stap 8: `useOnderweg.js`,
  `trigger.js`, `poiKeuze.js`, `track.js`, `positieFilter.js`, `positieBron.js`, `voorleestekst.js`,
  `EcoScherm.jsx`, `KeuzeVenster.jsx`, `logboek.js`, `simulatie.js`, `mp3bron.js`, `audioOpslag.js`),
  `app/src/over/` (Welkom, Over WikiPoi, Instellingen, updatecontrole), `app/src/components/RouteMap.jsx`.
- **Vertaling**: `app/src/vertaal.js` + `app/src/talen/{nl,en,de,fr,es,it}.js`. Elke zichtbare tekst via `t('sleutel')`;
  nieuwe sleutels in **alle** talen (test-vertaling.js controleert sleutels en `{plaatshouders}`).
  Logboek altijd Nederlands; CSV-importfouten (gedeeld met EuroPoi) Nederlands.
  Duits: *du*-vorm; "POI" in de bediening, "Sehenswürdigkeit" in gesproken tekst.
  Frans: *vous*-vorm; "POI" in de bediening (onveranderlijk: "3 POI"), "lieu d’intérêt" in gesproken
  tekst; meervoud: 0 en 1 enkelvoud; vaste spatie (U+00A0) vóór `: ; ! ?` en binnen `« »` (niet in
  commentaar: oxlint); typografische apostrof ’; taalnamen met kleine letter.
  Spaans: *tú*-vorm, Spaans van Spanje (stem es-ES); "POI" onveranderlijk, "lugar de interés" in gesproken
  tekst; meervoud: alleen 1 enkelvoud; ¿ en ¡ bij vragen en uitroepen.
  Italiaans: *tu*-vorm; "POI" onveranderlijk, "luogo di interesse" in gesproken tekst; meervoud: alleen 1
  enkelvoud; typografische apostrof ’.
  Bij een nieuwe taal ook: `TAAL_INSTELLINGEN`/`EIGEN_NAAM`/`STEM` (vertaal.js), `KLOK_ZINNEN` en
  `AFSTAND_ZINNEN` (taal.js), categorienamen in `src/poi-categories.js` (anders terugval op Nederlands),
  `test-instellingen.js`.
- **Taalvolgorde** (0.24.0, `taalvolgorde.js`): voorleestaal 1e keus (`voorlees1`: `'bediening'` of een taal
  uit `VOORLEES_TALEN`, ±30) → 2e keus (`voorlees2`, of `'geen'`) → taal van het land **van de POI** → en → fr
  → de. Sinds 0.24.5 (T3a, L1c, `src/land-per-poi.js`): landtaal op meetpunten langs de route (± elke 20 km,
  max. 15, `fetchLandTaal`) + land van de POI uit Wikidata (P17 → P37 → P424, één verzoek per 200 POI's);
  één officiële taal → die, meerdere (BE/CH) → meetpunt, geen P17/OSM → dichtstbijzijnd meetpunt.
  Zoekvraag met `routeVolgorde` (alle landtalen) + `landLanguages` (naamveld `?land0…` per landtaal);
  daarna per POI `kiesVoorLand(item, volgordeVoorPoi(voorlees, landTaal), landTaal)` (artikel + naam,
  `poi.landTaal`). Artikel via de ligging met een volgorde per POI (functie i.p.v. lijst, per ronde).
  Stap 4 toont bij meer landen "Nederlands (34 POI's), Duits (12 POI's)"; logboek "landtalen POI's: …". Naam: `naamUitArtikel` (`src/wikidata-search.js`); sinds 0.24.1
  (N1a) de artikeltitel in de artikeltaal als artikel én naam niet in voorleestaal 1 zijn. Sinds 0.24.3
  (N4a) labeltalen in de SPARQL: [taal 1, landtaal (`landLanguage`), 'mul', overige]; N5a: een naam
  zonder taal ('mul') krijgt de stem van de toelichting (`labelTaal(poi, toelichtingTaal)`, niet bij eigen
  POI's); N6a: namen worden nooit vertaald (ook niet met DeepL).
  **DeepL** (0.24.6, D1–D5, V1a–V9a): `app/src/deepl.js` (puur, in Node getest: `deeplCode`, `controleerSleutel`
  via `/v2/usage`, `vertaalTeksten` max. 50 per verzoek, `kiesDeeplArtikel` = artikel in de landtaal van de POI,
  `vertaalSamenvattingen` met opslag `wikipoi.deeplCache`, `deeplLogTekst`) + `app/src/deeplHttp.js`
  (CapacitorHttp, alleen in de app; webversie: geen DeepL). Sleutel los bewaard (`wikipoi.deepl`), nooit in
  logboek/export; vertalen alleen na geslaagde controle, bij het ophalen van de samenvattingen
  (`fetchMissingSummaries`), alleen `extractShort` van Wikipedia (niet de naam, niet de Wikidata-zin).
  Vertaalde entry: `summary.lang` = voorleestaal 1, `summary.origineel`, `vertaling: { van, door }`; mislukt:
  `vertaalFout` + regel in stap 6. Instellingen → "Vertalen met DeepL"; Over → Privacy (`over.privacyDeepl`). De sleutel wordt pas bewaard bij
  "Controleren"; tot dan "Nog niet opgeslagen — tik op Controleren" (0.24.7, S2a; S1a/S3a niet gekozen).
  Aan/uit (0.26.1, D6a/D7a): vinkje "Teksten vertalen met DeepL" (alleen bij een geldige sleutel), veld `uit` in
  `wikipoi.deepl`, `deeplActief(d)`; logboek "DeepL: aan / uit (sleutel bewaard) / …" (`deeplStandTekst`).
  Instellingen in `instellingen.js`; een oude eigen volgorde uit stap 2 (`wikipoi.taalkeuze`) wordt bij
  de start één keer overgenomen (`migreerTaalKeuze`).
- **Aankondigingen** (0.24.2, T1a, `aankondigtaal.js`): klokrichting, afstand, "Hier twee …" en de
  pauzetekst in de **telefoontaal** (30 talen, `AANKONDIG_TALEN`); niet in de lijst of geen stem →
  bedieningstaal. De zes bedieningstalen gebruiken `talen/*.js` (`tIn`, `telwoordIn`); de overige 24 een
  eigen tabel `ZINNEN` met het getal achteraan (geen meervoudsregels). Klokrichting alleen in de zes
  bedieningstalen + pt. Taal bepaald bij de start van stap 8 (`stemmen.js`: `bepaalAankondigTaal`, via
  `TextToSpeech.getSupportedLanguages()` / `speechSynthesis.getVoices()`), regel in het logboek en in
  Instellingen onder Voorleestaal. Zichtbare teksten van het keuzevenster blijven in de bedieningstaal.
  Categoriewoord (0.24.3, C1a–C5a, `categorieWoord`): klinkt de naam in een andere taal dan de
  aankondiging, dan eerst "Iglesia:" e.d. in de aankondigtaal; alleen kerken/molens/musea/kastelen/natuur,
  30 talen, niet bij eigen POI's; geen plaatsnaam (C4a).
- **Netwerkfouten** (0.25.0, F1a–F4a): `app/src/foutmelding.js` (puur): `foutSoort` (verbinding/traag/druk/
  geweigerd/nietGevonden/geenArtikel/onbekend, ook uit een tekst als `summaryError`), `foutUitleg` → sleutels
  `fout.<soort>` (hele zin) en `fout.reden.<soort>` (kort); in App.jsx `netwerkFoutTekst`/`netwerkFoutReden`
  (`errorText` blijft voor GPX/CSV). Knop "Opnieuw proberen" in stap 4 (`searchOpnieuw`) en stap 6
  (`summaryOpnieuwPois`: tijdelijk mislukte POI's, `runSummaries(opnieuw)`). Technische details via
  `noteerNetwerkFout`/`noteerFoutRegel` in het geheugen; bij het begin van een rit als `netwerk-fout` in het
  logboek (`beginLogboek`). Wikipedia-samenvatting: 2 herhalingen bij timeout/429/5xx/verbinding (F3a), geozoeken 1.
- **Api-User-Agent** (0.25.0, A1a/A2a): App.jsx zet `globalThis.WIKIPOI_API_USER_AGENT` =
  `WikiPoi/<versie> (https://github.com/berkelblik/WikiPoi)` (geen e-mail); `metApiUserAgent()` in de src-modules
  (Wikidata, Wikipedia, Commons; niet Overpass). CORS-preflight voor `api-user-agent` gecontroleerd (1 dec).
- **Esri** (0.25.0, E1a/E2a): SAT-kaart zonder sleutel, met "Powered by Esri · © Esri, Maxar, Earthstar
  Geographics"; geen offline tegels. Voorwaarden bekeken 23 dec: zie "Op weg naar 1.0.0" (ES1c).
- **Achtergrond** (0.30.0-beta, A1–A4; proefrit Almen 3 dec): met het scherm uit of een andere app vooraan komen
  posities van de achtergrond-GPS wél binnen (native callback), maar Android bevriest timers en de render van
  React. Daarom: triggercontrole **rechtstreeks bij elke positie** (`toonPositie` → `triggerControleRef` →
  `controleerTriggers`, met `afstandenVan` en refs: `actiefRef`, `rijrichtingRef`; ook `poisMetAfstandRef`),
  niet in een useEffect. Wachttijden in `spreek.js` (bel-grens, tussenpoze, mp3-grenzen) via
  `onderweg/tijdgrens.js` (`maakTijdgrenzen`: setTimeout + verlopen bij `tikSpreek()` bij elke positie).
  Logboek: trigger met "[scherm verborgen]". **Geen nieuwe logica onderweg die alleen via timers of
  React-effecten loopt.**
- **Meldingen per POI** (0.30.1-beta, N1a/N2a–N2e; proefrit 2 Almen 3 dec: bel klonk niet op de achtergrond):
  alleen met bron `achtergrond` en WikiPoi niet zichtbaar. `onderweg/meldingen.js` (Capacitor: kanaal
  `wikipoi-poi-2` "POI in de buurt", belangrijkheid 3 = geluid zonder pop-up (0.30.3-beta, M5a; oud kanaal
  `wikipoi-poi-1` wordt verwijderd), `foreground: false`, `isExactNotification: false` (M1a: anders vraagt de
  plugin op Android 14+ eerst "Wekkers en herinneringen" en hangt de melding op de achtergrond), geluid `android/app/src/main/res/raw/fietsbel.mp3`,
  icoon `ic_melding_route`; `toonMelding`, `haalWeg` (via `removeDeliveredNotificationsById`, M8a: `cancel()`
  haalt een getoonde melding niet weg), `luisterTik`) + `onderweg/poiMelding.js` (puur: klokteken 🕐–🕛, inhoud,
  vaste ids vanaf 7001, `bijPositie` → weg buiten straal + `UIT_MARGE_M`). **Niet bijwerken** (0.30.4-beta, M7a):
  `schedule()` met hetzelfde id haalt de melding weg en bouwt hem opnieuw → belt opnieuw (± 10 bellen bij 2 POI's).
  mp3 van eigen POI's op de achtergrond: zie "Eigen Android-onderdeel" (0.30.7-beta). Bel: `bel`/`dubbeleBel` in `spreek.js` krijgen `melding` (functie, beslist bij het afspelen);
  geeft die true, dan geen HTML-bel maar `BEL_MELDING_MS` (2,5 s) wachten (N1b: één bel). M2a: pas
  `noteerGetoond` als `toonMelding` klaar is (anders ten onrechte "weggeveegd"). Weghalen
  in `controleerTriggers` (`werkMeldingenBij`); Stop/start: `meldingenWeg`. Tik → `onMeldingTik` (Onderweg
  opent eco-scherm, `ecoTrigger` voor die POI). Logboek: `melding`, `bel-melding`, `melding-fout`. Kanaal-
  instellingen liggen vast zodra het kanaal bestaat: wijzigen = nieuw kanaal-id. Foto in de melding kan de
  plugin niet (largeIcon alleen drawable, attachments alleen iOS) → sinds 0.32.0-beta eigen onderdeel
  WikiPoiMelding (N2d-b, zie hieronder); de plugin blijft voor kanaal, weghalen en de terugval zonder foto.
- **Eigen Android-onderdeel WikiPoiAudio** (0.30.7-beta, M9a + M4a + M9-j + M10a): Java,
  `android/app/src/main/java/nl/berkelblik/wikipoi/WikiPoiAudioPlugin.java`, geregistreerd in `MainActivity.java`
  (`registerPlugin` vóór `super.onCreate`); manifest `WAKE_LOCK`. Methoden `speel({src})` → `{nr}` + gebeurtenis
  `audio` `{nr, soort: gestart|einde|fout, duurMs, code}` (MediaPlayer, `USAGE_MEDIA`/`CONTENT_TYPE_SPEECH`,
  `http(s)://localhost/_capacitor_file_/…` → pad op de telefoon), `stop()`, `focusAan()` → `{gekregen}`
  (`AUDIOFOCUS_GAIN_TRANSIENT_MAY_DUCK`; API < 26 de oude aanroep), `focusUit()`. JS: `onderweg/nativeAudio.js`
  (brug, `androidAudioMogelijk()`), `onderweg/achtergrondAudio.js` (puur, getest: `androidBron`, `kiesAfspelen`,
  `maakFocus`). In `spreek.js`: `zetAchtergrond(fn)` (useOnderweg zet hem bij de start van een echte bron: bron
  `achtergrond` en `!schermZichtbaar()`), `speelBron` kiest per mp3 `speelBronAndroid` of `speelBronHtml`; focus
  bij het eerste item van de wachtrij, terug als de wachtrij leeg is of bij `stopSpreken`. **Alleen op de
  achtergrond** (Peter 4 dec): zichtbaar/eco-scherm/web ongewijzigd (HTML-audio, geen focus). Logboek:
  `mp3-start kopie … [android]`, `muziek zachter` / `zachter geweigerd` / `weer normaal`. In de cloud niet te bouwen
  (dl.google.com geblokkeerd); compileercontrole met `javac` tegen `org.robolectric:android-all` (Maven Central) +
  kleine stubs van de Capacitor-klassen. blob:-adressen (net gekozen, nog niet bewaard) blijven HTML-audio.
  **0.33.3-beta (A1a–A4a; proefrit 9 dec: ElevenLabs "begon niet binnen 7 s" met het scherm uit, zelfde fout als de
  Staringkoepel 5 dec):** Capacitor 8 heeft standaard `androidScheme` **https**, dus `convertFileSrc` geeft
  `https://localhost/_capacitor_file_/…`; de Java-kant kende alleen `http://` en opende het als internetadres.
  A2a: `androidPad(src)` (achtergrondAudio.js, getest) → `speel({src, pad})`; A1a: Java herkent ook zelf http/https
  (+ poort), opent het bestand met `FileInputStream` → `setDataSource(fd)`; A3a: ander localhost-adres of bestand
  weg → meteen `reject` (JS valt direct terug, reden bij `mp3-fout`). Mp3 op de achtergrond heeft vóór 0.33.3 nooit gewerkt.
- **Achtergrond-GPS altijd aan** (0.31.0-beta, R3a/R4a/R7a/R8a; de startkeuze R1b/R2a/R5b uit 0.31.0 is in 0.31.2-beta
  weer vervallen, zie "Herstart achtergrond-GPS": `StartKeuze.jsx`, `.keuze-sub` en de `start.*`-teksten zijn weg). Onderweg.jsx:
  `achtergrondGekozen = achtergrondMogelijk() && !simulatieGekozen`; vinkje onder Testen weg (Testen: simulatie +
  filterregel). R7a in `useOnderweg.start`: fout van de achtergrond-GPS vóór de eerste positie (of addWatcher
  gooit) → `valTerug`: logboek `gps-fout achtergrond-GPS: …; terug naar voorgrond`, voorgrond starten,
  `bronMelding` = `gps.achtergrondNiet` (in stap 8 onder de fout). Privacy NL/EN + `over.privacyApp` (6 talen):
  locatie ook met het scherm uit, blijft op de telefoon.
- **Herstart achtergrond-GPS** (0.31.1-beta, G1a/G2a/G3a/T1a; proefrit Almen 6 dec): de plugin roept alleen bij
  `addWatcher` `startForeground` aan; met het scherm al uit weigert Android 12+ dat (stil afgevangen) → geen posities
  met het scherm uit. `onderweg/gpsHerstart.js` (puur, getest: `startMetHerstart`): verborgen vóór of na `addWatcher`
  → bij de eerstvolgende `visibilitychange` naar zichtbaar eerst een nieuwe watcher, dan de oude weg (één keer; geen
  timer). Logboek `info achtergrond-GPS gestart met het scherm aan/uit` en `… opnieuw gestart (scherm aan)`. Bron heeft
  `herstartNodig()`. Stap 8: `gpsStart` in useOnderweg ('starten' → `gps.starten`, 'klaar' bij de eerste positie met
  het scherm aan en geen herstart nodig → `gps.klaar`, 'opnieuw' na een herstart → `gps.opnieuw` (K4a,
  `herstartGedaan()`); null bij voorgrond/simulatie/terugval, en 'klaar'/'opnieuw' weg zodra het scherm uitgaat of
  met × (`gpsStartWeg`)). K1a: `onderweg/GpsStartBalk.jsx/.css`, vaste balk bovenaan via portal, z-index 2050 (boven
  eco-scherm 2000, onder keuzevenster 2100), geel/groen. K2a: bij klaar/opnieuw `Haptics.vibrate({ duration: 300 })`
  (`@capacitor/haptics` 8, nieuw sinds 0.31.1: VIBRATE-recht via de plugin; na `git pull` dus `npm ci`). Logboek
  `info scherm mag uit` (`(na herstart)`). (K3a/T1a, teksten van het startvenster, vervielen met V1a.)
  **0.31.2-beta (V1a–V5a, T2a; Peter 6 dec):** geen startvenster meer: Route/Simulatie starten → `routeStarten()`
  meteen (geen Terug: Route stoppen). Groene balk: `gps.klaar`/`gps.opnieuw` "… of een andere app openen" + knop
  Eco-scherm (`onEco`, opent eco-scherm en haalt de balk weg; geen knop als het eco-scherm al open is) + ×. V4a:
  standen 'simulatie' (`gps.simulatie`) en 'web' (`gps.web`, voorgrond-GPS = webversie): gele balk "Houd het scherm
  aan …" met Eco-knop + ×; blijven staan bij scherm uit. T2a: twee trillingen van 400 ms (tweede via setTimeout
  650 ms; scherm is dan aan).
- **Eigen Android-onderdeel WikiPoiMelding** (0.32.0-beta, N2d-b: F1a–F6a): Java,
  `android/app/src/main/java/nl/berkelblik/wikipoi/WikiPoiMeldingPlugin.java`, geregistreerd in `MainActivity.java`.
  Alleen gewone Android-klassen (`android.app.Notification`, geen androidx), zodat `javac` tegen android-all in de
  cloud kan controleren. Methoden: `fotosVooraf({fotos:[{id,url}], userAgent})` (F4a: wist `cacheDir/meldingfotos`,
  F3a: haalt alles op in een eigen thread, verkleind tot ± 640 px, JPEG; klaar → gebeurtenis `fotos` {ronde, totaal,
  bewaard, mislukt, fout}) en `toon({id, kanaal, titel, tekst, lang, poiId, fotoUrl, icoon, userAgent})` → {foto,
  reden}: foto uit de map, anders hoogstens ± 2 s ophalen; F2a: `setLargeIcon` + `BigPictureStyle` (samenvatting =
  klok · afstand), zonder foto `BigTextStyle` zoals vroeger; zelfde kanaal `wikipoi-poi-2`, zelfde id's, Android 7:
  prioriteit standaard + geluid fietsbel. Tik: eigen intent-actie `nl.berkelblik.wikipoi.MELDING_TIK` (extra
  `wikipoiPoiId`) → `handleOnNewIntent`/`load` → gebeurtenis `tik` {poiId} (bewaard tot er een luisteraar is).
  Weghalen blijft `removeDeliveredNotificationsById` van de plugin (= `cancel(id)`). JS: `onderweg/nativeMelding.js`
  (brug), `onderweg/meldingFoto.js` (puur, getest: `fotoUrlVan`, `fotoLijst`, `fotosRegel`, `fotoAchtervoegsel`);
  `meldingen.js` `toonMelding(id, inhoud, poiId, fotoUrl)` probeert eerst WikiPoiMelding, anders de plugin zonder
  foto, en geeft {foto, reden}; `luisterTik` luistert naar beide. useOnderweg: `fotosVooraf` **niet in `start()`**
  (0.32.1-beta, proefrit 7 dec "0 van 0": Route starten haalt vlak vóór `start()` de samenvattingen op, de ref is dan
  nog oud) maar in een effect op `[actief, pois, samenvattingen]`: `fotoRitRef` = {wissen, sleutel} tijdens een rit met
  de achtergrond-GPS; eerste keer `wissen: true`, daarna aanvullen (`wissen: false`, native slaat bestaande foto's
  over) als de lijst verandert (`fotoRondeRef`/`fotoVroegRef`). H1a (0.32.1-beta): ook `laadFotosVooraf`
  (WebView-cache voor het eco-scherm) zit niet meer in `start()` maar in een effect (`ecoFotoSleutelRef`), bij elke rit.
  **F7a (0.32.2-beta; proefrit 8 dec: "0 van 2 … Unable to resolve host thumb.wikimedia.org" met het scherm aan, eco-scherm
  toonde de foto wél, Privé-DNS automatisch):** eerst `fotosWissen()` (native, bij het begin), dan haalt het browsergedeelte de
  foto's op (`onderweg/fotoBrowser.js`: `<img crossOrigin>` → canvas ± 640 px → JPEG base64 → native `fotoBewaar({id, data})`;
  Special:FilePath zonder CORS → directe URL via de Commons-API `origin=*`), daarna `fotosVooraf(…, {wissen:false})` dat alleen
  aanvult. F8a: logboek `info foto's vooraf: 2 van 2 (browser 2, Android 0)[; N mislukt (Android: …)][; browser: fout]; adres: host`.
  Logboek verder: `info foto's vooraf ophalen: N`, `melding … [foto]` / `[zonder foto: reden]`.
- **ElevenLabs** (0.33.0-beta, L1, E1a–E10a; akkoord Peter 8 dec): `app/src/elevenlabs.js` (puur, in Node getest:
  `leesEleven`/`bewaarEleven` in localStorage `wikipoi.elevenlabs` {sleutel, stem, geldig, gebruikt, limiet, fout, uit},
  `controleerSleutel` (GET `/v1/user/subscription` + `/v1/voices/<id>`; `missing_permissions` → toch geldig, tegoed
  onbekend), `foutSoort` (401 + detail.status `quota_exceeded` = tegoed), `maakStem` (POST `/v1/text-to-speech/<stem>`,
  `eleven_multilingual_v2`, stability 0.5 / similarity_boost 0.75), `elevenTekst` = `tekstMetNaam` (zelfde tekst als de
  CSV-export), `stemSleutel` (hash stem|model|tekst = bestandsnaam), `kandidaten` (niet: eigen mp3, zonder tekst),
  `nogTeMaken`, `langsRoute`, `kiesBinnenTegoed`, `maakStemmen` (stopt bij tegoed/sleutel/stem), `stemVoorPoi`,
  `ritRegel`, `maakRegel`; register `zetStemUrls`/`stemUrls` en `zetLaatsteMaak`). `app/src/elevenlabsHttp.js`
  (CapacitorHttp, `binair` → `responseType: 'blob'` = base64; foutantwoord terug naar tekst; `elevenBeschikbaar = !isWeb`).
  `app/src/onderweg/elevenOpslag.js` (Filesystem `wikipoi/eleven/<sleutel>.mp3` + `wikipoi/eleven.json`; **bewust niet
  onder `wikipoi/audio/`**, want `audioOpslag.wisAlles` wist die map bij een nieuwe CSV-import; `laadStemmen` bij de start
  in App.jsx, `bewaarStem`, `wisStemmen`, `luister`). `app/src/ElevenStap6.jsx` (stap 6, alleen met actieve sleutel: knop
  "Stem maken …", tegoed bij de knop, keuze "alleen de eerste N" / "Afzien", voortgang, uitslag; pas na de samenvattingen).
  Instellingen: `ElevenSleutel` onder DeepL. Onderweg (`spreekPoi`): eigen mp3 gaat voor; dan `stemVoorPoi` → mp3 via
  `speelPoiAudio(…, { zonderNaam: true })` (opening alleen klok/afstand, `audioOpening(…, { zonderNaam })`), terugval
  telefoonstem; logboek `voorlezen … [ElevenLabs]` / `[telefoonstem: geen stem gemaakt]`, bij de start
  `ElevenLabs: aan, stem …`, `ElevenLabs: stem voor N van M POI's`, `ElevenLabs: stem gemaakt: …`. Teksten `inst.eleven*`,
  `eleven.*`, `over.privacyEleven`, `bron.elevenlabs` (Over: naamsvermelding, E10a). Handleiding §6.10, privacy NL/EN.
  Een andere tekst (opnieuw gezocht, DeepL aan/uit, andere stem) = andere sleutel → opnieuw maken.
  **0.33.1-beta** (E11a–E14b; proefrit Peter 8 dec: bibliotheekstem `AVIlLDn2…` gaf "0 van 4; tegoed op" bij een vol
  tegoed = ElevenLabs-beleid, bibliotheekstemmen niet via de API met het gratis abonnement): E12a `foutDetail` (letterlijke
  melding "402 payment_required: …", max. 140 tekens) in logboek, stap 6 en Instellingen (`eleven.melding`); E13a soort
  `abonnement` (402 of payment_required/paid_plan/library voice/upgrade) i.p.v. tegoed, `maakStemmen` stopt erop; E13b
  `controleerSleutel` maakt een proefzin (`PROEFZIN` "Hallo, WikiPoi.") → mislukt: geldig blijft true, `stemFout` + `detail`
  (waarschuwing `inst.elevenStemFout`); E14b `STANDAARD_STEM` = George `JBFqnCBsd6RMkjVDRZzb`; E11a stap 6 ook bij "Alleen
  eigen POI's" als ElevenLabs actief is (alleen ElevenStap6 + `stap6.alleenEleven`). Uitslag van "Stem maken" gaat meteen
  in een lopend logboek; tegoed na het maken minstens oud verbruik + gemaakte tekens (ElevenLabs telt later mee).
  **0.33.2-beta** (E15a/E16a; proefrit 8 dec 16:21: stemmen klonken, maar logboek "stem voor 0 van 4"): E15a `ritRegel` niet
  meer in `beginLogboek` maar in een effect op `[actief, pois, samenvattingen, stemVersie]` (`elevenRitRef`, `luister` van
  elevenOpslag); nieuwe regel alleen bij een ander aantal ("(bijgewerkt)"). E16a `zetLaatsteMaak` bewaart in localStorage
  `wikipoi.elevenlabs.laatste` (met tijd), `leesLaatsteMaak` leest die na een herstart, `laatsteMaakRegel` "… (8-12 16:10)".
- **Zoeken in stukken** (0.34.0-beta, Q1c/Q2a/Q3a/Q4a/Q5a; Peter 16 dec: Arnhem–Praag, 1.096 km, gaf niets; Q6a: grens 150 km): één
  rechthoek om de hele route (± 600 × 240 km) → Wikidata-vraag > 40 s → afgebroken; ook 100 km faalt, 30 km lukt.
  `src/route-blokken.js` (UMD `window.WikiPoiRouteBlokken`, getest `src/test-route-blokken.js`): `verdeelRoute` (Q6a: route
  ≤ 150 km `EEN_VRAAG_TOT_M` = één stuk = zelfde rechthoek als vroeger; langer: stukken van ± 25 km `BLOK_M`), `splitsBlok` (in twee op afstand, tot
  `MIN_BLOK_M` ± 6 km), `zoekInBlokken({points, zoek, voortgang, geheugen, sleutel})`: na elkaar, pauze 1 s; time-out
  (`isTijdOp`: AbortError, 500/504, `err.timeout`) → splitsen; tijdelijk (429/502/503/verbinding, `isTijdelijk`) →
  na 5 s en 15 s opnieuw; daarna `mislukt`. Geheugen (Map in `blokGeheugen` ref in App.jsx, leeg bij een nieuwe GPX;
  sleutel = bron + JSON van de vraag + van-tot): gelukte en gesplitste stukken → "Opnieuw proberen" vraagt alleen wat
  ontbreekt. App.jsx `runSearch`: per Wikidata-job en per OSM-categorie `zoekInBlokken` met `maxRetries: 0` (de
  herhalingen doet route-blokken), rechthoek per stuk `getBoundingBox(punten, CORRIDOR_MAX_METERS)`; alles mislukt →
  fout zoals vroeger (`searchError` + Opnieuw); deels → `stukkenInfo` (stap 4: `stap4.stukken`, `stap4.stukkenMislukt`,
  knop `stap4.stukkenOpnieuw` = `runSearch`), voortgang `stap4.voortgangStuk`; `noteerNetwerkFout` per bron.
  osm-fallback.js: fout "alle servers" krijgt `timeout` (alleen time-outs/504) en `retryable`. Proef in de cloud
  (16 dec, echte Wikidata, Praag-route): 528 s, 45 stukken (1× gesplitst, 3× 429 hersteld), 0 mislukt, 637 POI's
  binnen 400 m. Klikproef met nagebootste Wikidata: voortgang, melding, alleen mislukte stukken opnieuw.
- **Scherm aan tijdens zoeken** (0.34.1-beta, S1a; proef Peter 17 dec: stand-by stopte het zoeken): effect in App.jsx op
  `searchLoading || summaryLoading` → `KeepAwake.keepAwake()` / `allowSleep()`, tekst `alg.schermAan` in stap 4 en 6.
  S1b (later, proef): eigen voorgronddienst zodat het met het scherm uit doorgaat.
- **Vertaling opnieuw** (0.34.1-beta, S2a): `nogTeVertalen`/`zonderVertaalFout` (deepl.js, getest); `vertaalOpnieuwIds`
  en `vertaalMisluktOpnieuw` in App.jsx; aangeroepen vanuit `fetchMissingSummaries` (stap 6 "Opnieuw proberen", Route
  starten, export). Soort 'taal' niet opnieuw. Eigen POI's uit een CSV worden nooit vertaald.
- **CSV-export voor EuroPoi** (0.35.0-beta, X4a–X9b; Peter 18 dec; vergeleken met EuroPoi `useGpx.js` `importCSV`,
  `useTrigger.js`, `audioEngine.js`, `geoUtils.js` `decPlus`): EuroPoi zegt zelf "Naam. Op 80 meter. Op 2 uur." en leest
  dan desc; sleutel van een POI = genormaliseerde pluscode (zelfde code → samengevoegd, ook met bestaande POI's); positie
  uit de pluscode (hoekpunt, eerste 10 tekens), lat/lng genegeerd; stem = EuroPoi-bedieningstaal; "Bulk audio" koppelt
  mp3's op pluscode-bestandsnaam (alleen letters/cijfers vergeleken). WikiPoi: X4a desc = `toelichtingVan` zonder naam
  (`tekstMetNaam` blijft voor `elevenTekst`: anders veranderen de stemsleutels); X5a `exportPluscode` (europoi-csv.js)
  11 tekens (`EXPORT_CODE_LENGTH`) uit de afgeronde lat/lng, eigen volledige pluscode ongewijzigd; X7a kolom `lang`
  (laatste kolom; `basisTaal(toelichtingTaal(p, entry))`, eigen POI's `p.lang` uit hun CSV, leeg zonder tekst),
  `fromEuroPoiCsv` leest `lang`; X6a `stemmenVoorExport`/`stemBestandsnaam` (elevenlabs.js, ook als ElevenLabs uit
  staat) + `kopieerVoorExport` (elevenOpslag.js, Cache `eleven-export/<PLUSCODE>.mp3`) → mee in `Share.share` (vinkje
  `stemmenMee`, alleen in de app en alleen met gemaakte stemmen); X9b vinkje `csvZonderAccenten` (standaard uit):
  `zonderAccenten` (ü → ue, ß → ss, é → e, ’ → '), zonder BOM, bestandsnaam `-zonder-accenten.csv`. X8a: seintjes voor
  EuroPoi: beide verwerkt (v1.9.14 kolom lang voor de stem; v1.9.15 positie uit lat/lng als die in het vakje ligt, anders het
  midden; v1.9.16 keuzelijst "Taal van de tekst"). **Afspraak kolom lang** (document uit de EuroPoi-chat, 18 dec): taal van desc,
  BCP 47, in de praktijk ISO 639-1 in kleine letters (`de`, `no` voor Noors), streek alleen als het uitmaakt (`pt-BR`);
  leeg = bedieningstaal; ongeldig = leeg; geen landcodes/namen; na DeepL de doeltaal. 0.35.1-beta (LC1a–LC5a): `taalCode`
  (europoi-csv.js, bij inlezen én exporteren: `DE` → `de`, `pt_br` → `pt-BR`; `simple` → `en`; `WIKI_GEEN_TAAL` (als,
  zh-min-nan, …) en mul/und → leeg); kolomnaam ook `language`/`taal`; export met `bekendeTekstTaal` (taal.js, getest in
  `test-taal.js`): bron-taal zonder terugval op de telefoontaal, onbekend → leeg; alleen de taal (`split('-')[0]`). Teksten `stap7.zonderAccenten*`,
  `stap7.stemmen*`.
  **Uitspraak van namen** (18 dec, na 0.35.1-beta; vraag Peter: klinkt "Charleville-Mézières" goed met `lang` = `nl`?):
  nee: één stem leest een stuk tekst in één taal; plaatsnamen **in** desc klinken met de stem van `lang` (niet op te
  lossen zonder de zin op te knippen, U3 niet gekozen). WikiPoi zegt de **naam** wel met de stem van zijn eigen taal
  (`labelTaal`, voorleestekst.js); EuroPoi zegt de naam met de stem van de bedieningstaal. U1 (gedaan, commit `688c239`):
  handleiding tabel 6.9 + twee vragen in §15 (uitspraak; landinstelling Verenigd Koninkrijk in Spreadsheets). U2 (seintje,
  EuroPoi koos NL1a, NL2a, NL3a): optionele kolom `namelang` achteraan (taal van name, zelfde afspraak als `lang`, leeg = zoals
  nu), infodocument https://claude.ai/artifact/J79o7atFQ5WmEfPbk91fYS . **EuroPoi v1.9.17** (bevestiging 18 dec): leest,
  bewaart, exporteert `namelang` (ook `name_lang`/`naamtaal`), zegt de naam met die stem, 0,3 s pauze bij stemwissel,
  keuzelijst "Taal van de naam"; bij samenvoegen zonder kolom blijft een bewaarde namelang staan.
  **0.36.0-beta (NW1a–NW4a, akkoord Peter 18 dec):** export tiende kolom `namelang` (europoi-csv.js `toEuroPoiCsv`) =
  `bekendeNaamTaal(p, lang)` (taal.js, getest in `test-taal.js`): `labelLanguage` (Wikidata-label of Wikipedia-titel,
  geen telefoontaal); NW2a: `mul`/onbekend → de taal uit de kolom lang (zoals N5a onderweg), zonder tekst leeg; via
  `taalCode(...).split('-')[0]`. NW3a: `fromEuroPoiCsv` leest `namelang`/`name_lang`/`naamtaal` (taalCode, ongeldig = leeg;
  zonder kopregel kolom 10; bij dubbele regels blijft die van de eerste); eigen POI krijgt `namelang` + `labelLanguage`
  (→ `labelTaal` spreekt de naam met die stem; zonder: telefoontaal zoals vroeger) en exporteert `namelang` ongewijzigd.
  Een nieuwe CSV vervangt alle eigen POI's (geen samenvoegen met eerdere), dus de samenvoegregel van EuroPoi speelt in
  WikiPoi niet. Kolomnamen worden exact gezocht: "namelang" wordt niet verward met "name"/"lang". Klikproef web: CSV in
  de vorm van de EuroPoi-export (BOM, 10 kolommen) → "Alleen eigen POI's" → export = byte-voor-byte gelijk.
  Bevestiging aan EuroPoi: https://claude.ai/artifact/4k38UEMYAnmBwK5Qh18jkP .
- **Stem per stuk tekst bij eigen POI's** (0.37.0-beta, LV1a + MK1c, MK2a–MK6a; akkoord Peter 18 dec "akkoord met advies"):
  LV1a: `toelichtingTaal` (taal.js) geeft bij een eigen POI zonder `descriptionLanguage` de taal uit `p.lang` (zelfde
  basistaal als het toestel → telefoontaal met regio); vóór 0.37 altijd de telefoontaal. MK1c: `app/src/markering.js`
  (puur, getest `test-markering.js`): `ontleed` (regex `[ {code}? tekst ]` → stukken met code null/''/taal),
  `markeringCode` (zoals `taalCode`, plus bestaande taal via `Intl.DisplayNames`, anders alleen de vorm), `zonderMarkering`
  (tekst zonder haakjes ongewijzigd → stemsleutel ElevenLabs alleen anders bij haakjes), `markeringDelen`. voorleestekst.js:
  `toelichtingDelen` (alleen `poi.eigen`): `[term]` zonder code = `labelTaal(poi)` als er `namelang` is, anders de taal van
  de tekst; codes via `stemVoor` (zelfde taal als toestel → telefoontaal); buren samen via `voegSamen`; `naamInTekst` op de
  tekst zonder haakjes. MK2a/MK3a: `leesbareToelichting` (eigen: zonder haakjes) voor melding (useOnderweg), `elevenTekst`;
  stap 6 (App.jsx, `stap6.omschrijving`) `zonderMarkering`. MK4a: `toelichtingVan`/export ongewijzigd (haakjes blijven). MK5a:
  onbekende code / los haakje → gewone tekst. Niet `[fr:…]` (botst met `[NB: …]`). Klikproef web (simulatie ×10, nep-
  speechSynthesis): proefzinnen in stukken nl-NL/fr/en, Duitse eigen tekst `de`, geen haakjes op het scherm, export → inlezen →
  export byte-voor-byte gelijk. Infodocument EuroPoi: https://claude.ai/artifact/N99LESB9BvsvVBp5hufo8M .
  **0.37.1-beta (PT1a, Peter 22 dec: "…Saint-Ouen]. Ondanks" → de stem zei "punt"):** `markeringDelen` verplaatst
  leestekens vooraan een stuk (`LEESTEKENS_VOORAAN`: `. , ; : ! ? … ) » ” " '`) naar het stuk ervoor; scherm/export ongewijzigd.
- **Stem per taal** (0.38.0-beta, ST1a/ST2a; akkoord Peter 23 dec; ST1b man/vrouw raden en ST1c niet gekozen; Android geeft
  geen geslacht): `app/src/stemKeuze.js` (puur, getest `test-stemKeuze.js`): keuze per basistaal op stemnaam (`voiceURI`) in
  localStorage `wikipoi.stemmen` (`leesStemKeuze`/`bewaarStemKeuze`), `stemmenVoorTaal` (in de app alleen `localService`; web
  alle), `talenMetStemmen`, `stemIndex` (naam → nummer in `getSupportedVoices()`; plugin sorteert op naam; weg → null =
  standaard), `proefZin`, `stemLogTekst`, register `zetStemLijst`/`stemLijst`. `stemmen.js` `laadStemLijst` (ook bij de start
  van een rit in `beginLogboek` → logboek `stemmen: fr = stem 2 (…)` / `stemmen: standaard`). `spreek.js` `spreekOpties` zet
  `voice` bij **elke** `TextToSpeech.speak` (ook de terugval). Instellingen: `StemPerTaal` onder Voorleestaal (taal met ✓,
  Standaard / Stem N · streek, Proberen; `inst.stem*`). ElevenLabs en mp3 ongewijzigd. Klikproef: nep-`SpeechSynthesisUtterance`
  nodig (de echte weigert een nepstem). Handleiding 6.8, 9, §15; privacy NL/EN ("gekozen stem per taal").
- **Soort stem man/vrouw** (0.38.1-beta, GV1a, GV2a, GV3a; Peter 23 dec na de proef met 0.38.0: per taal zelf kiezen is gokken,
  gemarkeerde woorden moeten met hetzelfde soort stem klinken als de toelichting; GV1b (Android-onderdeel) en GV4a (zelf man/vrouw
  zetten) niet gekozen): `app/src/stemGeslacht.js` (puur, getest): `geslachtVan(voiceURI)` → 'man'/'vrouw'/null uit een lijst van
  168 Google-stemmen (streek-x-stem). Bronnen: `voices.json` van Google zelf (ChromeOS-pakket googletts-35.3, veld gender, gaat
  voor) + Readium Speech (BSD-3); 7 verschillen, alleen id/vi/yue. `nl-NL-language` e.d. = onbekend ("?"). Instelling `stemSoort`
  ('man'/'vrouw'/'android', standaard android) in `instellingen.js`. `stemKeuze.js` `kiesStem` (vervangt `stemIndex`): zelf gekozen
  → soort (streek van de tekst → telefoon → land van de taal, en = GB → andere) → standaard; `basis('no')` = 'nb'. `spreek.js`:
  mislukt de gekozen stem, dan eerst dezelfde taal met de standaardstem; `spreek-start` noemt de stem. Instellingen: blok "Soort
  stem" (webversie: alleen als er bekende stemmen zijn), "Vanzelf: Stem N · streek · man", talen `(in route)` bovenaan
  (`talenVanPois` in voorleestekst.js). Logboek `stemmen (soort: man): fr = stem 3 (fr-fr-x-frb-local, man), …`. Beperking: de
  plugin geeft niet door of een stem al gedownload is (`notInstalled`); Google kan dan tijdelijk een andere stem laten horen.
  Klikproef web met 14 nepstemmen: rit met markeringen fr/en/de alles man, cs standaard.
- **Op weg naar 1.0.0** (0.39.0-beta; akkoord Peter 23 dec "volgens het advies"): SI1a/SI2a: blok "Testen" heet **Simulatie**
  (`onderweg.test.titel`, vinkje "Route thuis naspelen, zonder GPS"), functies ongewijzigd en **blijvend, ook in 1.0.0** (Peter);
  de schakelaars `TEST_SIMULATIE`/`TEST_ACHTERGROND` zijn weg. BE1a: `app/src/versie.js` (puur, getest `test-versie.js`):
  `toonVersie`, `betaAchtervoegsel` → " · bèta" alleen bij een `-beta`-versie (kop en Over); `welkom.fouten` "Let op: …" (was
  `welkom.beta`); logboek begint met "WikiPoi-logboek". DO1a: README, handleiding, INSTALLEREN/INSTALL.en bijgewerkt.
  **KA1a (23 dec, beleid door Peter geplakt; akkoord "SAT houden"):** OSM-tegelserver mag in de app, géén toestemming vooraf
  nodig (eerdere aanname uit zoekresultaten was fout), wel: herkenbare User-Agent, app zonder Referer, website mét Referer,
  naamsvermelding met link, geen offline/vooraf ophalen. **0.39.1-beta**: OK1a `android.appendUserAgent` in
  `capacitor.config.json` ("WikiPoi (+https://github.com/berkelblik/WikiPoi)", geldt voor de hele WebView); OK2a `referrerBeleid`
  (web `strict-origin-when-cross-origin`, app `no-referrer`); OK3a "© OpenStreetMap contributors" met link; OK4a "Kaartfout
  melden" (`kaart.foutMelden`); lagen in `components/kaartlagen.js` (puur, getest). OK5a (kaartadres op afstand) later. Kaartproef
  Poco 23 dec geslaagd: OSM (ook straten op een nieuwe plek) en SAT zichtbaar, geen "Access blocked", vermelding naast de Legenda. Esri: de pagina die Peter plakte noemt alleen
  naamsvermelding, niet of gebruik zonder sleutel mag → **ES1c SAT blijft** (Peter, risico bekend); ES1d (Esri vragen) kan nog. Nog voor 1.0.0:
  V1a echte rit (scherm uit, eigen mp3, Soort stem Man), V3a kaart ✔ besloten, V4a publiceren zonder `--prerelease`.
  V2a ✔ 23 dec: twee kopieën van de `.jks` bij Peter gecontroleerd (md5 klopt), naast die in de Codespace.
- **Simulatie en track** (0.30.7-beta, S3a): `track.begin(bron, { bewaren: false })` bij de simulatie: alleen in het
  geheugen, de bewaarde track van de laatste echte rit blijft.
- **Accu** (0.30.2-beta, Z1a): `onderweg/accu.js` (puur: `maakAccuMeter({ meet, noteer, nu })` met `start`/`tik`/
  `stop`, `leesAccu`, `accuRegel`, `accuSamenvatting`), `meet` = `Device.getBatteryInfo()` (`@capacitor/device`;
  web: navigator.getBattery via de plugin). Start na `beginLogboek`, `tik()` bij elke positie (hoogstens eens per
  minuut meten, eens per 10 min een regel `accu`), samenvatting `accu rit: …` in `stopLogboek`. Geen timers.
- Pure logica in losse modules zodat ze in Node te testen zijn; `useOnderweg.js` is niet in Node te
  importeren (fietsbel.mp3). In de hook: callbacks die elkaar aanroepen via refs.

## Codestijl

- Enkele aanhalingstekens, geen puntkomma's, regelbreedte 110. Prettier alleen zo:
  `npx prettier@3 --single-quote --no-semi --print-width 110 --trailing-comma es5 --write <bestand>`.
  **`App.jsx` nooit door prettier.** Gewone `npx prettier --write` niet gebruiken.
- `npx oxlint src` (in `app/`): de bestaande waarschuwingen (o.a. RouteMap.jsx refs) mogen blijven;
  geen nieuwe fouten.

## Tests (netwerkloos)

Alles in één keer, vanuit de hoofdmap:

```
cd src && for t in test-*.js; do echo "$t: $(node $t 2>&1 | tail -1)"; done && cd ../app && for t in $(find src -name 'test-*.js' | sort); do echo "$t: $(node $t 2>&1 | tail -1)"; done && cd ..
```

Verwacht: 45 regels, alle "geslaagd" (13 in `src/`, 32 in `app/src/`). `| tail -1` verbergt de foutcode:
bij twijfel de volledige uitvoer van die test bekijken. Nieuwe pure logica krijgt een `test-*.js`.

## Bouwen en controleren (release-APK)

Vanuit de hoofdmap, versie x.y.z (versionCode = major·10000 + minor·100 + patch, bijv. 0.23.2 → 2302):

```
cd app && npm version x.y.z --no-git-tag-version && npm run build && npx cap sync android && cd android && source ~/setup-android-env.sh && ./gradlew assembleRelease -q && BT=$(ls -d $ANDROID_HOME/build-tools/*/ | tail -1) && APK=app/build/outputs/apk/release/WikiPoi-x.y.z-release.apk && ls -lh $APK && ${BT}aapt2 dump badging $APK | head -1 && ${BT}apksigner verify --print-certs $APK | grep SHA-256 && cd ../..
```

Controleer versionCode/versionName en de SHA-256 hierboven. De APK blijft in `app/android/app/build/`
(genegeerd); Peter zet hem zelf op de telefoon.

## Klikproeven in de browser (optioneel)

`npm run build`, `dist` serveren met `python3 -m http.server <poort>` (per proef een nieuwe poort) en
Playwright/Chromium headless (eerst installeren). GPX op `input[type=file]` nr. 0, CSV nr. 1;
"Alleen eigen POI's" via label; stap 8 = `locator('section').last`. GPS nabootsen met
`permissions=['geolocation']` + `set_geolocation`; voorlezen nabootsen met een nep-`speechSynthesis`
via `add_init_script`. Taal testen met `locale='de-DE'`, `'fr-FR'`, `'es-ES'`, `'it-IT'` e.d. Controleer op afgekapte tekst en op
`scrollWidth` > schermbreedte.

## Stand en planning

Gedaan t/m 0.25.4: trigger bij POI én routepunt, grote cirkel om zelf gekozen POI's (0.23.1),
pluscode als locatie, samenvattingen ophalen bij start (0.20.0), welkom + Over (0.21.0),
instellingen + updatecontrole (0.22.x), vertaling nl/en (0.23.0), de (0.23.2), fr (0.23.3), es (0.23.4) en it (0.23.5),
Voorleestaal 1/2 in Instellingen (0.24.0, T2 + T4a; stap 2 "Taal van de teksten" vervallen),
naam in de taal van het artikel als er geen naam in voorleestaal 1 is (0.24.1, N1a),
aankondigingen in de telefoontaal (0.24.2, T1a), naam in de taal van het land + categoriewoord (0.24.3), webversie (0.24.4),
land en landtaal per POI (0.24.5, T3a), vertalen met DeepL (0.24.6; op de telefoon getest 1 dec, werkt), melding sleutel niet opgeslagen (0.24.7),
foutmeldingen in gewone taal + opnieuw proberen + Api-User-Agent + Esri-naamsvermelding (0.25.0),
exportknop telt alleen POI's met tekst (X1a/X2a), kop van "Niet opgenomen" (stap 5) als duidelijke in/uitklapknop,
lijst in stap 6 inklapbaar (begint ingeklapt), "1 POI" in het Nederlands (0.25.1: K2a, K3b, X3a; `KlapTeken`),
lijst "Doen mee" in stap 5 inklapbaar, begint ingeklapt (0.25.2, K4a),
opnieuw voorlezen na de cirkel uit + wachttijd, instelbaar 10/30/60 min/nooit (0.25.3, H1a/H2b/H3a/H4a:
`onderweg/herhaal.js`, `herhaalMin` in instellingen, logboek "(opnieuw)"), versie in het logboek (V1a),
"Alles aanvinken" bij Niet opgenomen + waarschuwing alleen bij overlappende cirkels van zelf gekozen POI's
(0.25.4, S1a/S2a: `overlappendeGekozen` in `onderweg/trigger.js`, straal van de standaard-vervoerwijze),
eigen icoon en splash (0.26.0), DeepL aan/uit + icoon in de kop (0.26.1), handleiding (0.27.0), privacyverklaring (0.27.1), installatie-instructie (0.27.2),
eerste bèta **0.30.0-beta** (A1–A4: triggers met het scherm uit / andere app vooraan; B1c: Achtergrond-GPS blijft proefoptie onder Testen; B2a: "Proefrit thuis (simulatie)"
onder Testen; B3a: logboek laatste rit altijd zichtbaar, buiten Testen; B4b: `ECO_BIJ_START = true`; README herschreven; gepubliceerd als Release),
**0.30.1-beta** (N1a: fietsbel als meldingsgeluid; N2a–N2e: melding per POI met klokteken/naam/klok/afstand, weg na de cirkel, tik → eco-scherm),
**0.30.2-beta** (Z1a: accupercentage in het logboek),
**0.30.3-beta** (M1a/M2a: melding hing op de achtergrond, ten onrechte "weggeveegd"; M5a: melding zonder pop-up).
**0.30.4-beta** (M7a: één bel per POI, melding niet meer bijwerken; M8a: melding echt weg na de cirkel).
**0.30.5-beta** (W2a: webversie in één bundel; voorlezen faalde in een tabblad van vóór een update).
**0.30.6-beta** (S1b: `ECO_BIJ_START = false`, eco-scherm alleen via de knop; tot R1a de startkeuze brengt).
**0.30.7-beta** (M9a/M9-j/M4a/M10a/M11a: eigen Android-onderdeel voor mp3 en muziek zachter op de achtergrond; S3a; gepubliceerd 5 dec).
**0.31.0-beta** (R1b startkeuze, R2a, R3a/R4a Achtergrond-GPS altijd aan, R5b, R6a, R7a terugval, R8a privacy, R9a).
**0.31.1-beta** (G1a herstart achtergrond-GPS bij scherm aan, G2a logboek, G3a "GPS wordt gestart"/"Klaar", T1a; K1a balk
bovenaan, K2a trilling, K3a startuitleg, K4a "GPS opnieuw gestart"; gebouwd, niet gepubliceerd).
**0.31.2-beta** (V1a geen startvenster, V2a groene balk met Eco-knop, V3a gele balk blijft, V4a simulatie/web-balk,
V5a geen Terug, T2a twee trillingen; testrit geslaagd, gepubliceerd 7 dec:
https://github.com/berkelblik/WikiPoi/releases/tag/v0.31.2-beta).
**0.32.0-beta** (N2d-b, F1a–F6a: foto in de melding per POI via eigen Android-onderdeel WikiPoiMelding, foto's vooraf
bij de start, gewist bij de volgende rit, logboek, handleiding/privacy/releasetekst; proefrit 7 dec: "foto's vooraf: 0
van 0" en "[zonder foto: … Unable to resolve host thumb.wikimedia.org …]").
**0.32.1-beta** (foto's vooraf in een effect, na de samenvattingen; H1a: idem voor de foto's van het eco-scherm; proefrit 8 dec: "ophalen: 2" goed, maar "0 van 2", Unable to resolve host thumb.wikimedia.org, ook met het scherm aan).
**0.32.2-beta** (F7a foto's vooraf via het browsergedeelte, F8a logboek met weg en adres, F9a proefrit vóór de POI starten; releasetekst `docs/release/0.32.2-beta.md` incl. 0.32.0/0.32.1; proefrit 8 dec geslaagd, gepubliceerd 8 dec).
**0.33.0-beta** (ElevenLabs, E1a–E10a; gebouwd 8 dec in de cloud; proefrit Peter: met George werkt het, bibliotheekstem niet;
niet gepubliceerd) → **0.33.1-beta** (E11a, E12a, E13a, E13b, E14b; proefrit 8 dec 16:21 goed: George, tegoed 9.215 klopt,
herhaal, keuzevenster) → **0.33.2-beta** (E15a, E16a: logboek; releasetekst `docs/release/0.33.2-beta.md` incl. 0.33.0/0.33.1; **gepubliceerd 8 dec**:
https://github.com/berkelblik/WikiPoi/releases/tag/v0.33.2-beta; Motorola bijgewerkt via de updatecheck) →
**0.33.3-beta** (A1a–A4a: mp3/ElevenLabs met het scherm uit, zie WikiPoiAudio; proefrit 9 dec geslaagd: `mp3-start ElevenLabs …
[android]` → `mp3-einde`; gepubliceerd: https://github.com/berkelblik/WikiPoi/releases/tag/v0.33.3-beta) →
**0.34.0-beta** (Q1c–Q6a: routes langer dan 150 km in stukken zoeken, zie "Zoeken in stukken"; gepubliceerd 17 dec) →
**0.34.1-beta** (S1a scherm aan tijdens zoeken/ophalen, S2a mislukte DeepL-vertaling opnieuw, S3a; gepubliceerd 18 dec, proef geslaagd; S1b later als proef) →
**0.35.0-beta** (X4a–X9b: CSV-export voor EuroPoi, zie "CSV-export voor EuroPoi"; proef geslaagd, gepubliceerd 18 dec:
https://github.com/berkelblik/WikiPoi/releases/tag/v0.35.0-beta). Infodocumenten voor EuroPoi (X8a): kolom lang https://claude.ai/artifact/M4AmEZYENSkgbG7EEJ6d8B , pluscode-positie
https://claude.ai/artifact/15EWTdsvWY9f6vVqvqjaUw →
**0.35.1-beta** (LC1a–LC5a: taalcodes kolom lang, zie "CSV-export voor EuroPoi"; proef geslaagd, gepubliceerd 18 dec:
https://github.com/berkelblik/WikiPoi/releases/tag/v0.35.1-beta). Daarna (18 dec): handleiding U1 en seintje U2 `namelang`
(infodocument https://claude.ai/artifact/J79o7atFQ5WmEfPbk91fYS ; zie "Uitspraak van namen") →
**0.36.0-beta** (NW1a–NW4a: kolom `namelang`, zie "Uitspraak van namen"; gebouwd 18 dec, APK en proef: Peter) →
**0.37.0-beta** (LV1a + MK1c, MK2a–MK6a: stem per stuk tekst bij eigen POI's, zie "Stem per stuk tekst"; gepubliceerd 18 dec: https://github.com/berkelblik/WikiPoi/releases/tag/v0.37.0-beta ; proef Peter 22 dec geslaagd) →
**0.37.1-beta** (PT1a: leesteken na een markering; gepubliceerd 23 dec, proef geslaagd: https://github.com/berkelblik/WikiPoi/releases/tag/v0.37.1-beta) →
**0.38.0-beta** (ST1a/ST2a: stem per taal; gebouwd 23 dec, proef Peter deels geslaagd) →
**0.38.1-beta** (GV1a–GV3a: soort stem man/vrouw; proef geslaagd, gepubliceerd 23 dec: https://github.com/berkelblik/WikiPoi/releases/tag/v0.38.1-beta) →
**0.39.1-beta** (OK1a–OK4a + 0.39.0-beta, zie "Op weg naar 1.0.0"; kaartproef geslaagd, gepubliceerd 23 dec: https://github.com/berkelblik/WikiPoi/releases/tag/v0.39.1-beta).
  Oorzaak bevestigd: Wikipedia geeft thumbnails op thumb.wikimedia.org; het Java-deel van de Poco vindt die naam niet
  ("Unable to resolve host"), de WebView wel. Foto's dus altijd via het browsergedeelte ophalen; Java alleen als terugval.
APK uit de repo verwijderd (na 0.23.3).

Open / eerstvolgend:
0. **0.39.1-beta** (zie "Op weg naar 1.0.0"): gepubliceerd 23 dec, kaartproef geslaagd; Peter rijdt nog een echte rit (V1a); daarna 1.0.0.
   **0.38.1-beta gepubliceerd 23 dec, proef geslaagd** (Poco, simulatie 15:35: nl `bmh`, de `deb`, fr `frb` gevraagd en volgens Peter
   alle drie als man te horen; en `gbb` gekozen maar niet aan de beurt). Peter speelt nog met de instellingen; Vrouw en een echte rit
   nog niet getest. Blijkt de lijst vaak fout → GV4a voorstellen. Eerder: **0.38.0-beta gebouwd** (ST1a/ST2a, zie "Stem per taal"); Peter bouwt de APK en probeert Instellingen → Stem per taal
   (welke nummers zijn man/vrouw op de Poco?) en een rit met zijn oefenbestand. 0.37.1-beta gepubliceerd 23 dec (proef geslaagd).
   Oorspronkelijk plan 0.38.0-beta (akkoord Peter 23 dec "akkoord met advies"): ST1a Instellingen "Stem per taal" (taal kiezen →
   Standaard / Stem 1, 2, …, knop Proberen; alleen stemmen zonder internet; bewaren op stemnaam (`voiceURI`), bij het spreken
   omzetten naar de index van `TextToSpeech.speak({voice})`, die volgt `getSupportedVoices()`; verdwenen stem → standaard;
   geldt voor alles in die taal: aankondiging, naam, tekst, markering) + **ST2a** (logboek "stem fr: …", handleiding,
   releasetekst). ST1b (man/vrouw raden) en ST1c (alleen uitleg) niet gekozen. Android geeft geen geslacht van een stem.
   0.37.0-beta gepubliceerd (LV1a, MK1c, MK2a–MK6a; proef 22 dec geslaagd). Opmerking Peter: wennen aan wisselende stemmen
   (Nederlandse mannenstem, Franse vrouwenstem); tip gegeven: per taal een stem kiezen in de Google-spraakengine. Idee
   (later, alleen na voorstel): voorkeur man/vrouw voor de stem in WikiPoi. Eigen POI's blijven onvertaald (Peter 22 dec: "goed
   om daarmee te leven"; vertalen doet hij zo nodig vooraf, een CSV per taal).
   Infodocument markering voor EuroPoi (MK4a, keuzes EM1a–EM4a): https://claude.ai/artifact/N99LESB9BvsvVBp5hufo8M
1. **Testrit 0.23.1** nog te rijden (Cammock/Twentekanaal met "ook bij de route melden"); daarna
   beslissen over **W1/E1** (kleine POI binnen een grote cirkel belandt vaak in "Later beluisteren").
2. **Taalrollen 0.24.x** klaar (0.24.0–0.24.7). **ElevenLabs (L1): klaar**, met het scherm uit sinds 0.33.3-beta (proefrit
   9 dec geslaagd). Nog te testen: mp3 van een eigen POI (Staringkoepel) met het scherm uit; lange route (0.34.0) op de telefoon. Na 0.30.0-beta: Peter test **Achtergrond-GPS** met het scherm
   uit en met een andere app vooraan (Poco/HyperOS: batterijbesparing); gaat dat goed → gewone keuze, standaard
   aan (B1a).
   Proefrit 2 (3 dec): triggers + voorlezen op de achtergrond werken; fietsbel niet (HTML-audio) →
   **0.30.1-beta: N1a + N2a** + **0.30.2-beta: Z1a** (accu); proefrit 4 dec: GPS, triggers, voorlezen en bel (scherm
   uit) goed, melding hing (→ **0.30.3-beta: M1a/M2a/M5a**), Spotify niet zachter (→ M4, later). Proefrit 0.30.3 (4 dec
   middag): ± 10 bellen, melding bleef staan (→ **0.30.4-beta**), mp3 eigen POI niet op de achtergrond. Proefrit
   0.30.6 (5 dec): één bel per POI, melding weg, kaart na de start: goed; mp3 Staringkoepel op de achtergrond nog
   niet (→ **0.30.7-beta**; proefrit 5 dec middag: muziek zachter werkt, bel/melding goed; mp3 op de achtergrond nog
   niet getest; gepubliceerd, updatemelding werkt). **0.31.0-beta** gebouwd 5 dec; proefrit 6 dec: geen posities met het scherm uit (scherm direct na de start uit) →
   **0.31.1-beta** (G1a–G3a, T1a, K1a–K4a; droog getest 6 dec: balk goed, trilling te zwak, startvenster + balk dubbel) →
   **0.31.2-beta** (V1a–V5a, T2a): testrit geslaagd op Poco én Motorola (R10a), **gepubliceerd 7 dec**. **0.32.0-beta** (N2d-b, foto in de melding): proefrit 7 dec zonder foto (zie boven) → **0.32.1-beta** (proefrit 8 dec: nog geen foto, zie boven) → **0.32.2-beta** (F7a/F8a): proefrit 8 dec 11:54 geslaagd ("foto's vooraf: 2 van 2 (browser 2, Android 0); adres:
   thumb.wikimedia.org", melding Hervormde kerk "[foto]" met het scherm uit; HyperOS zet het fotootje links); publiceren (P1a, Peter).
   Accu vergelijken → evt. Z2 (GPS zuiniger). Daarna eventueel N3 (zwevende popup), zie OVERDRACHT.md.
3. Na de bèta: straal per POI/meldingen met knoppen, zie "Op weg naar 1.0.0".
   Idee (later): categoriewoord ook voor Gebouwd erfgoed (C1b) of het soort gebouw uit Wikidata (P31).
   Idee: Burg Bentheim e.d. ("Schloss" i.p.v. "Burg" in Wikidata) worden door Kastelen gemist.
4. Geparkeerd: Android Auto (vereist Google Play), native FLP-plugin, offline rijden (O1/O2/O5).

## Bewust niet veranderen

UTF-8-BOM en CRLF in EuroPoi-CSV (uitzondering sinds 0.35.0-beta: de CSV "zonder accenten" heeft geen BOM); `radius` 0 in export; npm-kwetsbaarheden; geen
`ACCESS_BACKGROUND_LOCATION`; geen `@capacitor/preferences`; geen APK's in de repo.

## Seintjes voor EuroPoi

Wijzigingen die ook voor EuroPoi nuttig zijn (keuzevenster, Later beluisteren, track-segmenten,
positiefilter met terugval, CSV-foutmeldingen nog Nederlands) niet in EuroPoi zelf doorvoeren, maar
aan Peter melden.
