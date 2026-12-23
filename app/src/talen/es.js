/**
 * talen/es.js — Textos en español de la interfaz (0.23.4).
 *
 * Mismas claves y {parámetros} que nl.js (test-vertaling.js).
 * Plural: { een, meer }; solo 1 en singular («0 POI encontrados») (S3a).
 * Negrita: **texto**. Véase vertaal.js.
 * Tuteo (S1a). «POI» en la interfaz, invariable («3 POI») (S2a);
 * en los textos hablados «lugar de interés» (S2a).
 * Español de España (voz es-ES); signos de apertura ¿ ¡; nombres de idiomas
 * en minúscula («neerlandés»), como en el español corriente.
 */
export default {
  decimaal: ',',
  meervoud: (n) => (n === 1 ? 'een' : 'meer'),
  telwoorden: ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'],
  teksten: {
    // ---- General ----
    'alg.fout': 'Error: {bericht}',
    'alg.nietGeladen': 'Error: {bestand} no se ha cargado correctamente.',
    'alg.bestandNietLezen': 'Error: no se ha podido leer el archivo.',
    'alg.sluiten': 'Cerrar',
    'alg.uitklappen': 'Desplegar', // kop van een inklapbare lijst (0.25.1, K3b)
    'alg.bekijken': 'Ver',
    'alg.later': 'Más tarde',
    'alg.beta': 'beta',
    'alg.enNogAndere': { een: 'y {aantal} más', meer: 'y {aantal} más' },
    'alg.zonderNaam': '(sin nombre)',
    'alg.onbekendeCategorie': 'Categoría desconocida',
    'alg.eigenPoi': 'POI propio',
    'alg.afstandOnbekend': 'distancia desconocida',
    'alg.nietGeladenKort': '{bestand} no se ha cargado correctamente.',
    'alg.schermAan': 'Mantén WikiPoi abierto hasta que termine; la pantalla seguirá encendida hasta entonces.',
    'alg.eerstRoute': 'Elige primero una ruta en el paso 1.',
    'alg.eerstZoeken': 'Busca primero POI en el paso 4.',

    // ---- Netwerkfouten (0.25.0, F1a/F2a) ----
    'fout.verbinding': 'No hay conexión con {dienst}. Comprueba tu conexión a internet y vuelve a intentarlo.',
    'fout.traag': 'El servicio {dienst} no responde a tiempo. Vuelve a intentarlo dentro de un minuto.',
    'fout.druk': 'El servicio {dienst} está saturado en este momento. Vuelve a intentarlo dentro de un minuto.',
    'fout.geweigerd': 'El servicio {dienst} rechaza la solicitud. Vuelve a intentarlo más tarde.',
    'fout.nietGevonden': 'El servicio {dienst} no ha encontrado lo solicitado.',
    'fout.geenArtikel': 'No hay artículo de Wikipedia.',
    'fout.onbekend': 'Algo ha fallado en {dienst}: {bericht}',
    'fout.reden.verbinding': 'sin conexión',
    'fout.reden.traag': 'no responde a tiempo',
    'fout.reden.druk': 'servicio saturado',
    'fout.reden.geweigerd': 'rechazado',
    'fout.reden.nietGevonden': 'artículo no encontrado',
    'fout.reden.geenArtikel': 'sin artículo',
    'fout.reden.onbekend': '{bericht}',
    'fout.opnieuw': 'Reintentar',
    'fout.opnieuwAantal': 'Reintentar ({aantal})',

    // ---- Cabecera y aviso de actualización ----
    'kop.ondertitel': 'Lugares de interés a lo largo de tu ruta',
    'kop.versie': 'versión {versie}',
    'kop.instellingen': 'Ajustes',
    'kop.over': 'Acerca de WikiPoi',
    'kop.overKort': 'Acerca de',
    'update.beschikbaar': 'La versión {versie} de WikiPoi está disponible{beta}.',
    'update.beta': ' (beta)',
    'update.hoe': '¿Cómo actualizar? (en inglés)',

    // ---- Paso 1 ----
    'stap1.titel': 'Ruta',
    'stap1.ander': 'Otra ruta',
    'stap1.kiezen': 'Elegir GPX',
    'stap1.punten': { een: '{aantal} punto de ruta', meer: '{aantal} puntos de ruta' },
    'stap1.uitleg': 'Elige el archivo GPX de tu ruta en bici o a pie.',
    'stap1.geenPunten': 'No se han encontrado puntos de track ni de ruta en este archivo GPX.',

    // ---- Paso 2 ----
    'stap2.titel': 'Fuentes',
    'stap2.zoekenIn': 'Buscar en',
    'stap2.bron.wiki': 'Wikidata/Wikipedia',
    'stap2.bron.wiki.uitleg': 'Las categorías del paso 3; tus POI propios no se incluyen.',
    'stap2.bron.eigen': 'Solo POI propios',
    'stap2.bron.eigen.uitleg': 'De tu propio CSV (abajo); no hace falta internet.',
    'stap2.bron.beide': 'Ambos',
    'stap2.bron.beide.uitleg': 'Wikidata/Wikipedia y tus POI propios.',
    'stap2.voegCsvToe': 'Añade abajo un CSV con tus POI propios.',
    'stap2.voorlees': 'Idioma de lectura: {talen} (cámbialo en ⚙).',
    'stap2.csvAnder': 'Otros POI propios (CSV)',
    'stap2.csvToevoegen': 'Añadir POI propios (CSV)',
    'stap2.verwijderen': 'Quitar',
    'stap2.csvUitleg':
      'Opcional: un CSV en formato EuroPoi (lat;lng;pluscode;name;desc;category;radius;mp3). Un Plus Code ' +
      'completo fija la ubicación; lat/lng es la alternativa. Tus POI propios aparecen después de buscar. ' +
      'Luego eliges si participan siempre (hasta {km} de la ruta) o solo dentro del corredor.',
    'stap2.meldenTitel': 'Anunciar POI propios',
    'stap2.altijd': 'Siempre',
    'stap2.altijdUitleg':
      'Hasta {km} de la ruta, también fuera del corredor; allí solo se anuncian junto al propio POI.',
    'stap2.corridor': 'Solo dentro del corredor',
    'stap2.corridorUitleg': 'Igual que los POI encontrados (ajusta la anchura en el paso 5).',
    'stap2.overgeslagen': { een: '{aantal} línea omitida:', meer: '{aantal} líneas omitidas:' },
    'stap2.regel': 'línea {regel}: {reden}',
    'stap2.csv.bijvRegel': ' (p. ej., línea {regel}: {reden})',
    'stap2.csv.geenBruikbaar': '{bestand}: no se han encontrado POI utilizables{reden}.',
    'stap2.csv.ingelezen': { een: '{bestand}: {aantal} POI leído', meer: '{bestand}: {aantal} POI leídos' },
    'stap2.csv.metLink': { een: ', {aantal} con enlace mp3', meer: ', {aantal} con enlace mp3' },
    'stap2.csv.samengevoegd': {
      een: ' {aantal} línea duplicada fusionada ({lijst}).',
      meer: ' {aantal} líneas duplicadas fusionadas ({lijst}).',
    },
    'stap2.csv.regelMet': 'línea {regel} con {met}',
    'stap2.csv.geenLink': {
      een: ' {aantal} referencia mp3 no es un enlace de internet y no se reproducirá (archivos locales: con «Vincular archivos de audio»).',
      meer: ' {aantal} referencias mp3 no son enlaces de internet y no se reproducirán (archivos locales: con «Vincular archivos de audio»).',
    },
    'stap2.csv.afwijkend': ' El Plus Code y lat/lng no coinciden (se usa el Plus Code): {lijst}{meer}.',
    'stap2.csv.afwijkendRegel': 'línea {regel} ({naam}) {afstand}',
    'stap2.csv.enNog': ' y {aantal} más',
    'stap2.audio.ander': 'Otros archivos de audio',
    'stap2.audio.koppelen': 'Vincular archivos de audio',
    'stap2.audio.ontkoppelen': 'Desvincular',
    'stap2.audio.uitleg':
      'Opcional: archivos mp3 o wav de tu teléfono, con el Plus Code como nombre (p. ej., 9F37M7RQ+2X.mp3), ' +
      'como en EuroPoi. Puedes elegir varios a la vez.',
    'stap2.audio.uitlegApp': ' Se guardan en WikiPoi, así que también funcionan sin internet.',
    'stap2.audio.bewaren': 'Guardando archivos de audio…',
    'stap2.audio.bewarenMislukt': 'No se han podido guardar los archivos de audio: {fout}',
    'stap2.audio.gekoppeld': {
      een: '{aantal} archivo de audio vinculado a un POI propio.',
      meer: '{aantal} archivos de audio vinculados a POI propios.',
    },
    'stap2.audio.nietGekoppeld': {
      een: '{aantal} archivo no corresponde a ningún POI propio:',
      meer: '{aantal} archivos no corresponden a ningún POI propio:',
    },
    'stap2.audio.geenAudio': {
      een: '{aantal} archivo no es mp3 ni wav y se ha omitido.',
      meer: '{aantal} archivos no son mp3 ni wav y se han omitido.',
    },
    'stap2.audio.nietBewaard': {
      een: '{aantal} archivo de audio no se ha podido guardar.',
      meer: '{aantal} archivos de audio no se han podido guardar.',
    },
    'stap2.audio.totaal': {
      een: 'Audio guardado: {aantal} archivo, {grootte}.',
      meer: 'Audio guardado: {aantal} archivos, {grootte}.',
    },
    'stap2.kopie.bezig': 'Guardando enlaces mp3 sin conexión: {klaar} de {totaal}…',
    'stap2.kopie.resultaat': {
      een: 'Audio sin conexión: {gelukt} de {aantal} enlace mp3 guardado.',
      meer: 'Audio sin conexión: {gelukt} de {aantal} enlaces mp3 guardados.',
    },
    'stap2.kopie.offline':
      'Sin internet: los enlaces mp3 se descargarán cuando WikiPoi vuelva a iniciarse con internet.',
    'stap2.kopie.nietGelukt':
      'No se ha podido (se volverá a intentar con el enlace durante el camino, con internet):',

    // ---- Paso 3 ----
    'stap3.titel': 'Categorías',
    'stap3.nietNodig': 'No es necesario: solo buscas tus POI propios (paso 2).',
    'stap3.verzamel': 'Categorías agrupadas',
    'stap3.max': '(máx. {max} a la vez)',
    'stap3.osm': 'Buscar también en OpenStreetMap',
    'stap3.osmUitleg': 'A veces encuentra lugares adicionales, pero la búsqueda es más lenta.',

    // ---- Paso 4 ----
    'stap4.titel': 'Buscar',
    'stap4.bezig': 'Buscando…',
    'stap4.opnieuw': 'Buscar de nuevo',
    'stap4.zoeken': 'Buscar POI',
    'stap4.kiesCategorie': 'Elige al menos una categoría en el paso 3.',
    'stap4.kiesCategorieOf':
      'Elige al menos una categoría en el paso 3, o elige «Solo POI propios» en el paso 2.',
    'stap4.landTaal': 'Determinando el idioma del país',
    'stap4.alleCategorieen': 'todas las categorías',
    'stap4.voortgang': '{bron}: {wat} ({nr} de {totaal})',
    'stap4.voortgangStuk': '{bron}: {wat} ({nr} de {totaal}), tramo {stuk} de {stukken}',
    'stap4.stukken': 'Ruta larga ({km}): búsqueda en {aantal} tramos.',
    'stap4.stukkenMislukt':
      '{bron}: {aantal} de los {totaal} tramos de la ruta han fallado ({reden}). Faltan los POI de esos tramos.',
    'stap4.stukkenOpnieuw': 'Buscar de nuevo los tramos que faltan',
    'stap4.osmNiet': 'Atención: OpenStreetMap no está disponible ({bericht}). Resultados sin OpenStreetMap.',
    'stap4.osmDeels':
      'Atención: OpenStreetMap en parte: {categorie} ha fallado ({bericht}).{overgeslagen} ' +
      'Se incluyen los resultados de las demás categorías de OpenStreetMap.',
    'stap4.osmOvergeslagen': ' {lijst} omitido.',
    'stap4.gevonden': { een: '**{aantal}** POI encontrado', meer: '**{aantal}** POI encontrados' },
    'stap4.inclusiefEigen': ', de ellos {aantal} propios',
    'stap4.vervangen': ', {aantal} sustituidos por un POI propio',
    'stap4.samengevoegd': { een: ', {aantal} duplicado fusionado', meer: ', {aantal} duplicados fusionados' },
    'stap4.viaOsm': ', {aantal} de ellos a través de OpenStreetMap',
    'stap4.voorlees': 'Idioma de lectura: {volgorde}',
    'stap4.voorleesLand': ', después el idioma del país ({taal}).',
    'stap4.voorleesGewijzigd':
      'El idioma de lectura ha cambiado: vuelve a buscar para obtener los textos en el nuevo idioma.',
    'stap4.taalLand': ' (idioma del país: {taal}).',
    'stap4.taalLandFout': ' (no se ha podido determinar el idioma del país).',
    'stap4.talenLanden': '; idiomas de los países: {lijst}.',
    'stap4.voorleesLanden': ', después el idioma del país: {lijst}.',
    'stap4.landPois': '{taal} ({aantal} POI)',
    'inst.deepl': 'Traducir con DeepL',
    'inst.deeplUitleg': 'Con tu propia clave de DeepL (DeepL API Free: 500.000 caracteres gratis al mes), WikiPoi traduce el texto del país del POI al idioma de lectura 1. El nombre no se traduce. La clave se queda en tu teléfono.',
    'inst.deeplWeb': 'Solo en la aplicación de Android.',
    'inst.deeplSleutel': 'Clave',
    'inst.deeplTonen': 'Mostrar',
    'inst.deeplVerbergen': 'Ocultar',
    'inst.deeplControleren': 'Comprobar',
    'inst.deeplVerwijderen': 'Eliminar',
    'inst.deeplBezig': 'Comprobando…',
    'inst.deeplGeen': 'Sin clave: los textos no se traducen.',
    'inst.deeplGeldig': 'Válida: {gebruikt} de {limiet} caracteres usados este mes.',
    'inst.deeplOngeldig': 'No válida ({reden}): los textos no se traducen.',
    'inst.deeplNietGecontroleerd': 'Aún sin comprobar: toca Comprobar.',
    'inst.deeplNietOpgeslagen': 'Aún no guardada: toca Comprobar.',
    'inst.deeplAan': 'Traducir los textos con DeepL',
    'inst.deeplUit': 'Desactivado: la clave sigue guardada y los textos no se traducen.',
    'deepl.fout.sleutel': 'clave rechazada',
    'deepl.fout.tegoed': 'cuota agotada',
    'deepl.fout.druk': 'DeepL está saturado',
    'deepl.fout.netwerk': 'sin conexión',
    'deepl.fout.taal': 'idioma no admitido',
    'deepl.fout.onbekend': 'error desconocido',
    'stap6.vertaald': 'Traducido del {taal} con DeepL.',
    'stap6.deeplFout': 'DeepL: {reden}; {aantal} POI sin traducción.',
    // ElevenLabs (0.33.0-beta, E1a–E10a)
    'inst.eleven': 'Leer en voz alta con ElevenLabs',
    'inst.elevenUitleg': 'Con tu propia clave de ElevenLabs (gratis: 10.000 caracteres al mes), WikiPoi crea de antemano, en el paso 6, una voz natural para el nombre y la descripción de los POI. El aviso (dirección horaria, distancia) sigue siendo la voz del teléfono. Las voces se guardan: la misma ruta otra vez no cuesta nada. La clave se queda en tu teléfono.',
    'inst.elevenStem': 'ID de la voz',
    'inst.elevenGeen': 'Sin clave: lee la voz del teléfono.',
    'inst.elevenUit': 'Desactivado: la clave se conserva; lee la voz del teléfono.',
    'inst.elevenGeldig': 'Válida: saldo de {over} de {limiet} caracteres este mes.',
    'inst.elevenGeldigOnbekend': 'Válida: con esta clave no se puede consultar el saldo.',
    'inst.elevenOngeldig': 'No válida ({reden}): lee la voz del teléfono.',
    'inst.elevenAan': 'Leer en voz alta con ElevenLabs',
    'inst.elevenOpslag': 'Voces guardadas: {aantal} POI ({grootte}).',
    'inst.elevenWissen': 'Borrar las voces guardadas',
    'inst.elevenWissenVraag': '¿Borrar todas las voces guardadas? Volver a crearlas cuesta saldo de nuevo.',
    'eleven.fout.sleutel': 'clave rechazada',
    'eleven.fout.tegoed': 'saldo agotado',
    'eleven.fout.stem': 'voz no encontrada',
    'eleven.fout.rechten': 'a la clave le falta un permiso',
    'eleven.fout.druk': 'ElevenLabs está saturado',
    'eleven.fout.netwerk': 'sin conexión',
    'eleven.fout.geenAudio': 'no se recibió sonido',
    'eleven.fout.opslag': 'error al guardar',
    'eleven.fout.onbekend': 'error desconocido',
    'eleven.eerstSamenvattingen': 'ElevenLabs: primero obtén los resúmenes y después podrás crear la voz.',
    'eleven.maken': 'Crear voz con ElevenLabs ({aantal} POI, ± {tekens} caracteres)',
    'eleven.allesKlaar': 'ElevenLabs: voz lista para todos los POI',
    'eleven.tegoedOpvragen': 'Consultando el saldo…',
    'eleven.bezig': 'Creando la voz… {klaar} de {totaal}',
    'eleven.klaar': 'Voz lista: {klaar} de {totaal}.',
    'eleven.tegoedNu': 'Saldo: quedan {over} de {limiet} caracteres este mes.',
    'eleven.tegoed': 'Saldo: quedan {over} de {limiet} caracteres este mes.',
    'eleven.teWeinig': 'No alcanza para los {aantal} POI (± {tekens} caracteres).',
    'eleven.alleenEerste': { een: 'Solo el primer POI (± {tekens} caracteres)', meer: 'Solo los {aantal} primeros POI (± {tekens} caracteres)' },
    'eleven.afzien': 'Renunciar',
    'eleven.gemaakt': 'Voz creada: {gemaakt} de {totaal} ({tekens} caracteres).',
    'eleven.metFout': 'Detenido: {reden}; el resto lo lee la voz del teléfono.',
    'eleven.foutTegoed': 'ElevenLabs: {reden}.',
    'over.privacyEleven': 'Si has introducido una clave de ElevenLabs y tocas «Crear voz» en el paso 6, WikiPoi envía el nombre y la descripción de los POI a ElevenLabs. Tu ubicación no se envía.',
    'bron.elevenlabs': 'voz (lectura, con tu propia clave)',
    // ElevenLabs 0.33.1-beta (E11a, E12a, E13a)
    'eleven.fout.abonnement': 'esta voz requiere una suscripción de pago',
    'eleven.melding': 'Mensaje de ElevenLabs: {melding}',
    'inst.elevenStemFout': 'Atención: con esta voz no funciona ahora ({reden}). Elige una voz estándar de ElevenLabs (p. ej. JBFqnCBsd6RMkjVDRZzb) o activa temporalmente una suscripción de pago. Las voces ya creadas siguen funcionando.',
    'stap6.alleenEleven': 'Los POI propios usan su propia descripción. Puedes hacer que ElevenLabs la lea.',
    'over.privacyDeepl': 'Si has introducido una clave de DeepL, WikiPoi envía a DeepL los textos de Wikipedia que hay que traducir. Tu ubicación no se envía.',
    'stap4.teVer': {
      een: '{aantal} POI propio está a más de {km} de la ruta: visible en el mapa, pero no se incluye.',
      meer: '{aantal} POI propios están a más de {km} de la ruta: visibles en el mapa, pero no se incluyen.',
    },

    // ---- Paso 5 ----
    'stap5.titel': 'Mapa',
    'stap5.verbergen': 'Ocultar mapa',
    'stap5.tonen': 'Mostrar mapa',
    'stap5.corridor': 'Corredor: {meters} m a cada lado de la ruta',
    'stap5.naZoeken': 'Los POI aparecen aquí después de buscar en el paso 4.',
    'stap5.geenEigen': 'No se han encontrado POI propios.',
    'stap5.geenPois': 'No se han encontrado POI. Elige otras categorías en el paso 3.',
    'stap5.doenMee': {
      een: '**{mee}** de {aantal} POI incluido',
      meer: '**{mee}** de {aantal} POI incluidos',
    },
    'stap5.waarvanGekozen': ' ({aantal} elegidos por ti)',
    'stap5.nietOpgenomenAantal': '; {aantal} no incluidos.',
    'stap5.ookBijRouteRegel': ', fuera del corredor: junto al propio POI y en la ruta',
    'stap5.zelfGekozen': ', elegido por ti',
    'stap5.alleenBijPoi': ', fuera del corredor: solo junto al propio POI',
    'stap5.geenArtikel': ', sin artículo',
    'stap5.ookBijRoute': 'anunciar también en la ruta',
    'stap5.doenMeeKop': 'Incluidos ({aantal})', // kop van de inklapbare lijst (0.25.2, K4a)
    'stap5.allesAanvinken': 'Marcar todos ({aantal})', // 0.25.4, S1a
    'stap5.overlap':
      '¡Atención: para esta ruta hay dos o más POI superpuestos seleccionados; muchos POI dan (demasiados) avisos!',
    'stap5.nietOpgenomen': 'No incluidos ({aantal}{aangevinkt})',
    'stap5.aangevinkt': ', {aantal} marcados',
    'stap5.nietOpgenomenUitleg':
      'Marca un POI para incluirlo de todos modos. Durante el camino recibe un círculo que llega hasta la ' +
      'ruta: se lee en voz alta cuando te acercas al punto más cercano de la ruta, también si vas entre la ' +
      'ruta y el POI; si está a más de 300 m, el anuncio menciona la distancia.',
    'stap5.inklappen': 'Plegar',
    'stap5.reden.buiten': 'fuera del corredor',
    'stap5.reden.verder': 'a más de {km}',
    'stap5.reden.geenTekst': 'sin texto',

    // ---- Paso 6 ----
    'stap6.titel': 'Resúmenes',
    'stap6.lijst': 'POI y resúmenes ({aantal})', // in- en uitklapbare lijst (0.25.1, K2a)
    'stap6.nietNodig': 'No es necesario: tus POI propios tienen su propia descripción.',
    'stap6.gevonden': {
      een: '**{gevonden}** de {aantal} POI dentro del corredor tiene un resumen de Wikipedia',
      meer: '**{gevonden}** de {aantal} POI dentro del corredor tienen un resumen de Wikipedia',
    },
    'stap6.zinUitWikidata': {
      een: '; {aantal} ha recibido una frase de Wikidata.',
      meer: '; {aantal} han recibido una frase de Wikidata.',
    },
    'stap6.liggingEen': {
      een: '{aantal} artículo en {taal} encontrado por la ubicación (Wikidata no tenía ninguno en ese idioma).',
      meer: '{aantal} artículos en {taal} encontrados por la ubicación (Wikidata no tenía ninguno en ese idioma).',
    },
    'stap6.liggingMeer':
      '{aantal} artículos encontrados por la ubicación: {lijst} (Wikidata no tenía ninguno en esos idiomas).',
    'stap6.liggingTaal': '{aantal} en {taal}',
    'stap6.eigen': {
      een: '{aantal} POI propio usa su propia descripción (sin descripción: solo el nombre).',
      meer: '{aantal} POI propios usan su propia descripción (sin descripción: solo el nombre).',
    },
    'stap6.optioneel': 'Opcional: al guardar (paso 7), los resúmenes que faltan se obtienen automáticamente.',
    'stap6.zonderTekst': 'Anunciar también POI sin texto',
    'stap6.zonderTekstUitleg':
      'Sin un resumen de Wikipedia ni una frase de Wikidata, solo se lee el nombre (o una descripción breve).',
    'stap6.zonderTekstAantal': {
      een: '{aantal} POI sin texto no se incluye en En camino ni en la exportación',
      meer: '{aantal} POI sin texto no se incluyen en En camino ni en la exportación',
    },
    'stap6.naOphalen': '; esto puede cambiar después de obtenerlos.',
    'stap6.bezig': 'Obteniendo…',
    'stap6.ophalen': 'Obtener resúmenes ({aantal})',
    'stap6.allesOpgehaald': 'Todo obtenido',
    'stap6.foto': 'Foto: {bron}',
    'stap6.naamUitArtikel': 'Nombre del artículo; en Wikidata: «{naam}».',
    'stap6.samengesteld': 'Sin artículo. Compuesto a partir de Wikidata:',
    'stap6.viaLigging': 'Encontrado por la ubicación{wikidata}.',
    'stap6.inWikidata': '; en Wikidata: «{naam}»',
    'stap6.geenArtikel': 'Sin artículo de Wikipedia.',
    'stap6.geenTekstNietMee': 'Sin texto: no se incluye.',
    'stap6.omschrijving': 'El CSV usa la descripción: «{tekst}».',
    'stap6.geenOmschrijving': 'Tampoco hay descripción; solo se incluye el nombre.',
    'stap6.geenSamenvatting': 'Sin resumen ({reden})',
    'stap6.onbekendeReden': 'motivo desconocido',
    'stap6.wikidataOmschrijving': '; el CSV usa la descripción de Wikidata.',
    'stap6.geenTekstPuntKomma': '; sin texto: no se incluye.',

    // ---- Paso 7 ----
    'stap7.titel': 'Exportar',
    'stap7.routenaam': 'Nombre de la ruta (categoría en EuroPoi)',
    'stap7.naamWijktAf':
      'Atención: este nombre es distinto del nombre del archivo GPX «{naam}». En EuroPoi, la categoría vincula ' +
      'los POI a la ruta con el mismo nombre; con otro nombre no se vincularán a esta ruta.',
    'stap7.bestandsnaam': 'Usar el nombre del archivo',
    'stap7.eerstOphalen': {
      een: 'Para {aantal} POI se obtiene primero el resumen al guardar.',
      meer: 'Para {aantal} POI se obtiene primero el resumen al guardar.',
    },
    'stap7.ophalen': 'Obteniendo resúmenes…',
    'stap7.delen': {
      een: 'Compartir o guardar CSV ({aantal} POI)',
      meer: 'Compartir o guardar CSV ({aantal} POI)',
    },
    'stap7.opslaan': { een: 'Guardar CSV ({aantal} POI)', meer: 'Guardar CSV ({aantal} POI)' },
    'stap7.geenNaam': 'Escribe un nombre de ruta; será la categoría en EuroPoi.',
    'stap7.geenPois': 'No hay POI dentro del corredor. Amplía la franja en el paso 5.',
    'stap7.samenvattingMislukt': 'No se han podido obtener los resúmenes ({fout}). Inténtalo de nuevo.',
    'stap7.geenTekst':
      'Ninguno de los POI dentro del corredor tiene texto. Activa «Anunciar también POI sin texto» en el ' +
      'paso 6, o amplía el corredor.',
    // Export telt alleen POI's met tekst (0.25.1, X1a).
    'stap7.zonderTekst': {
      een: '{aantal} POI sin texto no se incluye (consulta el paso 6).',
      meer: '{aantal} POI sin texto no se incluyen (consulta el paso 6).',
    },
    'stap7.opgeslagen': {
      een: '{aantal} POI guardado en «{bestand}».',
      meer: '{aantal} POI guardados en «{bestand}».',
    },
    'stap7.delenTitel': 'Compartir o guardar CSV',
    'stap7.aangeboden': {
      een: '«{bestand}» ({aantal} POI) está listo para compartir o guardar.',
      meer: '«{bestand}» ({aantal} POI) está listo para compartir o guardar.',
    },
    'stap7.geannuleerd': 'Se ha cancelado el envío. Pulsa de nuevo el botón para compartir el archivo.',
    'stap7.zonderAccenten': 'Sin acentos (para Hojas de cálculo de Google)',
    'stap7.zonderAccentenUitleg':
      'Actívalo solo si quieres ver o editar el archivo en Hojas de cálculo de Google: allí letras como ü y é se vuelven ilegibles. Windmühle pasa a Windmuehle, église pasa a eglise. Déjalo desactivado para EuroPoi.',
    'stap7.stemmen': {
      een: 'Adjuntar la voz generada ({aantal} mp3)',
      meer: 'Adjuntar las voces generadas ({aantal} mp3)',
    },
    'stap7.stemmenUitleg':
      'Las voces de ElevenLabs se adjuntan como archivos mp3 sueltos, con el código plus como nombre. En EuroPoi, vincúlalas con «Bulk audio».',
    'stap7.stemmenMee': {
      een: 'Con {aantal} mp3 (ElevenLabs).',
      meer: 'Con {aantal} mp3 (ElevenLabs).',
    },

    // ---- Paso 8 (cabecera) ----
    'stap8.titel': 'En camino',
    'stap8.hint': 'Busca primero POI en el paso 4; al menos un POI debe estar dentro del corredor.',

    // ---- Paso 8 En camino ----
    'vervoer.wandelaar': 'Caminante',
    'vervoer.fietser': 'Ciclista',
    'vervoer.motorrijder': 'Motorista',
    'onderweg.uitleg':
      'Sigue tu posición GPS a lo largo de la ruta y lee en voz alta cada POI una vez cuando estás cerca.',
    'onderweg.eerstOphalen': {
      een: 'Para {aantal} POI se obtiene primero el resumen al empezar (hace falta internet).',
      meer: 'Para {aantal} POI se obtiene primero el resumen al empezar (hace falta internet).',
    },
    'onderweg.vervoerKnop': '{vervoer}: anuncia un POI {straal} m antes',
    'onderweg.trackOpnemen': 'Grabar recorrido (el camino que has hecho; se pausa solo cuando te detienes)',
    'onderweg.stoppen': 'Detener ruta',
    'onderweg.ophalen': 'Obteniendo resúmenes ({aantal})…',
    'onderweg.routeStarten': { een: 'Iniciar ruta ({aantal} POI)', meer: 'Iniciar ruta ({aantal} POI)' },
    'onderweg.simulatieStarten': {
      een: 'Iniciar simulación ({aantal} POI)',
      meer: 'Iniciar simulación ({aantal} POI)',
    },
    'onderweg.nuZonder': 'Empezar ya sin ellos',
    'onderweg.achtergrondActief':
      'GPS en segundo plano activo: la notificación «{melding}» permanece hasta que detengas la ruta.',
    'onderweg.ecoScherm': 'Pantalla eco',
    'onderweg.wachtGps': 'Esperando la posición GPS…',
    'onderweg.gpsStatus':
      'GPS: precisión ± {nauwkeurigheid} m · dirección: {richting} · leídos: {voorgelezen} de {aantal}',
    'onderweg.richtingOnbekend': 'aún desconocida (muévete primero ± 10 m)',
    'onderweg.voorlezen': 'Leyendo: {naam}',
    'onderweg.stil': 'Silencio',
    'onderweg.opUur': ', a las {uur} h',
    'onderweg.later': 'Escuchar más tarde ({aantal}):',
    'onderweg.duurUren': '{uur} h {min} min',
    'onderweg.sim.status': 'Simulación: km {km} de {lengte} · {snelheid} km/h × {versnelling}',
    'onderweg.sim.gepauzeerd': ' · en pausa',
    'onderweg.sim.einde': ' · fin de la ruta',
    'onderweg.sim.verder': 'Continuar',
    'onderweg.sim.pauze': 'Pausa',
    'onderweg.sim.volgende': 'Al siguiente POI',
    'onderweg.sim.geenVolgende': 'No hay ningún POI más adelante en la ruta.',
    'onderweg.track.samenvatting': 'Recorrido del último trayecto ({moment}): {delen}',
    'onderweg.track.onderweg': '{duur} en camino',
    'onderweg.track.nietAfgesloten': 'no cerrado',
    'onderweg.track.geenPauzes': 'sin pausas',
    'onderweg.track.pauzes': { een: '{aantal} pausa ({duur})', meer: '{aantal} pausas ({duur})' },
    'onderweg.track.gepauzeerd': 'Recorrido en pausa (estás parado): continúa en cuanto vuelvas a moverte.',
    'onderweg.track.opgenomen': 'Recorrido: {afstand} grabados.',
    'onderweg.track.weggegooid': 'Recorrido eliminado.',
    'onderweg.track.opslaanTitel': 'Guardar recorrido',
    'onderweg.track.aangeboden': '«{naam}» ofrecido; elige, por ejemplo, «Guardar en Archivos» o Drive.',
    'onderweg.track.opgeslagen': '«{naam}» guardado.',
    'onderweg.track.geannuleerd': 'Guardado cancelado.',
    'onderweg.track.mislukt': 'No se ha podido guardar el recorrido: {bericht}',
    'onderweg.track.weggooienVraag': '¿Eliminar el recorrido definitivamente?',
    'onderweg.track.weggooienJa': 'Sí, eliminar',
    'onderweg.track.weggooienNee': 'No, conservar',
    'onderweg.track.opslaan': 'Guardar recorrido (GPX)',
    'onderweg.track.weggooien': 'Eliminar recorrido',
    'onderweg.logboek.delen': 'Compartir registro',
    'onderweg.logboek.tonen': 'Mostrar registro',
    'onderweg.logboek.verbergen': 'Ocultar registro',
    'onderweg.logboek.klembord': 'No se puede compartir; el registro se ha copiado al portapapeles.',
    'onderweg.logboek.nietBeschikbaar': 'No se puede compartir. Elige «Mostrar registro» y copia el texto.',
    // ---- Startkeuze (0.31.0-beta, R1b) ----
    'gps.achtergrondNiet': 'Ahora WikiPoi no puede funcionar con la pantalla apagada; mantén la pantalla encendida.',
    'gps.starten': 'Iniciando el GPS: mantén la pantalla encendida un momento.',
    'gps.klaar': 'Listo: ya puedes apagar la pantalla o abrir otra aplicación.',
    'gps.opnieuw': 'GPS reiniciado: ya puedes apagar la pantalla o abrir otra aplicación.',
    'gps.simulatie': 'Mantén la pantalla encendida: con la pantalla apagada, la simulación se detiene.',
    'gps.web': 'Mantén la pantalla encendida: con la pantalla apagada, WikiPoi deja de contarte.',
    'onderweg.test.titel': 'Simulación',
    'onderweg.test.eerstStoppen': 'Detén primero el trayecto para elegir la simulación.',
    'onderweg.test.simulatie': 'Reproducir la ruta en casa, sin GPS',
    'onderweg.test.filter':
      'Filtro del último trayecto: {posities} posiciones; mediciones {metingen}, de ellas descartadas ' +
      '{nauwkeurigheid} (precisión) y {sprong} (salto).',
    'onderweg.test.logboek': 'Registro del último trayecto: {samenvatting}',

    // ---- Obtener resúmenes al empezar (samenvattingVoorStart.js) ----
    'ophalen.zonder': {
      een: '{aantal} POI sin resumen: descripción breve.',
      meer: '{aantal} POI sin resumen: descripción breve.',
    },
    'ophalen.offline': {
      een: 'Sin conexión: {aantal} POI con descripción breve.',
      meer: 'Sin conexión: {aantal} POI con descripción breve.',
    },
    'ophalen.fout': {
      een: 'No se han podido obtener los resúmenes: {aantal} POI con descripción breve.',
      meer: 'No se han podido obtener los resúmenes: {aantal} POI con descripción breve.',
    },
    'ophalen.teLang': 'Los resúmenes no han llegado en {s} s; se usarán durante el camino en cuanto lleguen.',
    'ophalen.overgeslagen':
      'Iniciado sin esperar; los resúmenes se usarán durante el camino en cuanto lleguen.',

    // ---- GPS (positieBron.js); el registro siempre en neerlandés ----
    'gps.melding': 'WikiPoi está siguiendo tu ruta',
    'melding.kanaal': 'POI cerca',
    'melding.kanaalUitleg': 'Notificación con timbre de bicicleta cuando WikiPoi lee un POI en segundo plano.',
    'gps.fout': 'Error de GPS: {bericht}',
    'gps.geenToestemming': 'Sin permiso de ubicación. Permítelo en los ajustes de Android.',
    'gps.geenToestemmingNauwkeurig': 'Sin permiso de ubicación precisa. Permítelo en los ajustes de Android.',

    // ---- Pantalla eco ----
    'eco.uur': 'h',
    'eco.opnieuw': 'Volver a escuchar',
    'eco.hint': '1 toque = timbre · 3 toques rápidos = cerrar',

    // ---- Ventana de selección y anuncios hablados (poiKeuze.js) ----
    'keuze.titel.ook': {
      een: 'Aquí también un lugar de interés',
      meer: 'Aquí también {aantal} lugares de interés',
    },
    'keuze.titel.pauze': 'Pausa: pendientes de escuchar',
    'keuze.titel.overlap': '{telwoord} lugares de interés aquí',
    'keuze.hint.overlap': '¿Qué quieres escuchar? ¿No eliges? El de arriba en {s} s.',
    'keuze.hint.ook': 'Toca para escuchar ahora (interrumpe la historia actual). Si no, viene después.',
    'keuze.hint.pauze': 'Toca para escuchar.',
    'keuze.allemaalLater': 'Todos más tarde',
    'keuze.opsomming': '{lijst} y {laatste}',
    'keuze.enNog': '{lijst} y {telwoord} más',
    'keuze.aankondiging': 'Aquí hay {telwoord} lugares de interés: {namen}.',
    'keuze.pauzeTekst': {
      een: 'Tienes un lugar de interés pendiente de escuchar.',
      meer: 'Tienes {telwoord} lugares de interés pendientes de escuchar.',
    },

    // ---- Mapa (RouteMap.jsx) ----
    'kaart.vanRoute': 'a {meters} m de la ruta',
    'kaart.geenRoute': 'No hay ninguna ruta cargada',
    'kaart.volgMij': 'Seguirme',
    'kaart.legenda': 'Leyenda',
    'kaart.foutMelden': 'Avisar de un error en el mapa',

    // ---- Ajustes ----
    'inst.taal': 'Idioma',
    'inst.taalAuto': 'Automático (teléfono)',
    'inst.voorlees': 'Idioma de lectura',
    'inst.voorleesUitleg':
      'Para cada POI, WikiPoi busca un artículo en la 1.ª opción; si no hay, en la 2.ª opción; si ' +
      'tampoco, en el idioma del país. Se aplica a partir de la próxima búsqueda.',
    'inst.voorlees1': '1.ª opción',
    'inst.voorlees2': '2.ª opción',
    'inst.voorleesBediening': 'Como la aplicación ({taal})',
    'inst.voorleesGeen': 'Ninguno',
    'inst.aankondiging':
      'Avisos en ruta (dirección, distancia, «Aquí hay dos…»): {taal}, el idioma del teléfono.',
    'inst.aankondigingGeenStem':
      'Avisos en ruta: {taal}. El teléfono no tiene voz para este idioma ({telefoon}).',
    'inst.aankondigingNietInLijst':
      'Avisos en ruta: {taal}. No hay avisos en el idioma del teléfono ({telefoon}).',
    'inst.stemSoort': 'Tipo de voz',
    'inst.stemSoortUitleg':
      'Elige Hombre o Mujer y WikiPoi toma por sí sola una voz así en cada idioma: para el aviso, el nombre, el texto y las palabras marcadas. Si no se conoce una voz adecuada en un idioma, se usa la voz predeterminada del teléfono.',
    'inst.stemSoort.man': 'Hombre',
    'inst.stemSoort.vrouw': 'Mujer',
    'inst.stemSoort.android': 'Como Android',
    'inst.stemSoortGeen':
      'No se sabe si las voces de este dispositivo son de hombre o de mujer (solo es posible con el motor de voz de Google).',
    'inst.stemIs.man': 'hombre',
    'inst.stemIs.vrouw': 'mujer',
    'inst.stemVanzelf': 'Automática: {stem}',
    'inst.stemInRoute': '{taal} (en la ruta)',
    'inst.stem': 'Voz por idioma',
    'inst.stemUitleg':
      'Solo si quieres otra cosa para un idioma: elige aquí una voz fija. Tiene prioridad sobre Tipo de voz. Escúchala con Probar. Solo voces que funcionan sin internet; el signo de interrogación indica que no se sabe si es hombre o mujer.',
    'inst.stemTaal': 'Idioma',
    'inst.stemKeuze': 'Voz',
    'inst.stemStandaard': 'Predeterminada',
    'inst.stemNr': 'Voz {nr}',
    'inst.stemProberen': 'Probar',
    'inst.stemGeen': 'No se han encontrado voces en este dispositivo.',
    'inst.stemWeg': 'La voz elegida ya no existe; WikiPoi vuelve a elegir automáticamente.',
    'inst.grens': 'Límite para POI propios',
    'inst.grensUitleg':
      'Los POI propios participan hasta esta distancia de la ruta (con «anunciar siempre»). Fuera del ' +
      'corredor solo se anuncian junto al propio POI.',
    'inst.corridor': 'Corredor al empezar',
    'inst.corridorWaarde': '{meters} m a cada lado de la ruta',
    'inst.zonderTekst': 'Incluir por defecto los POI sin texto',
    'inst.vervoer': 'Medio de transporte al empezar',
    'inst.afteltijd': 'Cuenta atrás de la ventana de selección',
    'inst.afteltijdUitleg': 'Cuánto tiempo queda abierta la ventana cuando hay varios POI a la vez.',
    // Opnieuw voorlezen (0.25.3, H2b)
    'inst.herhaal': 'Volver a leer',
    'inst.herhaalUitleg':
      'Si durante la misma ruta vuelves a un POI que ya se ha leído, se vuelve a leer cuando hayas salido de su círculo y haya pasado este tiempo.',
    'inst.herhaalNooit': 'Nunca (una vez por ruta)',
    'inst.updates': 'Actualizaciones',
    'inst.updateAuto': 'Buscar actualizaciones al iniciar (como máximo una vez al día)',
    'inst.update.bezig': 'Comprobando…',
    'inst.update.knop': 'Buscar actualización',
    'inst.update.nieuw': 'La versión {versie} está disponible{beta}.',
    'inst.update.actueel': 'Tienes la versión más reciente ({versie}).',
    'inst.update.geen': 'Aún no se ha publicado ninguna versión.',
    'inst.update.fout': 'No se ha podido comprobar: {reden}.',
    'inst.update.reden.geenFetch': 'no es posible conectarse',
    'inst.update.reden.wachten': 'GitHub pide esperar un momento',
    'inst.update.reden.status': 'GitHub ha devuelto el error {status}',
    'inst.update.reden.verbinding': 'sin conexión con GitHub',
    'inst.dezeVersie': 'Esta versión: {versie}',
    'inst.laatst': ' · última comprobación {moment}',
    'inst.standaard': 'Restablecer valores predeterminados',

    // ---- Mensaje de bienvenida ----
    'welkom.titel': 'Bienvenido a WikiPoi',
    'welkom.intro':
      'WikiPoi encuentra lugares de interés a lo largo de tu ruta y te los lee durante el camino.',
    'welkom.verkeer':
      '**Atención al tráfico.** No mires la pantalla mientras te desplazas: WikiPoi está hecho para escuchar.',
    'welkom.eco':
      '**Pantalla eco:** una pantalla negra que ahorra batería y solo muestra algo en un POI. ' +
      '**1 toque** = timbre de bici, **3 toques rápidos** = volver a la pantalla normal.',
    'welkom.locatie':
      '**Ubicación:** se queda en tu teléfono. Tu ruta, tu recorrido y tu registro solo salen de él cuando tú ' +
      'mismo pulsas «Compartir».',
    'welkom.internet':
      '**Internet** es necesario para buscar y para los resúmenes (Wikidata, Wikipedia, OpenStreetMap).',
    'welkom.fouten': '**Aviso:** los textos proceden de Wikipedia y pueden contener errores.',
    'welkom.meer': 'Más información, como la licencia y las fuentes: toca ⓘ arriba a la derecha.',
    'welkom.begrepen': 'Entendido',

    // ---- Acerca de WikiPoi y fuentes (over/bronnen.js) ----
    'over.versie': '**Versión {versie}**',
    'over.webversie':
      'Versión web: sin ruta con GPS y la pantalla apagada ni MP3 sin conexión. Para eso, usa la aplicación ' +
      'en tu teléfono Android.',
    'over.licentie': 'Licencia',
    'over.licentieUitleg':
      'Puedes usar, estudiar, modificar y compartir WikiPoi bajo la misma licencia. WikiPoi se ofrece sin ' +
      'ninguna garantía.',
    'over.broncode': 'Código fuente:',
    'over.bronnen': 'Fuentes',
    'over.privacy': 'Privacidad',
    'over.privacyKort':
      'WikiPoi no tiene cuenta, ni estadísticas, ni publicidad. Tu ubicación, tu recorrido y tu ' +
      'registro se quedan en tu dispositivo; nada sale de él a menos que tú mismo pulses «Compartir». ' +
      'Para buscar, para los resúmenes y para las fotos, WikiPoi solicita datos a Wikidata, Wikipedia, ' +
      'Wikimedia Commons y (si lo eliges) OpenStreetMap sobre la zona de tu ruta; el mapa descarga ' +
      'teselas de OpenStreetMap o Esri para la parte del mapa que estás viendo. Los MP3 de tu propio ' +
      'CSV vienen de los enlaces que has indicado. Estos servicios ven tu dirección IP, no quién eres.',
    'over.privacyApp':
      'Durante un trayecto, WikiPoi también usa tu ubicación con la pantalla apagada u otra aplicación en primer plano; verás entonces la notificación fija. Tu ubicación se queda en tu teléfono. ' +
      'Para comprobar actualizaciones, WikiPoi pregunta a GitHub qué versiones existen; no se envía ' +
      'ningún dato personal. Puedes desactivar esta comprobación en Ajustes.',
    'over.privacyWeb':
      'La versión web está alojada en GitHub Pages (GitHub ve tu dirección IP). Tus ajustes se guardan ' +
      'en este navegador.',
    'over.privacyVolledig': 'Política de privacidad completa (en inglés)',
    'over.handleiding': 'Manual (en neerlandés)',
    'over.welkomOpnieuw': 'Mostrar de nuevo el mensaje de bienvenida',
    'bron.wikidata': 'POI, nombres y descripciones breves',
    'bron.wikipedia': 'resúmenes (fuente: el artículo, en el paso 6)',
    'bron.commons': 'fotos (autor y licencia por foto)',
    'bron.osm': 'mapa y POI (© colaboradores de OpenStreetMap)',
    'bron.esri': 'fotos aéreas (© Esri, Maxar, Earthstar Geographics)',
    'bron.leaflet': 'visualización del mapa',
    'bron.capacitor': 'aplicación Android',
    'bron.olc': 'Plus Codes',
    'bron.fietsbel': 'sonido de Pixabay',
    'bron.fietsbelNaam': 'Timbre de bicicleta',
    'bron.perFoto': 'por foto',
    'bron.esriVoorwaarden': 'condiciones de Esri',

    // ---- Nombres de idiomas (taalvolgorde.js) ----
    'taal.nl': 'neerlandés',
    'taal.en': 'inglés',
    'taal.de': 'alemán',
    'taal.fr': 'francés',
    'taal.es': 'español',
    'taal.it': 'italiano',
    'taal.pt': 'portugués',
    'taal.da': 'danés',
    'taal.sv': 'sueco',
    'taal.pl': 'polaco',
    'taal.no': 'noruego',
    'taal.nb': 'noruego',
    'taal.fi': 'finés',
    'taal.cs': 'checo',
    'taal.sk': 'eslovaco',
    'taal.sl': 'esloveno',
    'taal.hr': 'croata',
    'taal.hu': 'húngaro',
    'taal.ro': 'rumano',
    'taal.bg': 'búlgaro',
    'taal.el': 'griego',
    'taal.et': 'estonio',
    'taal.lv': 'letón',
    'taal.lt': 'lituano',
    'taal.lb': 'luxemburgués',
    'taal.ga': 'irlandés',
    'taal.ca': 'catalán',
    'taal.eu': 'euskera',
    'taal.fy': 'frisón',
    'taal.ru': 'ruso',
    'taal.uk': 'ucraniano',
    'taal.tr': 'turco',
    'taal.ar': 'árabe',
    'taal.ur': 'urdu',
    'taal.hi': 'hindi',
    'taal.zh': 'chino',
  },
}
