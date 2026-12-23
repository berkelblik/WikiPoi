/**
 * talen/en.js — English texts of the user interface (0.23.0).
 *
 * Same keys and {placeholders} as nl.js (test-vertaling.js). Plural:
 * { een, meer } (one / more). Bold: **text**. See vertaal.js.
 */
export default {
  decimaal: '.',
  meervoud: (n) => (n === 1 ? 'een' : 'meer'),
  telwoorden: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'],
  teksten: {
    // ---- General ----
    'alg.fout': 'Error: {bericht}',
    'alg.nietGeladen': 'Error: {bestand} did not load correctly.',
    'alg.bestandNietLezen': 'Error: could not read the file.',
    'alg.sluiten': 'Close',
    'alg.uitklappen': 'Expand', // kop van een inklapbare lijst (0.25.1, K3b)
    'alg.bekijken': 'View',
    'alg.later': 'Later',
    'alg.beta': 'beta',
    'alg.enNogAndere': { een: 'and {aantal} other', meer: 'and {aantal} others' },
    'alg.zonderNaam': '(no name)',
    'alg.onbekendeCategorie': 'Unknown category',
    'alg.eigenPoi': 'Own POI',
    'alg.afstandOnbekend': 'distance unknown',
    'alg.nietGeladenKort': '{bestand} did not load correctly.',
    'alg.schermAan': 'Keep WikiPoi open until this is finished; the screen stays on until then.',
    'alg.eerstRoute': 'First choose a route in step 1.',
    'alg.eerstZoeken': 'First search for POIs in step 4.',

    // ---- Netwerkfouten (0.25.0, F1a/F2a) ----
    'fout.verbinding': 'No connection to {dienst}. Check your internet connection and try again.',
    'fout.traag': '{dienst} is not responding in time. Try again in a minute.',
    'fout.druk': '{dienst} is busy right now. Try again in a minute.',
    'fout.geweigerd': '{dienst} refused the request. Try again later.',
    'fout.nietGevonden': '{dienst} could not find what was requested.',
    'fout.geenArtikel': 'No Wikipedia article.',
    'fout.onbekend': 'Something went wrong with {dienst}: {bericht}',
    'fout.reden.verbinding': 'no connection',
    'fout.reden.traag': 'not responding in time',
    'fout.reden.druk': 'busy',
    'fout.reden.geweigerd': 'refused',
    'fout.reden.nietGevonden': 'article not found',
    'fout.reden.geenArtikel': 'no article',
    'fout.reden.onbekend': '{bericht}',
    'fout.opnieuw': 'Try again',
    'fout.opnieuwAantal': 'Try again ({aantal})',

    // ---- Header and update notice ----
    'kop.ondertitel': 'Sights along your route',
    'kop.versie': 'version {versie}',
    'kop.instellingen': 'Settings',
    'kop.over': 'About WikiPoi',
    'kop.overKort': 'About',
    'update.beschikbaar': 'Version {versie} of WikiPoi is available{beta}.',
    'update.beta': ' (beta)',
    'update.hoe': 'How to update?',

    // ---- Step 1 ----
    'stap1.titel': 'Route',
    'stap1.ander': 'Other route',
    'stap1.kiezen': 'Choose GPX',
    'stap1.punten': { een: '{aantal} route point', meer: '{aantal} route points' },
    'stap1.uitleg': 'Choose the GPX file of your cycling or walking route.',
    'stap1.geenPunten': 'No track or route points found in this GPX file.',

    // ---- Step 2 ----
    'stap2.titel': 'Sources',
    'stap2.zoekenIn': 'Search in',
    'stap2.bron.wiki': 'Wikidata/Wikipedia',
    'stap2.bron.wiki.uitleg': 'The categories of step 3; your own POIs are not included.',
    'stap2.bron.eigen': 'Own POIs only',
    'stap2.bron.eigen.uitleg': 'From your own CSV (below); no internet needed.',
    'stap2.bron.beide': 'Both',
    'stap2.bron.beide.uitleg': 'Wikidata/Wikipedia and your own POIs.',
    'stap2.voegCsvToe': 'Add a CSV below for your own POIs.',
    'stap2.voorlees': 'Reading language: {talen} (change via ⚙).',
    'stap2.csvAnder': 'Other own POIs (CSV)',
    'stap2.csvToevoegen': 'Add own POIs (CSV)',
    'stap2.verwijderen': 'Remove',
    'stap2.csvUitleg':
      'Optional: a CSV in EuroPoi format (lat;lng;pluscode;name;desc;category;radius;mp3). A full plus ' +
      'code sets the location; lat/lng is the fallback. Your own POIs appear after searching. Then you can ' +
      'choose whether they always take part (up to {km} from the route) or only within the corridor.',
    'stap2.meldenTitel': 'Announce own POIs',
    'stap2.altijd': 'Always',
    'stap2.altijdUitleg':
      'Up to {km} from the route, also outside the corridor; there only announced at the POI itself.',
    'stap2.corridor': 'Only within the corridor',
    'stap2.corridorUitleg': 'Just like the POIs found (set the width in step 5).',
    'stap2.overgeslagen': { een: '{aantal} line skipped:', meer: '{aantal} lines skipped:' },
    'stap2.regel': 'line {regel}: {reden}',
    'stap2.csv.bijvRegel': ' (e.g. line {regel}: {reden})',
    'stap2.csv.geenBruikbaar': '{bestand}: no usable POIs found{reden}.',
    'stap2.csv.ingelezen': { een: '{bestand}: {aantal} POI read', meer: '{bestand}: {aantal} POIs read' },
    'stap2.csv.metLink': { een: ', {aantal} with an mp3 link', meer: ', {aantal} with an mp3 link' },
    'stap2.csv.samengevoegd': {
      een: ' {aantal} duplicate line merged ({lijst}).',
      meer: ' {aantal} duplicate lines merged ({lijst}).',
    },
    'stap2.csv.regelMet': 'line {regel} with {met}',
    'stap2.csv.geenLink': {
      een:
        " {aantal} mp3 reference is not an internet link and will not be played (local files: via 'Link audio files').",
      meer:
        " {aantal} mp3 references are not internet links and will not be played (local files: via 'Link audio files').",
    },
    'stap2.csv.afwijkend': ' Plus code and lat/lng differ (plus code used): {lijst}{meer}.',
    'stap2.csv.afwijkendRegel': 'line {regel} ({naam}) {afstand}',
    'stap2.csv.enNog': ' and {aantal} more',
    'stap2.audio.ander': 'Other audio files',
    'stap2.audio.koppelen': 'Link audio files',
    'stap2.audio.ontkoppelen': 'Unlink',
    'stap2.audio.uitleg':
      'Optional: mp3 or wav files on your phone, named after the plus code (e.g. 9F37M7RQ+2X.mp3), as in ' +
      'EuroPoi. You can choose several at once.',
    'stap2.audio.uitlegApp': ' They are stored in WikiPoi, so they also work without internet.',
    'stap2.audio.bewaren': 'Storing audio files…',
    'stap2.audio.bewarenMislukt': 'Storing audio files failed: {fout}',
    'stap2.audio.gekoppeld': {
      een: '{aantal} audio file linked to an own POI.',
      meer: '{aantal} audio files linked to own POIs.',
    },
    'stap2.audio.nietGekoppeld': {
      een: '{aantal} file does not match any own POI:',
      meer: '{aantal} files do not match any own POI:',
    },
    'stap2.audio.geenAudio': {
      een: '{aantal} file is not an mp3 or wav and was skipped.',
      meer: '{aantal} files are not mp3 or wav and were skipped.',
    },
    'stap2.audio.nietBewaard': {
      een: '{aantal} audio file could not be stored.',
      meer: '{aantal} audio files could not be stored.',
    },
    'stap2.audio.totaal': {
      een: 'Stored audio: {aantal} file, {grootte}.',
      meer: 'Stored audio: {aantal} files, {grootte}.',
    },
    'stap2.kopie.bezig': 'Saving mp3 links offline: {klaar} of {totaal}…',
    'stap2.kopie.resultaat': {
      een: 'Audio offline: {gelukt} of {aantal} mp3 link saved.',
      meer: 'Audio offline: {gelukt} of {aantal} mp3 links saved.',
    },
    'stap2.kopie.offline': 'No internet: the mp3 links will be downloaded when WikiPoi starts again with internet.',
    'stap2.kopie.nietGelukt': 'Failed (will be tried again via the link on the way, with internet):',

    // ---- Step 3 ----
    'stap3.titel': 'Categories',
    'stap3.nietNodig': 'Not needed: you are only searching your own POIs (step 2).',
    'stap3.verzamel': 'Collective categories',
    'stap3.max': '(max. {max} at a time)',
    'stap3.osm': 'Also search OpenStreetMap',
    'stap3.osmUitleg': 'Sometimes finds extra places, but makes searching slower.',

    // ---- Step 4 ----
    'stap4.titel': 'Search',
    'stap4.bezig': 'Searching…',
    'stap4.opnieuw': 'Search again',
    'stap4.zoeken': 'Search POIs',
    'stap4.kiesCategorie': 'Choose at least one category in step 3.',
    'stap4.kiesCategorieOf': "Choose at least one category in step 3, or choose 'Own POIs only' in step 2.",
    'stap4.landTaal': "Determining the country's language",
    'stap4.alleCategorieen': 'all categories',
    'stap4.voortgang': '{bron}: {wat} ({nr} of {totaal})',
    'stap4.voortgangStuk': '{bron}: {wat} ({nr} of {totaal}), section {stuk} of {stukken}',
    'stap4.stukken': 'Long route ({km}): searched in {aantal} sections.',
    'stap4.stukkenMislukt':
      "{bron}: {aantal} of the {totaal} sections of the route failed ({reden}). POIs from those sections are missing.",
    'stap4.stukkenOpnieuw': 'Search missing sections again',
    'stap4.osmNiet': 'Note: OpenStreetMap not available ({bericht}). Results without OpenStreetMap.',
    'stap4.osmDeels':
      'Note: OpenStreetMap partly: {categorie} failed ({bericht}).{overgeslagen} ' +
      'Results of the other OpenStreetMap categories are included.',
    'stap4.osmOvergeslagen': ' {lijst} skipped.',
    'stap4.gevonden': { een: '**{aantal}** POI found', meer: '**{aantal}** POIs found' },
    'stap4.inclusiefEigen': ', including {aantal} own',
    'stap4.vervangen': ', {aantal} replaced by an own POI',
    'stap4.samengevoegd': { een: ', {aantal} duplicate merged', meer: ', {aantal} duplicates merged' },
    'stap4.viaOsm': ', {aantal} of them via OpenStreetMap',
    'stap4.voorlees': 'Reading language: {volgorde}',
    'stap4.voorleesLand': ", then the country's language ({taal}).",
    'stap4.voorleesGewijzigd':
      'The reading language has changed: search again to get the texts in the new language.',
    'stap4.taalLand': " (country's language: {taal}).",
    'stap4.taalLandFout': " (country's language not determined).",
    'stap4.talenLanden': "; the countries' languages: {lijst}.",
    'stap4.voorleesLanden': ", then the country's language: {lijst}.",
    'stap4.landPois': { een: '{taal} ({aantal} POI)', meer: '{taal} ({aantal} POIs)' },
    'inst.deepl': 'Translate with DeepL',
    'inst.deeplUitleg': "With your own DeepL key (DeepL API Free: 500,000 characters a month free of charge) WikiPoi translates the text from the POI's country into reading language 1. The name is not translated. The key stays on your phone.",
    'inst.deeplWeb': 'Only in the Android app.',
    'inst.deeplSleutel': 'Key',
    'inst.deeplTonen': 'Show',
    'inst.deeplVerbergen': 'Hide',
    'inst.deeplControleren': 'Check',
    'inst.deeplVerwijderen': 'Remove',
    'inst.deeplBezig': 'Checking…',
    'inst.deeplGeen': 'No key: texts are not translated.',
    'inst.deeplGeldig': 'Valid — {gebruikt} of {limiet} characters used this month.',
    'inst.deeplOngeldig': 'Not valid ({reden}): texts are not translated.',
    'inst.deeplNietGecontroleerd': 'Not checked yet: tap Check.',
    'inst.deeplNietOpgeslagen': 'Not saved yet — tap Check.',
    'inst.deeplAan': 'Translate texts with DeepL',
    'inst.deeplUit': 'Switched off — the key stays saved; texts are not translated.',
    'deepl.fout.sleutel': 'key refused',
    'deepl.fout.tegoed': 'quota used up',
    'deepl.fout.druk': 'DeepL is busy',
    'deepl.fout.netwerk': 'no connection',
    'deepl.fout.taal': 'language not supported',
    'deepl.fout.onbekend': 'unknown error',
    'stap6.vertaald': 'Translated from {taal} by DeepL.',
    'stap6.deeplFout': { een: 'DeepL: {reden} — {aantal} POI without translation.', meer: 'DeepL: {reden} — {aantal} POIs without translation.' },
    // ElevenLabs (0.33.0-beta, E1a–E10a)
    'inst.eleven': 'Read aloud with ElevenLabs',
    'inst.elevenUitleg': 'With your own ElevenLabs key (free: 10,000 characters per month) WikiPoi creates a natural voice for the name and description of the POIs in advance, in step 6. The announcement (clock direction, distance) stays the phone voice. The voices are stored: the same route again costs nothing. The key stays on your phone.',
    'inst.elevenStem': 'Voice ID',
    'inst.elevenGeen': 'No key: the phone voice reads aloud.',
    'inst.elevenUit': 'Switched off — the key is kept; the phone voice reads aloud.',
    'inst.elevenGeldig': 'Valid — credit: {over} of {limiet} characters left this month.',
    'inst.elevenGeldigOnbekend': 'Valid — the credit cannot be read with this key.',
    'inst.elevenOngeldig': 'Not valid ({reden}): the phone voice reads aloud.',
    'inst.elevenAan': 'Read aloud with ElevenLabs',
    'inst.elevenOpslag': { een: 'Stored voices: {aantal} POI ({grootte}).', meer: 'Stored voices: {aantal} POIs ({grootte}).' },
    'inst.elevenWissen': 'Delete stored voices',
    'inst.elevenWissenVraag': 'Delete all stored voices? Creating them again costs credit.',
    'eleven.fout.sleutel': 'key refused',
    'eleven.fout.tegoed': 'out of credit',
    'eleven.fout.stem': 'voice not found',
    'eleven.fout.rechten': 'key lacks a permission',
    'eleven.fout.druk': 'ElevenLabs is too busy',
    'eleven.fout.netwerk': 'no connection',
    'eleven.fout.geenAudio': 'no audio received',
    'eleven.fout.opslag': 'saving failed',
    'eleven.fout.onbekend': 'unknown error',
    'eleven.eerstSamenvattingen': 'ElevenLabs: fetch the summaries first, then you can create the voice.',
    'eleven.maken': { een: 'Create voice with ElevenLabs ({aantal} POI, ± {tekens} characters)', meer: 'Create voice with ElevenLabs ({aantal} POIs, ± {tekens} characters)' },
    'eleven.allesKlaar': 'ElevenLabs: voice ready for all POIs',
    'eleven.tegoedOpvragen': 'Checking credit…',
    'eleven.bezig': 'Creating voice… {klaar} of {totaal}',
    'eleven.klaar': 'Voice ready: {klaar} of {totaal}.',
    'eleven.tegoedNu': 'Credit: {over} of {limiet} characters left this month.',
    'eleven.tegoed': 'Credit: {over} of {limiet} characters left this month.',
    'eleven.teWeinig': { een: 'Not enough for {aantal} POI (± {tekens} characters).', meer: 'Not enough for all {aantal} POIs (± {tekens} characters).' },
    'eleven.alleenEerste': { een: 'Only the first POI (± {tekens} characters)', meer: 'Only the first {aantal} POIs (± {tekens} characters)' },
    'eleven.afzien': 'Cancel',
    'eleven.gemaakt': 'Voice created: {gemaakt} of {totaal} ({tekens} characters).',
    'eleven.metFout': 'Stopped: {reden}; the phone voice reads the rest.',
    'eleven.foutTegoed': 'ElevenLabs: {reden}.',
    'over.privacyEleven': 'If you have entered an ElevenLabs key and tap “Create voice” in step 6, WikiPoi sends the name and description of the POIs to ElevenLabs. Your location is not included.',
    'bron.elevenlabs': 'voice (reading aloud, with your own key)',
    // ElevenLabs 0.33.1-beta (E11a, E12a, E13a)
    'eleven.fout.abonnement': 'this voice requires a paid subscription',
    'eleven.melding': 'Message from ElevenLabs: {melding}',
    'inst.elevenStemFout': 'Note: this voice does not work right now ({reden}). Choose an ElevenLabs default voice (e.g. JBFqnCBsd6RMkjVDRZzb) or switch on a paid subscription for a while. Voices already created keep working.',
    'stap6.alleenEleven': 'Your own POIs use their own description. You can have it read aloud with ElevenLabs.',
    'over.privacyDeepl': 'If you have entered a DeepL key, WikiPoi sends the Wikipedia texts to be translated to DeepL. Your location is not sent.',
    'stap4.teVer': {
      een: '{aantal} own POI is further than {km} from the route: visible on the map, but not included.',
      meer: '{aantal} own POIs are further than {km} from the route: visible on the map, but not included.',
    },

    // ---- Step 5 ----
    'stap5.titel': 'Map',
    'stap5.verbergen': 'Hide map',
    'stap5.tonen': 'Show map',
    'stap5.corridor': 'Corridor: {meters} m on either side of the route',
    'stap5.naZoeken': 'The POIs appear here after searching in step 4.',
    'stap5.geenEigen': 'No own POIs found.',
    'stap5.geenPois': 'No POIs found. Choose other categories in step 3.',
    'stap5.doenMee': { een: '**{mee}** of {aantal} POI included', meer: '**{mee}** of {aantal} POIs included' },
    'stap5.waarvanGekozen': ' ({aantal} chosen by you)',
    'stap5.nietOpgenomenAantal': '; {aantal} not included.',
    'stap5.ookBijRouteRegel': ', outside the corridor: at the POI itself and at the route',
    'stap5.zelfGekozen': ', chosen by you',
    'stap5.alleenBijPoi': ', outside the corridor: only at the POI itself',
    'stap5.geenArtikel': ', no article',
    'stap5.ookBijRoute': 'also announce at the route',
    'stap5.doenMeeKop': 'Included ({aantal})', // kop van de inklapbare lijst (0.25.2, K4a)
    'stap5.allesAanvinken': 'Select all ({aantal})', // 0.25.4, S1a
    'stap5.overlap':
      'Note: two or more overlapping POIs have been selected for this route; many POIs give (too) many announcements!',
    'stap5.nietOpgenomen': 'Not included ({aantal}{aangevinkt})',
    'stap5.aangevinkt': ', {aantal} ticked',
    'stap5.nietOpgenomenUitleg':
      'Tick a POI to include it anyway. On the way it gets a circle that reaches across the route: it is ' +
      'read out as you approach the nearest point of the route, also if you ride between the route and ' +
      'the POI; if it is more than 300 m away, the announcement mentions the distance.',
    'stap5.inklappen': 'Collapse',
    'stap5.reden.buiten': 'outside the corridor',
    'stap5.reden.verder': 'further than {km}',
    'stap5.reden.geenTekst': 'no text',

    // ---- Step 6 ----
    'stap6.titel': 'Summaries',
    'stap6.lijst': 'POIs and summaries ({aantal})', // in- en uitklapbare lijst (0.25.1, K2a)
    'stap6.nietNodig': 'Not needed: your own POIs have their own description.',
    'stap6.gevonden': {
      een: '**{gevonden}** of {aantal} POI within the corridor has a Wikipedia summary',
      meer: '**{gevonden}** of {aantal} POIs within the corridor have a Wikipedia summary',
    },
    'stap6.zinUitWikidata': { een: '; {aantal} got a sentence from Wikidata.', meer: '; {aantal} got a sentence from Wikidata.' },
    'stap6.liggingEen': {
      een: '{aantal} article in {taal} found via the location (Wikidata had none in that language).',
      meer: '{aantal} articles in {taal} found via the location (Wikidata had none in that language).',
    },
    'stap6.liggingMeer': '{aantal} articles found via the location: {lijst} (Wikidata had none in those languages).',
    'stap6.liggingTaal': '{aantal} in {taal}',
    'stap6.eigen': {
      een: '{aantal} own POI uses its own description (without a description: just the name).',
      meer: '{aantal} own POIs use their own description (without a description: just the name).',
    },
    'stap6.optioneel': 'Optional: when saving (step 7), missing summaries are fetched automatically.',
    'stap6.zonderTekst': 'Also announce POIs without text',
    'stap6.zonderTekstUitleg':
      'Without a Wikipedia summary or a sentence from Wikidata, only the name (or a short description) is read out.',
    'stap6.zonderTekstAantal': {
      een: '{aantal} POI without text is not included in On the way and the export',
      meer: '{aantal} POIs without text are not included in On the way and the export',
    },
    'stap6.naOphalen': '; this may change after fetching.',
    'stap6.bezig': 'Fetching…',
    'stap6.ophalen': 'Fetch summaries ({aantal})',
    'stap6.allesOpgehaald': 'All fetched',
    'stap6.foto': 'Photo: {bron}',
    'stap6.naamUitArtikel': 'Name from the article; in Wikidata: “{naam}”.',
    'stap6.samengesteld': 'No article. Composed from Wikidata:',
    'stap6.viaLigging': 'Found via the location{wikidata}.',
    'stap6.inWikidata': '; in Wikidata: “{naam}”',
    'stap6.geenArtikel': 'No Wikipedia article.',
    'stap6.geenTekstNietMee': 'No text: not included.',
    'stap6.omschrijving': 'The CSV uses the description: “{tekst}”.',
    'stap6.geenOmschrijving': 'There is no description either; only the name is included.',
    'stap6.geenSamenvatting': 'No summary ({reden})',
    'stap6.onbekendeReden': 'unknown reason',
    'stap6.wikidataOmschrijving': '; the CSV uses the Wikidata description.',
    'stap6.geenTekstPuntKomma': '; no text: not included.',

    // ---- Step 7 ----
    'stap7.titel': 'Export',
    'stap7.routenaam': 'Route name (category in EuroPoi)',
    'stap7.naamWijktAf':
      'Note: this name differs from the GPX file name "{naam}". In EuroPoi the category links the POIs to ' +
      'the route with the same name; with a different name they will not be linked to this route.',
    'stap7.bestandsnaam': 'Use file name',
    'stap7.eerstOphalen': {
      een: 'For {aantal} POI the summary is fetched first when saving.',
      meer: 'For {aantal} POIs the summary is fetched first when saving.',
    },
    'stap7.ophalen': 'Fetching summaries…',
    'stap7.delen': { een: 'Share or save CSV ({aantal} POI)', meer: 'Share or save CSV ({aantal} POIs)' },
    'stap7.opslaan': { een: 'Save CSV ({aantal} POI)', meer: 'Save CSV ({aantal} POIs)' },
    'stap7.geenNaam': 'Enter a route name; it becomes the category in EuroPoi.',
    'stap7.geenPois': 'There are no POIs within the corridor. Widen the strip in step 5.',
    'stap7.samenvattingMislukt': 'Fetching summaries failed ({fout}). Please try again.',
    'stap7.geenTekst':
      "None of the POIs within the corridor has a text. Turn on 'Also announce POIs without text' in step 6, " +
      'or widen the corridor.',
    // Export telt alleen POI's met tekst (0.25.1, X1a).
    'stap7.zonderTekst': {
      een: '{aantal} POI without text is not included (see step 6).',
      meer: '{aantal} POIs without text are not included (see step 6).',
    },
    'stap7.opgeslagen': { een: '{aantal} POI saved in "{bestand}".', meer: '{aantal} POIs saved in "{bestand}".' },
    'stap7.delenTitel': 'Share or save CSV',
    'stap7.aangeboden': {
      een: '"{bestand}" ({aantal} POI) is ready to share or save.',
      meer: '"{bestand}" ({aantal} POIs) is ready to share or save.',
    },
    'stap7.geannuleerd': 'Sharing cancelled. Press the button again to share the file after all.',
    'stap7.zonderAccenten': 'Without accents (for Google Sheets)',
    'stap7.zonderAccentenUitleg':
      'Only switch this on if you want to view or edit the file in Google Sheets: letters such as ü and é become unreadable there. Windmühle becomes Windmuehle, église becomes eglise. Leave it off for EuroPoi.',
    'stap7.stemmen': {
      een: 'Include the generated voice ({aantal} mp3)',
      meer: 'Include the generated voices ({aantal} mp3s)',
    },
    'stap7.stemmenUitleg':
      'The ElevenLabs voices are included as separate mp3 files, named after the plus code. In EuroPoi, link them with "Bulk audio".',
    'stap7.stemmenMee': {
      een: 'With {aantal} mp3 (ElevenLabs).',
      meer: 'With {aantal} mp3s (ElevenLabs).',
    },

    // ---- Step 8 (header) ----
    'stap8.titel': 'On the way',
    'stap8.hint': 'First search for POIs in step 4; at least one POI must be within the corridor.',

    // ---- Step 8 On the way ----
    'vervoer.wandelaar': 'Walker',
    'vervoer.fietser': 'Cyclist',
    'vervoer.motorrijder': 'Motorcyclist',
    'onderweg.uitleg': 'Follows your GPS position along the route and reads out each POI once when you are nearby.',
    'onderweg.eerstOphalen': {
      een: 'For {aantal} POI the summary is fetched first when starting (internet needed).',
      meer: 'For {aantal} POIs the summary is fetched first when starting (internet needed).',
    },
    'onderweg.vervoerKnop': '{vervoer} — announces a POI {straal} m ahead',
    'onderweg.trackOpnemen': 'Record track (the way you travelled; pauses by itself when you stand still)',
    'onderweg.stoppen': 'Stop route',
    'onderweg.ophalen': 'Fetching summaries ({aantal})…',
    'onderweg.routeStarten': { een: 'Start route ({aantal} POI)', meer: 'Start route ({aantal} POIs)' },
    'onderweg.simulatieStarten': { een: 'Start simulation ({aantal} POI)', meer: 'Start simulation ({aantal} POIs)' },
    'onderweg.nuZonder': 'Start now without',
    'onderweg.achtergrondActief':
      'Background GPS active: the notification "{melding}" stays until you stop the route.',
    'onderweg.ecoScherm': 'Eco screen',
    'onderweg.wachtGps': 'Waiting for GPS position…',
    'onderweg.gpsStatus':
      'GPS: accuracy ± {nauwkeurigheid} m · heading: {richting} · read out: {voorgelezen} of {aantal}',
    'onderweg.richtingOnbekend': 'not yet known (first move ± 10 m)',
    'onderweg.voorlezen': 'Reading out: {naam}',
    'onderweg.stil': 'Quiet',
    'onderweg.opUur': ", at {uur} o'clock",
    'onderweg.later': 'Listen later ({aantal}):',
    'onderweg.duurUren': '{uur} h {min} min',
    'onderweg.sim.status': 'Simulation: km {km} of {lengte} · {snelheid} km/h × {versnelling}',
    'onderweg.sim.gepauzeerd': ' · paused',
    'onderweg.sim.einde': ' · end of route',
    'onderweg.sim.verder': 'Continue',
    'onderweg.sim.pauze': 'Pause',
    'onderweg.sim.volgende': 'To next POI',
    'onderweg.sim.geenVolgende': 'No next POI further along the route.',
    'onderweg.track.samenvatting': 'Track of last ride ({moment}): {delen}',
    'onderweg.track.onderweg': '{duur} on the way',
    'onderweg.track.nietAfgesloten': 'not closed',
    'onderweg.track.geenPauzes': 'no breaks',
    'onderweg.track.pauzes': { een: '{aantal} break ({duur})', meer: '{aantal} breaks ({duur})' },
    'onderweg.track.gepauzeerd': 'Track paused (standing still) — continues as soon as you move again.',
    'onderweg.track.opgenomen': 'Track: {afstand} recorded.',
    'onderweg.track.weggegooid': 'Track deleted.',
    'onderweg.track.opslaanTitel': 'Save track',
    'onderweg.track.aangeboden': '"{naam}" offered; choose e.g. "Save to Files" or Drive.',
    'onderweg.track.opgeslagen': '"{naam}" saved.',
    'onderweg.track.geannuleerd': 'Saving cancelled.',
    'onderweg.track.mislukt': 'Saving track failed: {bericht}',
    'onderweg.track.weggooienVraag': 'Delete track permanently?',
    'onderweg.track.weggooienJa': 'Yes, delete',
    'onderweg.track.weggooienNee': 'No, keep',
    'onderweg.track.opslaan': 'Save track (GPX)',
    'onderweg.track.weggooien': 'Delete track',
    'onderweg.logboek.delen': 'Share log',
    'onderweg.logboek.tonen': 'Show log',
    'onderweg.logboek.verbergen': 'Hide log',
    'onderweg.logboek.klembord': 'Sharing not available; the log has been copied to the clipboard.',
    'onderweg.logboek.nietBeschikbaar': 'Sharing not available. Choose "Show log" and copy the text.',
    // ---- Startkeuze (0.31.0-beta, R1b) ----
    'gps.achtergrondNiet': 'WikiPoi cannot work with the screen off right now; keep the screen on.',
    'gps.starten': 'GPS is starting — keep the screen on for a moment.',
    'gps.klaar': 'Ready: you can turn off the screen now or open another app.',
    'gps.opnieuw': 'GPS restarted — you can turn off the screen now or open another app.',
    'gps.simulatie': 'Keep the screen on: the simulation stops when the screen is off.',
    'gps.web': 'Keep the screen on: with the screen off WikiPoi stops telling you.',
    'onderweg.test.titel': 'Simulation',
    'onderweg.test.eerstStoppen': 'First stop the ride to choose the simulation.',
    'onderweg.test.simulatie': 'Play the route at home, without GPS',
    'onderweg.test.filter':
      'Filter last ride: {posities} positions; measurements {metingen}, of which discarded {nauwkeurigheid} ' +
      '(accuracy) and {sprong} (jump).',
    'onderweg.test.logboek': 'Log of last ride: {samenvatting}',

    // ---- Fetching summaries at the start (samenvattingVoorStart.js) ----
    'ophalen.zonder': {
      een: '{aantal} POI without a summary: short description.',
      meer: '{aantal} POIs without a summary: short description.',
    },
    'ophalen.offline': {
      een: 'No connection: {aantal} POI with a short description.',
      meer: 'No connection: {aantal} POIs with a short description.',
    },
    'ophalen.fout': {
      een: 'Fetching summaries failed: {aantal} POI with a short description.',
      meer: 'Fetching summaries failed: {aantal} POIs with a short description.',
    },
    'ophalen.teLang': 'Summaries not in after {s} s; they will still be used on the way as soon as they arrive.',
    'ophalen.overgeslagen': 'Started without waiting; summaries will still be used on the way as soon as they arrive.',

    // ---- GPS (positieBron.js); always Dutch in the log ----
    'gps.melding': 'WikiPoi is following your route',
    'melding.kanaal': 'POI nearby',
    'melding.kanaalUitleg': 'Notification with a bicycle bell when WikiPoi reads out a POI in the background.',
    'gps.fout': 'GPS error: {bericht}',
    'gps.geenToestemming': 'No permission for location. Allow this in the Android settings.',
    'gps.geenToestemmingNauwkeurig': 'No permission for precise location. Allow this in the Android settings.',

    // ---- Eco screen ----
    'eco.uur': "o'clock",
    'eco.opnieuw': 'Listen again',
    'eco.hint': '1 tap = bell · 3 quick taps = close',

    // ---- Choice window and spoken announcements (poiKeuze.js) ----
    'keuze.titel.ook': { een: 'Also a sight here', meer: 'Also {aantal} sights here' },
    'keuze.titel.pauze': 'Break — still to listen to',
    'keuze.titel.overlap': '{telwoord} sights here',
    'keuze.hint.overlap': 'Choose what you want to hear. No choice? The top one in {s} s.',
    'keuze.hint.ook': 'Tap to listen now (interrupts the current story). Otherwise it follows afterwards.',
    'keuze.hint.pauze': 'Tap to listen.',
    'keuze.allemaalLater': 'All later',
    'keuze.opsomming': '{lijst} and {laatste}',
    'keuze.enNog': '{lijst} and {telwoord} more',
    'keuze.aankondiging': 'Here are {telwoord} sights: {namen}.',
    'keuze.pauzeTekst': {
      een: 'You have one sight to listen to.',
      meer: 'You have {telwoord} sights to listen to.',
    },

    // ---- Map (RouteMap.jsx) ----
    'kaart.vanRoute': '{meters} m from the route',
    'kaart.geenRoute': 'No route loaded',
    'kaart.volgMij': 'Follow me',
    'kaart.legenda': 'Legend',
    'kaart.foutMelden': 'Report a map issue',

    // ---- Settings ----
    'inst.taal': 'Language',
    'inst.taalAuto': 'Automatic (phone)',
    'inst.voorlees': 'Reading language',
    'inst.voorleesUitleg':
      'For each POI, WikiPoi looks for an article in the 1st choice, otherwise in the 2nd choice, ' +
      'otherwise in the language of the country. Applies from the next search.',
    'inst.voorlees1': '1st choice',
    'inst.voorlees2': '2nd choice',
    'inst.voorleesBediening': 'Same as the app ({taal})',
    'inst.voorleesGeen': 'None',
    'inst.aankondiging':
      'Announcements on the way (direction, distance, "Here are two …"): {taal}, the language of the ' +
      'phone.',
    'inst.aankondigingGeenStem': 'Announcements on the way: {taal}. The phone has no voice for {telefoon}.',
    'inst.aankondigingNietInLijst':
      'Announcements on the way: {taal}. There are no announcements in the language of the ' +
      'phone ({telefoon}).',
    'inst.stemSoort': 'Type of voice',
    'inst.stemSoortUitleg':
      'Choose Male or Female and WikiPoi picks such a voice in every language: for the announcement, the name, the text and marked words. If no matching voice is known for a language, the phone’s default voice is used.',
    'inst.stemSoort.man': 'Male',
    'inst.stemSoort.vrouw': 'Female',
    'inst.stemSoort.android': 'As in Android',
    'inst.stemSoortGeen':
      'For the voices on this device it is not known whether they are male or female (only possible with the Google speech engine).',
    'inst.stemIs.man': 'male',
    'inst.stemIs.vrouw': 'female',
    'inst.stemVanzelf': 'Automatic: {stem}',
    'inst.stemInRoute': '{taal} (on route)',
    'inst.stem': 'Voice per language',
    'inst.stemUitleg':
      'Only if you want something different for one language: choose a fixed voice here. It takes priority over Type of voice. Listen with Try. Only voices that work without internet; “?” = not known whether male or female.',
    'inst.stemTaal': 'Language',
    'inst.stemKeuze': 'Voice',
    'inst.stemStandaard': 'Default',
    'inst.stemNr': 'Voice {nr}',
    'inst.stemProberen': 'Try',
    'inst.stemGeen': 'No voices found on this device.',
    'inst.stemWeg': 'The chosen voice is no longer there; WikiPoi chooses automatically again.',
    'inst.grens': 'Limit for own POIs',
    'inst.grensUitleg':
      'Own POIs take part up to this distance from the route (with "always announce"). Outside the corridor ' +
      'they are only announced at the POI itself.',
    'inst.corridor': 'Corridor at the start',
    'inst.corridorWaarde': '{meters} m on either side of the route',
    'inst.zonderTekst': 'Include POIs without text by default',
    'inst.vervoer': 'Means of transport at the start',
    'inst.afteltijd': 'Countdown of the choice window',
    'inst.afteltijdUitleg': 'How long the window stays open when there are several POIs at once.',
    // Opnieuw voorlezen (0.25.3, H2b)
    'inst.herhaal': 'Read again',
    'inst.herhaalUitleg':
      'If you come back to a POI that was already read out during the same ride, it is read again once you have left its circle and this time has passed.',
    'inst.herhaalNooit': 'Never (once per ride)',
    'inst.updates': 'Updates',
    'inst.updateAuto': 'Check for updates at start-up (at most once a day)',
    'inst.update.bezig': 'Checking…',
    'inst.update.knop': 'Check for update',
    'inst.update.nieuw': 'Version {versie} is available{beta}.',
    'inst.update.actueel': 'You have the latest version ({versie}).',
    'inst.update.geen': 'No release published yet.',
    'inst.update.fout': 'Checking failed: {reden}.',
    'inst.update.reden.geenFetch': 'no connection possible',
    'inst.update.reden.wachten': 'GitHub asks to wait a moment',
    'inst.update.reden.status': 'GitHub returned error {status}',
    'inst.update.reden.verbinding': 'no connection to GitHub',
    'inst.dezeVersie': 'This version: {versie}',
    'inst.laatst': ' · last checked {moment}',
    'inst.standaard': 'Restore defaults',

    // ---- Welcome message ----
    'welkom.titel': 'Welcome to WikiPoi',
    'welkom.intro': 'WikiPoi finds sights along your route and reads them out on the way.',
    'welkom.verkeer':
      "**Watch the traffic.** Don't look at the screen while on the move: WikiPoi is made for listening.",
    'welkom.eco':
      '**Eco screen:** a black screen that saves the battery and only shows something at a POI. ' +
      '**1 tap** = bicycle bell, **3 quick taps** = back to the normal screen.',
    'welkom.locatie':
      '**Location:** stays on your phone. Your route, track and log only leave it when you tap "Share" yourself.',
    'welkom.internet':
      '**Internet** is needed for searching and for the summaries (Wikidata, Wikipedia, OpenStreetMap).',
    'welkom.fouten': '**Please note:** the texts come from Wikipedia and may contain errors.',
    'welkom.meer': 'More, such as licence and sources: tap ⓘ at the top right.',
    'welkom.begrepen': 'Got it',

    // ---- About WikiPoi and sources (over/bronnen.js) ----
    'over.versie': '**Version {versie}**',
    'over.webversie':
      'Web version: no GPS ride with the screen off and no offline MP3s. Use the app on your Android phone ' +
      'for that.',
    'over.licentie': 'Licence',
    'over.licentieUitleg':
      'You may use, study, change and share WikiPoi under the same licence. WikiPoi comes without any warranty.',
    'over.broncode': 'Source code:',
    'over.bronnen': 'Sources',
    'over.privacy': 'Privacy',
    'over.privacyKort':
      'WikiPoi has no account, no statistics and no advertising. Your location, track and log stay on ' +
      'your device; nothing leaves it unless you tap "Share" yourself. For searching, the summaries and ' +
      'the photos, WikiPoi requests data from Wikidata, Wikipedia, Wikimedia Commons and (if you choose ' +
      'so) OpenStreetMap for the area of your route; the map fetches tiles from OpenStreetMap or Esri ' +
      'for the part of the map you are viewing. MP3s from your own CSV come from the links you entered. ' +
      'These services see your IP address, not who you are.',
    'over.privacyApp':
      'During a trip WikiPoi also uses your location with the screen off or another app in front; you then see the permanent notification "WikiPoi is following your route". Your location stays on your phone. ' +
      'For the update check, WikiPoi asks GitHub which versions exist; no personal information is sent. ' +
      'You can turn this check off in Settings.',
    'over.privacyWeb':
      'The web version is hosted on GitHub Pages (GitHub sees your IP address). Your settings are ' +
      'stored in this browser.',
    'over.privacyVolledig': 'Full privacy statement',
    'over.handleiding': 'User guide (in Dutch)',
    'over.welkomOpnieuw': 'Show welcome message again',
    'bron.wikidata': 'POIs, names and short descriptions',
    'bron.wikipedia': 'summaries (source: the article, in step 6)',
    'bron.commons': 'photos (author and licence per photo)',
    'bron.osm': 'map and POIs (© OpenStreetMap contributors)',
    'bron.esri': 'aerial photos (© Esri, Maxar, Earthstar Geographics)',
    'bron.leaflet': 'map display',
    'bron.capacitor': 'Android app',
    'bron.olc': 'plus codes',
    'bron.fietsbel': 'sound from Pixabay',
    'bron.fietsbelNaam': 'Bicycle bell',
    'bron.perFoto': 'per photo',
    'bron.esriVoorwaarden': 'Esri terms',

    // ---- Language names (taalvolgorde.js) ----
    'taal.nl': 'Dutch',
    'taal.en': 'English',
    'taal.de': 'German',
    'taal.fr': 'French',
    'taal.es': 'Spanish',
    'taal.it': 'Italian',
    'taal.pt': 'Portuguese',
    'taal.da': 'Danish',
    'taal.sv': 'Swedish',
    'taal.pl': 'Polish',
    'taal.no': 'Norwegian',
    'taal.nb': 'Norwegian',
    'taal.fi': 'Finnish',
    'taal.cs': 'Czech',
    'taal.sk': 'Slovak',
    'taal.sl': 'Slovenian',
    'taal.hr': 'Croatian',
    'taal.hu': 'Hungarian',
    'taal.ro': 'Romanian',
    'taal.bg': 'Bulgarian',
    'taal.el': 'Greek',
    'taal.et': 'Estonian',
    'taal.lv': 'Latvian',
    'taal.lt': 'Lithuanian',
    'taal.lb': 'Luxembourgish',
    'taal.ga': 'Irish',
    'taal.ca': 'Catalan',
    'taal.eu': 'Basque',
    'taal.fy': 'Frisian',
    'taal.ru': 'Russian',
    'taal.uk': 'Ukrainian',
    'taal.tr': 'Turkish',
    'taal.ar': 'Arabic',
    'taal.ur': 'Urdu',
    'taal.hi': 'Hindi',
    'taal.zh': 'Chinese',
  },
}
