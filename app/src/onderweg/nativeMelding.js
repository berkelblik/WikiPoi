/**
 * nativeMelding.js (0.32.0-beta, N2d-b)
 *
 * Brug naar het eigen Android-onderdeel WikiPoiMelding
 * (android/app/src/main/java/nl/berkelblik/wikipoi/WikiPoiMeldingPlugin.java):
 * - fotosVooraf(lijst, { wissen }): met wissen eerst de foto's van de vorige rit
 *   weg (F4a); dan alle foto's van deze rit in de achtergrond ophalen (F3a; wat er
 *   al staat, wordt overgeslagen); klaar → luisterFotos(fn).
 * - fotosWissen() en fotoBewaar(id, data) (0.32.2-beta, F7a): foto's die het
 *   browsergedeelte zelf heeft opgehaald (fotoBrowser.js), als JPEG in base64.
 * - toonNative(opties): melding met foto (F2a) → { foto, reden }.
 * - luisterTikNative(fn): tik op zo'n melding → fn(poiId).
 * In de webversie en zonder het onderdeel: fotoMeldingMogelijk() = false;
 * meldingen.js valt dan terug op de melding zonder foto.
 */
import { Capacitor, registerPlugin } from '@capacitor/core'

const WikiPoiMelding = registerPlugin('WikiPoiMelding')

export function fotoMeldingMogelijk() {
  try {
    return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('WikiPoiMelding')
  } catch {
    return false
  }
}

function userAgent() {
  return (typeof globalThis !== 'undefined' && globalThis.WIKIPOI_API_USER_AGENT) || ''
}

export function fotosVooraf(fotos, { wissen = true } = {}) {
  return WikiPoiMelding.fotosVooraf({ fotos, wissen, userAgent: userAgent() })
}

export function fotosWissen() {
  return WikiPoiMelding.fotosWissen()
}

export function fotoBewaar(id, data) {
  return WikiPoiMelding.fotoBewaar({ id: String(id), data })
}

export function toonNative(opties) {
  return WikiPoiMelding.toon({ ...opties, userAgent: userAgent() })
}

function luister(naam, fn) {
  let handvat = null
  let gestopt = false
  WikiPoiMelding.addListener(naam, fn)
    .then((h) => {
      handvat = h
      if (gestopt) h.remove()
    })
    .catch(() => {})
  return () => {
    gestopt = true
    if (handvat) handvat.remove()
  }
}

export function luisterFotos(fn) {
  if (!fotoMeldingMogelijk()) return () => {}
  return luister('fotos', (e) => fn(e || {}))
}

export function luisterTikNative(fn) {
  if (!fotoMeldingMogelijk()) return () => {}
  return luister('tik', (e) => {
    if (e && e.poiId !== undefined && e.poiId !== null) fn(String(e.poiId))
  })
}
