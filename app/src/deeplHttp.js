/**
 * deeplHttp.js
 *
 * Netwerk voor DeepL (0.24.6): DeepL staat geen verzoeken uit een browser
 * toe (CORS), dus in de app gaan ze via CapacitorHttp (de Android-kant),
 * alleen voor DeepL — niet de globale fetch-patch. In de webversie werkt
 * DeepL niet (V4a); deeplBeschikbaar is daar false.
 * Los van deepl.js gehouden, zodat dat zonder Capacitor in Node te testen is.
 */
import { CapacitorHttp } from '@capacitor/core'
import { isWeb } from './platform.js'
import { deeplActief, leesDeepl } from './deepl.js'

export const deeplBeschikbaar = !isWeb

/** http({ url, method, headers, body }) → { status, data } voor deepl.js. */
export async function deeplHttp({ url, method, headers, body }) {
  const r = await CapacitorHttp.request({
    url,
    method,
    headers,
    data: body,
    connectTimeout: 15000,
    readTimeout: 30000,
  })
  return { status: r.status, data: r.data }
}

/** Bewaarde sleutel als er vertaald mag worden (app + geldig), anders null. */
export function actieveDeeplSleutel() {
  if (!deeplBeschikbaar) return null
  const d = leesDeepl()
  return deeplActief(d) ? d.sleutel : null
}
