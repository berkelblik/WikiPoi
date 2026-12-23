# WikiPoi installeren en bijwerken

**Voor versie 0.39.1-beta · 23 december 2026 · Nederlands** · [English version](INSTALL.en.md)

WikiPoi staat **niet** in de Google Play Store. Je installeert de app als **APK-bestand** vanaf GitHub.
Dat is veilig, maar Android stelt een paar extra vragen. Deze pagina loopt ze stap voor stap met je door.

Geen Android-telefoon? Kijk bij [Geen Android?](#geen-android-gebruik-de-webversie).

## Wat heb je nodig?

- Een Android-telefoon met **Android 7.0 of nieuwer**.
- Minstens **100 MB** vrije ruimte (de app zelf is kleiner; de rest is voor teksten en je eigen mp3's).
- Internet voor het downloaden en voor het voorbereiden van een rit.

## Eerste installatie

1. Open op je telefoon de releasepagina: https://github.com/berkelblik/WikiPoi/releases
2. Kies de bovenste (nieuwste) versie. Tik onder **Assets** op het bestand **`WikiPoi-…-release.apk`**.
   Je browser kan waarschuwen dat dit bestand schadelijk kan zijn: kies **Toch downloaden**.
3. Open het gedownloade bestand (uit de melding van de browser, of via **Bestanden → Downloads**).
4. Android vraagt of je **apps uit deze bron** wilt toestaan ("Onbekende apps installeren"). Tik op
   **Instellingen**, zet het schuifje **aan** voor je browser (of bestandsbeheerder) en ga terug.
5. Tik op **Installeren**. Krijg je een waarschuwing van Google Play Protect? Zie
   [hieronder](#waarschuwing-van-google-play-protect).
6. Tik op **Openen**. Bij de eerste start verschijnt een welkomstmelding; tik op **Begrepen**.
7. Sta **locatie** toe wanneer WikiPoi daarom vraagt (nodig voor stap 8 "Onderweg"). Kies
   **Nauwkeurig** en **Tijdens gebruik van de app**; dat is ook genoeg voor een rit met het scherm uit.
8. Sta bij de eerste rit ook **meldingen** toe. WikiPoi toont dan "WikiPoi volgt uw route" zolang de rit loopt en
   een melding met fietsbel bij elke POI als het scherm uit is.

**Xiaomi / Poco / Redmi**: zet bij de app-instellingen van WikiPoi de batterijbesparing op **Geen beperkingen**,
anders kan de telefoon WikiPoi stoppen met het scherm uit.

Tip: zet "Onbekende apps installeren" voor je browser daarna gerust weer uit. Bij een volgende update vraagt
Android er dan opnieuw om.

## Waarschuwing van Google Play Protect

Omdat WikiPoi niet uit de Play Store komt, kan Google Play Protect een melding geven, zoals **"App
geblokkeerd om je apparaat te beschermen"**, **"Onveilige app geblokkeerd"** of **"App niet gescand"**.
Dat betekent alleen dat Google de app niet kent, niet dat er iets mis mee is.

- Tik op **Meer details** (of het pijltje) en daarna op **Toch installeren**.
- Vraagt Play Protect om de app te laten **scannen**, dan mag dat; kies daarna **Installeren**.

**Xiaomi / Poco / Redmi (HyperOS, MIUI)**: de telefoon kan een eigen veiligheidscontrole tonen, soms met
een paar seconden wachttijd of de vraag om in te loggen met een Xiaomi-account. Wacht tot de knop actief
wordt en tik op **Doorgaan** / **Installeren**.

## Bijwerken naar een nieuwe versie

- WikiPoi kan zelf melden dat er een nieuwe versie is ("Versie … is beschikbaar"). Dit zet je aan of uit
  bij **⚙ Instellingen → Updates**. Bijwerken doe je altijd zelf.
- Download de nieuwe APK zoals bij de eerste installatie (stap 1–3) en installeer hem **over de oude
  heen**. Verwijder de oude app **niet** eerst.
- Waarom niet? **Verwijderen wist alle bewaarde gegevens**: je **sleutels** voor DeepL en
  ElevenLabs, je **instellingen**, bewaarde **vertalingen**, gemaakte **stemmen** en je **eigen mp3's**.
- Android vraagt dan "Wil je deze app updaten?": tik op **Updaten** (of **Installeren**).
- De nieuwe versie moet een **hoger versienummer** hebben dan de geïnstalleerde. Welke versie je hebt,
  staat bij **ⓘ Over**.

### "App niet geïnstalleerd"?

Verwijder de oude app dan **niet**, maar meld het bij de maker (via
[GitHub](https://github.com/berkelblik/WikiPoi/issues)). Mogelijke oorzaken:

- de nieuwe APK heeft een **lager of gelijk** versienummer;
- de APK is **anders ondertekend** (bijv. niet van de officiële releasepagina);
- er is te weinig vrije ruimte.

## Verwijderen

Android-instellingen → **Apps** → **WikiPoi** → **Verwijderen**. Daarmee verdwijnen ook al je
instellingen, de sleutels voor DeepL en ElevenLabs, vertalingen, gemaakte stemmen en eigen mp3's.

## Geen Android? Gebruik de webversie

Op een iPhone, iPad of computer kun je de **webversie** gebruiken: https://wikipoi.europoi.nl. Je hoeft
niets te installeren. Wel zijn er beperkingen: geen rit met het scherm uit, geen offline mp3's en geen
DeepL of ElevenLabs. Je kunt
de webversie op je beginscherm zetten via het deelmenu van de browser ("Zet op beginscherm").

## Voor gevorderden: is de APK echt?

Alle officiële APK's van WikiPoi zijn ondertekend met hetzelfde certificaat. De vingerafdruk (SHA-256)
daarvan is:

```
1376d56dbed3c03480574a753e1ba1561f52ae239af5650d77f856a60c55e3ff
```

Controleren kan op een computer met de Android-SDK: `apksigner verify --print-certs WikiPoi-…-release.apk`
(de regel "certificate SHA-256 digest" moet gelijk zijn). Android zelf controleert bij het bijwerken ook
dat de nieuwe APK met hetzelfde certificaat is ondertekend.

---

Meer over het gebruik: de [handleiding](HANDLEIDING.md). Over privacy: de [privacyverklaring](PRIVACY.md).
