/**
 * trigger.js
 *
 * Afstand en straal voor de automatische trigger in stap 8 "Onderweg"
 * (0.19.1). Puur, zodat het in Node te testen is (test-trigger.js).
 *
 * T1 Afstand: de kleinste van de afstand tot het triggerpunt op de route
 *    (snapPoint, het routepunt dat het dichtst bij de POI ligt) en de
 *    afstand tot de POI zelf. Een POI triggert zo bij het volgen van de
 *    route én als je er werkelijk langs komt terwijl de route ergens anders
 *    loopt (testrit 17-10: Cammock op 5 m gepasseerd, getriggerd op 879 m).
 *
 * Straal per POI: eigen POI's met een radius > 0 in de CSV gebruiken die
 *    straal; radius 0 (of leeg) = de straal van de vervoerwijze (zoals in
 *    EuroPoi).
 *
 * Alleen bij de POI zelf (0.19.5): een eigen POI buiten de corridor triggert
 *    niet bij het routepunt, alleen als je er werkelijk langs komt (zoals in
 *    EuroPoi). Zelf aangevinkt bij stap 5 (0.19.4) of binnen de corridor:
 *    ook bij het routepunt (testrit 19-10: Cammock en Twentekanaal, 860–910 m
 *    van de route, kondigden zich aan bij het routepunt).
 *
 * Grote cirkel (0.23.1, keuzes R1 + S1): een zelf gekozen POI (aangevinkt
 *    bij "Niet opgenomen" of met "ook bij de route melden") krijgt één
 *    cirkel om de POI zelf, met straal = afstand tot de route + straal van
 *    de vervoerwijze. Die cirkel overlapt de route bij het dichtstbijzijnde
 *    punt, zodat de POI ook triggert als je tussen route en POI rijdt of
 *    iets van de route afwijkt (testrit 21-10). Er wordt dan alleen tot de
 *    POI gemeten; het triggerpunt op de route vervalt. Een grotere radius
 *    uit de CSV gaat voor.
 */
import { afstand } from './geo.js'

/** Straal in meters: radius van de POI als die > 0 is, anders die van de vervoerwijze. */
export function poiStraal(poi, vervoerStraal) {
  const r = poi && Number(poi.radius)
  return Number.isFinite(r) && r > 0 ? r : vervoerStraal
}

/**
 * Krijgt deze POI de grote cirkel om de POI (0.23.1)? Zelf gekozen, niet
 * "alleen bij de POI", en de afstand tot de route is bekend.
 */
export function groteCirkel(poi) {
  return Boolean(poi && poi.zelfGekozen && !poi.alleenBijPoi && Number.isFinite(poiTotRoute(poi)))
}

/**
 * Triggerstraal van een POI met de herkomst:
 *   { straal, soort }  soort = 'route' (grote cirkel, 0.23.1), 'csv'
 *   (radius uit de CSV) of 'vervoer' (straal van de vervoerwijze).
 */
export function triggerStraalVan(poi, vervoerStraal) {
  const basis = poiStraal(poi, vervoerStraal)
  if (groteCirkel(poi)) {
    const r = Math.round(poiTotRoute(poi) + vervoerStraal)
    if (r > basis) return { straal: r, soort: 'route' }
  }
  return { straal: basis, soort: basis !== vervoerStraal ? 'csv' : 'vervoer' }
}

/**
 * Triggert deze POI alleen bij de POI zelf? Eigen POI, niet zelf gekozen en
 * verder dan de corridor van de route.
 *
 * @param {object} poi - met eigen, zelfGekozen, distanceToRoute
 * @param {number} corridorMeters
 * @returns {boolean}
 */
export function alleenBijPoi(poi, corridorMeters) {
  return Boolean(
    poi &&
      poi.eigen &&
      !poi.zelfGekozen &&
      Number.isFinite(poi.distanceToRoute) &&
      poi.distanceToRoute > corridorMeters
  )
}

/**
 * Afstanden van positie tot een POI:
 *   { afstand, totPoi, totRoutepunt, via }
 * afstand = de kleinste; via = 'poi' of 'route' (welke het was);
 * totRoutepunt = null als de POI geen triggerpunt op de route heeft.
 */
export function triggerAfstand(positie, poi) {
  const totPoi = afstand(positie, poi)
  const sp = poi && poi.snapPoint
  const totRoutepunt = sp && Number.isFinite(sp.lat) && Number.isFinite(sp.lng) ? afstand(positie, sp) : null
  // Alleen bij de POI zelf (0.19.5) of grote cirkel om de POI (0.23.1):
  // routepunt wel noemen (logboek), niet gebruiken.
  if (poi && (poi.alleenBijPoi || groteCirkel(poi))) {
    return { afstand: totPoi, totPoi, totRoutepunt, via: 'poi' }
  }
  if (totRoutepunt === null || !Number.isFinite(totRoutepunt)) {
    return { afstand: totPoi, totPoi, totRoutepunt: null, via: 'poi' }
  }
  if (!Number.isFinite(totPoi) || totRoutepunt < totPoi) {
    return { afstand: totRoutepunt, totPoi, totRoutepunt, via: 'route' }
  }
  return { afstand: totPoi, totPoi, totRoutepunt, via: 'poi' }
}

/** Afstand POI–route in meters (distanceToRoute uit App.jsx, anders POI–triggerpunt), of null. */
export function poiTotRoute(poi) {
  if (!poi) return null
  if (Number.isFinite(poi.distanceToRoute)) return poi.distanceToRoute
  const sp = poi.snapPoint
  if (sp && Number.isFinite(sp.lat) && Number.isFinite(sp.lng)) return afstand(poi, sp)
  return null
}

/**
 * Aantal zelf gekozen POI's waarvan de cirkel die van een andere zelf
 * gekozen POI overlapt (0.25.4, S2a): dan volgt een waarschuwing in stap 5.
 * Cirkel = om de POI, met de triggerstraal (grote cirkel tot over de route).
 */
export function overlappendeGekozen(pois, vervoerStraal) {
  const g = (pois || []).filter((p) => p && p.zelfGekozen && Number.isFinite(p.lat) && Number.isFinite(p.lng))
  const r = g.map((p) => triggerStraalVan(p, vervoerStraal).straal)
  const overlap = new Set()
  for (let i = 0; i < g.length; i++) {
    for (let j = i + 1; j < g.length; j++) {
      if (afstand(g[i], g[j]) < r[i] + r[j]) {
        overlap.add(i)
        overlap.add(j)
      }
    }
  }
  return overlap.size
}

const m = (x) => `${Math.round(x)} m`

/**
 * Logboekregel bij een trigger (T2):
 * "Cammock (33 m tot POI, 412 m tot routepunt, POI 880 m van de route, straal 100 m, lijst)".
 */
export function triggerTekst(p, soort) {
  const delen = []
  if (Number.isFinite(p.afstandPoi)) delen.push(`${m(p.afstandPoi)} tot POI`)
  if (Number.isFinite(p.afstandRoutepunt)) delen.push(`${m(p.afstandRoutepunt)} tot routepunt`)
  const route = poiTotRoute(p)
  if (Number.isFinite(route)) delen.push(`POI ${m(route)} van de route`)
  const herkomst = p.straalSoort === 'route' ? ' (route)' : p.eigenStraal ? ' (CSV)' : ''
  delen.push(`straal ${m(p.straal)}${herkomst}`)
  if (soort) delen.push(soort)
  if (p.zelfGekozen) delen.push('zelf gekozen')
  if (p.alleenBijPoi) delen.push('alleen bij POI')
  return `${p.label} (${delen.join(', ')})`
}
