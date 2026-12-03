/**
 * accu.js
 *
 * Accupercentage in het logboek (0.30.2-beta, Z1a). Doel: meten hoeveel een
 * rit kost, met het eco-scherm en met Achtergrond-GPS (scherm uit).
 *
 * maakAccuMeter({ meet, noteer, nu }):
 * - start(): meting bij het begin van de rit (regel "accu: 92% (laadt niet)");
 * - tik(): bij elke binnenkomende positie; meet hoogstens eens per
 *   ACCU_MEET_MS en schrijft hoogstens eens per ACCU_LOG_MS een regel. Geen
 *   timers: met het scherm uit bevriest Android die (zie CLAUDE.md
 *   "Achtergrond");
 * - stop(): samenvatting van de laatste meting, bijv.
 *   "accu: 92% → 71% in 1 u 35 min (−21 procentpunt, ±13% per uur)".
 * meet() geeft (een belofte met) { batteryLevel: 0–1, isCharging } zoals
 * Device.getBatteryInfo() van @capacitor/device; noteer(soort, tekst) is
 * logboek.noteer.
 *
 * Puur, zonder Capacitor: netwerkloos getest in test-accu.js.
 */

export const ACCU_MEET_MS = 60000
export const ACCU_LOG_MS = 10 * 60000
// Korter dan dit: geen verbruik per uur noemen (te onnauwkeurig).
const PER_UUR_VANAF_MS = 15 * 60000

/** { niveau: 0–100, laden: true/false/null, tijd } of null bij een onbekende waarde. */
export function leesAccu(info, tijd) {
  const n = info ? Number(info.batteryLevel) : NaN
  if (!Number.isFinite(n) || n < 0 || n > 1) return null
  const laden = info && typeof info.isCharging === 'boolean' ? info.isCharging : null
  return { niveau: Math.round(n * 100), laden, tijd }
}

/** "87% (laadt niet)", "87% (laadt)" of "87%". */
export function accuRegel(m) {
  if (!m) return 'onbekend'
  const laden = m.laden === true ? ' (laadt)' : m.laden === false ? ' (laadt niet)' : ''
  return `${m.niveau}%${laden}`
}

function duurTekst(ms) {
  const min = Math.max(0, Math.round(ms / 60000))
  if (min < 60) return `${min} min`
  return `${Math.floor(min / 60)} u ${min % 60} min`
}

/** Samenvatting van begin tot einde; geladen = tussendoor aan de lader geweest. */
export function accuSamenvatting(eerste, laatste, geladen = false) {
  if (!eerste || !laatste) return 'onbekend'
  const verschil = laatste.niveau - eerste.niveau
  const duur = laatste.tijd - eerste.tijd
  const teken = verschil < 0 ? '−' : verschil > 0 ? '+' : ''
  const delen = [`${teken}${Math.abs(verschil)} procentpunt`]
  if (duur >= PER_UUR_VANAF_MS && verschil < 0) {
    const perUur = Math.round((-verschil / duur) * 3600000)
    delen.push(`±${perUur}% per uur`)
  }
  if (geladen) delen.push('telefoon heeft tussendoor geladen')
  return `${eerste.niveau}% → ${laatste.niveau}% in ${duurTekst(duur)} (${delen.join(', ')})`
}

export function maakAccuMeter({ meet, noteer, nu = () => Date.now() }) {
  let actief = false
  let generatie = 0
  let bezig = false
  let gevraagd = -Infinity
  let gemeld = -Infinity
  let eerste = null
  let laatste = null
  let geladen = false

  function vraag(isStart) {
    const gen = generatie
    bezig = true
    gevraagd = nu()
    let belofte
    try {
      belofte = Promise.resolve(meet())
    } catch (err) {
      belofte = Promise.reject(err)
    }
    return belofte
      .then((info) => {
        if (gen !== generatie) return
        const m = leesAccu(info, nu())
        if (!m) {
          if (isStart) noteer('accu', 'onbekend (geen waarde)')
          return
        }
        if (!eerste) eerste = m
        if (m.laden) geladen = true
        laatste = m
        if (isStart || m.tijd - gemeld >= ACCU_LOG_MS) {
          gemeld = m.tijd
          noteer('accu', accuRegel(m))
        }
      })
      .catch((err) => {
        if (gen === generatie && isStart) {
          noteer('accu', 'onbekend (' + (err && err.message ? err.message : String(err)) + ')')
        }
      })
      .then(() => {
        if (gen === generatie) bezig = false
      })
  }

  return {
    start() {
      generatie += 1
      actief = true
      bezig = false
      gevraagd = -Infinity
      gemeld = -Infinity
      eerste = null
      laatste = null
      geladen = false
      return vraag(true)
    },
    tik() {
      if (!actief || bezig || nu() - gevraagd < ACCU_MEET_MS) return null
      return vraag(false)
    },
    stop() {
      if (!actief) return
      actief = false
      generatie += 1
      if (eerste && laatste) noteer('accu', 'rit: ' + accuSamenvatting(eerste, laatste, geladen))
    },
  }
}
