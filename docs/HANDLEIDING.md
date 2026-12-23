# Handleiding WikiPoi

**Voor versie 0.39.1-beta · december 2026 · Nederlands**

WikiPoi is een gratis app voor Android (en een webversie) die bezienswaardigheden langs je fiets- of
wandelroute zoekt en ze onderweg **voorleest**. De teksten komen uit Wikipedia en Wikidata; je kunt ook
je eigen bezienswaardigheden toevoegen. WikiPoi is open source (licentie GPL-3.0).

> **Let op het verkeer.** WikiPoi is gemaakt om te luisteren, niet om naar te kijken. Stel alles in
> vóór vertrek en kijk onderweg niet naar het scherm.

Deze handleiding bestaat uit korte, losse hoofdstukken. Elk hoofdstuk is op zichzelf te lezen. Achterin
staan een **lijst met begrippen** en **veelgestelde vragen**.

## Inhoud

1. [Wat doet WikiPoi?](#1-wat-doet-wikipoi)
2. [Hoe installeer en bijwerk ik WikiPoi?](#2-hoe-installeer-en-bijwerk-ik-wikipoi)
3. [Hoe ziet het scherm eruit?](#3-hoe-ziet-het-scherm-eruit)
4. [Hoe bereid ik een rit voor? (stap 1 t/m 7)](#4-hoe-bereid-ik-een-rit-voor-stap-1-tm-7)
5. [Hoe gebruik ik WikiPoi onderweg? (stap 8)](#5-hoe-gebruik-ik-wikipoi-onderweg-stap-8)
6. [In welke taal hoor en zie ik alles? (Taal)](#6-in-welke-taal-hoor-en-zie-ik-alles-taal)
7. [Hoe werkt vertalen met DeepL?](#7-hoe-werkt-vertalen-met-deepl)
8. [Hoe gebruik ik eigen POI's uit een CSV?](#8-hoe-gebruik-ik-eigen-pois-uit-een-csv)
9. [Welke instellingen zijn er?](#9-welke-instellingen-zijn-er)
10. [Wat is het verschil met de webversie?](#10-wat-is-het-verschil-met-de-webversie)
11. [Hoe deel ik het logboek of een track?](#11-hoe-deel-ik-het-logboek-of-een-track)
12. [Wat doe ik als iets niet werkt?](#12-wat-doe-ik-als-iets-niet-werkt)
13. [Privacy in het kort](#13-privacy-in-het-kort)
14. [Begrippen](#14-begrippen)
15. [Veelgestelde vragen](#15-veelgestelde-vragen)

---

## 1. Wat doet WikiPoi?

- Je kiest een **route** (een GPX-bestand van je fiets- of wandeltocht).
- WikiPoi zoekt **bezienswaardigheden (POI's)** in een strook langs die route: kerken, molens, musea,
  kastelen, natuurgebieden en meer. De gegevens komen uit **Wikidata** en **Wikipedia** (en desgewenst
  OpenStreetMap).
- Per POI haalt WikiPoi een korte **samenvatting** uit Wikipedia op, in de taal die jij kiest.
- **Onderweg** volgt WikiPoi je GPS-positie. Kom je bij een POI, dan klinkt een fietsbel en leest de
  telefoon de naam, de richting ("op 2 uur") en de samenvatting voor.
- Je kunt ook **eigen POI's** gebruiken uit een CSV-bestand, met eigen tekst en eventueel een eigen
  mp3-opname.
- WikiPoi kan de gevonden POI's ook **exporteren** als CSV voor de app EuroPoi.

**Let op:** de teksten komen uit Wikipedia en kunnen fouten bevatten.

---

## 2. Hoe installeer en bijwerk ik WikiPoi?

WikiPoi staat **niet** in de Google Play Store. Je installeert de app als APK-bestand vanaf GitHub
(https://github.com/berkelblik/WikiPoi/releases). De volledige stap-voor-stap-uitleg, ook over de
waarschuwing van Google Play Protect, staat in **[Installeren en bijwerken](INSTALLEREN.md)**
(Engels: [INSTALL.en.md](INSTALL.en.md)).

Het belangrijkste in het kort:

- Nodig: Android **7.0 of nieuwer**. Geen Android? Gebruik de webversie (https://wikipoi.europoi.nl).
- Sta bij de eerste installatie "Onbekende apps installeren" toe voor je browser; bij een melding van
  Play Protect: **Meer details → Toch installeren**.
- Sta **locatie** toe (nauwkeurig, tijdens gebruik van de app).
- **Bijwerken**: installeer de nieuwe APK **over de oude heen**. Verwijder de oude app **niet** eerst: dat
  wist je sleutels (DeepL, ElevenLabs), instellingen, vertalingen, gemaakte stemmen en eigen mp3's.
- Bij **"App niet geïnstalleerd"**: niet verwijderen, maar melden bij de maker.
- WikiPoi kan zelf melden dat er een nieuwe versie is (**Instellingen → Updates**); in die melding staat
  ook de link **"Hoe bijwerken?"**. Bijwerken doe je altijd zelf.

### Nieuw icoon wordt niet getoond?

Android onthoudt het oude icoon soms even. Start de telefoon opnieuw op.

---

## 3. Hoe ziet het scherm eruit?

- **Bovenaan**: het icoon, de naam WikiPoi, de versie, en twee knoppen:
  - **⚙ Instellingen** — taal, voorleestaal, DeepL, corridor, vervoerwijze en meer (hoofdstuk 9).
  - **ⓘ Over** — versie, licentie, bronnen, privacy en de knop "Welkomstmelding opnieuw tonen".
- **Daaronder acht kaarten**, van boven naar beneden: 1 Route, 2 Bronnen, 3 Categorieën, 4 Zoeken,
  5 Kaart, 6 Samenvattingen, 7 Exporteren, 8 Onderweg.
- Je werkt ze van boven naar beneden af. Stap 7 (exporteren) is alleen nodig als je EuroPoi gebruikt.

---

## 4. Hoe bereid ik een rit voor? (stap 1 t/m 7)

Doe dit thuis, met internet (wifi).

### Stap 1 — Route

Tik op **GPX kiezen** en kies het GPX-bestand van je route (bijvoorbeeld gemaakt met Komoot,
RouteYou of een fietsrouteplanner). WikiPoi toont hoeveel routepunten het bestand heeft.

### Stap 2 — Bronnen

Kies waar WikiPoi moet zoeken:

- **Wikidata/Wikipedia** — de categorieën van stap 3 (standaard).
- **Alleen eigen POI's** — alleen uit je eigen CSV; geen internet nodig.
- **Beide** — Wikidata/Wikipedia én je eigen POI's.

Hier voeg je ook je eigen CSV en audiobestanden toe (zie hoofdstuk 8). Onderaan staat welke
voorleestaal is ingesteld; wijzigen doe je via ⚙ Instellingen.

### Stap 3 — Categorieën

Vink aan welke soorten bezienswaardigheden je wilt horen, bijvoorbeeld Kerken, Molens, Musea, Kastelen,
Oorlogsgeschiedenis, Archeologie en Natuurgebieden. Daarnaast zijn er **verzamelcategorieën** (zoals
Gebouwd erfgoed, Prehistorie & archeologie, Waterstaat & infrastructuur, Kunst & gedenktekens), waarvan
je er maar een beperkt aantal tegelijk kunt kiezen.

**Ook OpenStreetMap doorzoeken** vindt soms extra punten, maar maakt het zoeken trager.

### Stap 4 — Zoeken

Tik op **POI's zoeken**. WikiPoi bepaalt eerst de **taal van het land** langs de route, zoekt daarna de
POI's en toont het aantal. Ook staat er welke voorleestaal wordt gebruikt en, bij een route door meer
landen, hoeveel POI's per landtaal (bijv. "Nederlands (34 POI's), Duits (12 POI's)").

Heb je daarna de voorleestaal gewijzigd? Dan meldt stap 4 dat je **opnieuw moet zoeken** om de teksten
in de nieuwe taal te krijgen.

Lukt het zoeken niet (geen verbinding, server te druk), dan zie je een melding in gewone taal en een knop
**Opnieuw proberen**.

**Houd WikiPoi open tijdens het zoeken** (sinds 0.34.1-beta). Gaat het scherm uit of open je een andere app,
dan zet Android WikiPoi stil en stopt het zoeken. Daarom houdt WikiPoi het scherm aan zolang het zoekt (stap 4)
of samenvattingen ophaalt (stap 6); er staat dan "Houd WikiPoi open tot dit klaar is". Daarna mag het scherm
weer uit. (Tijdens het fietsen, stap 8, werkt WikiPoi wél met het scherm uit.)

**Lange routes** (sinds 0.34.0-beta). Een route **langer dan 150 km** zoekt WikiPoi **in stukken van ± 25 km**,
één voor één; de voortgang staat erbij ("stuk 12 van 44"). Wikidata kan een heel grote route niet in één keer
doorzoeken: tot 0.34.0-beta gaf bijvoorbeeld Arnhem–Praag (1.100 km) daardoor geen enkele POI. Duurt een stuk
toch te lang, dan splitst WikiPoi het vanzelf in kleinere stukken (tot ± 6 km); is Wikidata even te druk, dan
wacht WikiPoi en probeert het opnieuw. Alle stukken samen geven één lijst; een POI die in twee stukken
voorkomt, telt één keer. Na afloop staat er bijv. "Lange route (1096 km): gezocht in 44 stukken." Een lange
route zoeken kan **enkele minuten tot een kwartier** duren: doe het thuis, vóór de reis, met wifi.
Lukt een paar stukken niet, dan zie je hoeveel ("3 van de 44 stukken niet gelukt") en een knop
**Ontbrekende stukken opnieuw zoeken**: die zoekt alleen de stukken die nog ontbreken. Een route tot en met 150 km
(bijv. een dagtocht van 80 km) zoekt WikiPoi in één keer, zoals altijd; duurt dat bij uitzondering te lang, dan
gaat WikiPoi vanzelf verder in kleinere stukken.

### Stap 5 — Kaart

De kaart toont je route, de **corridor** (de strook aan weerszijden van de route) en de gevonden POI's.

- Met de schuif stel je de **breedte van de corridor** in (50–500 m aan weerszijden; standaard 250 m).
  Een bredere corridor geeft meer POI's, maar ook POI's die verder van de weg liggen.
- **Doen mee** — de POI's die onderweg worden voorgelezen (lijst in- en uitklapbaar).
- **Niet opgenomen** — POI's buiten de corridor of zonder tekst. **Vink een POI aan** om hem toch mee te
  nemen ("zelf gekozen"). Hij krijgt dan een grote cirkel die tot over de route reikt, zodat hij wordt
  voorgelezen als je het dichtstbijzijnde punt van de route nadert. Met **Alles aanvinken** neem je ze
  allemaal mee.
- Overlappen de cirkels van zelf gekozen POI's elkaar, dan waarschuwt WikiPoi dat je onderweg veel
  meldingen kunt krijgen.
- Bij zelf gekozen POI's buiten de corridor kun je **ook bij de route melden** aanzetten.
- Rechtsboven wissel je tussen de gewone kaart (**OSM**) en de satellietkaart (**SAT**).
- Klopt er iets niet op de gewone kaart? Tik rechtsonder op **Kaartfout melden** (sinds 0.39.1-beta). Je geeft het dan
  door aan OpenStreetMap, de vrijwilligers die de kaart maken.

### Stap 6 — Samenvattingen

WikiPoi haalt per POI de Wikipedia-samenvatting op. Open de lijst om per POI te zien:

- welke tekst wordt voorgelezen en uit welk artikel;
- of het artikel **via de ligging** is gevonden (Wikidata had geen artikel in die taal);
- of de tekst **vertaald** is ("Vertaald uit het Duits met DeepL.");
- of er geen artikel is. Dan maakt WikiPoi soms een korte zin uit Wikidata.

**Ook POI's zonder tekst melden**: zet dit aan als je ook POI's zonder samenvatting wilt horen (dan
alleen de naam of een korte omschrijving).

Samenvattingen die nog niet zijn opgehaald, worden bij het starten van de rit (stap 8) of bij het
exporteren (stap 7) alsnog opgehaald.

**Stem maken met ElevenLabs** (sinds 0.33.0-beta, alleen in de app, met een eigen ElevenLabs-sleutel): de knop
"Stem maken met ElevenLabs (12 POI's, ± 8.400 tekens)" laat ElevenLabs de naam en de samenvatting van de
POI's alvast uitspreken. Dat gebeurt **niet vanzelf**, zodat je zelf bepaalt wanneer er tegoed wordt gebruikt.
Sinds 0.33.1-beta staat de knop er ook bij **"Alleen eigen POI's"**: dan maakt ElevenLabs een stem van hun eigen
beschrijving (eigen POI's met een eigen mp3 houden die mp3).
Zie [6.10](#610-hoe-werkt-voorlezen-met-elevenlabs).

### Stap 7 — Exporteren (optioneel, voor EuroPoi)

Maakt een CSV-bestand voor de app EuroPoi. Vul de **routenaam** in: die wordt in EuroPoi de categorie en
moet gelijk zijn aan de naam van de route in EuroPoi. Tik op **CSV delen of opslaan**.

- **Tekst zonder naam vooraan.** EuroPoi zegt bij elke POI zelf de naam ("Naam. Op 80 meter. Op 2 uur.") en
  leest daarna de tekst. Daarom staat de naam niet meer vooraan in de kolom desc (sinds 0.35.0-beta).
- **Taal van de tekst** staat in de kolom **lang** (bijv. `de`; na een vertaling met DeepL de taal van de
  vertaling). Weet WikiPoi de taal niet zeker, dan blijft het veld leeg. EuroPoi (vanaf v1.9.14) leest de
  tekst voor met een stem van die taal; in EuroPoi v1.9.16 kies je de taal ook zelf in het bewerkscherm.
  WikiPoi neemt de kolom bij eigen POI's mee (zie 8.1).
- **Taal van de naam** staat in de kolom **namelang** (sinds 0.36.0-beta, bijv. `fr` voor
  "Charleville-Mézières"): de taal waarin WikiPoi de naam zelf uitspreekt. Heeft de naam geen vaste taal, dan
  staat er de taal van de tekst. EuroPoi (vanaf v1.9.17) zegt de naam met een stem van die taal; de
  aankondiging ("Op 80 meter") blijft in de taal van EuroPoi. Eigen POI's houden hun namelang uit hun CSV.
- **Pluscode van 11 tekens** (vakje van ± 3 m). EuroPoi herkent een POI aan zijn pluscode; met 10 tekens
  (± 14 m) werden twee POI's vlak bij elkaar (een kerk en een monument ernaast) in EuroPoi één POI. Let op:
  lees je een oude export van dezelfde route opnieuw in EuroPoi in, dan staan de POI's er dubbel in. Vanaf
  EuroPoi v1.9.15 komt de plek uit lat/lng (± 0,1 m); eerder zette EuroPoi een POI op de hoek van het vakje.
- **Gemaakte stemmen meesturen** (alleen in de app, als je met ElevenLabs stemmen hebt gemaakt): de stemmen
  gaan als losse mp3-bestanden mee, met de pluscode als naam (bijv. `9F47357CHJ9.mp3`). Bewaar ze op de
  telefoon en koppel ze in EuroPoi met **Bulk audio**. Wil je alleen de CSV, haal het vinkje dan weg.
- **Zonder accenten (voor Google Spreadsheets)**: alleen aanzetten als je het bestand in Google
  Spreadsheets wilt bekijken of bewerken. Windmühle wordt dan Windmuehle, église wordt eglise; het bestand
  krijgt "-zonder-accenten" in de naam. Voor EuroPoi uit laten: daar klinkt de naam met accenten beter.

---

## 5. Hoe gebruik ik WikiPoi onderweg? (stap 8)

### Starten

1. Kies je **vervoerwijze**. Die bepaalt hoe vroeg een POI wordt gemeld:
   - **Wandelaar** — 30 m vooraf
   - **Fietser** — 100 m vooraf (standaard)
   - **Motorrijder** — 160 m vooraf
2. Zet eventueel **Track opnemen** aan: WikiPoi legt dan je afgelegde weg vast (pauzeert vanzelf bij
   stilstand).
3. Tik op **Route starten**. Ontbreken er nog samenvattingen, dan haalt WikiPoi die eerst op (internet
   nodig). Met **Nu starten zonder** start je meteen; de teksten worden dan onderweg nog gebruikt zodra
   ze binnen zijn.
4. De route start meteen: je ziet de kaart met je positie en de eerstvolgende POI's. Het scherm gaat niet
   vanzelf uit. (Tot 0.31.1-beta kwam hier eerst een venster "Hoe wil je onderweg kijken?"; dat is vervallen.)
5. Laat het scherm **een paar seconden aan**. Bovenaan staat eerst een gele balk **"GPS wordt gestart — even
   het scherm aan laten."** Zodra de GPS klaar is, **trilt de telefoon twee keer** en wordt de balk groen:
   **"Klaar: je kunt het scherm nu uitzetten of een andere app openen."** In de groene balk staan:
   - de knop **Eco-scherm** — zwart scherm, en bij een POI de wijzer op de klok en de foto; spaart de accu.
     Met **3× snel tikken** ga je terug naar het gewone scherm;
   - **×** — balk weg, je houdt de kaart en de lijst in beeld.

   Je kunt nu ook gewoon het **scherm uitzetten** of een **andere app** openen (bijv. navigatie of muziek):
   WikiPoi blijft vertellen, met een fietsbel en een melding (zie hieronder). De groene balk verdwijnt dan
   vanzelf. Tijdens de rit kun je het eco-scherm altijd openen met de knop **Eco-scherm** onder Route stoppen.
   Heb je het scherm toch meteen uitgezet, zet het dan één keer weer aan: WikiPoi start de GPS opnieuw en je
   ziet **"GPS opnieuw gestart — je kunt het scherm nu uitzetten of een andere app openen."** Daarna werkt het
   ook met het scherm uit (sinds 0.31.1-beta).
   Per ongeluk gestart? Tik op **Route stoppen**.

**Eco-scherm is niet hetzelfde als "op de achtergrond".** Het eco-scherm ziet er zwart uit, maar het scherm
staat **aan** en WikiPoi draait gewoon op de voorgrond. Zet je het scherm uit of open je een andere app,
dan werkt WikiPoi op de achtergrond verder (**Achtergrond-GPS**, zie hieronder). Bij de **simulatie**
en in de webversie moet het scherm altijd aan blijven; de gele balk bovenaan zegt dat ook (met de
knop Eco-scherm).

**Scherm uit?** Sinds 0.31.0-beta gebruikt de app bij een echte rit altijd **Achtergrond-GPS**: WikiPoi blijft
werken met het scherm uit of een andere app vooraan, met een vaste melding "WikiPoi volgt uw route" in de
meldingenbalk zolang de rit loopt. Bij de eerste start kan Android om toestemming voor meldingen vragen.
Op sommige telefoons (o.a. Xiaomi/Poco) moet je bij de app-instellingen de batterijbesparing voor WikiPoi
uitzetten, anders stopt Android WikiPoi met het scherm uit. Lukt Achtergrond-GPS niet (bijv. geen
toestemming), dan neemt de gewone GPS het over en zie je "Met het scherm uit werkt WikiPoi nu niet; houd
het scherm aan." (Tot 0.30.7-beta was Achtergrond-GPS een proefoptie onder Testen.)

**Melding bij een POI** (sinds 0.30.1-beta): staat het scherm uit of heb je
een andere app vooraan (bijv. een navigatie- of muziekapp), dan klinkt de fietsbel als **meldingsgeluid**
en komt er een melding bij, bijv. "🕑 Hervormde kerk — op 2 uur · 100 m". Sinds 0.30.3-beta springt die
melding **niet** over je navigatie- of muziekapp heen: onderweg hoort je aandacht bij de weg, WikiPoi
vertelt het je. Je ziet alleen een speldje in de statusbalk en de melding op het vergrendelscherm. Sta je
stil, trek dan de meldingenlijst omlaag: daar staat de melding. Sinds 0.32.0-beta zit er een **foto** van
de POI in (de foto die je ook op het eco-scherm ziet): dichtgeklapt een klein fotootje rechts, **uitgeklapt**
(omlaag vegen op de melding) een grote foto. Heeft de POI geen foto, dan staat er het begin van de
toelichting. Richting en afstand in de melding
gelden voor het moment dat de POI aan de beurt kwam; je hoort **één bel per POI**. Buiten de cirkel
verdwijnt de melding vanzelf. **Tik** je erop,
dan opent WikiPoi met het eco-scherm voor die POI, mét foto.

- De bel volgt het **meldingsvolume** van je telefoon, niet het mediavolume. Staat je telefoon op stil,
  trillen of **Niet storen**, dan hoor je geen bel; het voorlezen gaat wel door.
- In de Android-instellingen (Apps → WikiPoi → Meldingen) heet deze soort melding **"POI in de buurt"**.
  Daar kun je hem ook uitzetten of het geluid veranderen.
- De foto's haalt WikiPoi **bij de start van de rit** al op (zolang het scherm nog aan is) en bewaart ze
  tijdelijk in de app; zo komt de melding met foto meteen, ook waar je onderweg geen bereik hebt. Bij de
  volgende rit worden ze gewist. Ontbreekt een foto toch, dan probeert WikiPoi hem bij de melding nog even
  op te halen (hoogstens 2 seconden); lukt dat niet, dan komt de melding zonder foto.

**Muziek en mp3 met het scherm uit** (sinds 0.30.7-beta, alleen als WikiPoi niet in beeld is):
- Luister je naar muziek (bijv. Spotify), dan gaat die **zachter** zolang WikiPoi een POI voorleest of een
  mp3 afspeelt, en daarna weer op het oude volume. (Sommige muziekapps pauzeren in plaats van zachter te
  gaan.) Met WikiPoi in beeld of met het eco-scherm verandert er niets.
- Een **mp3 van een eigen POI** en een **ElevenLabs-stem** spelen ook met het scherm uit of een andere app
  vooraan (sinds 0.33.3-beta echt; daarvoor begon het afspelen dan niet): eerst de bewaarde kopie, anders de
  link. Lukt dat niet binnen 7 seconden, of is het bewaarde bestand weg, dan wordt de tekst voorgelezen.

### Wat hoor je bij een POI?

1. Een **fietsbel**.
2. De **aankondiging**: de richting op de klok ("op 2 uur") en, als de POI verder weg ligt, de afstand.
3. De **naam** van de POI.
4. De **samenvatting** (of je eigen mp3 bij een eigen POI).

Heb je in stap 6 een stem gemaakt met **ElevenLabs** (sinds 0.33.0-beta), dan klinken de naam en de
samenvatting met die stem; de aankondiging (klok, afstand) blijft de telefoonstem. Zie
[6.10](#610-hoe-werkt-voorlezen-met-elevenlabs).

Elke POI wordt **één keer** voorgelezen. Kom je later in dezelfde rit weer langs, dan hoor je hem
opnieuw als je eerst zijn cirkel uit bent geweest én de wachttijd voorbij is (instelbaar: 10, 30 of
60 minuten, of nooit).

### Eco-scherm

Een zwart scherm dat de accu spaart en alleen bij een POI iets toont. Je opent het met de knop **Eco-scherm**
in stap 8, tijdens een rit of simulatie.

- **1× tikken** = fietsbel (handig als waarschuwing voor anderen)
- **3× snel tikken** = terug naar het gewone scherm
- **Opnieuw beluisteren** = de laatste POI nog een keer

### Keuzevenster: meerdere POI's tegelijk

Liggen twee of meer POI's vlak bij elkaar, dan zegt WikiPoi bijvoorbeeld "Hier twee
bezienswaardigheden: …" en verschijnt een keuzevenster.

- Tik op de POI die je wilt horen. Kies je niets, dan wordt na de **afteltijd** (instelbaar: 5–20 s)
  de bovenste voorgelezen.
- **Allemaal later** zet ze in de lijst **Later beluisteren**. Bij een pauze (stilstand) biedt WikiPoi
  die lijst opnieuw aan.

### Stoppen

Tik op **Route stoppen**. Heb je een track opgenomen, dan kun je die opslaan als GPX of weggooien.
Daaronder staat het **logboek van de laatste rit** met **Logboek delen**: handig om een probleem te melden
(hoofdstuk 11).

### Simulatie: de route thuis naspelen

Onderaan stap 8 staat het inklapbare kopje **Simulatie** (tot en met 0.38.1-beta heette dit "Testen"):

- **Route thuis naspelen, zonder GPS** — zet dit vinkje aan en tik op **Simulatie starten**. WikiPoi rijdt de
  route dan na zonder GPS, zodat je thuis kunt horen hoe het werkt. Houd het scherm aan. Met ×1/×5/×10 versnel je de rit; met **Naar volgende POI** spring je verder. Sinds
  0.30.7-beta bewaart de simulatie geen track: "Track laatste rit …" blijft de laatste echte rit.
- Na een echte rit staat hier ook de regel "Filter laatste rit …": hoeveel GPS-metingen zijn gebruikt. Die is
  vooral handig bij een foutmelding.

---

## 6. In welke taal hoor en zie ik alles? (Taal)

WikiPoi gebruikt **vier soorten taal** tegelijk. Ze zijn los van elkaar in te stellen of worden
automatisch bepaald.

| Rol | Wat | Welke taal | Waar in te stellen |
|---|---|---|---|
| **Bediening** | knoppen, meldingen en teksten op het scherm | Nederlands, Engels, Duits, Frans, Spaans of Italiaans | ⚙ Instellingen → **Taal · Language** |
| **Aankondiging** | fietsbel-zin: richting ("op 2 uur"), afstand, "Hier twee …", pauzetekst | de **taal van de telefoon** | in de taalinstellingen van Android |
| **Voordracht** | de samenvatting die wordt voorgelezen | **voorleestaal 1e keus**, anders **2e keus**, anders de **taal van het land** | ⚙ Instellingen → **Voorleestaal** |
| **Naam** | de naam van de POI | voorleestaal 1 als die bestaat, anders de taal van het land of van het artikel; **nooit vertaald** | automatisch |

### 6.1 Hoe stel ik de bedieningstaal in?

⚙ Instellingen → **Taal · Language**. Kies **Automatisch (telefoon)** of een van de zes talen. Is de
telefoontaal geen van de zes, dan gebruikt WikiPoi Engels. Het logboek is altijd Nederlands.

### 6.2 Hoe stel ik de voorleestaal in?

⚙ Instellingen → **Voorleestaal**:

- **1e keus**: "Zoals de bediening" of een van ongeveer dertig talen (o.a. Nederlands, Engels, Duits,
  Frans, Spaans, Italiaans, Portugees, Deens, Zweeds, Noors, Fins, Pools, Tsjechisch, Hongaars, Grieks,
  Fries, Luxemburgs, Catalaans, Baskisch, Russisch, Oekraïens, Turks).
- **2e keus**: een andere taal, of **Geen**.

Per POI zoekt WikiPoi een Wikipedia-artikel in deze volgorde:

1. voorleestaal **1e keus**;
2. voorleestaal **2e keus**;
3. de **taal van het land** waar de POI ligt;
4. Engels, Frans, Duits.

De wijziging geldt vanaf de **volgende zoekactie**: tik in stap 4 op **Opnieuw zoeken**.

### 6.3 Wat is "de taal van het land"?

WikiPoi bepaalt **per POI** in welk land hij ligt (uit Wikidata) en wat de officiële taal daar is. Een
fietsroute van Enschede naar Gronau krijgt dus Nederlandse POI's met Nederlandse en Duitse POI's met
Duitse artikelen. In landen met meer officiële talen (België, Zwitserland) kijkt WikiPoi naar de taal
van de streek. Stap 4 toont de verdeling, bijvoorbeeld "Nederlands (34 POI's), Duits (12 POI's)".

### 6.4 Wat betekent "gevonden via de ligging"?

Soms heeft Wikidata voor een POI geen artikel in de gewenste taal, terwijl Wikipedia er wel een heeft
(bijvoorbeeld een artikel over het dorp of de kerk zonder koppeling). WikiPoi zoekt dan op de **plek**
van de POI in Wikipedia. Stap 6 meldt dit als "gevonden via de ligging".

### 6.5 In welke taal klinkt de naam?

- Bestaat er een naam in voorleestaal 1, dan die.
- Anders de naam in de taal van het land (bijv. "Hervormde kerk" in Nederland, "Burg Altena" in
  Duitsland), of de titel van het artikel dat wordt voorgelezen.
- Namen worden **nooit vertaald**, ook niet met DeepL: "Burg Altena" blijft "Burg Altena".
- De naam wordt uitgesproken met de stem van zijn eigen taal, zodat hij verstaanbaar blijft. Heeft een
  naam geen bepaalde taal, dan krijgt hij de stem van de samenvatting.
- Eigen POI's: staat in de CSV een kolom **namelang** (bijv. `fr`), dan klinkt de naam met die stem; anders
  met de stem van de telefoontaal (sinds 0.36.0-beta, zie 8.1).
- Eigen POI's, de **tekst**: klinkt sinds 0.37.0-beta met de stem uit de kolom **lang** (bijv. `de` voor een
  Duitse tekst); leeg = de stem van de telefoontaal. Losse woorden in een andere taal kun je in de tekst
  **markeren**, bijv. `[{fr}Bastogne]` (zie 8.1, "Woorden in een andere taal").

### 6.6 Wat is het categoriewoord ("Iglesia:")?

Klinkt de naam in een andere taal dan de aankondiging, dan zegt WikiPoi eerst wat voor soort plek het is,
in de taal van de aankondiging. Een Spaanssprekende telefoon hoort bij een Nederlandse kerk dus
"Iglesia: Hervormde kerk". Dit geldt voor kerken, molens, musea, kastelen en natuurgebieden, niet voor
eigen POI's.

### 6.7 Waarom zijn de aankondigingen in een andere taal dan de samenvatting?

De aankondiging ("op 2 uur", "Hier twee bezienswaardigheden") volgt de **taal van de telefoon**, zodat jij
altijd de richting begrijpt, ook als de samenvatting in een andere taal is. Dit werkt in ongeveer dertig
talen; de klokrichting ("op 2 uur") in Nederlands, Engels, Duits, Frans, Spaans, Italiaans en Portugees.
Kent WikiPoi de telefoontaal niet, of heeft de telefoon er geen stem voor, dan gebruikt WikiPoi de
bedieningstaal. In ⚙ Instellingen staat onder Voorleestaal welke taal de aankondigingen krijgen.

### 6.8 Welke stem leest voor?

WikiPoi gebruikt de **tekst-naar-spraak-stemmen van je telefoon**. Klinkt een taal slecht of helemaal
niet, installeer dan de stem voor die taal in de Android-instellingen (zoek in Instellingen op
"tekst-naar-spraak" of "spraakuitvoer"; de naam verschilt per telefoon).

Sinds 0.33.0-beta kan de naam en de samenvatting ook met een natuurlijke stem van **ElevenLabs** klinken
(zie 6.10).

**Soort stem: man of vrouw** (sinds 0.38.1-beta). Zonder keuze neemt Android in elke taal zijn eigen
standaardstem, en dan kan een Nederlandse mannenstem worden afgewisseld met een Franse vrouwenstem. Kies in
⚙ Instellingen → **Soort stem**:

- **Man** of **Vrouw**: WikiPoi neemt in **elke** taal vanzelf een stem van dat soort, voor de aankondiging, de
  naam, de tekst en gemarkeerde woorden (8.1). Je hoeft niet te weten welke talen er in je POI's voorkomen.
- **Zoals Android**: de standaardstemmen van de telefoon (zo staat het in het begin).

Android zegt zelf niet of een stem een man of een vrouw is. WikiPoi heeft daarom een ingebouwde lijst van
de stemmen van de **Google-spraakengine**. Met een andere spraakengine werkt Man/Vrouw niet; Instellingen zegt
dat dan. Voor sommige talen is geen mannenstem bekend (bijvoorbeeld Tsjechisch, Grieks, Hongaars, Fins,
Oekraïens en Roemeens): dan blijft het in die taal de standaardstem.

**Stem per taal** (sinds 0.38.0-beta). Wil je voor één taal toch een andere stem, kies die dan bij **Stem per
taal**. Zo'n vaste stem gaat voor op Soort stem:

1. Kies bij **Taal** de taal. De talen die in de POI's van je huidige route voorkomen staan bovenaan, met
   "(in route)".
2. Kies bij **Stem** "Stem 1", "Stem 2", … Achter het nummer staan het land van de stem (zoals Frankrijk of
   Canada) en **man**, **vrouw** of **?** (niet bekend). De bovenste keuze is wat WikiPoi vanzelf neemt:
   "Vanzelf: Stem 3 · Frankrijk · man", of **Standaard**.
3. Tik op **Proberen**: je hoort een korte zin in die taal.

Een taal met een vaste stem krijgt een ✓ in de lijst; kies weer de bovenste keuze om hem los te laten. Alleen
stemmen die **zonder internet** werken staan in de lijst (onderweg is er niet altijd verbinding). Verdwijnt
een gekozen stem van de telefoon (bijvoorbeeld na een update van de spraakengine), dan kiest WikiPoi weer
vanzelf en zegt Instellingen dat.

In het logboek staat bij de start van een rit per taal de stem, bijvoorbeeld
`stemmen (soort: man): fr = stem 3 (fr-fr-x-frb-local, man), nl = stem 2 (nl-nl-x-bmh-local, man)`, en bij elk
voorgelezen stuk welke stem er gevraagd is. Voor ElevenLabs-stemmen (6.10) en mp3's van eigen POI's verandert er niets.

### 6.9 Praktijkvoorbeelden

| Situatie | Wat gebeurt er? |
|---|---|
| Nederlandse telefoon, voorleestaal "Zoals de bediening" (Nederlands), route in Nederland | Alles Nederlands. |
| Route Enschede–Gronau, voorleestaal Nederlands, **geen** DeepL | Nederlandse POI's: Nederlands artikel. Duitse POI's: Nederlands artikel als dat bestaat, anders het Duitse artikel met een Duitse stem. |
| Zelfde route, voorleestaal Nederlands, **DeepL aan** | Duitse POI's: het **Duitse** artikel wordt naar het Nederlands vertaald, ook als er een (vaak korter) Nederlands artikel bestaat. Naam blijft Duits. |
| Nederlandse POI met een Nederlands artikel waarin **Engelse termen** staan, voorleestaal Nederlands | De tekst gaat **niet** naar DeepL (hij is al Nederlands). De Engelse woorden blijven Engels en worden door de Nederlandse stem uitgesproken. |
| Nederlands artikel, voorleestaal **Duits**, DeepL aan | De hele Nederlandse tekst wordt naar het Duits vertaald. Hoe DeepL de Engelse termen behandelt, bepaalt DeepL zelf (vaak laat het vaktermen en namen staan). |
| Telefoon in het Spaans, bediening Nederlands, route in Nederland | Knoppen Nederlands; aankondiging Spaans ("a las 2"), met het categoriewoord ("Iglesia: …"); samenvatting volgens de voorleestaal. |
| Voorleestaal Fries, 2e keus Nederlands | Heeft een POI een Fries artikel, dan dat; anders het Nederlandse. |
| Eigen POI's uit een CSV | Altijd de tekst of mp3 uit je CSV; nooit vertaald, geen categoriewoord. |
| Nederlandse tekst met een **Franse plaatsnaam** erin ("… bij Charleville-Mézières …") | De naam van de POI klinkt met een Franse stem, maar plaatsnamen **in** de tekst leest de Nederlandse stem, met Nederlandse uitspraak. Eén stem spreekt per stuk tekst één taal; dat verandert ook niet met een andere taalcode. Een ElevenLabs-stem herkent zulke namen vaak wel (zie 6.10). |
| **Eigen POI** met een gemarkeerde plaatsnaam ("… bij [{fr}Charleville-Mézières] …", sinds 0.37.0-beta) | Het gemarkeerde stuk klinkt met een Franse stem, de rest met de stem van de kolom lang. Op het scherm staat de tekst zonder haakjes (zie 8.1). |

### 6.10 Hoe werkt voorlezen met ElevenLabs?

**ElevenLabs** maakt van tekst een natuurlijk klinkende stem. Sinds 0.33.0-beta kan WikiPoi daarmee de
**naam en de samenvatting** van de POI's laten voorlezen. De **aankondiging** (fietsbel, "op 2 uur", de
afstand) blijft de telefoonstem. Alleen in de Android-app, niet in de webversie.

**Sleutel.** Maak op elevenlabs.io een account en een API-sleutel. Het gratis abonnement geeft
10.000 tekens per maand (± 12 POI's van gemiddelde lengte). Vul in ⚙ Instellingen → **Voorlezen met
ElevenLabs** de sleutel in en tik op **Controleren**: pas dan wordt hij bewaard ("Nog niet opgeslagen — tik
op Controleren"). Je ziet dan je tegoed: "Geldig — tegoed: 7.200 van 10.000 tekens over deze maand". Met het
vinkje **Voorlezen met ElevenLabs** zet je het aan of uit; de sleutel blijft dan bewaard.
Bij **Controleren** laat WikiPoi ElevenLabs ook een korte proefzin maken ("Hallo, WikiPoi.", 15 tekens), zodat je
meteen weet of de stem werkt.

**Stem-ID.** Standaard `JBFqnCBsd6RMkjVDRZzb` (George, een standaardstem van ElevenLabs). Een andere stem uit je
ElevenLabs-account vul je hier in, daarna weer **Controleren**. Stemmen die met de oude stem zijn gemaakt, worden
dan niet meer gebruikt. **Let op:** stemmen uit de openbare **bibliotheek** van ElevenLabs werken met het gratis
abonnement niet via een app (sinds een wijziging bij ElevenLabs). WikiPoi meldt dan "deze stem kan alleen met een
betaald abonnement", met daaronder de letterlijke melding van ElevenLabs. Kies dan een standaardstem of zet
tijdelijk een betaald abonnement aan; al gemaakte stemmen blijven werken.

**Stem maken (stap 6).** Haal eerst de samenvattingen op. De knop "Stem maken met ElevenLabs (N POI's,
± X tekens)" toont hoeveel er nog gemaakt moet worden. WikiPoi vraagt eerst je tegoed op. Is dat te weinig
voor de hele route, dan kies je: **alleen de eerste POI's** langs de route die passen, of **afzien**. Raakt
het tegoed tijdens het maken op, dan stopt WikiPoi; de rest leest de telefoonstem. Gaat er iets mis, dan zie je
onder de knop ook de **letterlijke melding van ElevenLabs** (bijv. "402 payment_required: …"); die staat ook in het
logboek, ook als er al een rit loopt.

**Bewaard.** Elke gemaakte stem wordt op je telefoon bewaard. Dezelfde route (of dezelfde tekst) nog eens
kost dus geen tegoed, ook niet als je je betaalde abonnement later weer opzegt. In ⚙ Instellingen zie je
hoeveel ruimte de stemmen innemen, met de knop **Bewaarde stemmen wissen**.

**Onderweg.** Is er voor een POI een stem gemaakt, dan klinkt die (ook met het scherm uit of een andere app
vooraan). Anders, of als de tekst intussen veranderd is, leest de telefoonstem zoals altijd. Eigen POI's met
een eigen mp3 houden hun mp3. Onderweg gaat er niets naar ElevenLabs.

**Wat gaat er naar ElevenLabs?** Alleen bij "Stem maken": de naam en de samenvatting van de POI's en je
sleutel; **niet** je locatie. De sleutel komt nooit in het logboek of in een export.

---

## 7. Hoe werkt vertalen met DeepL?

**DeepL** is een vertaaldienst. Met een eigen, gratis DeepL-sleutel kan WikiPoi samenvattingen naar je
voorleestaal vertalen. Dit werkt alleen in de **Android-app**, niet in de webversie.

### 7.1 Hoe kom ik aan een sleutel?

Maak op de website van DeepL een account voor **DeepL API Free** (niet het gewone DeepL-abonnement). Je
krijgt een sleutel (een lange code die vaak eindigt op `:fx`). DeepL API Free geeft 500.000 tekens per
maand gratis; dat is genoeg voor ongeveer 500 tot 1.000 POI's.

**Houd de sleutel geheim.** Deel hem niet in een chat, e-mail of schermafdruk. Is dat toch gebeurd, maak
dan bij DeepL een nieuwe sleutel en verwijder de oude.

### 7.2 Hoe vul ik de sleutel in?

1. ⚙ Instellingen → **Vertalen met DeepL**.
2. Plak de sleutel in het veld **Sleutel**.
3. Tik op **Controleren**. Pas dan wordt de sleutel bewaard. Zolang je dat niet doet, staat er "Nog
   niet opgeslagen — tik op Controleren".
4. Bij succes zie je "Geldig — … van … tekens gebruikt deze maand".
5. Zoek daarna in stap 4 **opnieuw**, zodat de samenvattingen worden vertaald.

### 7.3 Hoe zet ik DeepL tijdelijk uit, zonder de sleutel te wissen?

Haal in ⚙ Instellingen het vinkje **Teksten vertalen met DeepL** weg. De sleutel blijft bewaard en er
staat "Uitgeschakeld — de sleutel blijft bewaard; teksten worden niet vertaald." WikiPoi kiest dan de
artikelen zoals zonder sleutel (voorleestaal 1, 2, dan de landtaal). Vink het weer aan om opnieuw te
vertalen, en zoek opnieuw in stap 4.

**Verwijderen** wist de sleutel; dan moet je hem later opnieuw invullen.

### 7.4 Wat wordt er wel en niet vertaald?

- **Wel**: de Wikipedia-**samenvatting**, als die in een andere taal is dan voorleestaal 1.
- Met DeepL aan neemt WikiPoi voor een POI in het buitenland bij voorkeur het artikel **uit het land
  zelf** (meestal het uitgebreidste) en vertaalt dat.
- **Niet**: de **naam** van de POI; de korte zin uit Wikidata (bij POI's zonder artikel); **eigen POI's**;
  teksten die al in voorleestaal 1 zijn. Losse anderstalige woorden in zo'n tekst blijven dus staan.
- Vertaald wordt bij het **ophalen van de samenvattingen** (stap 6 of bij het starten), **niet
  onderweg**. Vertalingen worden op de telefoon bewaard: dezelfde tekst wordt nooit twee keer vertaald.
- In stap 6 staat per POI "Vertaald uit het … met DeepL.".

### 7.5 Wat als vertalen mislukt?

Bijvoorbeeld bij geen verbinding, tegoed op of een taal die DeepL niet kent: de POI krijgt dan de
oorspronkelijke tekst, en stap 6 meldt bijvoorbeeld "DeepL: tegoed op — 12 POI's zonder vertaling".
Sinds 0.34.1-beta probeert WikiPoi zo'n vertaling opnieuw: met de knop **Opnieuw proberen** in stap 6 en
vanzelf bij **Route starten** (alleen de vertaling, de tekst wordt niet opnieuw opgehaald). Een taal die
DeepL niet kent, blijft onvertaald.

### 7.6 Wat gaat er naar DeepL?

Alleen de teksten die vertaald moeten worden. Je **locatie gaat niet mee**. De sleutel komt nooit in het
logboek of in een export.

---

## 8. Hoe gebruik ik eigen POI's uit een CSV?

### 8.1 Het CSV-bestand

WikiPoi leest CSV-bestanden in het formaat van EuroPoi, met kolommen gescheiden door `;`:

```
lat;lng;pluscode;name;desc;category;radius;mp3;lang;namelang
```

De kolom **lang** (taal van desc) mag ontbreken. Afspraak met EuroPoi: een taalcode in kleine letters
(`nl`, `de`, `fr`, `en`; Noors `no`), alleen met een streek als dat echt uitmaakt (`pt-BR`). Leeg = de taal
van de bediening. Geen naam voluit (`Duits`) en geen land (`DE`, `+49`): een land is geen taal (België heeft
Nederlandse en Franse teksten). WikiPoi maakt `DE` zelf `de` en `pt_br` zelf `pt-BR`; iets ongeldigs wordt
leeg. De kolom mag ook `language` of `taal` heten.

De kolom **namelang** (taal van de naam, sinds 0.36.0-beta) mag ook ontbreken en volgt dezelfde afspraak.
Voorbeeld: "Charleville-Mézières" met namelang `fr` klinkt met een Franse stem, ook als de rest Nederlands
is. Leeg = de stem van de telefoontaal. De kolom mag ook `name_lang` of `naamtaal` heten. EuroPoi gebruikt
hem vanaf v1.9.17 op dezelfde manier. Bestanden met 8 of 9 kolommen (zonder lang of namelang) werken gewoon.

- **pluscode** of **lat/lng** bepaalt de plek (een volledige pluscode gaat voor).
- **name** = naam, **desc** = de tekst die wordt voorgelezen.
- **mp3** = optioneel een internetlink naar een geluidsbestand.

**Woorden in een andere taal (markering, sinds 0.37.0-beta).** De tekst (desc) klinkt met de stem van de
kolom lang. Wil je dat een plaatsnaam of een stukje tekst met een andere stem klinkt, zet het dan tussen
rechte haken, met de taalcode tussen accolades vooraan:

| In desc | Wat je hoort |
|---|---|
| `[{fr}Bastogne]` | "Bastogne" met een Franse stem |
| `[{en}statue of the chief commander]` | dat stuk met een Engelse stem |
| `[Charleville-Mézières]` (zonder code) | met de stem van de **naam** (kolom namelang); zonder namelang gewoon met de stem van de tekst |

Voorbeelden (kolom lang `nl`):

```
In deze stad met de naam [Charleville-Mézières] kan je een [{fr}tasse de thé] drinken.
hier in [{fr}Bastogne] staat u voor het [{en}statue of the chief commander] ofwel generaal Patton
```

- Meerdere markeringen en meerdere talen in één tekst mogen. De taalcodes volgen dezelfde afspraak als de
  kolom lang (`fr`, `en`, `de`, `pt-BR`, …).
- **Advies: zet altijd de code erbij.** Zonder code volgt het stuk de taal van de naam; bij een Engelse naam
  klinkt `[Bastogne]` dan Engels. Ook een notitie als `[NB: alleen op zondag]` wordt zo met de stem van de naam
  gelezen; schrijf zulke notities dus liever met gewone haakjes: `(NB: alleen op zondag)`.
- Op het scherm, in de melding en bij een ElevenLabs-stem staat de tekst **zonder** haken en codes.
- Een onbekende taalcode (`[{xx}…]`) of een haak zonder sluithaak wordt gewone tekst; de haken vallen weg.
- Bij elke stemwissel zit een heel korte pauze; bij losse woorden kan dat iets hakkelig klinken.
- Een leesteken direct na de sluithaak (`[{fr}Saint-Ouen].`) hoort bij het gemarkeerde stuk; de stem zegt dus geen
  "punt" (sinds 0.37.1-beta).
- De export (stap 7) houdt de markering, zodat het bestand na inlezen en opnieuw exporteren gelijk blijft.
  Alleen bij eigen POI's: teksten uit Wikipedia worden nooit zo gelezen.

### 8.2 Toevoegen

1. Stap 2 → **Eigen POI's toevoegen (CSV)** en kies je bestand. WikiPoi meldt hoeveel POI's zijn
   ingelezen en welke regels zijn overgeslagen (met de reden).
2. Kies bij stap 2 **Alleen eigen POI's** of **Beide**.
3. Kies hoe eigen POI's worden gemeld:
   - **Altijd** — tot een vaste afstand van de route (instelbaar: 0,5–5 km), ook buiten de corridor;
     daar alleen bij de POI zelf.
   - **Alleen binnen de corridor** — net als de gevonden POI's.

### 8.3 Eigen geluidsopnamen

- **Mp3-links** uit de CSV worden bij het inlezen gedownload en in WikiPoi bewaard, zodat ze ook zonder
  internet werken.
- **Bestanden op de telefoon**: stap 2 → **Audiobestanden koppelen**. Geef de bestanden de pluscode als
  naam (bijv. `9F37M7RQ+2X.mp3`). Meerdere tegelijk kiezen mag; mp3 en wav werken.

---

## 9. Welke instellingen zijn er?

Alles onder ⚙ **Instellingen**:

| Instelling | Wat | Standaard |
|---|---|---|
| Taal · Language | bedieningstaal | Automatisch (telefoon) |
| Voorleestaal 1e en 2e keus | taal van de samenvattingen (hoofdstuk 6) | 1e keus zoals de bediening; 2e keus Engels |
| Soort stem | man, vrouw of zoals Android, in elke taal (6.8) | Zoals Android |
| Stem per taal | per taal een vaste stem van de telefoon, met Proberen; gaat voor op Soort stem (6.8) | vanzelf |
| Vertalen met DeepL | sleutel, controleren, aan/uit (hoofdstuk 7) | geen sleutel |
| Voorlezen met ElevenLabs | sleutel, Stem-ID, controleren, aan/uit, bewaarde stemmen wissen (6.10) | geen sleutel |
| Grens eigen POI's | tot welke afstand eigen POI's meedoen bij "Altijd": 0,5, 1, 2 of 5 km | 2 km |
| Corridor bij de start | breedte van de strook in stap 5 | 250 m aan weerszijden |
| Ook POI's zonder tekst standaard meenemen | POI's zonder samenvatting toch melden | uit |
| Vervoerwijze bij de start | wandelaar, fietser of motorrijder | fietser |
| Afteltijd keuzevenster | 5, 10, 15 of 20 seconden | 10 s |
| Opnieuw voorlezen | 10, 30 of 60 minuten, of nooit | 10 minuten |
| Updates | bij het opstarten op updates controleren; knop "Controleren op update" | aan |
| Standaardwaarden terugzetten | alles terug naar de standaard (de DeepL- en ElevenLabs-sleutel blijven) | — |

---

## 10. Wat is het verschil met de webversie?

De webversie staat op https://wikipoi.europoi.nl en werkt in de browser van telefoon of computer. Je kunt
hem ook "aan het startscherm toevoegen".

Wat **niet** kan in de webversie:

- GPS-rit met het scherm uit (houd het scherm aan; WikiPoi probeert dat zelf);
- offline mp3's;
- vertalen met DeepL;
- voorlezen met ElevenLabs;
- updatecontrole (de webversie is altijd de nieuwste).

Het logboek wordt in de webversie als bestand gedownload. Gebruik voor echte ritten de Android-app.

---

## 11. Hoe deel ik het logboek of een track?

- **Logboek**: in stap 8 → **Logboek delen** (of **Logboek tonen** en de tekst kopiëren). Het logboek is
  altijd Nederlands en bevat o.a. de versie, de telefoon, de talen ("landtalen POI's: nl 34, de 12",
  "aankondigingen: …"), de stand van DeepL ("DeepL: aan") en per POI wanneer hij is voorgelezen. Je
  DeepL-sleutel staat er nooit in. Sinds 0.30.2-beta ook het **accupercentage**: bij de start, ongeveer elke
  10 minuten en bij Stop een samenvatting, bijv. "accu  rit: 92% → 71% in 1 u 35 min (−21 procentpunt, ±13%
  per uur)". Zo kun je zien hoeveel een rit kost, bijvoorbeeld met het eco-scherm of met Achtergrond-GPS en
  het scherm uit.
- **Track**: na het stoppen → **Track opslaan (GPX)**.
- Het logboek staat in stap 8 na een rit, onder de knoppen, net als de regel "Track laatste rit …". Onder
  **Simulatie** (onderaan stap 8) staat na een echte rit ook "Filter laatste rit …". Die regels zijn handig
  bij een foutmelding.

---

## 12. Wat doe ik als iets niet werkt?

| Probleem | Oplossing |
|---|---|
| "Geen verbinding met …" of "… is even te druk" bij zoeken of samenvattingen | Controleer internet, wacht een minuut en tik op **Opnieuw proberen**. |
| Teksten in de verkeerde taal | Controleer ⚙ → Voorleestaal en zoek in stap 4 **opnieuw**. |
| DeepL vertaalt niet | Staat het vinkje aan en is de sleutel "Geldig"? Zoek daarna opnieuw. Kijk in stap 6 naar een DeepL-melding (bijv. "tegoed op"). |
| Een taal klinkt onverstaanbaar | Installeer de stem voor die taal in de Android-instellingen (tekst-naar-spraak). |
| Weinig of geen POI's | Kies meer categorieën (stap 3), maak de corridor breder (stap 5) of zet "Ook POI's zonder tekst melden" aan (stap 6). |
| Veel meldingen kort na elkaar | Gebruik minder "zelf gekozen" POI's of een smallere corridor. |
| Een POI wordt niet voorgelezen | Ligt hij in de lijst "Doen mee" (stap 5)? Kijk ook in **Later beluisteren**. |
| "Geen toestemming voor locatie" | Sta locatie (nauwkeurig) toe in de Android-instellingen voor WikiPoi. |
| Na bijwerken is alles weg | De oude app is verwijderd vóór het installeren. Installeer voortaan over de oude heen (hoofdstuk 2). |
| Iets anders | Deel het logboek en (indien opgenomen) de track met de maker. |

---

## 13. Privacy in het kort

- WikiPoi heeft **geen account, geen eigen server, geen statistieken en geen reclame**.
- Je **locatie, track en logboek blijven op je toestel**. Er gaat alleen iets weg als jij zelf op
  "Delen" tikt. Let op: een gedeeld logboek of een track bevat je route en posities.
- Voor zoeken, samenvattingen en foto's vraagt WikiPoi gegevens op bij Wikidata, Wikipedia, Wikimedia
  Commons en (als je dat kiest) OpenStreetMap voor het gebied van je route. De kaart haalt tegels op bij
  OpenStreetMap of Esri. Mp3's uit je eigen CSV komen van de links die jij opgeeft. Deze diensten zien je
  IP-adres, niet wie je bent.
- Met een DeepL-sleutel gaan de te vertalen teksten naar DeepL (zonder je locatie; alleen in de app).
- Met een ElevenLabs-sleutel gaan bij "Stem maken" (stap 6) de naam en de samenvatting van de POI's naar
  ElevenLabs (zonder je locatie; alleen in de app).
- Meldingen bij een POI maakt je telefoon zelf; er gaat niets naar buiten. Tijdens een rit gebruikt WikiPoi je
  locatie ook met het scherm uit (vaste melding "WikiPoi volgt uw route"); je locatie blijft op je telefoon.
  Ze kunnen op het vergrendelscherm te zien zijn.
- De updatecontrole vraagt bij GitHub welke versies er zijn (zonder persoonlijke gegevens; alleen in de
  app); uit te zetten in Instellingen.
- Alles wissen: Android-instellingen → Apps → WikiPoi → Opslag → Gegevens wissen (webversie: sitegegevens
  wissen in de browser).

De volledige **privacyverklaring** staat in [PRIVACY.md](PRIVACY.md) (Engels: [PRIVACY.en.md](PRIVACY.en.md)).
In de app: ⓘ **Over → Privacy → Volledige privacyverklaring**.

---

## 14. Begrippen

| Begrip | Betekenis |
|---|---|
| **POI** | "Point of interest": een bezienswaardigheid. |
| **GPX** | Bestandsformaat voor routes en tracks. |
| **Corridor** | De strook aan weerszijden van de route waarbinnen POI's meedoen. |
| **Zelf gekozen POI** | Een POI buiten de corridor die je in stap 5 hebt aangevinkt. |
| **Cirkel** | Het gebied rond een POI; kom je erin, dan wordt hij voorgelezen. Grootte hangt af van de vervoerwijze. |
| **Samenvatting** | Het begin van het Wikipedia-artikel; dit wordt voorgelezen. |
| **Bedieningstaal** | Taal van knoppen en schermteksten. |
| **Voorleestaal** | Taal waarin je de samenvattingen het liefst hoort (1e en 2e keus). |
| **Taal van het land / landtaal** | Officiële taal van het land waar een POI ligt. |
| **Aankondiging** | Wat vóór de naam klinkt: richting op de klok, afstand, "Hier twee …". Volgt de telefoontaal. |
| **Categoriewoord** | Soort plek vóór een anderstalige naam, bijv. "Iglesia:". |
| **Via de ligging** | Artikel gevonden op de plek van de POI omdat Wikidata er geen koppeling voor had. |
| **DeepL** | Vertaaldienst; met een eigen sleutel vertaalt WikiPoi samenvattingen. |
| **ElevenLabs** | Dienst die van tekst een natuurlijke stem maakt; met een eigen sleutel spreekt hij naam en samenvatting van de POI's uit (vooraf, in stap 6). |
| **Eco-scherm** | Zwart scherm dat de accu spaart. |
| **Keuzevenster** | Venster als meerdere POI's tegelijk in de buurt zijn. |
| **Later beluisteren** | Lijst met POI's die je hebt uitgesteld. |
| **Track** | Je werkelijk afgelegde weg, op te slaan als GPX. |
| **Logboek** | Verslag van een rit, om te delen bij problemen. |
| **Pluscode** | Korte code voor een plek (Open Location Code), bijv. `9F37M7RQ+2X`. |
| **EuroPoi** | Zuster-app; WikiPoi kan POI's exporteren als EuroPoi-CSV. |
| **APK** | Installatiebestand voor een Android-app. |

---

## 15. Veelgestelde vragen

**Bij een lange route (bijv. naar Praag) vindt WikiPoi niets.**
Werk WikiPoi bij naar 0.34.0-beta of nieuwer: die zoekt een route van meer dan 150 km in stukken van ± 25 km (zie stap 4).
Oudere versies vroegen Wikidata alles in één keer; bij een route vanaf ± 100 km duurde dat te lang en bleef de
lijst leeg. Zie je "… stukken niet gelukt", tik dan op **Ontbrekende stukken opnieuw zoeken**.

**Moet ik onderweg internet hebben?**
Niet per se. Haal thuis de samenvattingen op (stap 6); die worden bewaard voor de rit. Eigen mp3's
werken ook offline. Voor GPS is geen internet nodig. De kaart heeft wel internet nodig, en zonder
internet kunnen ontbrekende samenvattingen niet meer worden opgehaald.

**Ik hoor geen fietsbel als het scherm uit is.**
Met het scherm uit komt de bel van de melding "POI in de buurt" en volgt hij het **meldingsvolume**.
Zet dat volume hoger en zet Niet storen uit. Kijk ook in Android → Apps → WikiPoi → Meldingen of
"POI in de buurt" aan staat en geluid heeft. Op Xiaomi/Poco: zet de batterijbesparing voor WikiPoi uit.

**De mp3 van mijn eigen POI (of de ElevenLabs-stem) speelt niet met het scherm uit.**
Sinds 0.33.3-beta speelt een mp3 of ElevenLabs-stem ook met het scherm uit of een andere app vooraan (in
0.30.7–0.33.2 lukte dat nog niet: het logboek gaf dan "begon niet binnen 7 s"; werk WikiPoi dus eerst bij).
Hoor je toch de telefoonstem in plaats van de mp3, dan begon de mp3 niet binnen 7 seconden of was het bewaarde
bestand weg: de link werkt niet (meer), er is geen internet en geen
bewaarde kopie, of het bestand is net gekozen en nog niet bewaard. Het logboek ("Logboek delen") noemt de
reden bij `mp3-fout`. De mp3 volgt het **mediavolume**, net als het voorlezen.

**Mijn muziek gaat zachter als WikiPoi iets vertelt.**
Dat is de bedoeling (sinds 0.30.7-beta, alleen als WikiPoi niet in beeld is): zo hoor je de
POI goed. Daarna gaat de muziek weer op het oude volume. Sommige muziekapps pauzeren in plaats van zachter te
gaan; dat bepaalt die app zelf.

**Waarom hoor ik een POI niet nog een keer?**
Elke POI wordt één keer per passage voorgelezen. Opnieuw pas als je zijn cirkel uit bent geweest en de
wachttijd (⚙ → Opnieuw voorlezen) voorbij is.

**Ik heb de voorleestaal veranderd, maar hoor nog de oude taal.**
Zoek in stap 4 opnieuw; de nieuwe taal geldt vanaf de volgende zoekactie.

**Ik heb een ElevenLabs-stem gemaakt, maar hoor toch de telefoonstem.**
Kijk in het logboek: bij de POI staat "[ElevenLabs]" of "[telefoonstem: reden]". "geen stem gemaakt"
betekent meestal dat de tekst is veranderd (bijv. opnieuw gezocht, andere voorleestaal of DeepL aan/uit) of dat
je een andere Stem-ID hebt gekozen: maak de stem in stap 6 opnieuw. Alleen de veranderde POI's kosten tegoed.

**Vertaalt DeepL ook Engelse woorden in een Nederlandse tekst?**
Alleen als de tekst naar een andere taal wordt vertaald. Is de tekst al in je voorleestaal, dan gaat hij
niet naar DeepL en blijven de Engelse woorden staan.

**Kan ik DeepL uitzetten zonder mijn sleutel kwijt te raken?**
Ja: haal het vinkje "Teksten vertalen met DeepL" weg in ⚙ Instellingen.

**Kost DeepL geld?**
DeepL API Free is gratis tot 500.000 tekens per maand. Daarboven vertaalt WikiPoi niet meer tot de
volgende maand ("tegoed op").

**Waarom is de naam niet vertaald?**
Namen worden bewust nooit vertaald: "Burg Altena" staat zo op de borden ter plaatse.

**Waarom klinkt de aankondiging in een andere taal dan de rest?**
De aankondiging volgt de taal van je telefoon, zodat je de richting altijd begrijpt (hoofdstuk 6.7).

**Werkt WikiPoi met het scherm uit?**
In de Android-app wel: sinds 0.31.0-beta altijd (Achtergrond-GPS, met een vaste melding). Wacht na de start
even op de groene balk "Klaar: je kunt het scherm nu uitzetten of een andere app openen." (de telefoon
trilt dan twee keer); zette je het
scherm eerder uit, zet het dan één keer weer aan (hoofdstuk 5). In de webversie kan
het niet:
houd daar het scherm aan (het zwarte eco-scherm spaart dan de accu).

**Kan ik WikiPoi op een iPhone gebruiken?**
Alleen de webversie (https://wikipoi.europoi.nl), met de beperkingen uit hoofdstuk 10.

**Waar vind ik de broncode?**
https://github.com/berkelblik/WikiPoi (licentie GPL-3.0).

**De geëxporteerde CSV toont rare tekens ("WindmÃ¼hle", "ï»¿lat") in Google Spreadsheets.**
Het bestand is goed: het is opgeslagen in UTF-8 (met een onzichtbaar beginteken), zoals EuroPoi het nodig
heeft. Google Spreadsheets op de telefoon leest het in de verkeerde tekenset. EuroPoi en WikiPoi lezen het
goed in. Wil je het bestand in Google Spreadsheets bekijken of bewerken, zet dan in stap 7 **Zonder
accenten (voor Google Spreadsheets)** aan (Windmühle wordt Windmuehle). Let op: sla je het gewone bestand
op vanuit Google Spreadsheets, dan blijven de rare tekens er voorgoed in staan, ook in EuroPoi. De kolom mp3
blijft leeg; gemaakte ElevenLabs-stemmen gaan als losse mp3-bestanden mee (zie stap 7).

**Waarom hoor ik in EuroPoi een Duitse tekst met een Nederlandse stem?**
EuroPoi tot en met v1.9.13 leest alles voor in de taal waarin EuroPoi zelf staat. Vanaf v1.9.14 gebruikt
EuroPoi de kolom lang uit de CSV van WikiPoi (0.35.0-beta of later): een Duitse tekst klinkt dan met een
Duitse stem, de aankondiging blijft in de taal van EuroPoi. Hoor je toch de verkeerde stem, controleer dan
of de telefoon een stem voor die taal heeft (Android: Instellingen → Tekst-naar-spraak).

**Mijn eigen POI met een Duitse tekst klinkt met een Nederlandse stem. Hoe komt dat?**
Tot en met 0.36.0-beta las WikiPoi de tekst van een eigen POI altijd met de stem van de telefoontaal. Sinds
0.37.0-beta gebruikt WikiPoi de kolom **lang** uit je CSV: zet daar `de` en de tekst klinkt Duits. Is de
kolom leeg, dan blijft het de stem van de telefoontaal.

**Ik hoor afwisselend een mannen- en een vrouwenstem. Kan dat gelijk?**
Ja, sinds 0.38.1-beta: kies in ⚙ Instellingen → **Soort stem** voor **Man** of **Vrouw**. WikiPoi neemt dan in
elke taal zo'n stem, ook voor gemarkeerde woorden (zie 6.8). Dit werkt met de Google-spraakengine.

**Ik heb Man gekozen, maar hoor in één taal toch een vrouw. Hoe komt dat?**
Kijk in ⚙ Instellingen → **Stem per taal** of er bij die taal een ✓ staat: een vaste stem gaat voor; kies de
bovenste keuze ("Vanzelf …") om hem los te laten. Staat er bovenaan **Standaard**, dan is er voor die taal geen
mannenstem bekend. Klinkt een stem met "man" toch als een vrouw, dan is hij misschien nog niet gedownload:
open met internet Android-instellingen → Tekst-naar-spraak → Google-spraakengine → Stemgegevens installeren.

**Waarom klinkt een Franse plaatsnaam in een Nederlandse tekst niet Frans?**
Een stem leest een stuk tekst in één taal. Staat "Charleville-Mézières" midden in een Nederlandse zin, dan
spreekt de Nederlandse stem het uit volgens de Nederlandse regels. De kolom lang (bijv. `nl`) geeft de taal
van de hele tekst aan en kan daar niets aan veranderen. WikiPoi zelf zegt de **naam** van de POI wel met een
stem van zijn eigen taal (zie 6.5). EuroPoi doet dat vanaf v1.9.17 ook, met de kolom namelang uit de export
van WikiPoi 0.36.0-beta of nieuwer (zie stap 7); oudere versies zeggen de naam in de taal van EuroPoi. Tips:
laat in stap 7 **Zonder accenten** uit voor EuroPoi (met é en è klinkt de naam beter dan met "Mezieres"), of
maak stemmen met ElevenLabs (zie 6.10): die herkent buitenlandse namen vaak wel. In je **eigen** POI's kun je
een plaatsnaam sinds 0.37.0-beta markeren: `[{fr}Charleville-Mézières]` klinkt dan Frans (zie 8.1).

**Na opslaan in Google Spreadsheets staan de POI's op de verkeerde plek.**
Google Spreadsheets met de Nederlandse landinstelling leest een punt als duizendtal: lat `51.651384` wordt
51.651.384. Sla je het bestand op vanuit Spreadsheets, dan zijn lat en lng fout; WikiPoi en EuroPoi gebruiken
dan de pluscode (op een paar meter nauwkeurig), zolang die nog goed is. Zet daarom vóór het openen de landinstelling van
het spreadsheet op **Verenigd Koninkrijk** (Bestand → Instellingen → Landinstelling).

**Een toelichting bleef in het Duits, ondanks DeepL.**
Mislukte de vertaling (bijv. doordat het scherm uitging tijdens het ophalen), dan blijft de oorspronkelijke
tekst staan. Tik in stap 6 op **Opnieuw proberen** of start de rit: WikiPoi vraagt de vertaling dan opnieuw
(sinds 0.34.1-beta). Teksten van eigen POI's uit een CSV vertaalt WikiPoi nooit.

**Ik verwijderde de app en mijn DeepL-sleutel is weg.**
Verwijderen wist alle gegevens. Vul de sleutel opnieuw in (hoofdstuk 7.2) en installeer voortaan over de
oude app heen.
