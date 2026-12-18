/**
 * elevenOpslag.js
 *
 * Bewaarde ElevenLabs-stemmen (0.33.0-beta, E4a): in de eigen gegevensmap van
 * de app (Capacitor Filesystem, Directory.Data):
 * - wikipoi/eleven/<sleutel>.mp3 (sleutel = stemSleutel uit elevenlabs.js);
 * - wikipoi/eleven.json: { <sleutel>: { bytes, d } }.
 * Bewust buiten wikipoi/audio/: die map wordt gewist bij een nieuwe import van
 * eigen POI's (audioOpslag.wisAlles), de stemmen moeten blijven.
 *
 * Na laden, maken of wissen worden de afspeeladressen doorgegeven aan
 * elevenlabs.js (zetStemUrls) en krijgen luisteraars een seintje.
 */
import { Capacitor } from '@capacitor/core'
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { stemUrls, zetStemUrls } from '../elevenlabs.js'

const MAP = 'wikipoi/eleven'
const INDEX = 'wikipoi/eleven.json'
const DIR = Directory.Data

const luisteraars = new Set()
let stand = { aantal: 0, bytes: 0, sleutels: new Set() }

/** Luisteren naar wijzigingen; geeft een functie om te stoppen. */
export function luister(fn) {
  luisteraars.add(fn)
  return () => luisteraars.delete(fn)
}

/** Laatst bekende stand: { aantal, bytes, sleutels: Set }. */
export function huidigeStand() {
  return stand
}

function meld() {
  luisteraars.forEach((fn) => {
    try {
      fn(stand)
    } catch {
      // Een luisteraar mag de rest niet storen.
    }
  })
}

async function leesIndex() {
  try {
    const r = await Filesystem.readFile({ path: INDEX, directory: DIR, encoding: Encoding.UTF8 })
    const i = JSON.parse(String(r.data))
    return i && typeof i === 'object' ? i : {}
  } catch {
    return {}
  }
}

async function schrijfIndex(index) {
  await Filesystem.writeFile({
    path: INDEX,
    directory: DIR,
    data: JSON.stringify(index),
    encoding: Encoding.UTF8,
    recursive: true,
  })
}

function pad(sleutel) {
  return `${MAP}/${sleutel}.mp3`
}

async function zetStand(index, urls) {
  const sleutels = Object.keys(urls)
  stand = {
    aantal: sleutels.length,
    bytes: sleutels.reduce((s, k) => s + (Number(index[k] && index[k].bytes) || 0), 0),
    sleutels: new Set(sleutels),
  }
  zetStemUrls(urls)
  meld()
}

/** Alle bewaarde stemmen laden (bij de start van de app en na wissen). */
export async function laadStemmen() {
  if (!Capacitor.isNativePlatform()) return stand
  const index = await leesIndex()
  const urls = {}
  for (const sleutel of Object.keys(index)) {
    try {
      const { uri } = await Filesystem.getUri({ path: pad(sleutel), directory: DIR })
      await Filesystem.stat({ path: pad(sleutel), directory: DIR })
      urls[sleutel] = Capacitor.convertFileSrc(uri)
    } catch {
      // Bestand weg: overslaan.
    }
  }
  await zetStand(index, urls)
  return stand
}

/** Eén stem (mp3 als base64) bewaren. */
export async function bewaarStem(sleutel, base64) {
  await Filesystem.writeFile({ path: pad(sleutel), directory: DIR, data: base64, recursive: true })
  const index = await leesIndex()
  index[sleutel] = { bytes: Math.floor((String(base64).length * 3) / 4), d: Date.now() }
  await schrijfIndex(index)
  const { uri } = await Filesystem.getUri({ path: pad(sleutel), directory: DIR })
  // Bestaande adressen blijven geldig; alleen de nieuwe erbij.
  const urls = { ...stemUrls(), [sleutel]: Capacitor.convertFileSrc(uri) }
  await zetStand(index, urls)
}

/** Alle bewaarde stemmen wissen ("Bewaarde stemmen wissen"). */
export async function wisStemmen() {
  try {
    await Filesystem.rmdir({ path: MAP, directory: DIR, recursive: true })
  } catch {
    // Bestond niet.
  }
  try {
    await Filesystem.deleteFile({ path: INDEX, directory: DIR })
  } catch {
    // Bestond niet.
  }
  await zetStand({}, {})
}

const EXPORT_MAP = 'eleven-export'

/**
 * Stemmen kopiëren naar de cache, met de naam voor "Bulk audio" in EuroPoi
 * (0.35.0-beta, X6a), zodat ze samen met de CSV gedeeld kunnen worden.
 * Een eerdere export in de cache wordt eerst gewist.
 *
 * @param {Array<{sleutel:string, naam:string}>} lijst
 * @returns {Promise<{uris:string[], mislukt:number}>}
 */
export async function kopieerVoorExport(lijst) {
  try {
    await Filesystem.rmdir({ path: EXPORT_MAP, directory: Directory.Cache, recursive: true })
  } catch {
    // Bestond niet.
  }
  // Kopiëren maakt de map niet zelf aan.
  await Filesystem.mkdir({ path: EXPORT_MAP, directory: Directory.Cache, recursive: true })
  const uris = []
  let mislukt = 0
  for (const { sleutel, naam } of lijst) {
    try {
      const { uri } = await Filesystem.copy({
        from: pad(sleutel),
        directory: DIR,
        to: `${EXPORT_MAP}/${naam}`,
        toDirectory: Directory.Cache,
      })
      uris.push(uri)
    } catch {
      mislukt += 1
    }
  }
  return { uris, mislukt }
}
