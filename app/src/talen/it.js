/**
 * talen/it.js — Testi italiani dell’interfaccia (0.23.5).
 *
 * Stesse chiavi e {parametri} di nl.js (test-vertaling.js).
 * Plurale: { een, meer }; solo 1 al singolare («0 POI trovati») (I3a).
 * Grassetto: **testo**. Vedi vertaal.js.
 * Del tu (I1a). «POI» nell’interfaccia, invariabile («3 POI») (I2a);
 * nei testi parlati «luogo di interesse» (I2a).
 * Apostrofo tipografico ’; nomi delle lingue in minuscolo («olandese»).
 */
export default {
  decimaal: ',',
  meervoud: (n) => (n === 1 ? 'een' : 'meer'),
  telwoorden: ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci'],
  teksten: {
    // ---- Generale ----
    'alg.fout': 'Errore: {bericht}',
    'alg.nietGeladen': 'Errore: {bestand} non è stato caricato correttamente.',
    'alg.bestandNietLezen': 'Errore: impossibile leggere il file.',
    'alg.sluiten': 'Chiudi',
    'alg.uitklappen': 'Espandi', // kop van een inklapbare lijst (0.25.1, K3b)
    'alg.bekijken': 'Visualizza',
    'alg.later': 'Più tardi',
    'alg.beta': 'beta',
    'alg.enNogAndere': { een: 'e {aantal} altro', meer: 'e altri {aantal}' },
    'alg.zonderNaam': '(senza nome)',
    'alg.onbekendeCategorie': 'Categoria sconosciuta',
    'alg.eigenPoi': 'POI personale',
    'alg.afstandOnbekend': 'distanza sconosciuta',
    'alg.nietGeladenKort': '{bestand} non è stato caricato correttamente.',
    'alg.schermAan': 'Tieni WikiPoi aperto finché non ha finito; lo schermo resta acceso fino ad allora.',
    'alg.eerstRoute': 'Scegli prima un percorso al passo 1.',
    'alg.eerstZoeken': 'Cerca prima i POI al passo 4.',

    // ---- Netwerkfouten (0.25.0, F1a/F2a) ----
    'fout.verbinding': 'Nessuna connessione a {dienst}. Controlla la connessione a internet e riprova.',
    'fout.traag': 'Il servizio {dienst} non risponde in tempo. Riprova tra un minuto.',
    'fout.druk': 'Il servizio {dienst} è sovraccarico in questo momento. Riprova tra un minuto.',
    'fout.geweigerd': 'Il servizio {dienst} rifiuta la richiesta. Riprova più tardi.',
    'fout.nietGevonden': 'Il servizio {dienst} non ha trovato quanto richiesto.',
    'fout.geenArtikel': 'Nessun articolo di Wikipedia.',
    'fout.onbekend': 'Qualcosa è andato storto con {dienst}: {bericht}',
    'fout.reden.verbinding': 'nessuna connessione',
    'fout.reden.traag': 'non risponde in tempo',
    'fout.reden.druk': 'servizio sovraccarico',
    'fout.reden.geweigerd': 'rifiutato',
    'fout.reden.nietGevonden': 'articolo non trovato',
    'fout.reden.geenArtikel': 'nessun articolo',
    'fout.reden.onbekend': '{bericht}',
    'fout.opnieuw': 'Riprova',
    'fout.opnieuwAantal': 'Riprova ({aantal})',

    // ---- Intestazione e avviso di aggiornamento ----
    'kop.ondertitel': 'Luoghi di interesse lungo il tuo percorso',
    'kop.versie': 'versione {versie}',
    'kop.instellingen': 'Impostazioni',
    'kop.over': 'Informazioni su WikiPoi',
    'kop.overKort': 'Info',
    'update.beschikbaar': 'È disponibile la versione {versie} di WikiPoi{beta}.',
    'update.beta': ' (beta)',
    'update.hoe': 'Come aggiornare? (in inglese)',

    // ---- Passo 1 ----
    'stap1.titel': 'Percorso',
    'stap1.ander': 'Altro percorso',
    'stap1.kiezen': 'Scegli GPX',
    'stap1.punten': { een: '{aantal} punto del percorso', meer: '{aantal} punti del percorso' },
    'stap1.uitleg': 'Scegli il file GPX del tuo percorso in bici o a piedi.',
    'stap1.geenPunten': 'Nessun punto di traccia o di percorso trovato in questo file GPX.',

    // ---- Passo 2 ----
    'stap2.titel': 'Fonti',
    'stap2.zoekenIn': 'Cerca in',
    'stap2.bron.wiki': 'Wikidata/Wikipedia',
    'stap2.bron.wiki.uitleg': 'Le categorie del passo 3; i tuoi POI personali non sono inclusi.',
    'stap2.bron.eigen': 'Solo POI personali',
    'stap2.bron.eigen.uitleg': 'Dal tuo CSV (qui sotto); non serve internet.',
    'stap2.bron.beide': 'Entrambi',
    'stap2.bron.beide.uitleg': 'Wikidata/Wikipedia e i tuoi POI personali.',
    'stap2.voegCsvToe': 'Aggiungi qui sotto un CSV con i tuoi POI personali.',
    'stap2.voorlees': 'Lingua di lettura: {talen} (modificala in ⚙).',
    'stap2.csvAnder': 'Altri POI personali (CSV)',
    'stap2.csvToevoegen': 'Aggiungi POI personali (CSV)',
    'stap2.verwijderen': 'Rimuovi',
    'stap2.csvUitleg':
      'Facoltativo: un CSV in formato EuroPoi (lat;lng;pluscode;name;desc;category;radius;mp3). Un Plus Code ' +
      'completo stabilisce la posizione; lat/lng è l’alternativa. I tuoi POI personali compaiono dopo la ' +
      'ricerca. Poi scegli se partecipano sempre (fino a {km} dal percorso) o solo all’interno del corridoio.',
    'stap2.meldenTitel': 'Annuncia i POI personali',
    'stap2.altijd': 'Sempre',
    'stap2.altijdUitleg':
      'Fino a {km} dal percorso, anche fuori dal corridoio; lì vengono annunciati solo presso il POI stesso.',
    'stap2.corridor': 'Solo all’interno del corridoio',
    'stap2.corridorUitleg': 'Come i POI trovati (imposta la larghezza al passo 5).',
    'stap2.overgeslagen': { een: '{aantal} riga saltata:', meer: '{aantal} righe saltate:' },
    'stap2.regel': 'riga {regel}: {reden}',
    'stap2.csv.bijvRegel': ' (ad es. riga {regel}: {reden})',
    'stap2.csv.geenBruikbaar': '{bestand}: nessun POI utilizzabile trovato{reden}.',
    'stap2.csv.ingelezen': { een: '{bestand}: {aantal} POI letto', meer: '{bestand}: {aantal} POI letti' },
    'stap2.csv.metLink': { een: ', {aantal} con un link mp3', meer: ', {aantal} con un link mp3' },
    'stap2.csv.samengevoegd': {
      een: ' {aantal} riga doppia unita ({lijst}).',
      meer: ' {aantal} righe doppie unite ({lijst}).',
    },
    'stap2.csv.regelMet': 'riga {regel} con {met}',
    'stap2.csv.geenLink': {
      een: ' {aantal} riferimento mp3 non è un link internet e non verrà riprodotto (file locali: con «Collega file audio»).',
      meer: ' {aantal} riferimenti mp3 non sono link internet e non verranno riprodotti (file locali: con «Collega file audio»).',
    },
    'stap2.csv.afwijkend': ' Plus Code e lat/lng non coincidono (viene usato il Plus Code): {lijst}{meer}.',
    'stap2.csv.afwijkendRegel': 'riga {regel} ({naam}) {afstand}',
    'stap2.csv.enNog': ' e altri {aantal}',
    'stap2.audio.ander': 'Altri file audio',
    'stap2.audio.koppelen': 'Collega file audio',
    'stap2.audio.ontkoppelen': 'Scollega',
    'stap2.audio.uitleg':
      'Facoltativo: file mp3 o wav sul tuo telefono, con il Plus Code come nome (ad es. 9F37M7RQ+2X.mp3), ' +
      'come in EuroPoi. Puoi sceglierne più di uno alla volta.',
    'stap2.audio.uitlegApp': ' Vengono salvati in WikiPoi, quindi funzionano anche senza internet.',
    'stap2.audio.bewaren': 'Salvataggio dei file audio…',
    'stap2.audio.bewarenMislukt': 'Impossibile salvare i file audio: {fout}',
    'stap2.audio.gekoppeld': {
      een: '{aantal} file audio collegato a un POI personale.',
      meer: '{aantal} file audio collegati a POI personali.',
    },
    'stap2.audio.nietGekoppeld': {
      een: '{aantal} file non corrisponde a nessun POI personale:',
      meer: '{aantal} file non corrispondono a nessun POI personale:',
    },
    'stap2.audio.geenAudio': {
      een: '{aantal} file non è mp3 né wav ed è stato saltato.',
      meer: '{aantal} file non sono mp3 né wav e sono stati saltati.',
    },
    'stap2.audio.nietBewaard': {
      een: 'Impossibile salvare {aantal} file audio.',
      meer: 'Impossibile salvare {aantal} file audio.',
    },
    'stap2.audio.totaal': {
      een: 'Audio salvato: {aantal} file, {grootte}.',
      meer: 'Audio salvato: {aantal} file, {grootte}.',
    },
    'stap2.kopie.bezig': 'Salvataggio offline dei link mp3: {klaar} di {totaal}…',
    'stap2.kopie.resultaat': {
      een: 'Audio offline: {gelukt} di {aantal} link mp3 salvato.',
      meer: 'Audio offline: {gelukt} di {aantal} link mp3 salvati.',
    },
    'stap2.kopie.offline':
      'Nessuna connessione: i link mp3 verranno scaricati quando WikiPoi si riavvierà con internet.',
    'stap2.kopie.nietGelukt':
      'Non riuscito (verrà ritentato tramite il link durante il viaggio, con internet):',

    // ---- Passo 3 ----
    'stap3.titel': 'Categorie',
    'stap3.nietNodig': 'Non necessario: cerchi solo i tuoi POI personali (passo 2).',
    'stap3.verzamel': 'Categorie raggruppate',
    'stap3.max': '(max. {max} alla volta)',
    'stap3.osm': 'Cerca anche in OpenStreetMap',
    'stap3.osmUitleg': 'A volte trova luoghi in più, ma rende la ricerca più lenta.',

    // ---- Passo 4 ----
    'stap4.titel': 'Cerca',
    'stap4.bezig': 'Ricerca in corso…',
    'stap4.opnieuw': 'Cerca di nuovo',
    'stap4.zoeken': 'Cerca POI',
    'stap4.kiesCategorie': 'Scegli almeno una categoria al passo 3.',
    'stap4.kiesCategorieOf':
      'Scegli almeno una categoria al passo 3, oppure scegli «Solo POI personali» al passo 2.',
    'stap4.landTaal': 'Determinazione della lingua del paese',
    'stap4.alleCategorieen': 'tutte le categorie',
    'stap4.voortgang': '{bron}: {wat} ({nr} di {totaal})',
    'stap4.voortgangStuk': '{bron}: {wat} ({nr} di {totaal}), tratto {stuk} di {stukken}',
    'stap4.stukken': 'Percorso lungo ({km}): ricerca in {aantal} tratti.',
    'stap4.stukkenMislukt':
      '{bron}: {aantal} tratti su {totaal} del percorso non riusciti ({reden}). Mancano i POI di quei tratti.',
    'stap4.stukkenOpnieuw': 'Cerca di nuovo i tratti mancanti',
    'stap4.osmNiet': 'Nota: OpenStreetMap non disponibile ({bericht}). Risultati senza OpenStreetMap.',
    'stap4.osmDeels':
      'Nota: OpenStreetMap in parte: {categorie} non riuscito ({bericht}).{overgeslagen} ' +
      'I risultati delle altre categorie di OpenStreetMap sono inclusi.',
    'stap4.osmOvergeslagen': ' {lijst} saltato.',
    'stap4.gevonden': { een: '**{aantal}** POI trovato', meer: '**{aantal}** POI trovati' },
    'stap4.inclusiefEigen': ', di cui {aantal} personali',
    'stap4.vervangen': ', {aantal} sostituiti da un POI personale',
    'stap4.samengevoegd': { een: ', {aantal} doppione unito', meer: ', {aantal} doppioni uniti' },
    'stap4.viaOsm': ', di cui {aantal} tramite OpenStreetMap',
    'stap4.voorlees': 'Lingua di lettura: {volgorde}',
    'stap4.voorleesLand': ', poi la lingua del paese ({taal}).',
    'stap4.voorleesGewijzigd':
      'La lingua di lettura è cambiata: cerca di nuovo per avere i testi nella nuova lingua.',
    'stap4.taalLand': ' (lingua del paese: {taal}).',
    'stap4.taalLandFout': ' (lingua del paese non determinata).',
    'stap4.talenLanden': '; lingue dei paesi: {lijst}.',
    'stap4.voorleesLanden': ', poi la lingua del paese: {lijst}.',
    'stap4.landPois': '{taal} ({aantal} POI)',
    'inst.deepl': 'Tradurre con DeepL',
    'inst.deeplUitleg': 'Con la tua chiave DeepL (DeepL API Free: 500.000 caratteri gratuiti al mese) WikiPoi traduce il testo del paese del POI nella lingua di lettura 1. Il nome non viene tradotto. La chiave resta sul tuo telefono.',
    'inst.deeplWeb': 'Solo nell’app Android.',
    'inst.deeplSleutel': 'Chiave',
    'inst.deeplTonen': 'Mostra',
    'inst.deeplVerbergen': 'Nascondi',
    'inst.deeplControleren': 'Verifica',
    'inst.deeplVerwijderen': 'Rimuovi',
    'inst.deeplBezig': 'Verifica in corso…',
    'inst.deeplGeen': 'Nessuna chiave: i testi non vengono tradotti.',
    'inst.deeplGeldig': 'Valida — {gebruikt} di {limiet} caratteri usati questo mese.',
    'inst.deeplOngeldig': 'Non valida ({reden}): i testi non vengono tradotti.',
    'inst.deeplNietGecontroleerd': 'Non ancora verificata: tocca Verifica.',
    'inst.deeplNietOpgeslagen': 'Non ancora salvata — tocca Verifica.',
    'inst.deeplAan': 'Traduci i testi con DeepL',
    'inst.deeplUit': 'Disattivato — la chiave resta salvata; i testi non vengono tradotti.',
    'deepl.fout.sleutel': 'chiave rifiutata',
    'deepl.fout.tegoed': 'quota esaurita',
    'deepl.fout.druk': 'DeepL è sovraccarico',
    'deepl.fout.netwerk': 'nessuna connessione',
    'deepl.fout.taal': 'lingua non supportata',
    'deepl.fout.onbekend': 'errore sconosciuto',
    'stap6.vertaald': 'Tradotto con DeepL (lingua originale: {taal}).',
    'stap6.deeplFout': 'DeepL: {reden} — {aantal} POI senza traduzione.',
    // ElevenLabs (0.33.0-beta, E1a–E10a)
    'inst.eleven': 'Lettura con ElevenLabs',
    'inst.elevenUitleg': 'Con la tua chiave ElevenLabs (gratis: 10.000 caratteri al mese) WikiPoi crea in anticipo, al passo 6, una voce naturale per il nome e la descrizione dei POI. L’annuncio (direzione a ore, distanza) resta la voce del telefono. Le voci vengono conservate: lo stesso percorso un’altra volta non costa nulla. La chiave resta sul tuo telefono.',
    'inst.elevenStem': 'ID della voce',
    'inst.elevenGeen': 'Nessuna chiave: legge la voce del telefono.',
    'inst.elevenUit': 'Disattivato — la chiave resta salvata; legge la voce del telefono.',
    'inst.elevenGeldig': 'Valida — credito: {over} di {limiet} caratteri rimasti questo mese.',
    'inst.elevenGeldigOnbekend': 'Valida — con questa chiave non si può leggere il credito.',
    'inst.elevenOngeldig': 'Non valida ({reden}): legge la voce del telefono.',
    'inst.elevenAan': 'Lettura con ElevenLabs',
    'inst.elevenOpslag': 'Voci salvate: {aantal} POI ({grootte}).',
    'inst.elevenWissen': 'Cancella le voci salvate',
    'inst.elevenWissenVraag': 'Cancellare tutte le voci salvate? Ricrearle costa di nuovo credito.',
    'eleven.fout.sleutel': 'chiave rifiutata',
    'eleven.fout.tegoed': 'credito esaurito',
    'eleven.fout.stem': 'voce non trovata',
    'eleven.fout.rechten': 'alla chiave manca un’autorizzazione',
    'eleven.fout.druk': 'ElevenLabs è sovraccarico',
    'eleven.fout.netwerk': 'nessuna connessione',
    'eleven.fout.geenAudio': 'nessun suono ricevuto',
    'eleven.fout.opslag': 'salvataggio non riuscito',
    'eleven.fout.onbekend': 'errore sconosciuto',
    'eleven.eerstSamenvattingen': 'ElevenLabs: scarica prima i riassunti, poi potrai creare la voce.',
    'eleven.maken': 'Crea la voce con ElevenLabs ({aantal} POI, ± {tekens} caratteri)',
    'eleven.allesKlaar': 'ElevenLabs: voce pronta per tutti i POI',
    'eleven.tegoedOpvragen': 'Verifica del credito…',
    'eleven.bezig': 'Creazione della voce… {klaar} di {totaal}',
    'eleven.klaar': 'Voce pronta: {klaar} di {totaal}.',
    'eleven.tegoedNu': 'Credito: {over} di {limiet} caratteri rimasti questo mese.',
    'eleven.tegoed': 'Credito: {over} di {limiet} caratteri rimasti questo mese.',
    'eleven.teWeinig': 'Non basta per tutti i {aantal} POI (± {tekens} caratteri).',
    'eleven.alleenEerste': { een: 'Solo il primo POI (± {tekens} caratteri)', meer: 'Solo i primi {aantal} POI (± {tekens} caratteri)' },
    'eleven.afzien': 'Rinuncia',
    'eleven.gemaakt': 'Voce creata: {gemaakt} di {totaal} ({tekens} caratteri).',
    'eleven.metFout': 'Interrotto: {reden}; il resto lo legge la voce del telefono.',
    'eleven.foutTegoed': 'ElevenLabs: {reden}.',
    'over.privacyEleven': 'Se hai inserito una chiave ElevenLabs e tocchi «Crea la voce» al passo 6, WikiPoi invia il nome e la descrizione dei POI a ElevenLabs. La tua posizione non viene inviata.',
    'bron.elevenlabs': 'voce (lettura, con la tua chiave)',
    // ElevenLabs 0.33.1-beta (E11a, E12a, E13a)
    'eleven.fout.abonnement': 'questa voce richiede un abbonamento a pagamento',
    'eleven.melding': 'Messaggio di ElevenLabs: {melding}',
    'inst.elevenStemFout': 'Attenzione: con questa voce ora non funziona ({reden}). Scegli una voce standard di ElevenLabs (ad es. JBFqnCBsd6RMkjVDRZzb) o attiva temporaneamente un abbonamento a pagamento. Le voci già create continuano a funzionare.',
    'stap6.alleenEleven': 'I POI personali usano la propria descrizione. Puoi farla leggere da ElevenLabs.',
    'over.privacyDeepl': 'Se hai inserito una chiave DeepL, WikiPoi invia a DeepL i testi di Wikipedia da tradurre. La tua posizione non viene inviata.',
    'stap4.teVer': {
      een: '{aantal} POI personale è a più di {km} dal percorso: visibile sulla mappa, ma non incluso.',
      meer: '{aantal} POI personali sono a più di {km} dal percorso: visibili sulla mappa, ma non inclusi.',
    },

    // ---- Passo 5 ----
    'stap5.titel': 'Mappa',
    'stap5.verbergen': 'Nascondi mappa',
    'stap5.tonen': 'Mostra mappa',
    'stap5.corridor': 'Corridoio: {meters} m su ciascun lato del percorso',
    'stap5.naZoeken': 'I POI compaiono qui dopo la ricerca al passo 4.',
    'stap5.geenEigen': 'Nessun POI personale trovato.',
    'stap5.geenPois': 'Nessun POI trovato. Scegli altre categorie al passo 3.',
    'stap5.doenMee': { een: '**{mee}** di {aantal} POI incluso', meer: '**{mee}** di {aantal} POI inclusi' },
    'stap5.waarvanGekozen': ' ({aantal} scelti da te)',
    'stap5.nietOpgenomenAantal': '; {aantal} non inclusi.',
    'stap5.ookBijRouteRegel': ', fuori dal corridoio: presso il POI stesso e sul percorso',
    'stap5.zelfGekozen': ', scelto da te',
    'stap5.alleenBijPoi': ', fuori dal corridoio: solo presso il POI stesso',
    'stap5.geenArtikel': ', nessun articolo',
    'stap5.ookBijRoute': 'annuncia anche sul percorso',
    'stap5.doenMeeKop': 'Inclusi ({aantal})', // kop van de inklapbare lijst (0.25.2, K4a)
    'stap5.allesAanvinken': 'Seleziona tutti ({aantal})', // 0.25.4, S1a
    'stap5.overlap':
      'Attenzione: per questo percorso sono selezionati due o più POI sovrapposti; molti POI danno (troppi) avvisi!',
    'stap5.nietOpgenomen': 'Non inclusi ({aantal}{aangevinkt})',
    'stap5.aangevinkt': ', {aantal} selezionati',
    'stap5.nietOpgenomenUitleg':
      'Seleziona un POI per includerlo comunque. Durante il viaggio riceve un cerchio che arriva fino al ' +
      'percorso: viene letto ad alta voce quando ti avvicini al punto più vicino del percorso, anche se ti ' +
      'trovi tra il percorso e il POI; se è a più di 300 m, l’annuncio indica la distanza.',
    'stap5.inklappen': 'Comprimi',
    'stap5.reden.buiten': 'fuori dal corridoio',
    'stap5.reden.verder': 'a più di {km}',
    'stap5.reden.geenTekst': 'nessun testo',

    // ---- Passo 6 ----
    'stap6.titel': 'Riassunti',
    'stap6.lijst': 'POI e riassunti ({aantal})', // in- en uitklapbare lijst (0.25.1, K2a)
    'stap6.nietNodig': 'Non necessario: i tuoi POI personali hanno una propria descrizione.',
    'stap6.gevonden': {
      een: '**{gevonden}** di {aantal} POI nel corridoio ha un riassunto di Wikipedia',
      meer: '**{gevonden}** di {aantal} POI nel corridoio hanno un riassunto di Wikipedia',
    },
    'stap6.zinUitWikidata': {
      een: '; {aantal} ha ricevuto una frase da Wikidata.',
      meer: '; {aantal} hanno ricevuto una frase da Wikidata.',
    },
    'stap6.liggingEen': {
      een: '{aantal} articolo in {taal} trovato tramite la posizione (Wikidata non ne aveva in quella lingua).',
      meer: '{aantal} articoli in {taal} trovati tramite la posizione (Wikidata non ne aveva in quella lingua).',
    },
    'stap6.liggingMeer':
      '{aantal} articoli trovati tramite la posizione: {lijst} (Wikidata non ne aveva in quelle lingue).',
    'stap6.liggingTaal': '{aantal} in {taal}',
    'stap6.eigen': {
      een: '{aantal} POI personale usa la propria descrizione (senza descrizione: solo il nome).',
      meer: '{aantal} POI personali usano la propria descrizione (senza descrizione: solo il nome).',
    },
    'stap6.optioneel':
      'Facoltativo: al salvataggio (passo 7) i riassunti mancanti vengono recuperati automaticamente.',
    'stap6.zonderTekst': 'Annuncia anche i POI senza testo',
    'stap6.zonderTekstUitleg':
      'Senza un riassunto di Wikipedia o una frase di Wikidata, viene letto solo il nome (o una breve descrizione).',
    'stap6.zonderTekstAantal': {
      een: '{aantal} POI senza testo non è incluso in In viaggio né nell’esportazione',
      meer: '{aantal} POI senza testo non sono inclusi in In viaggio né nell’esportazione',
    },
    'stap6.naOphalen': '; può cambiare dopo il recupero.',
    'stap6.bezig': 'Recupero in corso…',
    'stap6.ophalen': 'Recupera riassunti ({aantal})',
    'stap6.allesOpgehaald': 'Tutto recuperato',
    'stap6.foto': 'Foto: {bron}',
    'stap6.naamUitArtikel': 'Nome dall’articolo; in Wikidata: «{naam}».',
    'stap6.samengesteld': 'Nessun articolo. Composto da Wikidata:',
    'stap6.viaLigging': 'Trovato tramite la posizione{wikidata}.',
    'stap6.inWikidata': '; in Wikidata: «{naam}»',
    'stap6.geenArtikel': 'Nessun articolo di Wikipedia.',
    'stap6.geenTekstNietMee': 'Nessun testo: non incluso.',
    'stap6.omschrijving': 'Il CSV usa la descrizione: «{tekst}».',
    'stap6.geenOmschrijving': 'Non c’è nemmeno una descrizione; viene incluso solo il nome.',
    'stap6.geenSamenvatting': 'Nessun riassunto ({reden})',
    'stap6.onbekendeReden': 'motivo sconosciuto',
    'stap6.wikidataOmschrijving': '; il CSV usa la descrizione di Wikidata.',
    'stap6.geenTekstPuntKomma': '; nessun testo: non incluso.',

    // ---- Passo 7 ----
    'stap7.titel': 'Esporta',
    'stap7.routenaam': 'Nome del percorso (categoria in EuroPoi)',
    'stap7.naamWijktAf':
      'Nota: questo nome è diverso dal nome del file GPX «{naam}». In EuroPoi la categoria collega i POI al ' +
      'percorso con lo stesso nome; con un nome diverso non verranno collegati a questo percorso.',
    'stap7.bestandsnaam': 'Usa il nome del file',
    'stap7.eerstOphalen': {
      een: 'Per {aantal} POI il riassunto viene recuperato prima del salvataggio.',
      meer: 'Per {aantal} POI il riassunto viene recuperato prima del salvataggio.',
    },
    'stap7.ophalen': 'Recupero dei riassunti…',
    'stap7.delen': {
      een: 'Condividi o salva CSV ({aantal} POI)',
      meer: 'Condividi o salva CSV ({aantal} POI)',
    },
    'stap7.opslaan': { een: 'Salva CSV ({aantal} POI)', meer: 'Salva CSV ({aantal} POI)' },
    'stap7.geenNaam': 'Inserisci un nome per il percorso; diventerà la categoria in EuroPoi.',
    'stap7.geenPois': 'Non ci sono POI nel corridoio. Allarga la fascia al passo 5.',
    'stap7.samenvattingMislukt': 'Impossibile recuperare i riassunti ({fout}). Riprova.',
    'stap7.geenTekst':
      'Nessuno dei POI nel corridoio ha un testo. Attiva «Annuncia anche i POI senza testo» al passo 6, ' +
      'oppure allarga il corridoio.',
    // Export telt alleen POI's met tekst (0.25.1, X1a).
    'stap7.zonderTekst': {
      een: '{aantal} POI senza testo non è incluso (vedi il passo 6).',
      meer: '{aantal} POI senza testo non sono inclusi (vedi il passo 6).',
    },
    'stap7.opgeslagen': {
      een: '{aantal} POI salvato in «{bestand}».',
      meer: '{aantal} POI salvati in «{bestand}».',
    },
    'stap7.delenTitel': 'Condividi o salva CSV',
    'stap7.aangeboden': {
      een: '«{bestand}» ({aantal} POI) è pronto da condividere o salvare.',
      meer: '«{bestand}» ({aantal} POI) è pronto da condividere o salvare.',
    },
    'stap7.geannuleerd': 'Condivisione annullata. Premi di nuovo il pulsante per condividere il file.',
    'stap7.zonderAccenten': 'Senza accenti (per Fogli Google)',
    'stap7.zonderAccentenUitleg':
      'Attivalo solo se vuoi aprire o modificare il file in Fogli Google: lì lettere come ü ed é diventano illeggibili. Windmühle diventa Windmuehle, église diventa eglise. Lascialo disattivato per EuroPoi.',
    'stap7.stemmen': {
      een: 'Allega la voce generata ({aantal} mp3)',
      meer: 'Allega le voci generate ({aantal} mp3)',
    },
    'stap7.stemmenUitleg':
      'Le voci ElevenLabs vengono allegate come file mp3 separati, con il plus code come nome. In EuroPoi collegale con «Bulk audio».',
    'stap7.stemmenMee': {
      een: 'Con {aantal} mp3 (ElevenLabs).',
      meer: 'Con {aantal} mp3 (ElevenLabs).',
    },

    // ---- Passo 8 (intestazione) ----
    'stap8.titel': 'In viaggio',
    'stap8.hint': 'Cerca prima i POI al passo 4; almeno un POI deve trovarsi nel corridoio.',

    // ---- Passo 8 In viaggio ----
    'vervoer.wandelaar': 'Escursionista',
    'vervoer.fietser': 'Ciclista',
    'vervoer.motorrijder': 'Motociclista',
    'onderweg.uitleg':
      'Segue la tua posizione GPS lungo il percorso e legge ad alta voce ogni POI una volta quando sei vicino.',
    'onderweg.eerstOphalen': {
      een: 'Per {aantal} POI il riassunto viene recuperato all’avvio (serve internet).',
      meer: 'Per {aantal} POI il riassunto viene recuperato all’avvio (serve internet).',
    },
    'onderweg.vervoerKnop': '{vervoer}: annuncia un POI {straal} m prima',
    'onderweg.trackOpnemen':
      'Registra traccia (la strada percorsa; si mette in pausa da sola quando ti fermi)',
    'onderweg.stoppen': 'Ferma percorso',
    'onderweg.ophalen': 'Recupero dei riassunti ({aantal})…',
    'onderweg.routeStarten': { een: 'Avvia percorso ({aantal} POI)', meer: 'Avvia percorso ({aantal} POI)' },
    'onderweg.simulatieStarten': {
      een: 'Avvia simulazione ({aantal} POI)',
      meer: 'Avvia simulazione ({aantal} POI)',
    },
    'onderweg.nuZonder': 'Parti subito senza',
    'onderweg.achtergrondActief':
      'GPS in background attivo: la notifica «{melding}» resta finché non fermi il percorso.',
    'onderweg.ecoScherm': 'Schermo eco',
    'onderweg.wachtGps': 'In attesa della posizione GPS…',
    'onderweg.gpsStatus':
      'GPS: precisione ± {nauwkeurigheid} m · direzione: {richting} · letti: {voorgelezen} di {aantal}',
    'onderweg.richtingOnbekend': 'non ancora nota (prima spostati di ± 10 m)',
    'onderweg.voorlezen': 'Lettura: {naam}',
    'onderweg.stil': 'Silenzio',
    'onderweg.opUur': ', a ore {uur}',
    'onderweg.later': 'Ascolta più tardi ({aantal}):',
    'onderweg.duurUren': '{uur} h {min} min',
    'onderweg.sim.status': 'Simulazione: km {km} di {lengte} · {snelheid} km/h × {versnelling}',
    'onderweg.sim.gepauzeerd': ' · in pausa',
    'onderweg.sim.einde': ' · fine del percorso',
    'onderweg.sim.verder': 'Continua',
    'onderweg.sim.pauze': 'Pausa',
    'onderweg.sim.volgende': 'Al prossimo POI',
    'onderweg.sim.geenVolgende': 'Nessun altro POI più avanti lungo il percorso.',
    'onderweg.track.samenvatting': 'Traccia dell’ultimo giro ({moment}): {delen}',
    'onderweg.track.onderweg': '{duur} in viaggio',
    'onderweg.track.nietAfgesloten': 'non chiusa',
    'onderweg.track.geenPauzes': 'nessuna pausa',
    'onderweg.track.pauzes': { een: '{aantal} pausa ({duur})', meer: '{aantal} pause ({duur})' },
    'onderweg.track.gepauzeerd': 'Traccia in pausa (sei fermo): riprende appena ti muovi di nuovo.',
    'onderweg.track.opgenomen': 'Traccia: {afstand} registrati.',
    'onderweg.track.weggegooid': 'Traccia eliminata.',
    'onderweg.track.opslaanTitel': 'Salva traccia',
    'onderweg.track.aangeboden': '«{naam}» proposto; scegli ad es. «Salva in File» o Drive.',
    'onderweg.track.opgeslagen': '«{naam}» salvato.',
    'onderweg.track.geannuleerd': 'Salvataggio annullato.',
    'onderweg.track.mislukt': 'Impossibile salvare la traccia: {bericht}',
    'onderweg.track.weggooienVraag': 'Eliminare definitivamente la traccia?',
    'onderweg.track.weggooienJa': 'Sì, elimina',
    'onderweg.track.weggooienNee': 'No, conserva',
    'onderweg.track.opslaan': 'Salva traccia (GPX)',
    'onderweg.track.weggooien': 'Elimina traccia',
    'onderweg.logboek.delen': 'Condividi registro',
    'onderweg.logboek.tonen': 'Mostra registro',
    'onderweg.logboek.verbergen': 'Nascondi registro',
    'onderweg.logboek.klembord': 'Condivisione non disponibile; il registro è stato copiato negli appunti.',
    'onderweg.logboek.nietBeschikbaar':
      'Condivisione non disponibile. Scegli «Mostra registro» e copia il testo.',
    // ---- Startkeuze (0.31.0-beta, R1b) ----
    'gps.achtergrondNiet': 'Ora WikiPoi non può funzionare a schermo spento; tieni lo schermo acceso.',
    'gps.starten': 'Avvio del GPS: tieni lo schermo acceso per un momento.',
    'gps.klaar': 'Pronto: ora puoi spegnere lo schermo o aprire un’altra app.',
    'gps.opnieuw': 'GPS riavviato: ora puoi spegnere lo schermo o aprire un’altra app.',
    'gps.simulatie': 'Tieni lo schermo acceso: a schermo spento la simulazione si ferma.',
    'gps.web': 'Tieni lo schermo acceso: a schermo spento WikiPoi smette di raccontare.',
    'onderweg.test.titel': 'Simulazione',
    'onderweg.test.eerstStoppen': 'Ferma prima il giro per scegliere la simulazione.',
    'onderweg.test.simulatie': 'Riproduci il percorso a casa, senza GPS',
    'onderweg.test.filter':
      'Filtro dell’ultimo giro: {posities} posizioni; misurazioni {metingen}, di cui scartate ' +
      '{nauwkeurigheid} (precisione) e {sprong} (salto).',
    'onderweg.test.logboek': 'Registro dell’ultimo giro: {samenvatting}',

    // ---- Recupero dei riassunti all’avvio (samenvattingVoorStart.js) ----
    'ophalen.zonder': {
      een: '{aantal} POI senza riassunto: breve descrizione.',
      meer: '{aantal} POI senza riassunto: breve descrizione.',
    },
    'ophalen.offline': {
      een: 'Nessuna connessione: {aantal} POI con breve descrizione.',
      meer: 'Nessuna connessione: {aantal} POI con breve descrizione.',
    },
    'ophalen.fout': {
      een: 'Recupero dei riassunti non riuscito: {aantal} POI con breve descrizione.',
      meer: 'Recupero dei riassunti non riuscito: {aantal} POI con breve descrizione.',
    },
    'ophalen.teLang': 'Riassunti non arrivati dopo {s} s; verranno usati durante il viaggio appena arrivano.',
    'ophalen.overgeslagen':
      'Avviato senza attendere; i riassunti verranno usati durante il viaggio appena arrivano.',

    // ---- GPS (positieBron.js); il registro è sempre in olandese ----
    'gps.melding': 'WikiPoi sta seguendo il tuo percorso',
    'melding.kanaal': 'POI nelle vicinanze',
    'melding.kanaalUitleg': 'Notifica con campanello della bici quando WikiPoi legge un POI in background.',
    'gps.fout': 'Errore GPS: {bericht}',
    'gps.geenToestemming':
      'Nessuna autorizzazione per la posizione. Consentila nelle impostazioni di Android.',
    'gps.geenToestemmingNauwkeurig':
      'Nessuna autorizzazione per la posizione precisa. Consentila nelle impostazioni di Android.',

    // ---- Schermo eco ----
    'eco.uur': 'h',
    'eco.opnieuw': 'Ascolta di nuovo',
    'eco.hint': '1 tocco = campanello · 3 tocchi rapidi = chiudi',

    // ---- Finestra di scelta e annunci parlati (poiKeuze.js) ----
    'keuze.titel.ook': {
      een: 'Qui anche un luogo di interesse',
      meer: 'Qui anche {aantal} luoghi di interesse',
    },
    'keuze.titel.pauze': 'Pausa: ancora da ascoltare',
    'keuze.titel.overlap': '{telwoord} luoghi di interesse qui',
    'keuze.hint.overlap': 'Scegli cosa vuoi ascoltare. Nessuna scelta? Il primo tra {s} s.',
    'keuze.hint.ook': 'Tocca per ascoltare ora (interrompe la storia in corso). Altrimenti segue dopo.',
    'keuze.hint.pauze': 'Tocca per ascoltare.',
    'keuze.allemaalLater': 'Tutti più tardi',
    'keuze.opsomming': '{lijst} e {laatste}',
    'keuze.enNog': '{lijst} e altri {telwoord}',
    'keuze.aankondiging': 'Ecco {telwoord} luoghi di interesse: {namen}.',
    'keuze.pauzeTekst': {
      een: 'Hai un luogo di interesse da ascoltare.',
      meer: 'Hai {telwoord} luoghi di interesse da ascoltare.',
    },

    // ---- Mappa (RouteMap.jsx) ----
    'kaart.vanRoute': 'a {meters} m dal percorso',
    'kaart.geenRoute': 'Nessun percorso caricato',
    'kaart.volgMij': 'Seguimi',
    'kaart.legenda': 'Legenda',
    'kaart.foutMelden': 'Segnala un errore sulla mappa',

    // ---- Impostazioni ----
    'inst.taal': 'Lingua',
    'inst.taalAuto': 'Automatica (telefono)',
    'inst.voorlees': 'Lingua di lettura',
    'inst.voorleesUitleg':
      'Per ogni POI, WikiPoi cerca un articolo nella 1ª scelta, altrimenti nella 2ª scelta, altrimenti ' +
      'nella lingua del paese. Vale dalla prossima ricerca.',
    'inst.voorlees1': '1ª scelta',
    'inst.voorlees2': '2ª scelta',
    'inst.voorleesBediening': 'Come l’app ({taal})',
    'inst.voorleesGeen': 'Nessuna',
    'inst.aankondiging':
      'Annunci durante il percorso (direzione, distanza, «Ecco due…»): {taal}, la lingua del telefono.',
    'inst.aankondigingGeenStem':
      'Annunci durante il percorso: {taal}. Il telefono non ha una voce per questa lingua ({telefoon}).',
    'inst.aankondigingNietInLijst':
      'Annunci durante il percorso: {taal}. Non ci sono annunci nella lingua del telefono ({telefoon}).',
    'inst.stemSoort': 'Tipo di voce',
    'inst.stemSoortUitleg':
      'Scegli Uomo o Donna e WikiPoi prende da sola una voce di quel tipo in ogni lingua: per l’annuncio, il nome, il testo e le parole marcate. Se per una lingua non è nota una voce adatta, resta la voce predefinita del telefono.',
    'inst.stemSoort.man': 'Uomo',
    'inst.stemSoort.vrouw': 'Donna',
    'inst.stemSoort.android': 'Come Android',
    'inst.stemSoortGeen':
      'Per le voci di questo dispositivo non si sa se sono di uomo o di donna (è possibile solo con il motore vocale di Google).',
    'inst.stemIs.man': 'uomo',
    'inst.stemIs.vrouw': 'donna',
    'inst.stemVanzelf': 'Automatica: {stem}',
    'inst.stemInRoute': '{taal} (nel percorso)',
    'inst.stem': 'Voce per lingua',
    'inst.stemUitleg':
      'Solo se vuoi qualcosa di diverso per una lingua: scegli qui una voce fissa. Ha la precedenza su Tipo di voce. Ascolta con Prova. Solo voci che funzionano senza internet; “?” = non si sa se è un uomo o una donna.',
    'inst.stemTaal': 'Lingua',
    'inst.stemKeuze': 'Voce',
    'inst.stemStandaard': 'Predefinita',
    'inst.stemNr': 'Voce {nr}',
    'inst.stemProberen': 'Prova',
    'inst.stemGeen': 'Nessuna voce trovata su questo dispositivo.',
    'inst.stemWeg': 'La voce scelta non c’è più; WikiPoi sceglie di nuovo automaticamente.',
    'inst.grens': 'Limite per i POI personali',
    'inst.grensUitleg':
      'I POI personali partecipano fino a questa distanza dal percorso (con «annuncia sempre»). Fuori dal ' +
      'corridoio vengono annunciati solo presso il POI stesso.',
    'inst.corridor': 'Corridoio all’avvio',
    'inst.corridorWaarde': '{meters} m su ciascun lato del percorso',
    'inst.zonderTekst': 'Includi per impostazione predefinita i POI senza testo',
    'inst.vervoer': 'Mezzo di trasporto all’avvio',
    'inst.afteltijd': 'Conto alla rovescia della finestra di scelta',
    'inst.afteltijdUitleg': 'Per quanto tempo la finestra resta aperta quando ci sono più POI insieme.',
    // Opnieuw voorlezen (0.25.3, H2b)
    'inst.herhaal': 'Rileggi',
    'inst.herhaalUitleg':
      'Se durante lo stesso percorso torni a un POI già letto, viene riletto quando sei uscito dal suo cerchio ed è passato questo tempo.',
    'inst.herhaalNooit': 'Mai (una volta per percorso)',
    'inst.updates': 'Aggiornamenti',
    'inst.updateAuto': 'Controlla gli aggiornamenti all’avvio (al massimo una volta al giorno)',
    'inst.update.bezig': 'Controllo in corso…',
    'inst.update.knop': 'Controlla aggiornamenti',
    'inst.update.nieuw': 'È disponibile la versione {versie}{beta}.',
    'inst.update.actueel': 'Hai la versione più recente ({versie}).',
    'inst.update.geen': 'Nessuna versione ancora pubblicata.',
    'inst.update.fout': 'Controllo non riuscito: {reden}.',
    'inst.update.reden.geenFetch': 'connessione non possibile',
    'inst.update.reden.wachten': 'GitHub chiede di attendere un momento',
    'inst.update.reden.status': 'GitHub ha restituito l’errore {status}',
    'inst.update.reden.verbinding': 'nessuna connessione con GitHub',
    'inst.dezeVersie': 'Questa versione: {versie}',
    'inst.laatst': ' · ultimo controllo {moment}',
    'inst.standaard': 'Ripristina impostazioni predefinite',

    // ---- Messaggio di benvenuto ----
    'welkom.titel': 'Benvenuto in WikiPoi',
    'welkom.intro':
      'WikiPoi trova luoghi di interesse lungo il tuo percorso e te li legge durante il viaggio.',
    'welkom.verkeer':
      '**Attenzione al traffico.** Non guardare lo schermo mentre ti muovi: WikiPoi è fatto per essere ascoltato.',
    'welkom.eco':
      '**Schermo eco:** uno schermo nero che risparmia la batteria e mostra qualcosa solo presso un POI. ' +
      '**1 tocco** = campanello, **3 tocchi rapidi** = ritorno allo schermo normale.',
    'welkom.locatie':
      '**Posizione:** resta sul tuo telefono. Percorso, traccia e registro lo lasciano solo quando tocchi tu ' +
      '«Condividi».',
    'welkom.internet':
      '**Internet** serve per la ricerca e per i riassunti (Wikidata, Wikipedia, OpenStreetMap).',
    'welkom.fouten': '**Nota:** i testi provengono da Wikipedia e possono contenere errori.',
    'welkom.meer': 'Altre informazioni, come licenza e fonti: tocca ⓘ in alto a destra.',
    'welkom.begrepen': 'Ho capito',

    // ---- Informazioni su WikiPoi e fonti (over/bronnen.js) ----
    'over.versie': '**Versione {versie}**',
    'over.webversie':
      'Versione web: niente percorso GPS a schermo spento né MP3 offline. Per questo usa l’app sul tuo ' +
      'telefono Android.',
    'over.licentie': 'Licenza',
    'over.licentieUitleg':
      'Puoi usare, studiare, modificare e condividere WikiPoi con la stessa licenza. WikiPoi è fornito senza ' +
      'alcuna garanzia.',
    'over.broncode': 'Codice sorgente:',
    'over.bronnen': 'Fonti',
    'over.privacy': 'Privacy',
    'over.privacyKort':
      'WikiPoi non ha account, statistiche né pubblicità. La tua posizione, la traccia e il registro ' +
      'restano sul tuo dispositivo; nulla lo lascia se non tocchi tu «Condividi». Per la ricerca, i ' +
      'riassunti e le foto WikiPoi richiede dati a Wikidata, Wikipedia, Wikimedia Commons e (se lo ' +
      'scegli) OpenStreetMap per la zona del tuo percorso; la mappa scarica le tessere da OpenStreetMap ' +
      'o Esri per la parte di mappa che stai guardando. Gli MP3 del tuo CSV vengono dai link che hai ' +
      'indicato. Questi servizi vedono il tuo indirizzo IP, non chi sei.',
    'over.privacyApp':
      'Durante un giro WikiPoi usa la tua posizione anche a schermo spento o con un’altra app in primo piano; vedrai allora la notifica fissa. La tua posizione resta sul telefono. ' +
      'Per il controllo degli aggiornamenti WikiPoi chiede a GitHub quali versioni esistono; non viene ' +
      'inviato alcun dato personale. Puoi disattivare questo controllo nelle Impostazioni.',
    'over.privacyWeb':
      'La versione web è ospitata su GitHub Pages (GitHub vede il tuo indirizzo IP). Le tue ' +
      'impostazioni sono salvate in questo browser.',
    'over.privacyVolledig': 'Informativa sulla privacy completa (in inglese)',
    'over.handleiding': 'Manuale (in olandese)',
    'over.welkomOpnieuw': 'Mostra di nuovo il messaggio di benvenuto',
    'bron.wikidata': 'POI, nomi e brevi descrizioni',
    'bron.wikipedia': 'riassunti (fonte: l’articolo, al passo 6)',
    'bron.commons': 'foto (autore e licenza per ogni foto)',
    'bron.osm': 'mappa e POI (© contributori di OpenStreetMap)',
    'bron.esri': 'foto aeree (© Esri, Maxar, Earthstar Geographics)',
    'bron.leaflet': 'visualizzazione della mappa',
    'bron.capacitor': 'app Android',
    'bron.olc': 'Plus Code',
    'bron.fietsbel': 'suono da Pixabay',
    'bron.fietsbelNaam': 'Campanello della bici',
    'bron.perFoto': 'per foto',
    'bron.esriVoorwaarden': 'condizioni di Esri',

    // ---- Nomi delle lingue (taalvolgorde.js) ----
    'taal.nl': 'olandese',
    'taal.en': 'inglese',
    'taal.de': 'tedesco',
    'taal.fr': 'francese',
    'taal.es': 'spagnolo',
    'taal.it': 'italiano',
    'taal.pt': 'portoghese',
    'taal.da': 'danese',
    'taal.sv': 'svedese',
    'taal.pl': 'polacco',
    'taal.no': 'norvegese',
    'taal.nb': 'norvegese',
    'taal.fi': 'finlandese',
    'taal.cs': 'ceco',
    'taal.sk': 'slovacco',
    'taal.sl': 'sloveno',
    'taal.hr': 'croato',
    'taal.hu': 'ungherese',
    'taal.ro': 'rumeno',
    'taal.bg': 'bulgaro',
    'taal.el': 'greco',
    'taal.et': 'estone',
    'taal.lv': 'lettone',
    'taal.lt': 'lituano',
    'taal.lb': 'lussemburghese',
    'taal.ga': 'irlandese',
    'taal.ca': 'catalano',
    'taal.eu': 'basco',
    'taal.fy': 'frisone',
    'taal.ru': 'russo',
    'taal.uk': 'ucraino',
    'taal.tr': 'turco',
    'taal.ar': 'arabo',
    'taal.ur': 'urdu',
    'taal.hi': 'hindi',
    'taal.zh': 'cinese',
  },
}
