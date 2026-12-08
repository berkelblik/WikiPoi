/**
 * ElevenStap6.jsx
 *
 * Stap 6: "Stem maken met ElevenLabs" (0.33.0-beta, E3a/E4a/E9a). Alleen in de
 * app en met een geldige, ingeschakelde sleutel. Niet automatisch (kosten in de
 * hand): eerst het tegoed opvragen; is dat te weinig voor alle POI's, dan kiezen:
 * alleen de eerste POI's langs de route die passen, of afzien.
 */
import { useEffect, useState } from 'react'
import {
  haalTegoed,
  kandidaten,
  kiesBinnenTegoed,
  langsRoute,
  maakStemmen,
  nogTeMaken,
  tegoedOver,
  bewaarEleven,
  leesEleven,
  zetLaatsteMaak,
  maakRegel,
} from './elevenlabs.js'
import { logboek } from './onderweg/logboek.js'
import { actieveEleven, elevenHttp } from './elevenlabsHttp.js'
import { bewaarStem, huidigeStand, luister } from './onderweg/elevenOpslag.js'
import { t, bedieningsTaal } from './vertaal.js'

// "8.400" (nl) / "8,400" (en)
function getal(n) {
  try {
    return new Intl.NumberFormat(bedieningsTaal()).format(Math.round(n || 0))
  } catch {
    return String(Math.round(n || 0))
  }
}

