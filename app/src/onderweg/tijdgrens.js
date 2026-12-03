/**
 * tijdgrens.js
 *
 * Wachttijden die ook verlopen als Android de klokjes van WikiPoi bevriest
 * (0.30.0-beta, A2b/A3). Proefrit Almen 3 dec: met een andere app op de
 * voorgrond kwamen de posities van de achtergrond-GPS wel binnen, maar
 * setTimeout/setInterval liepen 5 minuten niet (hartslag stil).
 *
 * na(ms, fn) zet een gewone setTimeout én onthoudt het tijdstip. tik() (bij
 * elke binnenkomende positie aangeroepen) voert alles uit wat over tijd is.
 * Wat het eerst komt, wint; fn wordt nooit twee keer uitgevoerd.
 *
 * Puur: netwerkloos te testen (test-tijdgrens.js).
 */

/**
 * @param {{ nu?: () => number, zetTimer?: Function, wisTimer?: Function }} opties
 *   alleen voor de tests; standaard Date.now, setTimeout en clearTimeout.
 */
export function maakTijdgrenzen({
  nu = () => Date.now(),
  zetTimer = (fn, ms) => setTimeout(fn, ms),
  wisTimer = (id) => clearTimeout(id),
} = {}) {
  const open = new Set()

  function uitvoeren(item) {
    if (!open.has(item)) return
    open.delete(item)
    if (item.timer !== null) wisTimer(item.timer)
    item.timer = null
    item.fn()
  }

  return {
    /** fn na ms milliseconden (timer of tik(), wat het eerst komt). Geeft annuleer() terug. */
    na(ms, fn) {
      const item = { tot: nu() + Math.max(0, ms), fn, timer: null }
      open.add(item)
      item.timer = zetTimer(() => uitvoeren(item), Math.max(0, ms))
      return () => {
        if (!open.has(item)) return
        open.delete(item)
        if (item.timer !== null) wisTimer(item.timer)
        item.timer = null
      }
    },
    /** Alles uitvoeren wat over tijd is (vroegste eerst). Geeft het aantal terug. */
    tik() {
      const t = nu()
      const verlopen = Array.from(open)
        .filter((item) => item.tot <= t)
        .sort((a, b) => a.tot - b.tot)
      verlopen.forEach(uitvoeren)
      return verlopen.length
    },
    /** Aantal wachttijden dat nog loopt. */
    aantal() {
      return open.size
    },
  }
}
