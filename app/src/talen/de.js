/**
 * talen/de.js — Deutsche Texte der Bedienung (0.23.2).
 *
 * Gleiche Schlüssel und {Platzhalter} wie nl.js (test-vertaling.js).
 * Plural: { een, meer } (eins / mehr). Fett: **Text**. Siehe vertaal.js.
 * Anrede: du (G1). "POI" bleibt in der Bedienung (Plural "POIs"), in
 * gesprochenen Texten "Sehenswürdigkeit" (G2).
 */
export default {
  decimaal: ',',
  meervoud: (n) => (n === 1 ? 'een' : 'meer'),
  telwoorden: ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn'],
  teksten: {
    // ---- Allgemein ----
    'alg.fout': 'Fehler: {bericht}',
    'alg.nietGeladen': 'Fehler: {bestand} wurde nicht richtig geladen.',
    'alg.bestandNietLezen': 'Fehler: Die Datei konnte nicht gelesen werden.',
    'alg.sluiten': 'Schließen',
    'alg.uitklappen': 'Ausklappen', // kop van een inklapbare lijst (0.25.1, K3b)
    'alg.bekijken': 'Ansehen',
    'alg.later': 'Später',
    'alg.beta': 'Beta',
    'alg.enNogAndere': { een: 'und {aantal} weiterer', meer: 'und {aantal} weitere' },
    'alg.zonderNaam': '(ohne Namen)',
    'alg.onbekendeCategorie': 'Unbekannte Kategorie',
    'alg.eigenPoi': 'Eigener POI',
    'alg.afstandOnbekend': 'Entfernung unbekannt',
    'alg.nietGeladenKort': '{bestand} wurde nicht richtig geladen.',
    'alg.schermAan': 'Lass WikiPoi geöffnet, bis das fertig ist; der Bildschirm bleibt so lange an.',
    'alg.eerstRoute': 'Wähle zuerst in Schritt 1 eine Route.',
    'alg.eerstZoeken': 'Suche zuerst in Schritt 4 nach POIs.',

    // ---- Netwerkfouten (0.25.0, F1a/F2a) ----
    'fout.verbinding': 'Keine Verbindung zu {dienst}. Prüfe deine Internetverbindung und versuche es erneut.',
    'fout.traag': '{dienst} antwortet nicht rechtzeitig. Versuche es in einer Minute erneut.',
    'fout.druk': '{dienst} ist gerade überlastet. Versuche es in einer Minute erneut.',
    'fout.geweigerd': '{dienst} lehnt die Anfrage ab. Versuche es später erneut.',
    'fout.nietGevonden': '{dienst} hat das Gesuchte nicht gefunden.',
    'fout.geenArtikel': 'Kein Wikipedia-Artikel.',
    'fout.onbekend': 'Bei {dienst} ist etwas schiefgegangen: {bericht}',
    'fout.reden.verbinding': 'keine Verbindung',
    'fout.reden.traag': 'antwortet nicht rechtzeitig',
    'fout.reden.druk': 'überlastet',
    'fout.reden.geweigerd': 'abgelehnt',
    'fout.reden.nietGevonden': 'Artikel nicht gefunden',
    'fout.reden.geenArtikel': 'kein Artikel',
    'fout.reden.onbekend': '{bericht}',
    'fout.opnieuw': 'Erneut versuchen',
    'fout.opnieuwAantal': 'Erneut versuchen ({aantal})',

    // ---- Kopfzeile und Update-Hinweis ----
    'kop.ondertitel': 'Sehens­würdig­keiten entlang deiner Route',
    'kop.versie': 'Version {versie}',
    'kop.instellingen': 'Einstellungen',
    'kop.over': 'Über WikiPoi',
    'kop.overKort': 'Über',
    'update.beschikbaar': 'Version {versie} von WikiPoi ist verfügbar{beta}.',
    'update.beta': ' (Beta)',
    'update.hoe': 'Wie aktualisieren? (auf Englisch)',

    // ---- Schritt 1 ----
    'stap1.titel': 'Route',
    'stap1.ander': 'Andere Route',
    'stap1.kiezen': 'GPX wählen',
    'stap1.punten': { een: '{aantal} Routenpunkt', meer: '{aantal} Routenpunkte' },
    'stap1.uitleg': 'Wähle die GPX-Datei deiner Rad- oder Wanderroute.',
    'stap1.geenPunten': 'In dieser GPX-Datei wurden keine Track- oder Routenpunkte gefunden.',

    // ---- Schritt 2 ----
    'stap2.titel': 'Quellen',
    'stap2.zoekenIn': 'Suchen in',
    'stap2.bron.wiki': 'Wikidata/Wikipedia',
    'stap2.bron.wiki.uitleg': 'Die Kategorien aus Schritt 3; eigene POIs sind nicht dabei.',
    'stap2.bron.eigen': 'Nur eigene POIs',
    'stap2.bron.eigen.uitleg': 'Aus deiner eigenen CSV (unten); kein Internet nötig.',
    'stap2.bron.beide': 'Beides',
    'stap2.bron.beide.uitleg': 'Wikidata/Wikipedia und deine eigenen POIs.',
    'stap2.voegCsvToe': 'Füge unten eine CSV mit deinen eigenen POIs hinzu.',
    'stap2.voorlees': 'Vorlesesprache: {talen} (ändern über ⚙).',
    'stap2.csvAnder': 'Andere eigene POIs (CSV)',
    'stap2.csvToevoegen': 'Eigene POIs hinzufügen (CSV)',
    'stap2.verwijderen': 'Entfernen',
    'stap2.csvUitleg':
      'Optional: eine CSV im EuroPoi-Format (lat;lng;pluscode;name;desc;category;radius;mp3). Ein vollständiger ' +
      'Plus Code bestimmt den Ort; lat/lng ist die Reserve. Deine eigenen POIs erscheinen nach der Suche. ' +
      'Dann kannst du wählen, ob sie immer dabei sind (bis {km} von der Route) oder nur innerhalb des Korridors.',
    'stap2.meldenTitel': 'Eigene POIs ansagen',
    'stap2.altijd': 'Immer',
    'stap2.altijdUitleg':
      'Bis {km} von der Route, auch außerhalb des Korridors; dort nur beim POI selbst angesagt.',
    'stap2.corridor': 'Nur innerhalb des Korridors',
    'stap2.corridorUitleg': 'Genau wie die gefundenen POIs (Breite in Schritt 5 einstellen).',
    'stap2.overgeslagen': { een: '{aantal} Zeile übersprungen:', meer: '{aantal} Zeilen übersprungen:' },
    'stap2.regel': 'Zeile {regel}: {reden}',
    'stap2.csv.bijvRegel': ' (z. B. Zeile {regel}: {reden})',
    'stap2.csv.geenBruikbaar': '{bestand}: keine brauchbaren POIs gefunden{reden}.',
    'stap2.csv.ingelezen': { een: '{bestand}: {aantal} POI eingelesen', meer: '{bestand}: {aantal} POIs eingelesen' },
    'stap2.csv.metLink': { een: ', {aantal} mit mp3-Link', meer: ', {aantal} mit mp3-Link' },
    'stap2.csv.samengevoegd': {
      een: ' {aantal} doppelte Zeile zusammengeführt ({lijst}).',
      meer: ' {aantal} doppelte Zeilen zusammengeführt ({lijst}).',
    },
    'stap2.csv.regelMet': 'Zeile {regel} mit {met}',
    'stap2.csv.geenLink': {
      een:
        " {aantal} mp3-Angabe ist kein Internet-Link und wird nicht abgespielt (lokale Dateien: über 'Audiodateien verknüpfen').",
      meer:
        " {aantal} mp3-Angaben sind keine Internet-Links und werden nicht abgespielt (lokale Dateien: über 'Audiodateien verknüpfen').",
    },
    'stap2.csv.afwijkend': ' Plus Code und lat/lng weichen ab (Plus Code verwendet): {lijst}{meer}.',
    'stap2.csv.afwijkendRegel': 'Zeile {regel} ({naam}) {afstand}',
    'stap2.csv.enNog': ' und {aantal} weitere',
    'stap2.audio.ander': 'Andere Audiodateien',
    'stap2.audio.koppelen': 'Audiodateien verknüpfen',
    'stap2.audio.ontkoppelen': 'Trennen',
    'stap2.audio.uitleg':
      'Optional: mp3- oder wav-Dateien auf deinem Telefon, benannt nach dem Plus Code (z. B. 9F37M7RQ+2X.mp3), ' +
      'wie in EuroPoi. Du kannst mehrere auf einmal wählen.',
    'stap2.audio.uitlegApp': ' Die Dateien werden in WikiPoi gespeichert und funktionieren daher auch ohne Internet.',
    'stap2.audio.bewaren': 'Audiodateien werden gespeichert…',
    'stap2.audio.bewarenMislukt': 'Speichern der Audiodateien fehlgeschlagen: {fout}',
    'stap2.audio.gekoppeld': {
      een: '{aantal} Audiodatei mit einem eigenen POI verknüpft.',
      meer: '{aantal} Audiodateien mit eigenen POIs verknüpft.',
    },
    'stap2.audio.nietGekoppeld': {
      een: '{aantal} Datei passt zu keinem eigenen POI:',
      meer: '{aantal} Dateien passen zu keinem eigenen POI:',
    },
    'stap2.audio.geenAudio': {
      een: '{aantal} Datei ist keine mp3 oder wav und wurde übersprungen.',
      meer: '{aantal} Dateien sind keine mp3 oder wav und wurden übersprungen.',
    },
    'stap2.audio.nietBewaard': {
      een: '{aantal} Audiodatei konnte nicht gespeichert werden.',
      meer: '{aantal} Audiodateien konnten nicht gespeichert werden.',
    },
    'stap2.audio.totaal': {
      een: 'Gespeicherte Audios: {aantal} Datei, {grootte}.',
      meer: 'Gespeicherte Audios: {aantal} Dateien, {grootte}.',
    },
    'stap2.kopie.bezig': 'mp3-Links werden offline gespeichert: {klaar} von {totaal}…',
    'stap2.kopie.resultaat': {
      een: 'Audio offline: {gelukt} von {aantal} mp3-Link gespeichert.',
      meer: 'Audio offline: {gelukt} von {aantal} mp3-Links gespeichert.',
    },
    'stap2.kopie.offline':
      'Kein Internet: Die mp3-Links werden heruntergeladen, sobald WikiPoi wieder mit Internet startet.',
    'stap2.kopie.nietGelukt': 'Nicht gelungen (unterwegs wird es mit Internet erneut über den Link versucht):',

    // ---- Schritt 3 ----
    'stap3.titel': 'Kategorien',
    'stap3.nietNodig': 'Nicht nötig: Du suchst nur in deinen eigenen POIs (Schritt 2).',
    'stap3.verzamel': 'Sammelkategorien',
    'stap3.max': '(max. {max} gleichzeitig)',
    'stap3.osm': 'Auch in OpenStreetMap suchen',
    'stap3.osmUitleg': 'Findet manchmal zusätzliche Orte, macht die Suche aber langsamer.',

    // ---- Schritt 4 ----
    'stap4.titel': 'Suchen',
    'stap4.bezig': 'Suche läuft…',
    'stap4.opnieuw': 'Erneut suchen',
    'stap4.zoeken': 'POIs suchen',
    'stap4.kiesCategorie': 'Wähle in Schritt 3 mindestens eine Kategorie.',
    'stap4.kiesCategorieOf': "Wähle in Schritt 3 mindestens eine Kategorie oder in Schritt 2 'Nur eigene POIs'.",
    'stap4.landTaal': 'Sprache des Landes wird ermittelt',
    'stap4.alleCategorieen': 'alle Kategorien',
    'stap4.voortgang': '{bron}: {wat} ({nr} von {totaal})',
    'stap4.voortgangStuk': '{bron}: {wat} ({nr} von {totaal}), Abschnitt {stuk} von {stukken}',
    'stap4.stukken': 'Lange Route ({km}): in {aantal} Abschnitten gesucht.',
    'stap4.stukkenMislukt':
      '{bron}: {aantal} von {totaal} Abschnitten der Route nicht gelungen ({reden}). POIs aus diesen Abschnitten fehlen.',
    'stap4.stukkenOpnieuw': 'Fehlende Abschnitte erneut suchen',
    'stap4.osmNiet': 'Hinweis: OpenStreetMap nicht erreichbar ({bericht}). Ergebnisse ohne OpenStreetMap.',
    'stap4.osmDeels':
      'Hinweis: OpenStreetMap teilweise: {categorie} fehlgeschlagen ({bericht}).{overgeslagen} ' +
      'Die Ergebnisse der übrigen OpenStreetMap-Kategorien sind dabei.',
    'stap4.osmOvergeslagen': ' {lijst} übersprungen.',
    'stap4.gevonden': { een: '**{aantal}** POI gefunden', meer: '**{aantal}** POIs gefunden' },
    'stap4.inclusiefEigen': ', davon {aantal} eigene',
    'stap4.vervangen': ', {aantal} durch einen eigenen POI ersetzt',
    'stap4.samengevoegd': { een: ', {aantal} doppelter zusammengeführt', meer: ', {aantal} doppelte zusammengeführt' },
    'stap4.viaOsm': ', davon {aantal} über OpenStreetMap',
    'stap4.voorlees': 'Vorlesesprache: {volgorde}',
    'stap4.voorleesLand': ', danach die Sprache des Landes ({taal}).',
    'stap4.voorleesGewijzigd':
      'Die Vorlesesprache wurde geändert: Suche erneut, um die Texte in der neuen Sprache zu bekommen.',
    'stap4.taalLand': ' (Sprache des Landes: {taal}).',
    'stap4.taalLandFout': ' (Sprache des Landes nicht ermittelt).',
    'stap4.talenLanden': '; Sprachen der Länder: {lijst}.',
    'stap4.voorleesLanden': ', danach die Sprache des Landes: {lijst}.',
    'stap4.landPois': { een: '{taal} ({aantal} POI)', meer: '{taal} ({aantal} POIs)' },
    'inst.deepl': 'Mit DeepL übersetzen',
    'inst.deeplUitleg': 'Mit deinem eigenen DeepL-Schlüssel (DeepL API Free: 500.000 Zeichen pro Monat kostenlos) übersetzt WikiPoi den Text aus dem Land des POI in Vorlesesprache 1. Der Name wird nicht übersetzt. Der Schlüssel bleibt auf deinem Telefon.',
    'inst.deeplWeb': 'Nur in der Android-App.',
    'inst.deeplSleutel': 'Schlüssel',
    'inst.deeplTonen': 'Anzeigen',
    'inst.deeplVerbergen': 'Verbergen',
    'inst.deeplControleren': 'Prüfen',
    'inst.deeplVerwijderen': 'Entfernen',
    'inst.deeplBezig': 'Wird geprüft …',
    'inst.deeplGeen': 'Kein Schlüssel: Texte werden nicht übersetzt.',
    'inst.deeplGeldig': 'Gültig — {gebruikt} von {limiet} Zeichen in diesem Monat verbraucht.',
    'inst.deeplOngeldig': 'Nicht gültig ({reden}): Texte werden nicht übersetzt.',
    'inst.deeplNietGecontroleerd': 'Noch nicht geprüft: tippe auf Prüfen.',
    'inst.deeplNietOpgeslagen': 'Noch nicht gespeichert — tippe auf Prüfen.',
    'inst.deeplAan': 'Texte mit DeepL übersetzen',
    'inst.deeplUit': 'Ausgeschaltet — der Schlüssel bleibt gespeichert; Texte werden nicht übersetzt.',
    'deepl.fout.sleutel': 'Schlüssel abgelehnt',
    'deepl.fout.tegoed': 'Kontingent aufgebraucht',
    'deepl.fout.druk': 'DeepL ist überlastet',
    'deepl.fout.netwerk': 'keine Verbindung',
    'deepl.fout.taal': 'Sprache nicht unterstützt',
    'deepl.fout.onbekend': 'unbekannter Fehler',
    'stap6.vertaald': 'Mit DeepL übersetzt (Originalsprache: {taal}).',
    'stap6.deeplFout': { een: 'DeepL: {reden} — {aantal} POI ohne Übersetzung.', meer: 'DeepL: {reden} — {aantal} POIs ohne Übersetzung.' },
    // ElevenLabs (0.33.0-beta, E1a–E10a)
    'inst.eleven': 'Vorlesen mit ElevenLabs',
    'inst.elevenUitleg': 'Mit deinem eigenen ElevenLabs-Schlüssel (kostenlos: 10.000 Zeichen pro Monat) erstellt WikiPoi in Schritt 6 vorab eine natürliche Stimme für Name und Beschreibung der POIs. Die Ansage (Uhrzeigerrichtung, Entfernung) bleibt die Telefonstimme. Die Stimmen werden gespeichert: dieselbe Route noch einmal kostet nichts. Der Schlüssel bleibt auf deinem Telefon.',
    'inst.elevenStem': 'Stimmen-ID',
    'inst.elevenGeen': 'Kein Schlüssel: die Telefonstimme liest vor.',
    'inst.elevenUit': 'Ausgeschaltet — der Schlüssel bleibt gespeichert; die Telefonstimme liest vor.',
    'inst.elevenGeldig': 'Gültig — Guthaben: {over} von {limiet} Zeichen übrig in diesem Monat.',
    'inst.elevenGeldigOnbekend': 'Gültig — das Guthaben kann mit diesem Schlüssel nicht abgefragt werden.',
    'inst.elevenOngeldig': 'Nicht gültig ({reden}): die Telefonstimme liest vor.',
    'inst.elevenAan': 'Vorlesen mit ElevenLabs',
    'inst.elevenOpslag': { een: 'Gespeicherte Stimmen: {aantal} POI ({grootte}).', meer: 'Gespeicherte Stimmen: {aantal} POIs ({grootte}).' },
    'inst.elevenWissen': 'Gespeicherte Stimmen löschen',
    'inst.elevenWissenVraag': 'Alle gespeicherten Stimmen löschen? Neu erstellen kostet wieder Guthaben.',
    'eleven.fout.sleutel': 'Schlüssel abgelehnt',
    'eleven.fout.tegoed': 'Guthaben aufgebraucht',
    'eleven.fout.stem': 'Stimme nicht gefunden',
    'eleven.fout.rechten': 'dem Schlüssel fehlt eine Berechtigung',
    'eleven.fout.druk': 'ElevenLabs ist überlastet',
    'eleven.fout.netwerk': 'keine Verbindung',
    'eleven.fout.geenAudio': 'kein Ton empfangen',
    'eleven.fout.opslag': 'Speichern fehlgeschlagen',
    'eleven.fout.onbekend': 'unbekannter Fehler',
    'eleven.eerstSamenvattingen': 'ElevenLabs: hole zuerst die Zusammenfassungen, dann kannst du die Stimme erstellen.',
    'eleven.maken': { een: 'Stimme mit ElevenLabs erstellen ({aantal} POI, ± {tekens} Zeichen)', meer: 'Stimme mit ElevenLabs erstellen ({aantal} POIs, ± {tekens} Zeichen)' },
    'eleven.allesKlaar': 'ElevenLabs: Stimme für alle POIs fertig',
    'eleven.tegoedOpvragen': 'Guthaben wird abgefragt…',
    'eleven.bezig': 'Stimme wird erstellt… {klaar} von {totaal}',
    'eleven.klaar': 'Stimme fertig: {klaar} von {totaal}.',
    'eleven.tegoedNu': 'Guthaben: {over} von {limiet} Zeichen übrig in diesem Monat.',
    'eleven.tegoed': 'Guthaben: {over} von {limiet} Zeichen übrig in diesem Monat.',
    'eleven.teWeinig': { een: 'Zu wenig für {aantal} POI (± {tekens} Zeichen).', meer: 'Zu wenig für alle {aantal} POIs (± {tekens} Zeichen).' },
    'eleven.alleenEerste': { een: 'Nur den ersten POI (± {tekens} Zeichen)', meer: 'Nur die ersten {aantal} POIs (± {tekens} Zeichen)' },
    'eleven.afzien': 'Verzichten',
    'eleven.gemaakt': 'Stimme erstellt: {gemaakt} von {totaal} ({tekens} Zeichen).',
    'eleven.metFout': 'Angehalten: {reden}; den Rest liest die Telefonstimme.',
    'eleven.foutTegoed': 'ElevenLabs: {reden}.',
    'over.privacyEleven': 'Hast du einen ElevenLabs-Schlüssel eingegeben und tippst in Schritt 6 auf „Stimme erstellen“, dann sendet WikiPoi Name und Beschreibung der POIs an ElevenLabs. Dein Standort wird nicht mitgesendet.',
    'bron.elevenlabs': 'Stimme (Vorlesen, mit deinem eigenen Schlüssel)',
    // ElevenLabs 0.33.1-beta (E11a, E12a, E13a)
    'eleven.fout.abonnement': 'diese Stimme nur mit einem kostenpflichtigen Abo',
    'eleven.melding': 'Meldung von ElevenLabs: {melding}',
    'inst.elevenStemFout': 'Achtung: mit dieser Stimme klappt es gerade nicht ({reden}). Wähle eine Standardstimme von ElevenLabs (z. B. JBFqnCBsd6RMkjVDRZzb) oder schalte vorübergehend ein kostenpflichtiges Abo ein. Bereits erstellte Stimmen funktionieren weiter.',
    'stap6.alleenEleven': 'Eigene POIs verwenden ihre eigene Beschreibung. Du kannst sie mit ElevenLabs vorlesen lassen.',
    'over.privacyDeepl': 'Wenn du einen DeepL-Schlüssel eingegeben hast, schickt WikiPoi die zu übersetzenden Wikipedia-Texte an DeepL. Dein Standort wird dabei nicht übermittelt.',
    'stap4.teVer': {
      een: '{aantal} eigener POI liegt weiter als {km} von der Route: auf der Karte sichtbar, aber nicht dabei.',
      meer: '{aantal} eigene POIs liegen weiter als {km} von der Route: auf der Karte sichtbar, aber nicht dabei.',
    },

    // ---- Schritt 5 ----
    'stap5.titel': 'Karte',
    'stap5.verbergen': 'Karte ausblenden',
    'stap5.tonen': 'Karte zeigen',
    'stap5.corridor': 'Korridor: {meters} m beiderseits der Route',
    'stap5.naZoeken': 'Die POIs erscheinen hier nach der Suche in Schritt 4.',
    'stap5.geenEigen': 'Keine eigenen POIs gefunden.',
    'stap5.geenPois': 'Keine POIs gefunden. Wähle in Schritt 3 andere Kategorien.',
    'stap5.doenMee': { een: '**{mee}** von {aantal} POI dabei', meer: '**{mee}** von {aantal} POIs dabei' },
    'stap5.waarvanGekozen': ' ({aantal} von dir gewählt)',
    'stap5.nietOpgenomenAantal': '; {aantal} nicht aufgenommen.',
    'stap5.ookBijRouteRegel': ', außerhalb des Korridors: beim POI selbst und an der Route',
    'stap5.zelfGekozen': ', von dir gewählt',
    'stap5.alleenBijPoi': ', außerhalb des Korridors: nur beim POI selbst',
    'stap5.geenArtikel': ', kein Artikel',
    'stap5.ookBijRoute': 'auch an der Route ansagen',
    'stap5.doenMeeKop': 'Dabei ({aantal})', // kop van de inklapbare lijst (0.25.2, K4a)
    'stap5.allesAanvinken': 'Alle auswählen ({aantal})', // 0.25.4, S1a
    'stap5.overlap':
      'Achtung: Für diese Route sind zwei oder mehr überlappende POIs ausgewählt; viele POIs geben (zu) viele Meldungen!',
    'stap5.nietOpgenomen': 'Nicht aufgenommen ({aantal}{aangevinkt})',
    'stap5.aangevinkt': ', {aantal} angehakt',
    'stap5.nietOpgenomenUitleg':
      'Hake einen POI an, um ihn trotzdem aufzunehmen. Unterwegs bekommt er einen Kreis, der über die Route ' +
      'reicht: Er wird vorgelesen, wenn du dich dem nächsten Punkt der Route näherst, auch wenn du zwischen ' +
      'Route und POI fährst; ist er mehr als 300 m entfernt, nennt die Ansage die Entfernung.',
    'stap5.inklappen': 'Einklappen',
    'stap5.reden.buiten': 'außerhalb des Korridors',
    'stap5.reden.verder': 'weiter als {km}',
    'stap5.reden.geenTekst': 'kein Text',

    // ---- Schritt 6 ----
    'stap6.titel': 'Zusammenfassungen',
    'stap6.lijst': 'POIs und Zusammenfassungen ({aantal})', // in- en uitklapbare lijst (0.25.1, K2a)
    'stap6.nietNodig': 'Nicht nötig: Deine eigenen POIs haben ihre eigene Beschreibung.',
    'stap6.gevonden': {
      een: '**{gevonden}** von {aantal} POI im Korridor hat eine Wikipedia-Zusammenfassung',
      meer: '**{gevonden}** von {aantal} POIs im Korridor haben eine Wikipedia-Zusammenfassung',
    },
    'stap6.zinUitWikidata': {
      een: '; {aantal} bekam einen Satz aus Wikidata.',
      meer: '; {aantal} bekamen einen Satz aus Wikidata.',
    },
    'stap6.liggingEen': {
      een: '{aantal} Artikel auf {taal} über die Lage gefunden (Wikidata hatte keinen in dieser Sprache).',
      meer: '{aantal} Artikel auf {taal} über die Lage gefunden (Wikidata hatte keine in dieser Sprache).',
    },
    'stap6.liggingMeer': '{aantal} Artikel über die Lage gefunden: {lijst} (Wikidata hatte keine in diesen Sprachen).',
    'stap6.liggingTaal': '{aantal} auf {taal}',
    'stap6.eigen': {
      een: '{aantal} eigener POI verwendet seine eigene Beschreibung (ohne Beschreibung: nur den Namen).',
      meer: '{aantal} eigene POIs verwenden ihre eigene Beschreibung (ohne Beschreibung: nur den Namen).',
    },
    'stap6.optioneel': 'Optional: Beim Speichern (Schritt 7) werden fehlende Zusammenfassungen automatisch geholt.',
    'stap6.zonderTekst': 'Auch POIs ohne Text ansagen',
    'stap6.zonderTekstUitleg':
      'Ohne Wikipedia-Zusammenfassung oder Satz aus Wikidata wird nur der Name (oder eine kurze Beschreibung) vorgelesen.',
    'stap6.zonderTekstAantal': {
      een: '{aantal} POI ohne Text ist bei Unterwegs und im Export nicht dabei',
      meer: '{aantal} POIs ohne Text sind bei Unterwegs und im Export nicht dabei',
    },
    'stap6.naOphalen': '; das kann sich nach dem Holen ändern.',
    'stap6.bezig': 'Wird geholt…',
    'stap6.ophalen': 'Zusammenfassungen holen ({aantal})',
    'stap6.allesOpgehaald': 'Alles geholt',
    'stap6.foto': 'Foto: {bron}',
    'stap6.naamUitArtikel': 'Name aus dem Artikel; in Wikidata: „{naam}“.',
    'stap6.samengesteld': 'Kein Artikel. Aus Wikidata zusammengestellt:',
    'stap6.viaLigging': 'Über die Lage gefunden{wikidata}.',
    'stap6.inWikidata': '; in Wikidata: „{naam}“',
    'stap6.geenArtikel': 'Kein Wikipedia-Artikel.',
    'stap6.geenTekstNietMee': 'Kein Text: nicht dabei.',
    'stap6.omschrijving': 'Die CSV verwendet die Beschreibung: „{tekst}“.',
    'stap6.geenOmschrijving': 'Es gibt auch keine Beschreibung; nur der Name wird übernommen.',
    'stap6.geenSamenvatting': 'Keine Zusammenfassung ({reden})',
    'stap6.onbekendeReden': 'unbekannter Grund',
    'stap6.wikidataOmschrijving': '; die CSV verwendet die Wikidata-Beschreibung.',
    'stap6.geenTekstPuntKomma': '; kein Text: nicht dabei.',

    // ---- Schritt 7 ----
    'stap7.titel': 'Export',
    'stap7.routenaam': 'Routenname (Kategorie in EuroPoi)',
    'stap7.naamWijktAf':
      'Hinweis: Dieser Name weicht vom Namen der GPX-Datei „{naam}“ ab. In EuroPoi verknüpft die Kategorie ' +
      'die POIs mit der Route gleichen Namens; mit einem anderen Namen werden sie nicht mit dieser Route verknüpft.',
    'stap7.bestandsnaam': 'Dateinamen verwenden',
    'stap7.eerstOphalen': {
      een: 'Für {aantal} POI wird beim Speichern zuerst die Zusammenfassung geholt.',
      meer: 'Für {aantal} POIs wird beim Speichern zuerst die Zusammenfassung geholt.',
    },
    'stap7.ophalen': 'Zusammenfassungen werden geholt…',
    'stap7.delen': { een: 'CSV teilen oder speichern ({aantal} POI)', meer: 'CSV teilen oder speichern ({aantal} POIs)' },
    'stap7.opslaan': { een: 'CSV speichern ({aantal} POI)', meer: 'CSV speichern ({aantal} POIs)' },
    'stap7.geenNaam': 'Gib einen Routennamen ein; er wird die Kategorie in EuroPoi.',
    'stap7.geenPois': 'Im Korridor liegen keine POIs. Verbreitere den Streifen in Schritt 5.',
    'stap7.samenvattingMislukt': 'Holen der Zusammenfassungen fehlgeschlagen ({fout}). Bitte versuche es erneut.',
    'stap7.geenTekst':
      "Keiner der POIs im Korridor hat einen Text. Schalte in Schritt 6 'Auch POIs ohne Text ansagen' ein " +
      'oder verbreitere den Korridor.',
    // Export telt alleen POI's met tekst (0.25.1, X1a).
    'stap7.zonderTekst': {
      een: '{aantal} POI ohne Text ist nicht dabei (siehe Schritt 6).',
      meer: '{aantal} POIs ohne Text sind nicht dabei (siehe Schritt 6).',
    },
    'stap7.opgeslagen': {
      een: '{aantal} POI in „{bestand}“ gespeichert.',
      meer: '{aantal} POIs in „{bestand}“ gespeichert.',
    },
    'stap7.delenTitel': 'CSV teilen oder speichern',
    'stap7.aangeboden': {
      een: '„{bestand}“ ({aantal} POI) ist bereit zum Teilen oder Speichern.',
      meer: '„{bestand}“ ({aantal} POIs) ist bereit zum Teilen oder Speichern.',
    },
    'stap7.geannuleerd': 'Teilen abgebrochen. Tippe erneut auf die Schaltfläche, um die Datei doch zu teilen.',
    'stap7.zonderAccenten': 'Ohne Akzente (für Google Tabellen)',
    'stap7.zonderAccentenUitleg':
      'Nur einschalten, wenn du die Datei in Google Tabellen ansehen oder bearbeiten willst: Dort werden Buchstaben wie ü und é unleserlich. Windmühle wird Windmuehle, église wird eglise. Für EuroPoi ausgeschaltet lassen.',
    'stap7.stemmen': {
      een: 'Erzeugte Stimme mitsenden ({aantal} MP3)',
      meer: 'Erzeugte Stimmen mitsenden ({aantal} MP3s)',
    },
    'stap7.stemmenUitleg':
      'Die ElevenLabs-Stimmen werden als einzelne MP3-Dateien mitgeschickt, mit dem Plus Code als Namen. In EuroPoi verknüpfst du sie mit „Bulk audio“.',
    'stap7.stemmenMee': {
      een: 'Mit {aantal} MP3 (ElevenLabs).',
      meer: 'Mit {aantal} MP3s (ElevenLabs).',
    },

    // ---- Schritt 8 (Kopf) ----
    'stap8.titel': 'Unterwegs',
    'stap8.hint': 'Suche zuerst in Schritt 4 nach POIs; mindestens ein POI muss im Korridor liegen.',

    // ---- Schritt 8 Unterwegs ----
    'vervoer.wandelaar': 'Fußgänger',
    'vervoer.fietser': 'Radfahrer',
    'vervoer.motorrijder': 'Motorradfahrer',
    'onderweg.uitleg':
      'Folgt deiner GPS-Position entlang der Route und liest jeden POI einmal vor, wenn du in der Nähe bist.',
    'onderweg.eerstOphalen': {
      een: 'Für {aantal} POI wird beim Start zuerst die Zusammenfassung geholt (Internet nötig).',
      meer: 'Für {aantal} POIs wird beim Start zuerst die Zusammenfassung geholt (Internet nötig).',
    },
    'onderweg.vervoerKnop': '{vervoer} — meldet einen POI {straal} m vorher',
    'onderweg.trackOpnemen': 'Track aufzeichnen (dein gefahrener Weg; pausiert von selbst, wenn du stehst)',
    'onderweg.stoppen': 'Route beenden',
    'onderweg.ophalen': 'Zusammenfassungen werden geholt ({aantal})…',
    'onderweg.routeStarten': { een: 'Route starten ({aantal} POI)', meer: 'Route starten ({aantal} POIs)' },
    'onderweg.simulatieStarten': {
      een: 'Simulation starten ({aantal} POI)',
      meer: 'Simulation starten ({aantal} POIs)',
    },
    'onderweg.nuZonder': 'Jetzt ohne starten',
    'onderweg.achtergrondActief':
      'Hintergrund-GPS aktiv: Die Benachrichtigung „{melding}“ bleibt, bis du die Route beendest.',
    'onderweg.ecoScherm': 'Eco-Bildschirm',
    'onderweg.wachtGps': 'Warte auf GPS-Position…',
    'onderweg.gpsStatus':
      'GPS: Genauigkeit ± {nauwkeurigheid} m · Richtung: {richting} · vorgelesen: {voorgelezen} von {aantal}',
    'onderweg.richtingOnbekend': 'noch unbekannt (zuerst ± 10 m bewegen)',
    'onderweg.voorlezen': 'Vorlesen: {naam}',
    'onderweg.stil': 'Still',
    'onderweg.opUur': ', auf {uur} Uhr',
    'onderweg.later': 'Später anhören ({aantal}):',
    'onderweg.duurUren': '{uur} Std. {min} Min.',
    'onderweg.sim.status': 'Simulation: km {km} von {lengte} · {snelheid} km/h × {versnelling}',
    'onderweg.sim.gepauzeerd': ' · pausiert',
    'onderweg.sim.einde': ' · Ende der Route',
    'onderweg.sim.verder': 'Weiter',
    'onderweg.sim.pauze': 'Pause',
    'onderweg.sim.volgende': 'Zum nächsten POI',
    'onderweg.sim.geenVolgende': 'Kein weiterer POI entlang der Route.',
    'onderweg.track.samenvatting': 'Track der letzten Fahrt ({moment}): {delen}',
    'onderweg.track.onderweg': '{duur} unterwegs',
    'onderweg.track.nietAfgesloten': 'nicht abgeschlossen',
    'onderweg.track.geenPauzes': 'keine Pausen',
    'onderweg.track.pauzes': { een: '{aantal} Pause ({duur})', meer: '{aantal} Pausen ({duur})' },
    'onderweg.track.gepauzeerd': 'Track pausiert (Stillstand) — geht weiter, sobald du dich wieder bewegst.',
    'onderweg.track.opgenomen': 'Track: {afstand} aufgezeichnet.',
    'onderweg.track.weggegooid': 'Track gelöscht.',
    'onderweg.track.opslaanTitel': 'Track speichern',
    'onderweg.track.aangeboden': '„{naam}“ angeboten; wähle z. B. „In Dateien speichern“ oder Drive.',
    'onderweg.track.opgeslagen': '„{naam}“ gespeichert.',
    'onderweg.track.geannuleerd': 'Speichern abgebrochen.',
    'onderweg.track.mislukt': 'Speichern des Tracks fehlgeschlagen: {bericht}',
    'onderweg.track.weggooienVraag': 'Track endgültig löschen?',
    'onderweg.track.weggooienJa': 'Ja, löschen',
    'onderweg.track.weggooienNee': 'Nein, behalten',
    'onderweg.track.opslaan': 'Track speichern (GPX)',
    'onderweg.track.weggooien': 'Track löschen',
    'onderweg.logboek.delen': 'Protokoll teilen',
    'onderweg.logboek.tonen': 'Protokoll zeigen',
    'onderweg.logboek.verbergen': 'Protokoll ausblenden',
    'onderweg.logboek.klembord': 'Teilen nicht verfügbar; das Protokoll wurde in die Zwischenablage kopiert.',
    'onderweg.logboek.nietBeschikbaar': 'Teilen nicht verfügbar. Wähle „Protokoll zeigen“ und kopiere den Text.',
    // ---- Startkeuze (0.31.0-beta, R1b) ----
    'gps.achtergrondNiet': 'Mit ausgeschaltetem Bildschirm funktioniert WikiPoi gerade nicht; lass den Bildschirm an.',
    'gps.starten': 'GPS wird gestartet – lass den Bildschirm kurz an.',
    'gps.klaar': 'Fertig: Du kannst den Bildschirm jetzt ausschalten oder eine andere App öffnen.',
    'gps.opnieuw': 'GPS neu gestartet – du kannst den Bildschirm jetzt ausschalten oder eine andere App öffnen.',
    'gps.simulatie': 'Lass den Bildschirm an: Bei ausgeschaltetem Bildschirm stoppt die Simulation.',
    'gps.web': 'Lass den Bildschirm an: Bei ausgeschaltetem Bildschirm erzählt WikiPoi nicht weiter.',
    'onderweg.test.titel': 'Simulation',
    'onderweg.test.eerstStoppen': 'Beende zuerst die Fahrt, um die Simulation zu wählen.',
    'onderweg.test.simulatie': 'Route zu Hause durchspielen, ohne GPS',
    'onderweg.test.filter':
      'Filter letzte Fahrt: {posities} Positionen; Messungen {metingen}, davon verworfen {nauwkeurigheid} ' +
      '(Genauigkeit) und {sprong} (Sprung).',
    'onderweg.test.logboek': 'Protokoll der letzten Fahrt: {samenvatting}',

    // ---- Zusammenfassungen beim Start holen (samenvattingVoorStart.js) ----
    'ophalen.zonder': {
      een: '{aantal} POI ohne Zusammenfassung: kurze Beschreibung.',
      meer: '{aantal} POIs ohne Zusammenfassung: kurze Beschreibung.',
    },
    'ophalen.offline': {
      een: 'Keine Verbindung: {aantal} POI mit kurzer Beschreibung.',
      meer: 'Keine Verbindung: {aantal} POIs mit kurzer Beschreibung.',
    },
    'ophalen.fout': {
      een: 'Holen der Zusammenfassungen fehlgeschlagen: {aantal} POI mit kurzer Beschreibung.',
      meer: 'Holen der Zusammenfassungen fehlgeschlagen: {aantal} POIs mit kurzer Beschreibung.',
    },
    'ophalen.teLang':
      'Zusammenfassungen nach {s} s nicht da; sie werden unterwegs verwendet, sobald sie eintreffen.',
    'ophalen.overgeslagen':
      'Ohne Warten gestartet; die Zusammenfassungen werden unterwegs verwendet, sobald sie eintreffen.',

    // ---- GPS (positieBron.js); im Protokoll immer Niederländisch ----
    'gps.melding': 'WikiPoi folgt deiner Route',
    'melding.kanaal': 'POI in der Nähe',
    'melding.kanaalUitleg': 'Benachrichtigung mit Fahrradklingel, wenn WikiPoi im Hintergrund einen POI vorliest.',
    'gps.fout': 'GPS-Fehler: {bericht}',
    'gps.geenToestemming': 'Keine Berechtigung für den Standort. Erlaube dies in den Android-Einstellungen.',
    'gps.geenToestemmingNauwkeurig':
      'Keine Berechtigung für den genauen Standort. Erlaube dies in den Android-Einstellungen.',

    // ---- Eco-Bildschirm ----
    'eco.uur': 'Uhr',
    'eco.opnieuw': 'Nochmals anhören',
    'eco.hint': '1 Tipp = Klingel · 3 schnelle Tipps = schließen',

    // ---- Auswahlfenster und gesprochene Ansagen (poiKeuze.js) ----
    'keuze.titel.ook': { een: 'Auch hier eine Sehenswürdigkeit', meer: 'Auch hier {aantal} Sehenswürdigkeiten' },
    'keuze.titel.pauze': 'Pause — noch anzuhören',
    'keuze.titel.overlap': '{telwoord} Sehenswürdigkeiten hier',
    'keuze.hint.overlap': 'Wähle, was du hören möchtest. Keine Wahl? Die oberste in {s} s.',
    'keuze.hint.ook': 'Tippe, um jetzt zuzuhören (unterbricht die laufende Geschichte). Sonst folgt sie danach.',
    'keuze.hint.pauze': 'Tippe zum Anhören.',
    'keuze.allemaalLater': 'Alle später',
    'keuze.opsomming': '{lijst} und {laatste}',
    'keuze.enNog': '{lijst} und noch {telwoord}',
    'keuze.aankondiging': 'Hier sind {telwoord} Sehenswürdigkeiten: {namen}.',
    'keuze.pauzeTekst': {
      een: 'Du hast eine Sehenswürdigkeit zum Anhören.',
      meer: 'Du hast {telwoord} Sehenswürdigkeiten zum Anhören.',
    },

    // ---- Karte (RouteMap.jsx) ----
    'kaart.vanRoute': '{meters} m von der Route',
    'kaart.geenRoute': 'Keine Route geladen',
    'kaart.volgMij': 'Mir folgen',
    'kaart.legenda': 'Legende',
    'kaart.foutMelden': 'Kartenfehler melden',

    // ---- Einstellungen ----
    'inst.taal': 'Sprache',
    'inst.taalAuto': 'Automatisch (Telefon)',
    'inst.voorlees': 'Vorlesesprache',
    'inst.voorleesUitleg':
      'Für jeden POI sucht WikiPoi einen Artikel in der 1. Wahl, sonst in der 2. Wahl, sonst in der ' +
      'Sprache des Landes. Gilt ab der nächsten Suche.',
    'inst.voorlees1': '1. Wahl',
    'inst.voorlees2': '2. Wahl',
    'inst.voorleesBediening': 'Wie die Bedienung ({taal})',
    'inst.voorleesGeen': 'Keine',
    'inst.aankondiging':
      'Ansagen unterwegs (Richtung, Entfernung, „Hier sind zwei …“): {taal}, die Sprache des Telefons.',
    'inst.aankondigingGeenStem': 'Ansagen unterwegs: {taal}. Das Telefon hat keine Stimme für {telefoon}.',
    'inst.aankondigingNietInLijst':
      'Ansagen unterwegs: {taal}. In der Sprache des Telefons ({telefoon}) gibt es keine Ansagen.',
    'inst.stemSoort': 'Art der Stimme',
    'inst.stemSoortUitleg':
      'Wähle Mann oder Frau, dann nimmt WikiPoi in jeder Sprache von selbst eine solche Stimme: für Ansage, Name, Text und markierte Wörter. Ist für eine Sprache keine passende Stimme bekannt, bleibt es die Standardstimme des Telefons.',
    'inst.stemSoort.man': 'Mann',
    'inst.stemSoort.vrouw': 'Frau',
    'inst.stemSoort.android': 'Wie Android',
    'inst.stemSoortGeen':
      'Bei den Stimmen auf diesem Gerät ist nicht bekannt, ob es ein Mann oder eine Frau ist (das geht nur mit der Google-Sprachausgabe).',
    'inst.stemIs.man': 'Mann',
    'inst.stemIs.vrouw': 'Frau',
    'inst.stemVanzelf': 'Automatisch: {stem}',
    'inst.stemInRoute': '{taal} (auf der Route)',
    'inst.stem': 'Stimme pro Sprache',
    'inst.stemUitleg':
      'Nur wenn du für eine Sprache etwas anderes möchtest: Wähle hier eine feste Stimme. Diese Stimme hat Vorrang vor Art der Stimme. Hör mit Ausprobieren hinein. Nur Stimmen, die ohne Internet funktionieren; „?“ = nicht bekannt, ob Mann oder Frau.',
    'inst.stemTaal': 'Sprache',
    'inst.stemKeuze': 'Stimme',
    'inst.stemStandaard': 'Standard',
    'inst.stemNr': 'Stimme {nr}',
    'inst.stemProberen': 'Ausprobieren',
    'inst.stemGeen': 'Keine Stimmen auf diesem Gerät gefunden.',
    'inst.stemWeg': 'Die gewählte Stimme gibt es nicht mehr; WikiPoi wählt wieder automatisch.',
    'inst.grens': 'Grenze für eigene POIs',
    'inst.grensUitleg':
      'Eigene POIs sind bis zu dieser Entfernung von der Route dabei (mit „immer ansagen“). Außerhalb des ' +
      'Korridors werden sie nur beim POI selbst angesagt.',
    'inst.corridor': 'Korridor beim Start',
    'inst.corridorWaarde': '{meters} m beiderseits der Route',
    'inst.zonderTekst': 'POIs ohne Text standardmäßig aufnehmen',
    'inst.vervoer': 'Fortbewegungsart beim Start',
    'inst.afteltijd': 'Countdown des Auswahlfensters',
    'inst.afteltijdUitleg': 'Wie lange das Fenster offen bleibt, wenn mehrere POIs gleichzeitig kommen.',
    // Opnieuw voorlezen (0.25.3, H2b)
    'inst.herhaal': 'Erneut vorlesen',
    'inst.herhaalUitleg':
      'Kommst du während derselben Fahrt wieder an einen POI, der schon vorgelesen wurde, hörst du ihn erneut, wenn du zuerst seinen Kreis verlassen hast und diese Zeit vorbei ist.',
    'inst.herhaalNooit': 'Nie (einmal pro Fahrt)',
    'inst.updates': 'Updates',
    'inst.updateAuto': 'Beim Start nach Updates suchen (höchstens einmal am Tag)',
    'inst.update.bezig': 'Wird geprüft…',
    'inst.update.knop': 'Nach Update suchen',
    'inst.update.nieuw': 'Version {versie} ist verfügbar{beta}.',
    'inst.update.actueel': 'Du hast die neueste Version ({versie}).',
    'inst.update.geen': 'Noch keine Version veröffentlicht.',
    'inst.update.fout': 'Prüfen fehlgeschlagen: {reden}.',
    'inst.update.reden.geenFetch': 'keine Verbindung möglich',
    'inst.update.reden.wachten': 'GitHub bittet, kurz zu warten',
    'inst.update.reden.status': 'GitHub meldet Fehler {status}',
    'inst.update.reden.verbinding': 'keine Verbindung zu GitHub',
    'inst.dezeVersie': 'Diese Version: {versie}',
    'inst.laatst': ' · zuletzt geprüft {moment}',
    'inst.standaard': 'Standardwerte',

    // ---- Willkommensmeldung ----
    'welkom.titel': 'Willkommen bei WikiPoi',
    'welkom.intro': 'WikiPoi findet Sehenswürdigkeiten entlang deiner Route und liest sie dir unterwegs vor.',
    'welkom.verkeer':
      '**Achte auf den Verkehr.** Schau unterwegs nicht auf den Bildschirm: WikiPoi ist zum Zuhören gemacht.',
    'welkom.eco':
      '**Eco-Bildschirm:** ein schwarzer Bildschirm, der den Akku schont und nur bei einem POI etwas zeigt. ' +
      '**1 Tipp** = Fahrradklingel, **3 schnelle Tipps** = zurück zum normalen Bildschirm.',
    'welkom.locatie':
      '**Standort:** bleibt auf deinem Telefon. Route, Track und Protokoll verlassen es nur, wenn du selbst auf „Teilen“ tippst.',
    'welkom.internet':
      '**Internet** brauchst du für die Suche und die Zusammenfassungen (Wikidata, Wikipedia, OpenStreetMap).',
    'welkom.fouten': '**Hinweis:** Die Texte stammen aus Wikipedia und können Fehler enthalten.',
    'welkom.meer': 'Mehr, etwa Lizenz und Quellen: Tippe oben rechts auf ⓘ.',
    'welkom.begrepen': 'Verstanden',

    // ---- Über WikiPoi und Quellen (over/bronnen.js) ----
    'over.versie': '**Version {versie}**',
    'over.webversie':
      'Webversion: keine GPS-Fahrt bei ausgeschaltetem Bildschirm und keine Offline-MP3s. Nutze dafür die ' +
      'App auf deinem Android-Telefon.',
    'over.licentie': 'Lizenz',
    'over.licentieUitleg':
      'Du darfst WikiPoi unter derselben Lizenz nutzen, untersuchen, ändern und weitergeben. WikiPoi kommt ohne jede Gewährleistung.',
    'over.broncode': 'Quellcode:',
    'over.bronnen': 'Quellen',
    'over.privacy': 'Datenschutz',
    'over.privacyKort':
      'WikiPoi hat kein Konto, keine Statistiken und keine Werbung. Dein Standort, Track und Protokoll ' +
      'bleiben auf deinem Gerät; nichts verlässt es, außer du tippst selbst auf „Teilen“. Für die ' +
      'Suche, die Zusammenfassungen und die Fotos fragt WikiPoi Daten bei Wikidata, Wikipedia, ' +
      'Wikimedia Commons und (wenn du das wählst) OpenStreetMap für das Gebiet deiner Route ab; die ' +
      'Karte lädt Kacheln von OpenStreetMap oder Esri für den Ausschnitt, den du ansiehst. MP3s aus ' +
      'deiner eigenen CSV kommen von den Links, die du angegeben hast. Diese Dienste sehen deine ' +
      'IP-Adresse, nicht wer du bist.',
    'over.privacyApp':
      'Während einer Fahrt nutzt WikiPoi deinen Standort auch bei ausgeschaltetem Bildschirm oder mit einer anderen App im Vordergrund; du siehst dann die feste Benachrichtigung. Dein Standort bleibt auf deinem Telefon. ' +
      'Für die Update-Prüfung fragt WikiPoi bei GitHub, welche Versionen es gibt; es werden keine ' +
      'persönlichen Daten gesendet. Du kannst diese Prüfung in den Einstellungen ausschalten.',
    'over.privacyWeb':
      'Die Webversion liegt auf GitHub Pages (GitHub sieht deine IP-Adresse). Deine Einstellungen ' +
      'werden in diesem Browser gespeichert.',
    'over.privacyVolledig': 'Vollständige Datenschutzerklärung (auf Englisch)',
    'over.handleiding': 'Anleitung (auf Niederländisch)',
    'over.welkomOpnieuw': 'Willkommensmeldung erneut zeigen',
    'bron.wikidata': 'POIs, Namen und kurze Beschreibungen',
    'bron.wikipedia': 'Zusammenfassungen (Quelle: der Artikel, in Schritt 6)',
    'bron.commons': 'Fotos (Urheber und Lizenz je Foto)',
    'bron.osm': 'Karte und POIs (© OpenStreetMap-Mitwirkende)',
    'bron.esri': 'Luftbilder (© Esri, Maxar, Earthstar Geographics)',
    'bron.leaflet': 'Kartendarstellung',
    'bron.capacitor': 'Android-App',
    'bron.olc': 'Plus Codes',
    'bron.fietsbel': 'Klang von Pixabay',
    'bron.fietsbelNaam': 'Fahrradklingel',
    'bron.perFoto': 'je Foto',
    'bron.esriVoorwaarden': 'Esri-Bedingungen',

    // ---- Sprachnamen (taalvolgorde.js) ----
    'taal.nl': 'Niederländisch',
    'taal.en': 'Englisch',
    'taal.de': 'Deutsch',
    'taal.fr': 'Französisch',
    'taal.es': 'Spanisch',
    'taal.it': 'Italienisch',
    'taal.pt': 'Portugiesisch',
    'taal.da': 'Dänisch',
    'taal.sv': 'Schwedisch',
    'taal.pl': 'Polnisch',
    'taal.no': 'Norwegisch',
    'taal.nb': 'Norwegisch',
    'taal.fi': 'Finnisch',
    'taal.cs': 'Tschechisch',
    'taal.sk': 'Slowakisch',
    'taal.sl': 'Slowenisch',
    'taal.hr': 'Kroatisch',
    'taal.hu': 'Ungarisch',
    'taal.ro': 'Rumänisch',
    'taal.bg': 'Bulgarisch',
    'taal.el': 'Griechisch',
    'taal.et': 'Estnisch',
    'taal.lv': 'Lettisch',
    'taal.lt': 'Litauisch',
    'taal.lb': 'Luxemburgisch',
    'taal.ga': 'Irisch',
    'taal.ca': 'Katalanisch',
    'taal.eu': 'Baskisch',
    'taal.fy': 'Friesisch',
    'taal.ru': 'Russisch',
    'taal.uk': 'Ukrainisch',
    'taal.tr': 'Türkisch',
    'taal.ar': 'Arabisch',
    'taal.ur': 'Urdu',
    'taal.hi': 'Hindi',
    'taal.zh': 'Chinesisch',
  },
}
