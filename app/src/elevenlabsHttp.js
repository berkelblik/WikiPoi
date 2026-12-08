/**
 * elevenlabsHttp.js
 *
 * Netwerk voor ElevenLabs (0.33.0-beta, E7a): net als DeepL via CapacitorHttp
 * (de Android-kant, geen CORS), alleen in de app; in de webversie is
 * elevenBeschikbaar false. Los van elevenlabs.js gehouden, zodat dat zonder
 * Capacitor in Node te testen is.
 */
import { CapacitorHttp } from '@capacitor/core'
import { isWeb } from './platform.js'
import { elevenActief, leesEleven } from './elevenlabs.js'

export const elevenBeschikbaar = !isWeb

// Base64 → tekst (voor een foutmelding die als "blob" binnenkwam).
function base64NaarTekst(b) {
  try {
    return atob(String(b || ''))
  } catch {
    return ''
  }
}

/**
 * http({ url, method, headers, body, binair }) → { status, data } voor elevenlabs.js.
 * binair: het antwoord (mp3) komt als base64 in data; een foutantwoord wordt
 * dan weer tekst (JSON), zodat de soort fout te lezen is.
 */
export async function elevenHttp({ url, method, headers, body, binair = false }) {
  const r = await CapacitorHttp.request({
    url,
    method,
    headers,
    data: body,
    responseType: binair ? 'blob' : 'json',
    connectTimeout: 15000,
    readTimeout: 60000,
  })
  if (binair && r.status !== 200 && typeof r.data === 'string') {
    return { status: r.status, data: base64NaarTekst(r.data) }
  }
  return { status: r.status, data: r.data }
}

/** Bewaarde instellingen als ElevenLabs gebruikt mag worden (app + geldig + aan), anders null. */
export function actieveEleven() {
  if (!elevenBeschikbaar) return null
  const e = leesEleven()
  return elevenActief(e) ? e : null
}
