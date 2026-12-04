/**
 * meldingen.js
 *
 * Android-meldingen per POI (0.30.1-beta, N1a/N2a), via
 * @capacitor/local-notifications. Alleen in de Android-app; op het web doet
 * alles niets (meldingenMogelijk() = false).
 *
 * - Eigen meldingskanaal KANAAL ("POI in de buurt"), sinds 0.30.3-beta (M5a)
 *   belangrijkheid normaal (3): wel geluid, statusbalk en vergrendelscherm,
 *   maar geen pop-up over een andere app (afleiding onderweg). Het oude
 *   kanaal OUD_KANAAL (belangrijkheid hoog) wordt verwijderd. Met de fietsbel
 *   uit res/raw/fietsbel.mp3 als geluid (N1a). Het geluid volgt het
 *   meldingsvolume van de telefoon (N1c). Instellingen van een kanaal liggen
 *   vast zodra het bestaat: wie later iets verandert, geeft het kanaal een
 *   nieuw id.
 * - Bijwerken met hetzelfde id klinkt niet opnieuw (de plugin zet
 *   setOnlyAlertOnce).
 * - Een tik op de melding opent WikiPoi; luisterTik() geeft het poiId door
 *   (N2c: eco-scherm voor die POI).
 *
 * Welke POI wanneer een melding krijgt, staat in poiMelding.js (puur).
 */
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { t } from '../vertaal.js'

export const KANAAL = 'wikipoi-poi-2'
const OUD_KANAAL = 'wikipoi-poi-1'
const GELUID = 'fietsbel.mp3'
const ICOON = 'ic_melding_route'

let kanaalKlaar = null

export function meldingenMogelijk() {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android'
}

/** Kanaal aanmaken (één keer per start van de app; daarna bestaat het al). */
export function maakKanaal() {
  if (!meldingenMogelijk()) return Promise.resolve()
  if (!kanaalKlaar) {
    // Oud kanaal (0.30.1/0.30.2, met pop-up) weg; mislukken is niet erg.
    LocalNotifications.deleteChannel({ id: OUD_KANAAL }).catch(() => {})
    kanaalKlaar = LocalNotifications.createChannel({
      id: KANAAL,
      name: t('melding.kanaal'),
      description: t('melding.kanaalUitleg'),
      importance: 3,
      visibility: 1,
      sound: GELUID,
      vibration: true,
    }).catch((err) => {
      kanaalKlaar = null
      throw err
    })
  }
  return kanaalKlaar
}

/**
 * Melding tonen of bijwerken.
 * - id: vast nummer per POI (poiMelding.meldingId)
 * - inhoud: { titel, tekst, lang } (poiMelding.meldingInhoud)
 * - poiId: komt terug bij een tik
 */
export async function toonMelding(id, inhoud, poiId) {
  if (!meldingenMogelijk()) return
  await maakKanaal()
  await LocalNotifications.schedule({
    notifications: [
      {
        id,
        title: inhoud.titel,
        body: inhoud.tekst || inhoud.lang || '',
        largeBody: inhoud.lang ? (inhoud.tekst ? inhoud.tekst + '\n' + inhoud.lang : inhoud.lang) : undefined,
        channelId: KANAAL,
        sound: GELUID,
        smallIcon: ICOON,
        // M5a: geen pop-up, ook niet op Android 7 (daar telt de prioriteit i.p.v. het kanaal).
        foreground: false,
        autoCancel: true,
        // M1a (0.30.3-beta): meteen tonen, geen exacte wekker. Anders opent de plugin op Android 14+
        // eerst het scherm "Wekkers en herinneringen" en blijft de melding op de achtergrond hangen
        // tot WikiPoi weer zichtbaar is (proefrit Almen 4 dec: "geen antwoord binnen 2 s").
        isExactNotification: false,
        extra: { poiId: String(poiId) },
      },
    ],
  })
}

/**
 * Melding bijwerken, maar alleen als hij er nog staat: een weggeveegde
 * melding (of na een tik) komt niet terug, want een nieuwe melding zou
 * opnieuw bellen. Geeft true (bijgewerkt) of false (staat er niet meer).
 */
export async function werkMeldingBij(id, inhoud, poiId) {
  if (!meldingenMogelijk()) return false
  const r = await LocalNotifications.getDeliveredNotifications()
  const staat = (r && r.notifications ? r.notifications : []).some((n) => Number(n.id) === id)
  if (!staat) return false
  await toonMelding(id, inhoud, poiId)
  return true
}

/** Meldingen weghalen (ids: nummers). */
export async function haalWeg(ids) {
  if (!meldingenMogelijk() || !ids || ids.length === 0) return
  await LocalNotifications.cancel({ notifications: ids.map((id) => ({ id })) })
}

/**
 * Tik op een melding: fn(poiId). Geeft een functie terug die het luisteren
 * stopt.
 */
export function luisterTik(fn) {
  if (!meldingenMogelijk()) return () => {}
  let handvat = null
  let gestopt = false
  LocalNotifications.addListener('localNotificationActionPerformed', (actie) => {
    const extra = actie && actie.notification ? actie.notification.extra : null
    if (extra && extra.poiId !== undefined) fn(String(extra.poiId))
  })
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
