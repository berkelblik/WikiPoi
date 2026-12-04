/**
 * eigenGeluid.js
 *
 * Koppeling met de eigen Android-module WikiPoiAudio (0.30.7-beta,
 * android/…/WikiPoiAudioPlugin.java). Alleen in de Android-app; in de
 * webversie doet alles niets (natiefMogelijk() = false).
 *
 * - M9a: speelNatief(src) speelt een mp3 af met Android's MediaPlayer, ook als
 *   WikiPoi niet zichtbaar is. De belofte is klaar als de mp3 is afgelopen:
 *   { gestart, einde?, fout? }. Wachttijden lopen in Android zelf.
 * - M4a: focusAan()/focusUit(): andere geluiden (muziek) zachter zolang WikiPoi
 *   iets laat horen, zoals bij een navigatie-app.
 */
import { Capacitor, registerPlugin } from '@capacitor/core'

const WikiPoiAudio = registerPlugin('WikiPoiAudio')

export function natiefMogelijk() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android'
}

/** mp3 afspelen; geeft { gestart, einde?, fout? }. */
export async function speelNatief(src) {
  return WikiPoiAudio.speel({ src })
}

/** Lopende mp3 stoppen. */
export async function stopNatief() {
  if (!natiefMogelijk()) return
  await WikiPoiAudio.stop()
}

/** Muziek zachter; geeft true als Android dat toestaat. */
export async function focusAan() {
  if (!natiefMogelijk()) return false
  const r = await WikiPoiAudio.focusAan()
  return Boolean(r && r.gekregen)
}

/** Muziek weer normaal. */
export async function focusUit() {
  if (!natiefMogelijk()) return
  await WikiPoiAudio.focusUit()
}
