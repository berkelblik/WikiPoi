/**
 * gpsHerstart.js
 *
 * Achtergrond-GPS opnieuw starten als hij met het scherm uit begon (0.31.1-beta, G1a/G2a).
 *
 * Proefrit Almen 6 dec (0.31.0-beta): Peter zette het scherm direct na "Kaart en lijst" uit.
 * De plugin (@capacitor-community/background-geolocation) roept bij addWatcher
 * startForeground aan; met de app op de achtergrond weigert Android 12+ dat (de plugin vangt
 * de fout stil af). Zonder voorgrondservice komen met het scherm uit geen posities binnen, en
 * het scherm weer aanzetten herstelt dat niet.
 *
 * Daarom: was het scherm verborgen bij het starten, dan bij de eerstvolgende keer dat WikiPoi
 * weer zichtbaar wordt (gebeurtenis visibilitychange, geen timer) een nieuwe watcher starten
 * en daarna de oude stoppen. Eerst de nieuwe: zo blijft de voorgrondservice bestaan (de plugin
 * stopt hem pas als er geen watcher met melding meer is) en valt er geen gat in de posities.
 * Dubbele posities in dat korte moment vangt positieFilter.js af.
 *
 * Puur: de plugin en de pagina komen binnen als functies (test-gpsHerstart.js).
 *
 * @param {object} o
 * @param {() => Promise<string>} o.voegToe       start een watcher, geeft zijn id
 * @param {(id: string) => Promise<void>} o.haalWeg stopt een watcher
 * @param {() => boolean} o.zichtbaar             is WikiPoi nu zichtbaar?
 * @param {(fn: Function) => Function} o.luister  luistert naar zichtbaarheidswissels, geeft "stop luisteren"
 * @param {(tekst: string) => void} [o.onInfo]    regel voor het logboek (Nederlands)
 * @param {(err: unknown) => void} [o.onFout]     fout bij het opnieuw starten
 * @returns {Promise<{ stop: () => Promise<void>, herstartNodig: () => boolean, herstartGedaan: () => boolean,
 *   id: () => string }>}
 */
export async function startMetHerstart({
  voegToe,
  haalWeg,
  zichtbaar,
  luister,
  onInfo = () => {},
  onFout = () => {},
}) {
  const voorStart = zichtbaar()
  let id = await voegToe()
  // Ook verborgen als het scherm tijdens het starten uitging: een herstart te veel kost niets.
  let nodig = !voorStart || !zichtbaar()
  let gestopt = false
  let bezig = false
  let gedaan = false
  onInfo(`achtergrond-GPS gestart met het scherm ${nodig ? 'uit' : 'aan'}`)

  let stopLuisteren = () => {}
  const opWissel = async () => {
    if (!nodig || gestopt || bezig || !zichtbaar()) return
    bezig = true
    try {
      const oud = id
      const nieuw = await voegToe()
      if (gestopt) {
        await haalWeg(nieuw)
        return
      }
      id = nieuw
      nodig = false
      gedaan = true
      stopLuisteren()
      await haalWeg(oud)
      onInfo('achtergrond-GPS opnieuw gestart (scherm aan)')
    } catch (err) {
      onFout(err)
    } finally {
      bezig = false
    }
  }
  if (nodig) stopLuisteren = luister(opWissel)

  return {
    id: () => id,
    herstartNodig: () => nodig,
    // K4a: voor de melding "GPS opnieuw gestart — je kunt het scherm nu uitzetten."
    herstartGedaan: () => gedaan,
    stop: async () => {
      gestopt = true
      stopLuisteren()
      await haalWeg(id)
    },
  }
}

/** Zichtbaarheid van de pagina; buiten een browser (Node) altijd zichtbaar. */
export function paginaZichtbaar() {
  return typeof document === 'undefined' || document.visibilityState !== 'hidden'
}

/** Luistert naar visibilitychange; geeft een functie die het luisteren stopt. */
export function luisterZichtbaarheid(fn) {
  if (typeof document === 'undefined') return () => {}
  document.addEventListener('visibilitychange', fn)
  return () => document.removeEventListener('visibilitychange', fn)
}
