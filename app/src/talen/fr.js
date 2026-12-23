/**
 * talen/fr.js — Textes français de l’interface (0.23.3).
 *
 * Mêmes clés et {paramètres} que nl.js (test-vertaling.js).
 * Pluriel : { een, meer } ; règle française : 0 et 1 au singulier (F4a).
 * Gras : **texte**. Voir vertaal.js.
 * Vouvoiement (F1a). « POI » dans l’interface, invariable (« 3 POI ») (F2a) ;
 * dans les textes parlés « lieu d’intérêt » (F3a).
 * Espace insécable (U+00A0) avant : ; ! ? et à l’intérieur de « » (F5a).
 * Noms de langues en minuscules (« néerlandais »), comme en français courant.
 */
export default {
  decimaal: ',',
  meervoud: (n) => (n < 2 ? 'een' : 'meer'),
  telwoorden: ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'],
  teksten: {
    // ---- Général ----
    'alg.fout': 'Erreur : {bericht}',
    'alg.nietGeladen': 'Erreur : {bestand} n’a pas été chargé correctement.',
    'alg.bestandNietLezen': 'Erreur : le fichier n’a pas pu être lu.',
    'alg.sluiten': 'Fermer',
    'alg.uitklappen': 'Déplier', // kop van een inklapbare lijst (0.25.1, K3b)
    'alg.bekijken': 'Voir',
    'alg.later': 'Plus tard',
    'alg.beta': 'Bêta',
    'alg.enNogAndere': { een: 'et {aantal} autre', meer: 'et {aantal} autres' },
    'alg.zonderNaam': '(sans nom)',
    'alg.onbekendeCategorie': 'Catégorie inconnue',
    'alg.eigenPoi': 'POI personnel',
    'alg.afstandOnbekend': 'Distance inconnue',
    'alg.nietGeladenKort': '{bestand} n’a pas été chargé correctement.',
    'alg.schermAan': 'Gardez WikiPoi ouvert jusqu’à la fin ; l’écran reste allumé jusque-là.',
    'alg.eerstRoute': 'Choisissez d’abord un itinéraire à l’étape 1.',
    'alg.eerstZoeken': 'Recherchez d’abord des POI à l’étape 4.',

    // ---- Netwerkfouten (0.25.0, F1a/F2a) ----
    'fout.verbinding': 'Pas de connexion à {dienst}. Vérifiez votre connexion Internet et réessayez.',
    'fout.traag': 'Le service {dienst} ne répond pas à temps. Réessayez dans une minute.',
    'fout.druk': 'Le service {dienst} est surchargé pour le moment. Réessayez dans une minute.',
    'fout.geweigerd': 'Le service {dienst} refuse la demande. Réessayez plus tard.',
    'fout.nietGevonden': 'Le service {dienst} n’a pas trouvé l’élément demandé.',
    'fout.geenArtikel': 'Pas d’article Wikipédia.',
    'fout.onbekend': 'Une erreur s’est produite avec {dienst} : {bericht}',
    'fout.reden.verbinding': 'pas de connexion',
    'fout.reden.traag': 'ne répond pas à temps',
    'fout.reden.druk': 'service surchargé',
    'fout.reden.geweigerd': 'refusé',
    'fout.reden.nietGevonden': 'article introuvable',
    'fout.reden.geenArtikel': 'pas d’article',
    'fout.reden.onbekend': '{bericht}',
    'fout.opnieuw': 'Réessayer',
    'fout.opnieuwAantal': 'Réessayer ({aantal})',

    // ---- En-tête et avis de mise à jour ----
    'kop.ondertitel': 'Lieux d’intérêt le long de votre itinéraire',
    'kop.versie': 'Version {versie}',
    'kop.instellingen': 'Paramètres',
    'kop.over': 'À propos de WikiPoi',
    'kop.overKort': 'À propos',
    'update.beschikbaar': 'La version {versie} de WikiPoi est disponible{beta}.',
    'update.beta': ' (bêta)',
    'update.hoe': 'Comment mettre à jour ? (en anglais)',

    // ---- Étape 1 ----
    'stap1.titel': 'Itinéraire',
    'stap1.ander': 'Autre itinéraire',
    'stap1.kiezen': 'Choisir un GPX',
    'stap1.punten': { een: '{aantal} point d’itinéraire', meer: '{aantal} points d’itinéraire' },
    'stap1.uitleg': 'Choisissez le fichier GPX de votre itinéraire à vélo ou à pied.',
    'stap1.geenPunten': 'Aucun point de trace ou d’itinéraire trouvé dans ce fichier GPX.',

    // ---- Étape 2 ----
    'stap2.titel': 'Sources',
    'stap2.zoekenIn': 'Rechercher dans',
    'stap2.bron.wiki': 'Wikidata/Wikipédia',
    'stap2.bron.wiki.uitleg': 'Les catégories de l’étape 3 ; sans vos POI personnels.',
    'stap2.bron.eigen': 'Seulement mes POI',
    'stap2.bron.eigen.uitleg': 'Depuis votre propre CSV (ci-dessous) ; pas besoin d’Internet.',
    'stap2.bron.beide': 'Les deux',
    'stap2.bron.beide.uitleg': 'Wikidata/Wikipédia et vos POI personnels.',
    'stap2.voegCsvToe': 'Ajoutez ci-dessous un CSV avec vos POI personnels.',
    'stap2.voorlees': 'Langue de lecture : {talen} (modifier via ⚙).',
    'stap2.csvAnder': 'Autres POI personnels (CSV)',
    'stap2.csvToevoegen': 'Ajouter des POI personnels (CSV)',
    'stap2.verwijderen': 'Supprimer',
    'stap2.csvUitleg':
      'Facultatif : un CSV au format EuroPoi (lat;lng;pluscode;name;desc;category;radius;mp3). Un Plus Code ' +
      'complet détermine l’emplacement ; lat/lng sert de secours. Vos POI personnels apparaissent après la ' +
      'recherche. Vous choisissez alors s’ils sont toujours inclus (jusqu’à {km} de l’itinéraire) ou seulement ' +
      'dans le corridor.',
    'stap2.meldenTitel': 'Annoncer mes POI',
    'stap2.altijd': 'Toujours',
    'stap2.altijdUitleg':
      'Jusqu’à {km} de l’itinéraire, même hors du corridor ; là, annoncés seulement près du POI lui-même.',
    'stap2.corridor': 'Seulement dans le corridor',
    'stap2.corridorUitleg': 'Comme les POI trouvés (largeur réglable à l’étape 5).',
    'stap2.overgeslagen': { een: '{aantal} ligne ignorée :', meer: '{aantal} lignes ignorées :' },
    'stap2.regel': 'Ligne {regel} : {reden}',
    'stap2.csv.bijvRegel': ' (p. ex. ligne {regel} : {reden})',
    'stap2.csv.geenBruikbaar': '{bestand} : aucun POI utilisable trouvé{reden}.',
    'stap2.csv.ingelezen': { een: '{bestand} : {aantal} POI lu', meer: '{bestand} : {aantal} POI lus' },
    'stap2.csv.metLink': { een: ', {aantal} avec lien mp3', meer: ', {aantal} avec lien mp3' },
    'stap2.csv.samengevoegd': {
      een: ' {aantal} ligne en double fusionnée ({lijst}).',
      meer: ' {aantal} lignes en double fusionnées ({lijst}).',
    },
    'stap2.csv.regelMet': 'ligne {regel} avec {met}',
    'stap2.csv.geenLink': {
      een: ' {aantal} indication mp3 n’est pas un lien Internet et ne sera pas lue (fichiers locaux : via « Associer des fichiers audio »).',
      meer: ' {aantal} indications mp3 ne sont pas des liens Internet et ne seront pas lues (fichiers locaux : via « Associer des fichiers audio »).',
    },
    'stap2.csv.afwijkend': ' Plus Code et lat/lng diffèrent (Plus Code utilisé) : {lijst}{meer}.',
    'stap2.csv.afwijkendRegel': 'ligne {regel} ({naam}) {afstand}',
    'stap2.csv.enNog': ' et {aantal} autres',
    'stap2.audio.ander': 'Autres fichiers audio',
    'stap2.audio.koppelen': 'Associer des fichiers audio',
    'stap2.audio.ontkoppelen': 'Dissocier',
    'stap2.audio.uitleg':
      'Facultatif : des fichiers mp3 ou wav sur votre téléphone, nommés d’après le Plus Code ' +
      '(p. ex. 9F37M7RQ+2X.mp3), comme dans EuroPoi. Vous pouvez en choisir plusieurs à la fois.',
    'stap2.audio.uitlegApp':
      ' Les fichiers sont enregistrés dans WikiPoi et fonctionnent donc aussi sans Internet.',
    'stap2.audio.bewaren': 'Enregistrement des fichiers audio…',
    'stap2.audio.bewarenMislukt': 'Échec de l’enregistrement des fichiers audio : {fout}',
    'stap2.audio.gekoppeld': {
      een: '{aantal} fichier audio associé à un POI personnel.',
      meer: '{aantal} fichiers audio associés à des POI personnels.',
    },
    'stap2.audio.nietGekoppeld': {
      een: '{aantal} fichier ne correspond à aucun POI personnel :',
      meer: '{aantal} fichiers ne correspondent à aucun POI personnel :',
    },
    'stap2.audio.geenAudio': {
      een: '{aantal} fichier n’est pas un mp3 ou un wav et a été ignoré.',
      meer: '{aantal} fichiers ne sont pas des mp3 ou des wav et ont été ignorés.',
    },
    'stap2.audio.nietBewaard': {
      een: '{aantal} fichier audio n’a pas pu être enregistré.',
      meer: '{aantal} fichiers audio n’ont pas pu être enregistrés.',
    },
    'stap2.audio.totaal': {
      een: 'Audio enregistré : {aantal} fichier, {grootte}.',
      meer: 'Audio enregistré : {aantal} fichiers, {grootte}.',
    },
    'stap2.kopie.bezig': 'Enregistrement hors ligne des liens mp3 : {klaar} sur {totaal}…',
    'stap2.kopie.resultaat': {
      een: 'Audio hors ligne : {gelukt} lien mp3 sur {aantal} enregistré.',
      meer: 'Audio hors ligne : {gelukt} liens mp3 sur {aantal} enregistrés.',
    },
    'stap2.kopie.offline':
      'Pas d’Internet : les liens mp3 seront téléchargés dès que WikiPoi redémarrera avec Internet.',
    'stap2.kopie.nietGelukt': 'Échec (en route, avec Internet, une nouvelle tentative passe par le lien) :',

    // ---- Étape 3 ----
    'stap3.titel': 'Catégories',
    'stap3.nietNodig': 'Inutile : vous cherchez seulement dans vos POI personnels (étape 2).',
    'stap3.verzamel': 'Catégories groupées',
    'stap3.max': '(max. {max} à la fois)',
    'stap3.osm': 'Chercher aussi dans OpenStreetMap',
    'stap3.osmUitleg': 'Trouve parfois des lieux en plus, mais ralentit la recherche.',

    // ---- Étape 4 ----
    'stap4.titel': 'Recherche',
    'stap4.bezig': 'Recherche en cours…',
    'stap4.opnieuw': 'Rechercher à nouveau',
    'stap4.zoeken': 'Rechercher des POI',
    'stap4.kiesCategorie': 'Choisissez au moins une catégorie à l’étape 3.',
    'stap4.kiesCategorieOf':
      'Choisissez au moins une catégorie à l’étape 3, ou « Seulement mes POI » à l’étape 2.',
    'stap4.landTaal': 'Détermination de la langue du pays',
    'stap4.alleCategorieen': 'toutes les catégories',
    'stap4.voortgang': '{bron} : {wat} ({nr} sur {totaal})',
    'stap4.voortgangStuk': '{bron} : {wat} ({nr} sur {totaal}), tronçon {stuk} sur {stukken}',
    'stap4.stukken': 'Itinéraire long ({km}) : recherche en {aantal} tronçons.',
    'stap4.stukkenMislukt':
      '{bron} : {aantal} tronçons sur {totaal} n’ont pas abouti ({reden}). Les POI de ces tronçons manquent.',
    'stap4.stukkenOpnieuw': 'Rechercher à nouveau les tronçons manquants',
    'stap4.osmNiet': 'Remarque : OpenStreetMap injoignable ({bericht}). Résultats sans OpenStreetMap.',
    'stap4.osmDeels':
      'Remarque : OpenStreetMap partiel : échec pour {categorie} ({bericht}).{overgeslagen} ' +
      'Les résultats des autres catégories OpenStreetMap sont inclus.',
    'stap4.osmOvergeslagen': ' {lijst} ignoré(s).',
    'stap4.gevonden': { een: '**{aantal}** POI trouvé', meer: '**{aantal}** POI trouvés' },
    'stap4.inclusiefEigen': ', dont {aantal} personnels',
    'stap4.vervangen': ', {aantal} remplacé(s) par un POI personnel',
    'stap4.samengevoegd': { een: ', {aantal} doublon fusionné', meer: ', {aantal} doublons fusionnés' },
    'stap4.viaOsm': ', dont {aantal} via OpenStreetMap',
    'stap4.voorlees': 'Langue de lecture : {volgorde}',
    'stap4.voorleesLand': ', puis la langue du pays ({taal}).',
    'stap4.voorleesGewijzigd':
      'La langue de lecture a changé : relancez la recherche pour obtenir les textes dans la nouvelle langue.',
    'stap4.taalLand': ' (langue du pays : {taal}).',
    'stap4.taalLandFout': ' (langue du pays non déterminée).',
    'stap4.talenLanden': '; langues des pays : {lijst}.',
    'stap4.voorleesLanden': ', puis la langue du pays : {lijst}.',
    'stap4.landPois': '{taal} ({aantal} POI)',
    'inst.deepl': 'Traduire avec DeepL',
    'inst.deeplUitleg': 'Avec votre propre clé DeepL (DeepL API Free : 500 000 caractères gratuits par mois), WikiPoi traduit le texte du pays du POI dans la langue de lecture 1. Le nom n’est pas traduit. La clé reste sur votre téléphone.',
    'inst.deeplWeb': 'Uniquement dans l’application Android.',
    'inst.deeplSleutel': 'Clé',
    'inst.deeplTonen': 'Afficher',
    'inst.deeplVerbergen': 'Masquer',
    'inst.deeplControleren': 'Vérifier',
    'inst.deeplVerwijderen': 'Supprimer',
    'inst.deeplBezig': 'Vérification en cours…',
    'inst.deeplGeen': 'Pas de clé : les textes ne sont pas traduits.',
    'inst.deeplGeldig': 'Valide — {gebruikt} caractères utilisés sur {limiet} ce mois-ci.',
    'inst.deeplOngeldig': 'Non valide ({reden}) : les textes ne sont pas traduits.',
    'inst.deeplNietGecontroleerd': 'Pas encore vérifiée : appuyez sur Vérifier.',
    'inst.deeplNietOpgeslagen': 'Pas encore enregistrée — appuyez sur Vérifier.',
    'inst.deeplAan': 'Traduire les textes avec DeepL',
    'inst.deeplUit': 'Désactivé — la clé reste enregistrée ; les textes ne sont pas traduits.',
    'deepl.fout.sleutel': 'clé refusée',
    'deepl.fout.tegoed': 'quota épuisé',
    'deepl.fout.druk': 'DeepL est surchargé',
    'deepl.fout.netwerk': 'pas de connexion',
    'deepl.fout.taal': 'langue non prise en charge',
    'deepl.fout.onbekend': 'erreur inconnue',
    'stap6.vertaald': 'Traduit avec DeepL (langue d’origine : {taal}).',
    'stap6.deeplFout': 'DeepL : {reden} — {aantal} POI sans traduction.',
    // ElevenLabs (0.33.0-beta, E1a–E10a)
    'inst.eleven': 'Lecture avec ElevenLabs',
    'inst.elevenUitleg': 'Avec votre propre clé ElevenLabs (gratuit : 10 000 caractères par mois), WikiPoi crée à l’avance, à l’étape 6, une voix naturelle pour le nom et la description des POI. L’annonce (direction horaire, distance) reste la voix du téléphone. Les voix sont conservées : le même itinéraire une seconde fois ne coûte rien. La clé reste sur votre téléphone.',
    'inst.elevenStem': 'ID de la voix',
    'inst.elevenGeen': 'Pas de clé : la voix du téléphone lit le texte.',
    'inst.elevenUit': 'Désactivé — la clé est conservée ; la voix du téléphone lit le texte.',
    'inst.elevenGeldig': 'Valide — crédit : {over} sur {limiet} caractères restants ce mois-ci.',
    'inst.elevenGeldigOnbekend': 'Valide — le crédit ne peut pas être consulté avec cette clé.',
    'inst.elevenOngeldig': 'Non valide ({reden}) : la voix du téléphone lit le texte.',
    'inst.elevenAan': 'Lecture avec ElevenLabs',
    'inst.elevenOpslag': 'Voix conservées : {aantal} POI ({grootte}).',
    'inst.elevenWissen': 'Effacer les voix conservées',
    'inst.elevenWissenVraag': 'Effacer toutes les voix conservées ? Les recréer coûte à nouveau du crédit.',
    'eleven.fout.sleutel': 'clé refusée',
    'eleven.fout.tegoed': 'crédit épuisé',
    'eleven.fout.stem': 'voix introuvable',
    'eleven.fout.rechten': 'il manque une autorisation à la clé',
    'eleven.fout.druk': 'ElevenLabs est surchargé',
    'eleven.fout.netwerk': 'pas de connexion',
    'eleven.fout.geenAudio': 'aucun son reçu',
    'eleven.fout.opslag': 'échec de l’enregistrement',
    'eleven.fout.onbekend': 'erreur inconnue',
    'eleven.eerstSamenvattingen': 'ElevenLabs : récupérez d’abord les résumés, puis vous pourrez créer la voix.',
    'eleven.maken': 'Créer la voix avec ElevenLabs ({aantal} POI, ± {tekens} caractères)',
    'eleven.allesKlaar': 'ElevenLabs : voix prête pour tous les POI',
    'eleven.tegoedOpvragen': 'Consultation du crédit…',
    'eleven.bezig': 'Création de la voix… {klaar} sur {totaal}',
    'eleven.klaar': 'Voix prête : {klaar} sur {totaal}.',
    'eleven.tegoedNu': 'Crédit : {over} sur {limiet} caractères restants ce mois-ci.',
    'eleven.tegoed': 'Crédit : {over} sur {limiet} caractères restants ce mois-ci.',
    'eleven.teWeinig': 'Insuffisant pour les {aantal} POI (± {tekens} caractères).',
    'eleven.alleenEerste': { een: 'Seulement le premier POI (± {tekens} caractères)', meer: 'Seulement les {aantal} premiers POI (± {tekens} caractères)' },
    'eleven.afzien': 'Renoncer',
    'eleven.gemaakt': 'Voix créée : {gemaakt} sur {totaal} ({tekens} caractères).',
    'eleven.metFout': 'Arrêté : {reden} ; la voix du téléphone lit le reste.',
    'eleven.foutTegoed': 'ElevenLabs : {reden}.',
    'over.privacyEleven': 'Si vous avez saisi une clé ElevenLabs et touchez « Créer la voix » à l’étape 6, WikiPoi envoie le nom et la description des POI à ElevenLabs. Votre position n’est pas transmise.',
    'bron.elevenlabs': 'voix (lecture, avec votre propre clé)',
    // ElevenLabs 0.33.1-beta (E11a, E12a, E13a)
    'eleven.fout.abonnement': 'cette voix nécessite un abonnement payant',
    'eleven.melding': 'Message d’ElevenLabs : {melding}',
    'inst.elevenStemFout': 'Attention : cette voix ne fonctionne pas pour le moment ({reden}). Choisissez une voix standard d’ElevenLabs (p. ex. JBFqnCBsd6RMkjVDRZzb) ou activez temporairement un abonnement payant. Les voix déjà créées continuent de fonctionner.',
    'stap6.alleenEleven': 'Les POI personnels utilisent leur propre description. Vous pouvez la faire lire par ElevenLabs.',
    'over.privacyDeepl': 'Si vous avez saisi une clé DeepL, WikiPoi envoie à DeepL les textes de Wikipédia à traduire. Votre position n’est pas transmise.',
    'stap4.teVer': {
      een: '{aantal} POI personnel est à plus de {km} de l’itinéraire : visible sur la carte, mais pas inclus.',
      meer: '{aantal} POI personnels sont à plus de {km} de l’itinéraire : visibles sur la carte, mais pas inclus.',
    },

    // ---- Étape 5 ----
    'stap5.titel': 'Carte',
    'stap5.verbergen': 'Masquer la carte',
    'stap5.tonen': 'Afficher la carte',
    'stap5.corridor': 'Corridor : {meters} m de chaque côté de l’itinéraire',
    'stap5.naZoeken': 'Les POI apparaissent ici après la recherche de l’étape 4.',
    'stap5.geenEigen': 'Aucun POI personnel trouvé.',
    'stap5.geenPois': 'Aucun POI trouvé. Choisissez d’autres catégories à l’étape 3.',
    'stap5.doenMee': { een: '**{mee}** POI sur {aantal} retenu', meer: '**{mee}** POI sur {aantal} retenus' },
    'stap5.waarvanGekozen': ' ({aantal} choisi(s) par vous)',
    'stap5.nietOpgenomenAantal': ' ; {aantal} non retenu(s).',
    'stap5.ookBijRouteRegel': ', hors du corridor : près du POI lui-même et le long de l’itinéraire',
    'stap5.zelfGekozen': ', choisi par vous',
    'stap5.alleenBijPoi': ', hors du corridor : seulement près du POI lui-même',
    'stap5.geenArtikel': ', pas d’article',
    'stap5.ookBijRoute': 'annoncer aussi le long de l’itinéraire',
    'stap5.doenMeeKop': 'Retenus ({aantal})', // kop van de inklapbare lijst (0.25.2, K4a)
    'stap5.allesAanvinken': 'Tout cocher ({aantal})', // 0.25.4, S1a
    'stap5.overlap':
      'Attention : deux POI ou plus qui se chevauchent sont sélectionnés pour cet itinéraire ; beaucoup de POI donnent (trop) d’annonces !',
    'stap5.nietOpgenomen': 'Non retenus ({aantal}{aangevinkt})',
    'stap5.aangevinkt': ', {aantal} coché(s)',
    'stap5.nietOpgenomenUitleg':
      'Cochez un POI pour l’inclure malgré tout. En route, il reçoit un cercle qui atteint l’itinéraire : ' +
      'il est lu quand vous approchez du point le plus proche de l’itinéraire, même si vous passez entre ' +
      'l’itinéraire et le POI ; s’il est à plus de 300 m, l’annonce donne la distance.',
    'stap5.inklappen': 'Replier',
    'stap5.reden.buiten': 'hors du corridor',
    'stap5.reden.verder': 'à plus de {km}',
    'stap5.reden.geenTekst': 'pas de texte',

    // ---- Étape 6 ----
    'stap6.titel': 'Résumés',
    'stap6.lijst': 'POI et résumés ({aantal})', // in- en uitklapbare lijst (0.25.1, K2a)
    'stap6.nietNodig': 'Inutile : vos POI personnels ont leur propre description.',
    'stap6.gevonden': {
      een: '**{gevonden}** POI sur {aantal} dans le corridor a un résumé Wikipédia',
      meer: '**{gevonden}** POI sur {aantal} dans le corridor ont un résumé Wikipédia',
    },
    'stap6.zinUitWikidata': {
      een: ' ; {aantal} a reçu une phrase de Wikidata.',
      meer: ' ; {aantal} ont reçu une phrase de Wikidata.',
    },
    'stap6.liggingEen': {
      een: '{aantal} article en {taal} trouvé via l’emplacement (Wikidata n’en avait pas dans cette langue).',
      meer: '{aantal} articles en {taal} trouvés via l’emplacement (Wikidata n’en avait pas dans cette langue).',
    },
    'stap6.liggingMeer':
      '{aantal} articles trouvés via l’emplacement : {lijst} (Wikidata n’en avait pas dans ces langues).',
    'stap6.liggingTaal': '{aantal} en {taal}',
    'stap6.eigen': {
      een: '{aantal} POI personnel utilise sa propre description (sans description : seulement le nom).',
      meer: '{aantal} POI personnels utilisent leur propre description (sans description : seulement le nom).',
    },
    'stap6.optioneel':
      'Facultatif : à l’enregistrement (étape 7), les résumés manquants sont récupérés automatiquement.',
    'stap6.zonderTekst': 'Annoncer aussi les POI sans texte',
    'stap6.zonderTekstUitleg':
      'Sans résumé Wikipédia ni phrase de Wikidata, seul le nom (ou une courte description) est lu.',
    'stap6.zonderTekstAantal': {
      een: '{aantal} POI sans texte n’est pas inclus en route ni dans l’export',
      meer: '{aantal} POI sans texte ne sont pas inclus en route ni dans l’export',
    },
    'stap6.naOphalen': ' ; cela peut changer après la récupération.',
    'stap6.bezig': 'Récupération…',
    'stap6.ophalen': 'Récupérer les résumés ({aantal})',
    'stap6.allesOpgehaald': 'Tout est récupéré',
    'stap6.foto': 'Photo : {bron}',
    'stap6.naamUitArtikel': 'Nom tiré de l’article ; dans Wikidata : « {naam} ».',
    'stap6.samengesteld': 'Pas d’article. Composé à partir de Wikidata :',
    'stap6.viaLigging': 'Trouvé via l’emplacement{wikidata}.',
    'stap6.inWikidata': ' ; dans Wikidata : « {naam} »',
    'stap6.geenArtikel': 'Pas d’article Wikipédia.',
    'stap6.geenTekstNietMee': 'Pas de texte : non inclus.',
    'stap6.omschrijving': 'Le CSV utilise la description : « {tekst} ».',
    'stap6.geenOmschrijving': 'Il n’y a pas non plus de description ; seul le nom est repris.',
    'stap6.geenSamenvatting': 'Pas de résumé ({reden})',
    'stap6.onbekendeReden': 'raison inconnue',
    'stap6.wikidataOmschrijving': ' ; le CSV utilise la description de Wikidata.',
    'stap6.geenTekstPuntKomma': ' ; pas de texte : non inclus.',

    // ---- Étape 7 ----
    'stap7.titel': 'Export',
    'stap7.routenaam': 'Nom de l’itinéraire (catégorie dans EuroPoi)',
    'stap7.naamWijktAf':
      'Remarque : ce nom diffère du nom du fichier GPX « {naam} ». Dans EuroPoi, la catégorie relie les ' +
      'POI à l’itinéraire du même nom ; avec un autre nom, ils ne seront pas reliés à cet itinéraire.',
    'stap7.bestandsnaam': 'Utiliser le nom du fichier',
    'stap7.eerstOphalen': {
      een: 'Pour {aantal} POI, le résumé sera d’abord récupéré lors de l’enregistrement.',
      meer: 'Pour {aantal} POI, les résumés seront d’abord récupérés lors de l’enregistrement.',
    },
    'stap7.ophalen': 'Récupération des résumés…',
    'stap7.delen': {
      een: 'Partager ou enregistrer le CSV ({aantal} POI)',
      meer: 'Partager ou enregistrer le CSV ({aantal} POI)',
    },
    'stap7.opslaan': { een: 'Enregistrer le CSV ({aantal} POI)', meer: 'Enregistrer le CSV ({aantal} POI)' },
    'stap7.geenNaam': 'Saisissez un nom d’itinéraire ; il deviendra la catégorie dans EuroPoi.',
    'stap7.geenPois': 'Aucun POI dans le corridor. Élargissez la bande à l’étape 5.',
    'stap7.samenvattingMislukt': 'Échec de la récupération des résumés ({fout}). Veuillez réessayer.',
    'stap7.geenTekst':
      'Aucun POI du corridor n’a de texte. Activez « Annoncer aussi les POI sans texte » à l’étape 6 ' +
      'ou élargissez le corridor.',
    // Export telt alleen POI's met tekst (0.25.1, X1a).
    'stap7.zonderTekst': {
      een: '{aantal} POI sans texte n’est pas inclus (voir l’étape 6).',
      meer: '{aantal} POI sans texte ne sont pas inclus (voir l’étape 6).',
    },
    'stap7.opgeslagen': {
      een: '{aantal} POI enregistré dans « {bestand} ».',
      meer: '{aantal} POI enregistrés dans « {bestand} ».',
    },
    'stap7.delenTitel': 'Partager ou enregistrer le CSV',
    'stap7.aangeboden': {
      een: '« {bestand} » ({aantal} POI) est prêt à être partagé ou enregistré.',
      meer: '« {bestand} » ({aantal} POI) est prêt à être partagé ou enregistré.',
    },
    'stap7.geannuleerd': 'Partage annulé. Touchez à nouveau le bouton pour partager quand même le fichier.',
    'stap7.zonderAccenten': 'Sans accents (pour Google Sheets)',
    'stap7.zonderAccentenUitleg':
      'À activer uniquement si vous voulez ouvrir ou modifier le fichier dans Google Sheets : les lettres comme ü et é y deviennent illisibles. Windmühle devient Windmuehle, église devient eglise. Laissez désactivé pour EuroPoi.',
    'stap7.stemmen': {
      een: 'Joindre la voix générée ({aantal} mp3)',
      meer: 'Joindre les voix générées ({aantal} mp3)',
    },
    'stap7.stemmenUitleg':
      'Les voix ElevenLabs sont jointes sous forme de fichiers mp3 séparés, nommés d’après le code plus. Dans EuroPoi, associez-les avec « Bulk audio ».',
    'stap7.stemmenMee': {
      een: 'Avec {aantal} mp3 (ElevenLabs).',
      meer: 'Avec {aantal} mp3 (ElevenLabs).',
    },

    // ---- Étape 8 (en-tête) ----
    'stap8.titel': 'En route',
    'stap8.hint':
      'Recherchez d’abord des POI à l’étape 4 ; au moins un POI doit se trouver dans le corridor.',

    // ---- Étape 8 En route ----
    'vervoer.wandelaar': 'Piéton',
    'vervoer.fietser': 'Cycliste',
    'vervoer.motorrijder': 'Motard',
    'onderweg.uitleg':
      'Suit votre position GPS le long de l’itinéraire et lit chaque POI une fois quand vous êtes à proximité.',
    'onderweg.eerstOphalen': {
      een: 'Pour {aantal} POI, le résumé sera d’abord récupéré au départ (Internet nécessaire).',
      meer: 'Pour {aantal} POI, les résumés seront d’abord récupérés au départ (Internet nécessaire).',
    },
    'onderweg.vervoerKnop': '{vervoer} — annonce un POI {straal} m avant',
    'onderweg.trackOpnemen':
      'Enregistrer la trace (votre trajet parcouru ; se met en pause d’elle-même à l’arrêt)',
    'onderweg.stoppen': 'Terminer l’itinéraire',
    'onderweg.ophalen': 'Récupération des résumés ({aantal})…',
    'onderweg.routeStarten': {
      een: 'Démarrer l’itinéraire ({aantal} POI)',
      meer: 'Démarrer l’itinéraire ({aantal} POI)',
    },
    'onderweg.simulatieStarten': {
      een: 'Démarrer la simulation ({aantal} POI)',
      meer: 'Démarrer la simulation ({aantal} POI)',
    },
    'onderweg.nuZonder': 'Démarrer sans attendre',
    'onderweg.achtergrondActief':
      'GPS en arrière-plan actif : la notification « {melding} » reste affichée jusqu’à la fin de l’itinéraire.',
    'onderweg.ecoScherm': 'Écran éco',
    'onderweg.wachtGps': 'En attente de la position GPS…',
    'onderweg.gpsStatus':
      'GPS : précision ± {nauwkeurigheid} m · direction : {richting} · lus : {voorgelezen} sur {aantal}',
    'onderweg.richtingOnbekend': 'encore inconnue (déplacez-vous d’abord de ± 10 m)',
    'onderweg.voorlezen': 'Lire : {naam}',
    'onderweg.stil': 'Silence',
    'onderweg.opUur': ', à {uur} h',
    'onderweg.later': 'À écouter plus tard ({aantal}) :',
    'onderweg.duurUren': '{uur} h {min} min',
    'onderweg.sim.status': 'Simulation : km {km} sur {lengte} · {snelheid} km/h × {versnelling}',
    'onderweg.sim.gepauzeerd': ' · en pause',
    'onderweg.sim.einde': ' · fin de l’itinéraire',
    'onderweg.sim.verder': 'Continuer',
    'onderweg.sim.pauze': 'Pause',
    'onderweg.sim.volgende': 'Au POI suivant',
    'onderweg.sim.geenVolgende': 'Plus de POI le long de l’itinéraire.',
    'onderweg.track.samenvatting': 'Trace du dernier trajet ({moment}) : {delen}',
    'onderweg.track.onderweg': '{duur} en route',
    'onderweg.track.nietAfgesloten': 'non terminée',
    'onderweg.track.geenPauzes': 'aucune pause',
    'onderweg.track.pauzes': { een: '{aantal} pause ({duur})', meer: '{aantal} pauses ({duur})' },
    'onderweg.track.gepauzeerd': 'Trace en pause (à l’arrêt) — elle reprend dès que vous vous déplacez.',
    'onderweg.track.opgenomen': 'Trace : {afstand} enregistrés.',
    'onderweg.track.weggegooid': 'Trace supprimée.',
    'onderweg.track.opslaanTitel': 'Enregistrer la trace',
    'onderweg.track.aangeboden':
      '« {naam} » proposé ; choisissez p. ex. « Enregistrer dans Fichiers » ou Drive.',
    'onderweg.track.opgeslagen': '« {naam} » enregistré.',
    'onderweg.track.geannuleerd': 'Enregistrement annulé.',
    'onderweg.track.mislukt': 'Échec de l’enregistrement de la trace : {bericht}',
    'onderweg.track.weggooienVraag': 'Supprimer définitivement la trace ?',
    'onderweg.track.weggooienJa': 'Oui, supprimer',
    'onderweg.track.weggooienNee': 'Non, garder',
    'onderweg.track.opslaan': 'Enregistrer la trace (GPX)',
    'onderweg.track.weggooien': 'Supprimer la trace',
    'onderweg.logboek.delen': 'Partager le journal',
    'onderweg.logboek.tonen': 'Afficher le journal',
    'onderweg.logboek.verbergen': 'Masquer le journal',
    'onderweg.logboek.klembord': 'Partage indisponible ; le journal a été copié dans le presse-papiers.',
    'onderweg.logboek.nietBeschikbaar':
      'Partage indisponible. Choisissez « Afficher le journal » et copiez le texte.',
    // ---- Startkeuze (0.31.0-beta, R1b) ----
    'gps.achtergrondNiet': 'WikiPoi ne peut pas fonctionner écran éteint pour le moment ; gardez l’écran allumé.',
    'gps.starten': 'Démarrage du GPS — gardez l’écran allumé un instant.',
    'gps.klaar': 'Prêt : vous pouvez maintenant éteindre l’écran ou ouvrir une autre application.',
    'gps.opnieuw': 'GPS redémarré — vous pouvez maintenant éteindre l’écran ou ouvrir une autre application.',
    'gps.simulatie': 'Gardez l’écran allumé : écran éteint, la simulation s’arrête.',
    'gps.web': 'Gardez l’écran allumé : écran éteint, WikiPoi cesse de raconter.',
    'onderweg.test.titel': 'Simulation',
    'onderweg.test.eerstStoppen': 'Terminez d’abord le trajet pour choisir la simulation.',
    'onderweg.test.simulatie': 'Rejouer l’itinéraire à la maison, sans GPS',
    'onderweg.test.filter':
      'Filtre du dernier trajet : {posities} positions ; mesures {metingen}, dont rejetées {nauwkeurigheid} ' +
      '(précision) et {sprong} (saut).',
    'onderweg.test.logboek': 'Journal du dernier trajet : {samenvatting}',

    // ---- Récupérer les résumés au départ (samenvattingVoorStart.js) ----
    'ophalen.zonder': {
      een: '{aantal} POI sans résumé : courte description.',
      meer: '{aantal} POI sans résumé : courte description.',
    },
    'ophalen.offline': {
      een: 'Pas de connexion : {aantal} POI avec une courte description.',
      meer: 'Pas de connexion : {aantal} POI avec une courte description.',
    },
    'ophalen.fout': {
      een: 'Échec de la récupération des résumés : {aantal} POI avec une courte description.',
      meer: 'Échec de la récupération des résumés : {aantal} POI avec une courte description.',
    },
    'ophalen.teLang':
      'Résumés pas encore arrivés après {s} s ; ils seront utilisés en route dès leur arrivée.',
    'ophalen.overgeslagen': 'Démarré sans attendre ; les résumés seront utilisés en route dès leur arrivée.',

    // ---- GPS (positieBron.js) ; le journal reste toujours en néerlandais ----
    'gps.melding': 'WikiPoi suit votre itinéraire',
    'melding.kanaal': 'POI à proximité',
    'melding.kanaalUitleg': 'Notification avec sonnette de vélo quand WikiPoi lit un POI en arrière-plan.',
    'gps.fout': 'Erreur GPS : {bericht}',
    'gps.geenToestemming':
      'Pas d’autorisation pour la localisation. Autorisez-la dans les paramètres Android.',
    'gps.geenToestemmingNauwkeurig':
      'Pas d’autorisation pour la localisation précise. Autorisez-la dans les paramètres Android.',

    // ---- Écran éco ----
    'eco.uur': 'h',
    'eco.opnieuw': 'Réécouter',
    'eco.hint': '1 appui = sonnette · 3 appuis rapides = fermer',

    // ---- Fenêtre de choix et annonces parlées (poiKeuze.js) ----
    'keuze.titel.ook': { een: 'Ici aussi, un lieu d’intérêt', meer: 'Ici aussi, {aantal} lieux d’intérêt' },
    'keuze.titel.pauze': 'Pause — encore à écouter',
    'keuze.titel.overlap': '{telwoord} lieux d’intérêt ici',
    'keuze.hint.overlap': 'Choisissez ce que vous voulez écouter. Pas de choix ? Le premier dans {s} s.',
    'keuze.hint.ook':
      'Touchez pour écouter maintenant (interrompt le récit en cours). Sinon, il suivra ensuite.',
    'keuze.hint.pauze': 'Touchez pour écouter.',
    'keuze.allemaalLater': 'Tout plus tard',
    'keuze.opsomming': '{lijst} et {laatste}',
    'keuze.enNog': '{lijst} et encore {telwoord}',
    'keuze.aankondiging': 'Voici {telwoord} lieux d’intérêt : {namen}.',
    'keuze.pauzeTekst': {
      een: 'Vous avez un lieu d’intérêt à écouter.',
      meer: 'Vous avez {telwoord} lieux d’intérêt à écouter.',
    },

    // ---- Carte (RouteMap.jsx) ----
    'kaart.vanRoute': 'à {meters} m de l’itinéraire',
    'kaart.geenRoute': 'Aucun itinéraire chargé',
    'kaart.volgMij': 'Me suivre',
    'kaart.legenda': 'Légende',
    'kaart.foutMelden': 'Signaler une erreur sur la carte',

    // ---- Paramètres ----
    'inst.taal': 'Langue',
    'inst.taalAuto': 'Automatique (téléphone)',
    'inst.voorlees': 'Langue de lecture',
    'inst.voorleesUitleg':
      'Pour chaque POI, WikiPoi cherche un article dans le 1er choix, sinon dans le 2e choix, sinon ' +
      'dans la langue du pays. S’applique à partir de la prochaine recherche.',
    'inst.voorlees1': '1er choix',
    'inst.voorlees2': '2e choix',
    'inst.voorleesBediening': 'Comme l’application ({taal})',
    'inst.voorleesGeen': 'Aucune',
    'inst.aankondiging':
      'Annonces en route (direction, distance, « Voici deux… ») : {taal}, la langue du téléphone.',
    'inst.aankondigingGeenStem':
      'Annonces en route : {taal}. Le téléphone n’a pas de voix pour cette langue ({telefoon}).',
    'inst.aankondigingNietInLijst':
      'Annonces en route : {taal}. Il n’y a pas d’annonces dans la langue du téléphone ({telefoon}).',
    'inst.stemSoort': 'Type de voix',
    'inst.stemSoortUitleg':
      'Choisissez Homme ou Femme et WikiPoi prend de lui-même une telle voix dans chaque langue : pour l’annonce, le nom, le texte et les mots marqués. Si aucune voix adaptée n’est connue pour une langue, la voix par défaut du téléphone est utilisée.',
    'inst.stemSoort.man': 'Homme',
    'inst.stemSoort.vrouw': 'Femme',
    'inst.stemSoort.android': 'Comme Android',
    'inst.stemSoortGeen':
      'Pour les voix de cet appareil, on ne sait pas s’il s’agit d’un homme ou d’une femme (possible seulement avec le moteur vocal de Google).',
    'inst.stemIs.man': 'homme',
    'inst.stemIs.vrouw': 'femme',
    'inst.stemVanzelf': 'Automatique : {stem}',
    'inst.stemInRoute': '{taal} (sur l’itinéraire)',
    'inst.stem': 'Voix par langue',
    'inst.stemUitleg':
      'Seulement si vous voulez autre chose pour une langue : choisissez ici une voix fixe. Elle est prioritaire sur Type de voix. Écoutez avec Essayer. Seulement les voix qui fonctionnent sans Internet ; « ? » = on ne sait pas si c’est un homme ou une femme.',
    'inst.stemTaal': 'Langue',
    'inst.stemKeuze': 'Voix',
    'inst.stemStandaard': 'Par défaut',
    'inst.stemNr': 'Voix {nr}',
    'inst.stemProberen': 'Essayer',
    'inst.stemGeen': 'Aucune voix trouvée sur cet appareil.',
    'inst.stemWeg': 'La voix choisie n’existe plus ; WikiPoi choisit de nouveau automatiquement.',
    'inst.grens': 'Limite pour les POI personnels',
    'inst.grensUitleg':
      'Les POI personnels sont inclus jusqu’à cette distance de l’itinéraire (avec « toujours annoncer »). ' +
      'Hors du corridor, ils ne sont annoncés que près du POI lui-même.',
    'inst.corridor': 'Corridor au départ',
    'inst.corridorWaarde': '{meters} m de chaque côté de l’itinéraire',
    'inst.zonderTekst': 'Inclure par défaut les POI sans texte',
    'inst.vervoer': 'Mode de déplacement au départ',
    'inst.afteltijd': 'Compte à rebours de la fenêtre de choix',
    'inst.afteltijdUitleg': 'Durée d’ouverture de la fenêtre quand plusieurs POI arrivent en même temps.',
    // Opnieuw voorlezen (0.25.3, H2b)
    'inst.herhaal': 'Relire',
    'inst.herhaalUitleg':
      'Si vous revenez pendant le même trajet à un POI déjà lu, il est relu dès que vous êtes sorti de son cercle et que ce délai est écoulé.',
    'inst.herhaalNooit': 'Jamais (une fois par trajet)',
    'inst.updates': 'Mises à jour',
    'inst.updateAuto': 'Chercher des mises à jour au démarrage (une fois par jour au plus)',
    'inst.update.bezig': 'Vérification…',
    'inst.update.knop': 'Chercher une mise à jour',
    'inst.update.nieuw': 'La version {versie} est disponible{beta}.',
    'inst.update.actueel': 'Vous avez la version la plus récente ({versie}).',
    'inst.update.geen': 'Aucune version publiée pour l’instant.',
    'inst.update.fout': 'Échec de la vérification : {reden}.',
    'inst.update.reden.geenFetch': 'connexion impossible',
    'inst.update.reden.wachten': 'GitHub demande de patienter un peu',
    'inst.update.reden.status': 'GitHub signale l’erreur {status}',
    'inst.update.reden.verbinding': 'pas de connexion avec GitHub',
    'inst.dezeVersie': 'Cette version : {versie}',
    'inst.laatst': ' · dernière vérification {moment}',
    'inst.standaard': 'Valeurs par défaut',

    // ---- Message de bienvenue ----
    'welkom.titel': 'Bienvenue dans WikiPoi',
    'welkom.intro':
      'WikiPoi trouve des lieux d’intérêt le long de votre itinéraire et vous les lit en route.',
    'welkom.verkeer':
      '**Faites attention à la circulation.** Ne regardez pas l’écran en route : WikiPoi est fait pour être écouté.',
    'welkom.eco':
      '**Écran éco :** un écran noir qui ménage la batterie et n’affiche quelque chose qu’à un POI. ' +
      '**1 appui** = sonnette de vélo, **3 appuis rapides** = retour à l’écran normal.',
    'welkom.locatie':
      '**Localisation :** elle reste sur votre téléphone. Itinéraire, trace et journal n’en sortent que si vous ' +
      'touchez vous-même « Partager ».',
    'welkom.internet':
      '**Internet** est nécessaire pour la recherche et les résumés (Wikidata, Wikipédia, OpenStreetMap).',
    'welkom.fouten': '**À savoir :** les textes viennent de Wikipédia et peuvent contenir des erreurs.',
    'welkom.meer':
      'Pour en savoir plus, notamment sur la licence et les sources : touchez ⓘ en haut à droite.',
    'welkom.begrepen': 'Compris',

    // ---- À propos de WikiPoi et sources (over/bronnen.js) ----
    'over.versie': '**Version {versie}**',
    'over.webversie':
      'Version web : pas de trajet GPS écran éteint ni de MP3 hors ligne. Pour cela, utilisez l’application ' +
      'sur votre téléphone Android.',
    'over.licentie': 'Licence',
    'over.licentieUitleg':
      'Vous pouvez utiliser, étudier, modifier et redistribuer WikiPoi sous la même licence. WikiPoi est ' +
      'fourni sans aucune garantie.',
    'over.broncode': 'Code source :',
    'over.bronnen': 'Sources',
    'over.privacy': 'Confidentialité',
    'over.privacyKort':
      'WikiPoi n’a ni compte, ni statistiques, ni publicité. Votre position, votre trace et votre ' +
      'journal restent sur votre appareil ; rien n’en sort, sauf si vous touchez vous-même ' +
      '« Partager ». Pour la recherche, les résumés et les photos, WikiPoi interroge Wikidata, ' +
      'Wikipédia, Wikimedia Commons et (si vous le choisissez) OpenStreetMap pour la zone de votre ' +
      'itinéraire ; la carte charge des tuiles d’OpenStreetMap ou d’Esri pour la partie que vous ' +
      'regardez. Les MP3 de votre propre CSV viennent des liens que vous avez indiqués. Ces services ' +
      'voient votre adresse IP, pas qui vous êtes.',
    'over.privacyApp':
      'Pendant un trajet, WikiPoi utilise aussi votre position écran éteint ou avec une autre application au premier plan ; vous voyez alors la notification permanente. Votre position reste sur votre téléphone. ' +
      'Pour la vérification des mises à jour, WikiPoi demande à GitHub quelles versions existent ; ' +
      'aucune donnée personnelle n’est envoyée. Vous pouvez désactiver cette vérification dans les ' +
      'paramètres.',
    'over.privacyWeb':
      'La version web est hébergée sur GitHub Pages (GitHub voit votre adresse IP). Vos paramètres sont ' +
      'enregistrés dans ce navigateur.',
    'over.privacyVolledig': 'Déclaration de confidentialité complète (en anglais)',
    'over.handleiding': 'Mode d’emploi (en néerlandais)',
    'over.welkomOpnieuw': 'Afficher à nouveau le message de bienvenue',
    'bron.wikidata': 'POI, noms et courtes descriptions',
    'bron.wikipedia': 'Résumés (source : l’article, à l’étape 6)',
    'bron.commons': 'Photos (auteur et licence pour chaque photo)',
    'bron.osm': 'Carte et POI (© contributeurs d’OpenStreetMap)',
    'bron.esri': 'Images aériennes (© Esri, Maxar, Earthstar Geographics)',
    'bron.leaflet': 'Affichage de la carte',
    'bron.capacitor': 'Application Android',
    'bron.olc': 'Plus Codes',
    'bron.fietsbel': 'Son de Pixabay',
    'bron.fietsbelNaam': 'Sonnette de vélo',
    'bron.perFoto': 'pour chaque photo',
    'bron.esriVoorwaarden': 'Conditions d’Esri',

    // ---- Noms de langues (taalvolgorde.js) ----
    'taal.nl': 'néerlandais',
    'taal.en': 'anglais',
    'taal.de': 'allemand',
    'taal.fr': 'français',
    'taal.es': 'espagnol',
    'taal.it': 'italien',
    'taal.pt': 'portugais',
    'taal.da': 'danois',
    'taal.sv': 'suédois',
    'taal.pl': 'polonais',
    'taal.no': 'norvégien',
    'taal.nb': 'norvégien',
    'taal.fi': 'finnois',
    'taal.cs': 'tchèque',
    'taal.sk': 'slovaque',
    'taal.sl': 'slovène',
    'taal.hr': 'croate',
    'taal.hu': 'hongrois',
    'taal.ro': 'roumain',
    'taal.bg': 'bulgare',
    'taal.el': 'grec',
    'taal.et': 'estonien',
    'taal.lv': 'letton',
    'taal.lt': 'lituanien',
    'taal.lb': 'luxembourgeois',
    'taal.ga': 'irlandais',
    'taal.ca': 'catalan',
    'taal.eu': 'basque',
    'taal.fy': 'frison',
    'taal.ru': 'russe',
    'taal.uk': 'ukrainien',
    'taal.tr': 'turc',
    'taal.ar': 'arabe',
    'taal.ur': 'ourdou',
    'taal.hi': 'hindi',
    'taal.zh': 'chinois',
  },
}
