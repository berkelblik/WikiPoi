/**
 * achtergrondAudio.js (0.30.7-beta, M9a + M4a)
 *
 * Pure keuzes voor het eigen Android-onderdeel WikiPoiAudio (zie
 * nativeAudio.js en android/…/WikiPoiAudioPlugin.java), in Node te testen
 * (test-achtergrondAudio.js).
 *
 * - kiesAfspelen: speelt een mp3 via Android (MediaPlayer) of zoals vroeger
 *   via HTML-audio in de WebView? Alleen via Android als dat nodig is
 *   (achtergrond-GPS en WikiPoi niet zichtbaar), het onderdeel er is en de
 *   bron voor Android bereikbaar is: een internetlink of een bewaard bestand
 *   (http://localhost/_capacitor_file_/…). Een blob:-adres (bestand net
 *   gekozen, nog niet bewaard) kent alleen de WebView.
 * - maakFocus: andere apps (muziek) zachter zetten zolang WikiPoi voorleest
 *   of afspeelt (audio focus), met regels voor het logboek.
 */

// Adres van een bewaard bestand (Capacitor.convertFileSrc). Capacitor 8 geeft
// standaard https://localhost/_capacitor_file_/…, oudere instellingen http://.
const BESTAND = /^https?:\/\/localhost(:\d+)?\/_capacitor_file_(\/.*)$/i

/**
 * Pad op de telefoon bij een bewaard bestand (0.33.3-beta, A2a), anders null.
 * Bijv. https://localhost/_capacitor_file_/data/user/0/…/a%20b.mp3 →
 * /data/user/0/…/a b.mp3. Het Android-onderdeel krijgt dit pad mee, zodat het
 * het bestand niet als internetadres probeert te openen (proefrit 9 dec:
 * "begon niet binnen 7 s").
 */
export function androidPad(src) {
  const m = BESTAND.exec(String(src || ''))
  if (!m) return null
  const zonderVraag = m[2].split(/[?#]/)[0]
  try {
    return decodeURIComponent(zonderVraag)
  } catch {
    return zonderVraag
  }
}

/** Kan Android deze bron zelf afspelen? */
export function androidBron(src) {
  const s = String(src || '')
  if (androidPad(s)) return true
  if (/^https?:\/\/localhost(:\d+)?\//.test(s)) return false
  return /^https?:\/\//i.test(s)
}

/**
 * @param {{src: string, achtergrond: boolean, androidMogelijk: boolean}} k
 * @returns {'android'|'html'}
 */
export function kiesAfspelen({ src, achtergrond, androidMogelijk }) {
  return achtergrond && androidMogelijk && androidBron(src) ? 'android' : 'html'
}

/**
 * Muziek van andere apps zachter zetten (M4a).
 * - aan(): belofte met { gekregen: boolean } (Android: requestAudioFocus);
 * - uit(): belofte (abandonAudioFocus);
 * - noteer(soort, tekst): logboek;
 * - wacht(ms): belofte die na ms klaar is (tijdgrens, ook met bevroren klokjes).
 * begin() zet zachter (één keer, ook bij herhaald aanroepen); klaar() zet
 * weer normaal. Een fout of geen antwoord binnen ANTWOORD_MS hindert het
 * voorlezen nooit.
 */
export const FOCUS_ANTWOORD_MS = 2000

export function maakFocus({ aan, uit, noteer = () => {}, wacht }) {
  let actief = false
  let gekregen = false
  const foutTekst = (err) => (err && err.message ? err.message : String(err))

  return {
    actief: () => actief,
    async begin() {
      if (actief) return
      actief = true
      gekregen = false
      try {
        const r = await Promise.race([Promise.resolve(aan()), wacht(FOCUS_ANTWOORD_MS).then(() => 'tijd')])
        if (r === 'tijd') {
          noteer('muziek', 'zachter: geen antwoord binnen ' + FOCUS_ANTWOORD_MS / 1000 + ' s')
        } else if (r && r.gekregen) {
          gekregen = true
          noteer('muziek', 'zachter')
        } else {
          noteer('muziek', 'zachter geweigerd')
        }
      } catch (err) {
        noteer('muziek', 'zachter mislukt: ' + foutTekst(err))
      }
    },
    async klaar() {
      if (!actief) return
      actief = false
      const wasGekregen = gekregen
      gekregen = false
      try {
        await uit()
        if (wasGekregen) noteer('muziek', 'weer normaal')
      } catch (err) {
        noteer('muziek', 'weer normaal mislukt: ' + foutTekst(err))
      }
    },
  }
}
