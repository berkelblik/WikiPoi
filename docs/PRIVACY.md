# Privacyverklaring WikiPoi

**Voor versie 0.33.0-beta · 8 december 2026 · Nederlands** · [English version](PRIVACY.en.md)

## In het kort

- WikiPoi heeft **geen account, geen eigen server, geen statistieken en geen reclame**.
- Je **locatie, track en logboek blijven op je toestel**. Er gaat alleen iets weg als jij zelf op
  **"Delen"** tikt.
- Om bezienswaardigheden, teksten, foto's en de kaart te tonen, vraagt WikiPoi gegevens op bij een aantal
  openbare diensten (zie hieronder). Die zien daarbij **je IP-adres** en het **gebied** waarover je iets
  opvraagt, maar niet wie je bent en niet waar je op dat moment bent.
- De maker van WikiPoi ontvangt **geen** gegevens van jou, tenzij je zelf iets stuurt (bijv. een gedeeld
  logboek of een melding op GitHub).

## Welke diensten WikiPoi gebruikt

| Dienst | Wanneer | Wat gaat er mee | Privacybeleid |
|---|---|---|---|
| **Wikidata** en **Wikipedia** (Wikimedia) | stap 4 (zoeken) en stap 6 (samenvattingen) | het gebied van je route (coördinaten), de gezochte artikelen, je IP-adres | [Wikimedia](https://foundation.wikimedia.org/wiki/Policy:Privacy_policy) |
| **Wikimedia Commons** | foto's bij POI's | welke foto, je IP-adres | [Wikimedia](https://foundation.wikimedia.org/wiki/Policy:Privacy_policy) |
| **OpenStreetMap / Overpass** (Private.coffee, overpass-api.de) | alleen met "Ook OpenStreetMap doorzoeken" (stap 3) | het gebied van je route, je IP-adres | — |
| **Kaarttegels OpenStreetMap** | als je de kaart bekijkt | welk stuk kaart je bekijkt, je IP-adres | [OSM Foundation](https://osmfoundation.org/wiki/Privacy_Policy) |
| **Kaarttegels Esri** (luchtfoto, "SAT") | als je de satellietkaart kiest | welk stuk kaart je bekijkt, je IP-adres | [Esri](https://www.esri.com/en-us/privacy/overview) |
| **DeepL** | alleen in de app, met een eigen DeepL-sleutel en DeepL aan | de Wikipedia-teksten die vertaald moeten worden en je sleutel; **niet** je locatie | [DeepL](https://www.deepl.com/privacy) |
| **ElevenLabs** (sinds 0.33.0-beta) | alleen in de app, met een eigen ElevenLabs-sleutel, als je in stap 6 op "Stem maken" tikt; bij Controleren een korte proefzin ("Hallo, WikiPoi.") en en in stap 6 ook de vraag hoeveel tegoed je nog hebt | de naam en de samenvatting van de POI's en je sleutel; **niet** je locatie | [ElevenLabs](https://elevenlabs.io/privacy-policy) |
| **GitHub** (updatecontrole) | alleen in de app; uit te zetten in Instellingen | alleen de vraag welke versies er zijn, je IP-adres | [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) |
| **Links uit je eigen CSV** (bijv. Dropbox) | als WikiPoi de mp3's ophaalt | de link die jij zelf hebt opgegeven, je IP-adres | van die dienst |
| **GitHub Pages** | alleen de webversie: bij het openen van de pagina | je IP-adres (zoals bij elke website) | [GitHub](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement) |

De Android-app noemt zich bij deze diensten "WikiPoi", met een link naar de GitHub-pagina van de app (sinds
0.39.1-beta; OpenStreetMap vraagt daarom). Er gaat geen naam, e-mailadres of nummer van jou of je telefoon mee.

Onderweg (stap 8) gebruikt WikiPoi de teksten die al zijn opgehaald; je actuele positie wordt **nergens
heen** gestuurd. Alleen de kaart haalt onderweg nieuwe tegels op als je hem bekijkt.

## Wat er op je toestel blijft

WikiPoi bewaart op je toestel (in de app, of in de browser bij de webversie):

- je **instellingen** (taal, voorleestaal, soort stem en gekozen stem per taal, vervoerwijze, enz.);
- je **DeepL-sleutel** (los bewaard; komt nooit in het logboek of in een export) en de **opgeslagen
  vertalingen**;
- je **ElevenLabs-sleutel en Stem-ID** (los bewaard; de sleutel komt nooit in het logboek of in een export) en
  de **gemaakte stemmen** (mp3's, sinds 0.33.0-beta; te wissen in Instellingen);
- je **eigen POI's en mp3's** (offline bewaard);
- de **track** en het **logboek** van je laatste rit;
- in de app, sinds 0.32.0-beta: **verkleinde foto's** van de POI's van je huidige rit (voor de melding per
  POI; bij de start van de volgende rit gewist). Ze komen van Wikimedia, net als de foto's op het scherm.

Je locatie wordt alleen gebruikt **terwijl een route loopt**. Sinds 0.31.0-beta gaat dat in de app altijd
ook door met het scherm uit of een andere app vooraan (**Achtergrond-GPS**); je ziet dan steeds de vaste
melding "WikiPoi volgt uw route", tot je de route stopt. Je locatie blijft op je telefoon. WikiPoi vraagt
geen toestemming voor locatie op de achtergrond (het werkt met een zichtbare melding).

**Meldingen** (sinds 0.30.1-beta): als WikiPoi niet zichtbaar is, krijgt de POI
die wordt voorgelezen een melding met de fietsbel, de naam, de richting op de klok en de afstand. Die
melding wordt door je telefoon zelf gemaakt; er gaat niets naar buiten. Hij kan ook op het
**vergrendelscherm** te zien zijn (instelbaar in Android: Instellingen → Meldingen).

## Toestemmingen in Android

| Toestemming | Waarvoor |
|---|---|
| Locatie (nauwkeurig) | weten waar je bent, zodat WikiPoi op tijd voorleest (alleen terwijl een route loopt, ook met het scherm uit) |
| Internet | gegevens opvragen bij de diensten hierboven |
| Meldingen | de vaste melding tijdens een rit en de melding per POI |

## Delen

Met **"Logboek delen"** of **"Track opslaan (GPX)"** kies je zelf naar wie of welke app het gaat. Let
op: het logboek en de track bevatten je **route en posities** van de laatste rit (het logboek ook het accupercentage). Deel ze alleen met mensen
die je vertrouwt, bijvoorbeeld de maker als je een probleem wilt melden.

## Webversie

De webversie (https://wikipoi.europoi.nl) werkt grotendeels hetzelfde, met deze verschillen:

- de pagina staat op **GitHub Pages**; GitHub ziet daarbij je IP-adres;
- je locatie komt van de **browser**, die er zelf om toestemming vraagt;
- gegevens worden in **deze browser** bewaard;
- er is **geen updatecontrole**, **geen DeepL** (de webversie toont dan de tekst zonder vertaling) en **geen
  ElevenLabs**;
- het logboek wordt **gedownload** in plaats van gedeeld;
- mp3's worden **niet** offline bewaard.

## Alles wissen

- **App**: Android-instellingen → Apps → WikiPoi → Opslag → **Gegevens wissen** (of de app verwijderen).
  Dat wist ook de DeepL- en ElevenLabs-sleutel, de vertalingen, de gemaakte stemmen en je eigen mp3's.
- **Webversie**: wis de **sitegegevens** van wikipoi.europoi.nl in je browser.

De diensten hierboven bewaren mogelijk zelf een tijd hun eigen logbestanden (met je IP-adres); daarover
gaat hun eigen privacybeleid.

## Contact

Vragen of opmerkingen over privacy? Maak een melding (issue) aan op
[GitHub](https://github.com/berkelblik/WikiPoi/issues). Zet daar **geen** persoonlijke gegevens, sleutels of
logboeken in: zo'n melding is openbaar.

## Wijzigingen

Verandert er iets aan wat WikiPoi met gegevens doet, dan wordt deze verklaring bijgewerkt (versie en datum
bovenaan). De vorige versies staan in de geschiedenis van dit bestand op GitHub.
