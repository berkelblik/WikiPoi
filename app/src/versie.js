/**
 * versie.js
 *
 * Het woord "bèta" volgt de versie (0.39.0-beta, BE1a): bij 0.39.0-beta toont de app "versie 0.39.0 · bèta",
 * bij 1.0.0 gewoon "versie 1.0.0". Alleen voor de kop en Over; logboek, updatecontrole, User-Agent en
 * Instellingen gebruiken het volledige nummer. Puur, getest in test-versie.js.
 */

/** Is dit een voorlopige versie (0.39.0-beta, 1.0.0-beta.2)? */
export function isBeta(versie) {
  return /-beta(\.|$)/i.test(String(versie || ''))
}

/** Nummer zonder "-beta"; dat woord staat er vertaald achter (betaAchtervoegsel). */
export function toonVersie(versie) {
  return String(versie || '').replace(/-beta$/i, '')
}

/** ' · bèta' bij een bèta, anders ''. woord = t('alg.beta'). */
export function betaAchtervoegsel(versie, woord) {
  return isBeta(versie) ? ` · ${woord}` : ''
}
