/**
 * GpsStartBalk.jsx
 *
 * Opvallende balk bovenaan het scherm bij het starten van de achtergrond-GPS (0.31.1-beta, G3a/K1a/K4a):
 * - geel: "GPS wordt gestart — even het scherm aan laten." (stand 'starten');
 * - groen: "Klaar: je kunt het scherm nu uitzetten." ('klaar') of na een herstart (G1a) "GPS opnieuw
 *   gestart — je kunt het scherm nu uitzetten." ('opnieuw'); weg met ×, of vanzelf zodra het scherm uitgaat.
 * Via een portal boven de app én het eco-scherm (z-index 2050), onder het keuzevenster (2100).
 */
import { createPortal } from 'react-dom'
import { t } from '../vertaal.js'
import './GpsStartBalk.css'

const TEKST = { starten: 'gps.starten', klaar: 'gps.klaar', opnieuw: 'gps.opnieuw' }

function GpsStartBalk({ stand, onSluiten }) {
  if (!TEKST[stand]) return null
  const klaar = stand !== 'starten'
  return createPortal(
    <div className={klaar ? 'gps-balk gps-balk-klaar' : 'gps-balk'} role="status" aria-live="polite">
      <span className="gps-balk-tekst">
        {klaar ? '✓ ' : '⏳ '}
        {t(TEKST[stand])}
      </span>
      {klaar && onSluiten && (
        <button type="button" className="gps-balk-sluit" aria-label={t('alg.sluiten')} onClick={onSluiten}>
          ×
        </button>
      )}
    </div>,
    document.body
  )
}

export default GpsStartBalk
