/**
 * platform.js
 *
 * Draait WikiPoi als app (Android, Capacitor) of als webversie in de browser
 * (0.24.4, W3a: wikipoi.europoi.nl)? De webversie verbergt de
 * updatecontrole (die zoekt een nieuwe APK), slaat het logboek op als
 * bestand en houdt het scherm aan tijdens een rit (Wake Lock).
 */
import { Capacitor } from '@capacitor/core'

/** true in de browser, false in de Android-app. */
export const isWeb = !Capacitor.isNativePlatform()

/** ' · web' achter het versienummer in de browser, anders ''. */
export const webAchtervoegsel = isWeb ? ' · web' : ''
