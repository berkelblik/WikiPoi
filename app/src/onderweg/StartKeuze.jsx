/**
 * StartKeuze.jsx (0.31.0-beta, R1b/R2a/R5b)
 *
 * Venster na een tik op "Route starten" (of "Simulatie starten"): "Hoe wil je
 * onderweg kijken?" met drie knoppen: Kaart en lijst (scherm blijft aan),
 * Eco-scherm (zwart, wijzer en foto; 3× tikken = terug) en Terug (niets
 * gestart). Bovenaan één zin uitleg:
 * - uitleg 'achtergrond' (echte rit in de Android-app): scherm uit of een
 *   andere app mag ook, WikiPoi blijft vertellen met fietsbel en melding;
 * - uitleg 'simulatie' of 'scherm' (webversie): houd het scherm aan.
 * Geen "onthoud mijn keuze" (R5b). Opmaak van het keuzevenster (KeuzeVenster.css).
 */
import { createPortal } from 'react-dom'
import { t } from '../vertaal.js'
import './KeuzeVenster.css'

function StartKeuze({ uitleg = 'achtergrond', onKaart, onEco, onTerug }) {
  const stop = (fn) => (e) => {
    e.stopPropagation()
    fn()
  }
  return createPortal(
    <div
      className="keuze-venster"
      role="dialog"
      aria-label={t('start.titel')}
      onClick={(e) => e.stopPropagation()}
    >
      <p className="keuze-titel">{t('start.titel')}</p>
      <p className="keuze-hint">{t(`start.uitleg.${uitleg}`)}</p>
      <div className="keuze-knoppen">
        <button type="button" className="keuze-poi keuze-poi-standaard" onClick={stop(onKaart)}>
          {t('start.kaart')}
          <span className="keuze-sub">{t('start.kaartUitleg')}</span>
        </button>
        <button type="button" className="keuze-poi" onClick={stop(onEco)}>
          {t('start.eco')}
          <span className="keuze-sub">{t('start.ecoUitleg')}</span>
        </button>
      </div>
      <button type="button" className="keuze-later" onClick={stop(onTerug)}>
        {t('start.terug')}
      </button>
    </div>,
    document.body
  )
}

export default StartKeuze
