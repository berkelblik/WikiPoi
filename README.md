# WikiPoi

**WikiPoi** is een gratis Android-app (met een webversie) die bezienswaardigheden langs je fiets- of
wandelroute zoekt en ze onderweg **voorleest**. De teksten komen uit Wikipedia en Wikidata; je kunt ook je
eigen bezienswaardigheden toevoegen, met eigen tekst of eigen mp3's. Open source, licentie GPL-3.0.

**Status: bèta (0.39.0-beta), op weg naar 1.0.0.** De app werkt en wordt op Android getest; de teksten komen uit Wikipedia en
kunnen fouten bevatten.

## Downloaden

- **Android**: APK via de [releasepagina](https://github.com/berkelblik/WikiPoi/releases) (niet in de Play
  Store). Stap voor stap: [Installeren en bijwerken](docs/INSTALLEREN.md) ·
  [Installing and updating](docs/INSTALL.en.md).
- **Webversie** (iPhone, computer): https://wikipoi.europoi.nl — zonder installatie, met beperkingen (geen
  rit met het scherm uit, geen offline mp3's).

## Gebruik

- **[Handleiding](docs/HANDLEIDING.md)** (Nederlands)
- **Privacy**: [privacyverklaring](docs/PRIVACY.md) · [privacy statement](docs/PRIVACY.en.md)

In het kort: je kiest een GPX-route, WikiPoi zoekt de bezienswaardigheden in een strook langs die route,
haalt de korte Wikipedia-teksten op en leest ze onderweg voor zodra je in de buurt komt.

1. **Route** — kies een GPX-bestand (track of route).
2. **Bronnen** — Wikidata/Wikipedia, je eigen POI's uit een CSV, of beide.
3. **Categorieën** — vink aan wat je zoekt (kerken, molens, kastelen, natuur, …) en eventueel
   OpenStreetMap.
4. **Zoeken** — WikiPoi doorzoekt Wikidata (en desgewenst OpenStreetMap) langs de route.
5. **Kaart** — route en POI's op de kaart; met een schuifje stel je de breedte van de strook in.
6. **Samenvattingen** — de korte Wikipedia-tekst per POI, eventueel vertaald met DeepL en voorgelezen met een
   natuurlijke stem van ElevenLabs (allebei met een eigen sleutel, niet verplicht).
