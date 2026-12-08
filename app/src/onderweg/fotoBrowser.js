/**
 * fotoBrowser.js (0.32.2-beta, F7a)
 *
 * Foto's voor de melding ophalen via het browsergedeelte van de app (de WebView) in plaats van via het
 * Android-onderdeel. Aanleiding: proefrit 8 dec, "foto's vooraf: 0 van 2 … Unable to resolve host
 * thumb.wikimedia.org", terwijl het scherm aan stond en het eco-scherm dezelfde foto wél liet zien.
 *
 * - fotoAlsJpeg(url): laadt de foto (crossOrigin), verkleint hem tot ± 640 px en geeft JPEG in base64.
 *   Lukt een Special:FilePath-adres van Commons niet (bijv. geen CORS bij de doorverwijzing), dan eerst
 *   het directe adres via de Commons-API (origin=*) opvragen en dat laden.
 * - fotosViaBrowser(fotos, bewaar, opties): alle foto's [{ id, url }], een paar tegelijk; elke gelukte
 *   foto gaat naar bewaar(id, base64) (WikiPoiMelding.fotoBewaar). Antwoord { gelukt, mislukt, fout }.
 *
 * Niet in Node te testen (Image, canvas); de rekenregels staan in meldingFoto.js.
 */
import { schaalMaat, filePathBestand, thumbApiUrl, thumbUitApi, fotoHost } from './meldingFoto.js'

const WACHT_MS = 15000

function laadPlaatje(url) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    const t = setTimeout(() => {
      img.onload = null
      img.onerror = null
      img.src = ''
      reject(new Error('te traag (' + fotoHost(url) + ')'))
    }, WACHT_MS)
    img.onload = () => {
      clearTimeout(t)
      resolve(img)
    }
    img.onerror = () => {
      clearTimeout(t)
      reject(new Error('laden mislukt (' + fotoHost(url) + ')'))
    }
    img.src = url
  })
}

function naarJpeg(img) {
  const { b, h } = schaalMaat(img.naturalWidth, img.naturalHeight)
  const canvas = document.createElement('canvas')
  canvas.width = b
  canvas.height = h
  canvas.getContext('2d').drawImage(img, 0, 0, b, h)
  // Gooit een SecurityError als de foto zonder CORS binnenkwam.
  const data = canvas.toDataURL('image/jpeg', 0.85)
  if (!data.startsWith('data:image/jpeg')) throw new Error('geen jpeg')
  return data.slice(data.indexOf(',') + 1)
}

async function adresViaApi(bestand) {
  const headers = {}
  const aua = typeof globalThis !== 'undefined' ? globalThis.WIKIPOI_API_USER_AGENT : null
  if (aua) headers['Api-User-Agent'] = String(aua)
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const t = controller ? setTimeout(() => controller.abort(), WACHT_MS) : null
  try {
    const res = await fetch(thumbApiUrl(bestand), {
      headers,
      signal: controller ? controller.signal : undefined,
    })
    if (!res.ok) throw new Error('Commons HTTP ' + res.status)
    const url = thumbUitApi(await res.json())
    if (!url) throw new Error('geen foto op Commons')
    return url
  } finally {
    if (t) clearTimeout(t)
  }
}

export async function fotoAlsJpeg(url) {
  try {
    return naarJpeg(await laadPlaatje(url))
  } catch (err) {
    const bestand = filePathBestand(url)
    if (!bestand) throw err
    return naarJpeg(await laadPlaatje(await adresViaApi(bestand)))
  }
}

function foutTekst(err) {
  return (err && (err.message || err.errorMessage)) || String(err)
}

export async function fotosViaBrowser(fotos, bewaar, { tegelijk = 3, gestopt = () => false } = {}) {
  const lijst = (fotos || []).slice()
  let gelukt = 0
  let mislukt = 0
  let fout = null
  async function werker() {
    while (lijst.length && !gestopt()) {
      const f = lijst.shift()
      try {
        const data = await fotoAlsJpeg(f.url)
        if (gestopt()) return
        await bewaar(f.id, data)
        gelukt++
      } catch (err) {
        mislukt++
        if (!fout) fout = foutTekst(err)
      }
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(tegelijk, lijst.length)) }, werker))
  return { gelukt, mislukt, fout }
}