function ElevenStap6({ pois, samenvattingen, routePunten, samenvattingenKlaar }) {
  const eleven = actieveEleven()
  const [stand, setStand] = useState(() => huidigeStand())
  // null | { soort: 'tegoed', ... } | { soort: 'bezig', klaar, totaal } | { soort: 'klaar', ... } | { soort: 'fout', fout }
  const [fase, setFase] = useState(null)
  useEffect(() => luister(setStand), [])

  // Tegoed bij de knop (E9a): één keer opvragen als stap 6 verschijnt, en na het maken.
  const [tegoed, setTegoed] = useState(null)
  const sleutel = eleven ? eleven.sleutel : ''
  useEffect(() => {
    if (!sleutel) return undefined
    let actief = true
    haalTegoed(sleutel, elevenHttp).then((r) => {
      if (actief && r.gelukt) setTegoed(r)
    })
    return () => {
      actief = false
    }
  }, [sleutel])

  const lijst = eleven ? kandidaten(pois, samenvattingen, eleven.stem, stand.sleutels) : []
  if (!eleven) return null
  const te = nogTeMaken(lijst)
  const klaarAantal = lijst.filter((k) => k.bewaard).length
  const bezig = fase && (fase.soort === 'bezig' || fase.soort === 'tegoedOpvragen')

  async function maak(keuze) {
    setFase({ soort: 'bezig', klaar: 0, totaal: keuze.length })
    const u = await maakStemmen(keuze, {
      stem: eleven.stem,
      sleutel: eleven.sleutel,
      http: elevenHttp,
      bewaar: bewaarStem,
      voortgang: ({ klaar, totaal }) => setFase({ soort: 'bezig', klaar, totaal }),
    })
    zetLaatsteMaak(u)
    // Loopt er al een rit, dan meteen in het logboek (0.33.1-beta; buiten een rit doet noteer niets).
    logboek.noteer('info', 'ElevenLabs: ' + maakRegel(u))
    // Stem werkt niet (bijv. alleen met betaald abonnement): waarschuwing ook in Instellingen.
    if (u.fout === 'abonnement' || u.fout === 'stem') {
      bewaarEleven({ ...leesEleven(), stemFout: u.fout, detail: u.detail || null })
    }
    if (u.gemaakt > 0 && !u.fout && leesEleven().stemFout) {
      bewaarEleven({ ...leesEleven(), stemFout: null, detail: null })
    }
    if (u.fout === 'sleutel') bewaarEleven({ ...leesEleven(), geldig: false, fout: 'sleutel' })
    // Tegoed na afloop opnieuw opvragen voor de regel onder de knop.
    // ElevenLabs telt het verbruik soms pas later mee (0.33.1-beta: na 770 tekens nog "10.000 van
    // 10.000"); daarom minstens het tegoed van vóór het maken plus de gemaakte tekens.
    const voor = tegoed
    const na = await haalTegoed(eleven.sleutel, elevenHttp)
    if (na.gelukt) {
      const minstens = voor && voor.gebruikt !== null ? voor.gebruikt + u.tekens : 0
      setTegoed({ ...na, gebruikt: Math.min(na.limiet, Math.max(na.gebruikt, minstens)) })
    } else if (voor && voor.gebruikt !== null) {
      setTegoed({ ...voor, gebruikt: Math.min(voor.limiet, voor.gebruikt + u.tekens) })
    }
    setFase({ soort: 'klaar', uitslag: u })
  }

  async function start() {
    if (bezig || te.aantal === 0) return
    setFase({ soort: 'tegoedOpvragen' })
    const tegoed = await haalTegoed(eleven.sleutel, elevenHttp)
    if (!tegoed.gelukt && tegoed.fout !== 'rechten') {
      setFase({ soort: 'fout', fout: tegoed.fout, detail: tegoed.detail || null })
      return
    }
    if (tegoed.gelukt) setTegoed(tegoed)
    const over = tegoedOver(tegoed)
    // Tegoed onbekend (sleutel mag het niet lezen) of genoeg: alles maken.
    if (over === null || over >= te.tekens) {
      await maak(te.lijst)
      return
    }
    const volgorde = langsRoute(te.lijst, pois, routePunten)
    setFase({ soort: 'tegoed', tegoed, over, deel: kiesBinnenTegoed(volgorde, over) })
  }

  return (
    <div className="eleven-stap6">
      {!samenvattingenKlaar ? (
        <p className="muted">{t('eleven.eerstSamenvattingen')}</p>
      ) : (
        <>
          <button
            type="button"
            className={
              bezig || te.aantal === 0 ? 'btn btn-indigo btn-wide is-disabled' : 'btn btn-indigo btn-wide'
            }
            disabled={bezig || te.aantal === 0}
            onClick={start}
          >
            {fase && fase.soort === 'bezig'
              ? t('eleven.bezig', { klaar: fase.klaar, totaal: fase.totaal })
              : fase && fase.soort === 'tegoedOpvragen'
              ? t('eleven.tegoedOpvragen')
              : te.aantal > 0
              ? t('eleven.maken', { aantal: te.aantal, tekens: getal(te.tekens) })
              : t('eleven.allesKlaar')}
          </button>
          {lijst.length > 0 && (
            <p className="muted">
              {t('eleven.klaar', { klaar: klaarAantal, totaal: lijst.length })}
              {tegoedOver(tegoed) !== null && !(fase && fase.soort === 'tegoed')
                ? ' ' +
                  t('eleven.tegoedNu', { over: getal(tegoedOver(tegoed)), limiet: getal(tegoed.limiet) })
                : ''}
            </p>
          )}
        </>
      )}
      {/* E13a: deze stem werkte bij Controleren of het vorige maken niet. */}
      {eleven.stemFout && !bezig && !(fase && fase.soort === 'klaar') && (
        <p className="error">{t('inst.elevenStemFout', { reden: t(`eleven.fout.${eleven.stemFout}`) })}</p>
      )}
      {fase && fase.soort === 'tegoed' && (
        <div className="eleven-keuze" role="alert">
          <p>
            {t('eleven.tegoed', {
              over: getal(fase.over),
              limiet: getal(fase.tegoed.limiet),
            })}{' '}
            {t('eleven.teWeinig', { aantal: te.aantal, tekens: getal(te.tekens) })}
          </p>
          <div className="inst-knoppen">
            {fase.deel.aantal > 0 && (
              <button type="button" className="btn btn-green btn-small" onClick={() => maak(fase.deel.lijst)}>
                {t('eleven.alleenEerste', { aantal: fase.deel.aantal, tekens: getal(fase.deel.tekens) })}
              </button>
            )}
            <button type="button" className="btn btn-indigo btn-small" onClick={() => setFase(null)}>
              {t('eleven.afzien')}
            </button>
          </div>
        </div>
      )}
      {fase && fase.soort === 'klaar' && (
        <p className="muted" role="status">
          {t('eleven.gemaakt', {
            gemaakt: fase.uitslag.gemaakt,
            totaal: fase.uitslag.totaal,
            tekens: getal(fase.uitslag.tekens),
          })}
          {fase.uitslag.fout
            ? ' ' + t('eleven.metFout', { reden: t(`eleven.fout.${fase.uitslag.fout}`) })
            : ''}
        </p>
      )}
      {/* E12a: letterlijke melding van ElevenLabs (Engels, zoals ElevenLabs hem geeft). */}
      {fase && fase.soort === 'klaar' && fase.uitslag.detail && (
        <p className="muted">{t('eleven.melding', { melding: fase.uitslag.detail })}</p>
      )}
      {fase && fase.soort === 'fout' && (
        <p className="error">
          {t('eleven.foutTegoed', { reden: t(`eleven.fout.${fase.fout || 'onbekend'}`) })}
          {fase.detail ? ' ' + t('eleven.melding', { melding: fase.detail }) : ''}
        </p>
      )}
    </div>
  )
}

export default ElevenStap6
