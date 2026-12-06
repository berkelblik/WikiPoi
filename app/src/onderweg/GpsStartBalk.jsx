/**
 * GpsStartBalk.jsx
 *
 * Opvallende balk bovenaan het scherm na "Route starten" (0.31.1-beta G3a/K1a/K4a; 0.31.2-beta V1a–V5a:
 * het venster "Hoe wil je onderweg kijken?" is vervallen, deze balk neemt zijn uitleg over):
 * - geel 'starten': "GPS wordt gestart — even het scherm aan laten." (geen knoppen; echte rit in de app);
 * - groen 'klaar' / 'opnieuw' (na een herstart, G1a): "Klaar: je kunt het scherm nu uitzetten of een andere
 *   app openen." + knop Eco-scherm + ×; verdwijnt ook vanzelf zodra het scherm uitgaat;
 * - geel 'simulatie' / 'web': "Houd het scherm aan …" + knop Eco-scherm + × (V4a).
 * Via een portal boven de app én het eco-scherm (z-index 2050), onder het keuzevenster (2100).
 * onEco is null als het eco-scherm al open is (dan geen knop).
 */
import { createPortal } from 'react-dom'
import { t } from '../vertaal.js'
import './GpsStartBalk.css'

const STANDEN = {
  starten: { tekst: 'gps.starten', teken: '⏳ ', groen: false, knoppen: false },
  klaar: { tekst: 'gps.klaar', teken: '✓ ', groen: true, knoppen: true },
  opnieuw: { tekst: 'gps.opnieuw', teken: '✓ ', groen: true, knoppen: true },
  simulatie: { tekst: 'gps.simulatie', teken: '', groen: false, knoppen: true },
  web: { tekst: 'gps.web', teken: '', groen: false, knoppen: true },
}

function GpsStartBalk({ stand, onSluiten, onEco }) {
  const s = STANDEN[stand]
  if (!s) return null
  return createPortal(
    <div className={s.groen ? 'gps-balk gps-balk-klaar' : 'gps-balk'} role="status" aria-live="polite">
      <div className="gps-balk-rij">
        <span className="gps-balk-tekst">
          {s.teken}
          {t(s.tekst)}
        </span>
        {s.knoppen && onSluiten && (
          <button type="button" className="gps-balk-sluit" aria-label={t('alg.sluiten')} onClick={onSluiten}>
            ×
          </button>
        )}
      </div>
      {s.knoppen && onEco && (
        <button type="button" className="gps-balk-eco" onClick={onEco}>
          {t('onderweg.ecoScherm')}
        </button>
      )}
    </div>,
    document.body
  )
}

export default GpsStartBalk