7. **Exporteren** (optioneel) — als CSV voor [EuroPoi](https://github.com/berkelblik/EuroPoi).
8. **Onderweg** — WikiPoi volgt je positie en leest elke POI voor met een fietsbel, de richting op de klok
   ("op 2 uur") en de tekst, in de Android-app ook met het scherm uit of een andere app vooraan. Het zwarte
   **eco-scherm** spaart de accu. Met **Simulatie** speel je de route thuis na, zonder GPS.

De bediening is er in zes talen (nl, en, de, fr, es, it). Voorlezen kan in ±30 talen; de aankondigingen
volgen de taal van je telefoon. Je kiest zelf of je overal een mannen- of vrouwenstem wilt horen.

## Verhouding tot EuroPoi

WikiPoi is een spin-off van [EuroPoi](https://github.com/berkelblik/EuroPoi), de GPS-gestuurde
audio-POI-app. Begonnen als hulpmiddel om automatisch een EuroPoi-CSV te maken, is WikiPoi uitgegroeid tot
een zelfstandige app die zelf voorleest. De export naar EuroPoi blijft bestaan: zie
[`src/europoi-csv.js`](src/europoi-csv.js) (Plus Code-encoder + CSV-writer, compatibel met de
EuroPoi-referentie-export: UTF-8 BOM + CRLF).

## Architectuur

```
GPX-route
   │
   ▼
[ Route-buffer berekenen ]         zoekstrook (standaard ~400m) aan weerszijden
   │                               van de lijn — zie "Twee afstandsbegrippen"
   ▼
[ Wikidata SPARQL-query ]          POI's van de gekozen categorieën binnen de
   │                               strook; dichtbij elkaar liggende items
   │                               worden samengevoegd
   │  (aangevuld met OpenStreetMap)
   ▼
[ Wikipedia-samenvatting ophalen ] 2-3 zinnen per POI, via /page/summary/
   │
   ▼
[ Kaart / preview ]                gebruiker ziet gevonden punten + afstand
   │                               tot de route en stelt de strook in
   ▼
[ EuroPoi-CSV genereren ]          src/europoi-csv.js (hergebruikt);
   │                               category = routenaam, radius = 0
   │                               (eigen POI's: radius uit hun CSV)
   ▼
CSV klaar voor import in EuroPoi
```

### Twee afstandsbegrippen

WikiPoi onderscheidt bewust twee verschillende afstanden, die niet hetzelfde zijn:

| Parameter | Doel | Typische waarde |
|---|---|---|
| **Zoekstraal** | Hoe ver van de route Wikidata/OSM wordt doorzocht naar kandidaten | ~400m (ruim, om niets te missen) |
| **Strook (corridor)** | Welke gevonden punten in de CSV komen | Schuifje in de app (50–500m) |

Door ruim te zoeken maar de strook apart instelbaar te houden, kan de gebruiker na het zoeken — zonder opnieuw te hoeven zoeken — bepalen welke gevonden punten relevant genoeg zijn om mee te nemen.

De **triggerstraal** (vanaf welke afstand EuroPoi de audio afspeelt) bepaalt WikiPoi voor gevonden POI's bewust niet: het `radius`-veld in de CSV staat voor die POI's op 0. EuroPoi kiest dan zelf de juiste straal, op basis van de vervoerswijze en, in route-modus, de afstand van het punt tot de route. Eigen POI's uit een ingelezen CSV houden hun eigen `radius`: een waarde groter dan 0 geldt als triggerstraal (ook onderweg in WikiPoi zelf), 0 betekent de straal van de vervoerswijze. Hun plek komt bij voorkeur uit de pluscode (sinds 0.19.2); lat/lng is de reserve.

### Koppeling met EuroPoi's trigger-mechanisme

EuroPoi triggert een POI alleen wanneer het `category`-veld van die POI *exact* overeenkomt met de naam van de ingeladen route (GPX-bestand). Omdat WikiPoi de route al vooraf inleest, vult het automatisch `category` met de routenaam (uit de `<name>`-tag in de GPX, met de bestandsnaam als fallback) voor elke gevonden POI. Zo werkt de gegenereerde CSV meteen correct in EuroPoi, zonder dat de gebruiker dat handmatig hoeft aan te passen.

Voordat de definitieve CSV wordt gegenereerd, toont WikiPoi een **preview**: alle gevonden punten met hun afstand tot de route. De gebruiker stelt daar de breedte van de strook in en ziet direct welke punten daarmee wel of niet in de CSV komen.

## Bouwstenen (modulair, zoals ook EuroPoi is opgezet)

De gedeelde modules staan in `src/` en worden door de app gebruikt:

- **`src/route-buffer.js`** — leest een GPX-track of -route en bepaalt of een punt binnen de zoekstrook ligt
- **`src/poi-categories.js`** — de vaste, aanvinkbare categorieën met hun Wikidata-QID's en OSM-tags
- **`src/wikidata-search.js`** — SPARQL-query naar de Wikidata Query Service, met herhaalpogingen bij drukte en samenvoegen van items op dezelfde plek
- **`src/osm-fallback.js`** — aanvullende zoekactie via OpenStreetMap/Overpass
- **`src/wikipedia-summary.js`** — haalt Wikipedia-samenvattingen op en kort ze in
- **`src/europoi-csv.js`** — Plus Code-encoder + CSV-writer (overgenomen uit EuroPoi's `gpx2europoi.html`, ongewijzigd qua uitvoerformaat)
- **`src/test-wikidata-dedupe.js`** en **`src/test-osm-dedupe.js`** — netwerkloze tests van het samenvoegen en ontdubbelen

Daarnaast:

- **`app/`** — de React/Capacitor-app (Android); de kaart staat in `app/src/components/RouteMap.jsx`
- **`examples/`** — GPX-testroutes

Elk blokje is losstaand testbaar en vervangbaar — als een van de externe bronnen (Wikidata, Wikipedia, OSM) van API verandert, hoeft alleen dat blokje aangepast te worden.

## Meewerken

Zie [`CONTRIBUTING.md`](CONTRIBUTING.md). Dit project is open-source; iedereen die kan programmeren mag meebouwen of verbeteren.

## Licentie

Copyright (C) 2026 Peter Drukker (en diens rechthebbenden).

WikiPoi is vrije software: je mag het verspreiden en/of aanpassen onder de voorwaarden van de **GNU General Public License**, zoals gepubliceerd door de Free Software Foundation, uitsluitend versie 3 (`GPL-3.0-only`). Wie een aangepaste versie verspreidt, moet die onder dezelfde licentie openbaar maken. WikiPoi wordt verspreid in de hoop dat het nuttig is, maar ZONDER ENIGE GARANTIE. Zie het bestand [`LICENSE`](LICENSE) voor de volledige tekst.

De Plus Code-encoder in `src/europoi-csv.js` is een poort van Google's officiële [Open Location Code](https://github.com/google/open-location-code)-implementatie (Apache License 2.0) en behoudt die licentie/copyright-notice. Apache 2.0-code mag in een GPL-3.0-project worden opgenomen.

### Gegevensbronnen

De licentie hierboven geldt voor de programmacode. Voor de gegevens die WikiPoi ophaalt, en dus voor de inhoud van de gemaakte CSV-bestanden, gelden de voorwaarden van de bronnen:

- **Wikidata** — [CC0](https://creativecommons.org/publicdomain/zero/1.0/) (vrij te gebruiken)
- **Wikipedia**-samenvattingen — [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (bronvermelding en gelijk delen)
- **OpenStreetMap** — [ODbL](https://www.openstreetmap.org/copyright) (bronvermelding: © OpenStreetMap-bijdragers)

Wie gemaakte CSV-bestanden openbaar deelt, vermeldt daarbij de bronnen.

## Gerelateerd

- [EuroPoi](https://github.com/berkelblik/EuroPoi) — de app zelf (PWA + AndroidLite)
- [www.europoi.nl](https://www.europoi.nl) — publieksgerichte site met de handmatige CSV-conversietool en gebruiksinstructies
