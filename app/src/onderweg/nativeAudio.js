/**
 * nativeAudio.js (0.30.7-beta, M9a + M4a)
 *
 * Brug naar het eigen Android-onderdeel WikiPoiAudio
 * (android/app/src/main/java/nl/berkelblik/wikipoi/WikiPoiAudioPlugin.java):
 * - speelAndroid(src, { gestart, einde, fout }): mp3 afspelen met Android
 *   MediaPlayer; ook met het scherm uit of een andere app vooraan. Geeft een
 *   functie terug die het afspelen stopt.
 * - focusAan() / focusUit(): muziek van andere apps zachter en weer normaal.
 * In de webversie en zonder het onderdeel: androidAudioMogelijk() = false.
 */
import { Capacitor, registerPlugin } from '@capacitor/core'
import { androidPad } from './achtergrondAudio.js'

const WikiPoiAudio = registerPlugin('WikiPoiAudio')

export function androidAudioMogelijk() {
  try {
    return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('WikiPoiAudio')
  } catch {
    return false
  }
}

// Afhandelaars per afspeelnummer (nr uit speel()); gebeurtenissen die binnenkomen
// vóór speel() zijn nummer teruggaf, worden bewaard en daarna afgeleverd.
const afhandelaars = new Map()
const vroeg = new Map()
let luisteraar = null

function lever(e, h) {
  if (e.soort === 'gestart') h.gestart(Number(e.duurMs) || 0)
  else if (e.soort === 'einde') h.einde()
  else if (e.soort === 'fout') h.fout(e.code)
}

function zorgVoorLuisteraar() {
  if (luisteraar) return
  luisteraar = WikiPoiAudio.addListener('audio', (e) => {
    if (!e || !Number.isFinite(e.nr)) return
    const h = afhandelaars.get(e.nr)
    if (h) {
      if (e.soort !== 'gestart') afhandelaars.delete(e.nr)
      lever(e, h)
    } else {
      const lijst = vroeg.get(e.nr) || []
      lijst.push(e)
      vroeg.set(e.nr, lijst)
    }
  })
}

/**
 * @param {string} src
 * @param {{gestart: (duurMs: number) => void, einde: () => void, fout: (code: any) => void}} h
 * @returns {Promise<() => void>} stopfunctie
 */
export async function speelAndroid(src, h) {
  zorgVoorLuisteraar()
  // A2a (0.33.3-beta): bij een bewaard bestand ook het pad op de telefoon meegeven.
  const pad = androidPad(src)
  const { nr } = await WikiPoiAudio.speel(pad ? { src, pad } : { src })
  afhandelaars.set(nr, h)
  const eerder = vroeg.get(nr) || []
  vroeg.delete(nr)
  eerder.forEach((e) => lever(e, h))
  return () => {
    afhandelaars.delete(nr)
    WikiPoiAudio.stop().catch(() => {})
  }
}

export function focusAan() {
  return WikiPoiAudio.focusAan()
}

export function focusUit() {
  return WikiPoiAudio.focusUit()
}
