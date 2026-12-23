/**
 * Instellingen.jsx
 *
 * Instellingenscherm (0.22.0, onderwerp 5, keuze A1): geopend met ⚙ in de
 * kopregel, venster zoals "Over WikiPoi" (z-index 2200). Standaardwaarden
 * (B1–B5), "Standaardwaarden terugzetten" (B6) en de updatecontrole (D3).
 * Waarden en opslag: instellingen.js; updatecontrole: update.js.
 * 0.23.0: taal van de bediening (onderwerp 6, B1) bovenaan.
 * 0.24.0: voorleestaal 1e en 2e keus (T2, V2a) daaronder, als keuzelijsten
 * (ruim 30 talen, V1b; taalvolgorde.js).
 * 0.24.2: één regel ter info over de taal van de aankondigingen onderweg
 * (T1a, I1): de telefoontaal, of de bediening als terugval (stemmen.js).
 * 0.24.6: DeepL-sleutel (D1a, V5a, V6a) onder Voorleestaal: veld met
 * puntjes + "Tonen", "Controleren" (/v2/usage) en "Verwijderen". In de
 * webversie uitgeschakeld (V4a). De sleutel staat los van de instellingen
 * (deepl.js) en komt nooit in logboek of export.
 * 0.24.7 (S2a): zolang de ingetypte sleutel niet bewaard is, staat er
 * "Nog niet opgeslagen — tik op Controleren".
 * 0.33.0-beta (E1a, E4a, E9a): blok "Voorlezen met ElevenLabs" onder DeepL, zelfde
 * opzet: sleutel + Stem-ID, Controleren (tegoed en stem), aan/uit, gebruikt
 * geheugen en "Bewaarde stemmen wissen". Alleen in de app (E7a).
 * 0.38.0-beta (ST1a): blok "Stem per taal" onder Voorleestaal: taal → Standaard / Stem 1, 2, …
 * met Proberen (stemKeuze.js; bewaard op de naam van de stem).
 * 0.38.1-beta (GV1a, GV2a): blok "Soort stem" (man / vrouw / zoals Android) erboven; achter elke
 * stem man, vrouw of "?", en de talen van de huidige route bovenaan met "(in route)".
 */
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  CORRIDOR_MAX_METERS,
  CORRIDOR_MIN_METERS,
  CORRIDOR_STEP_METERS,
  EIGEN_MAX_KEUZES,
  KEUZE_S_KEUZES,
  STEM_SOORTEN,
  VERVOER_KEUZES,
  kmTekst,
} from '../instellingen.js'
import { t, BEDIENINGS_TALEN, EIGEN_NAAM, bedieningsTaal } from '../vertaal.js'
import { VOORLEES_BEDIENING, VOORLEES_GEEN, taalNaam, voorleesOpties } from '../taalvolgorde.js'
import { bepaalAankondigTaal, laadStemLijst } from '../stemmen.js'
import { TextToSpeech } from '@capacitor-community/text-to-speech'
import {
  basis,
  bewaarStemKeuze,
  kiesStem,
  leesStemKeuze,
  proefZin,
  stemmenVoorTaal,
  talenMetStemmen,
} from '../stemKeuze.js'
import { geslachtVan } from '../stemGeslacht.js'
import { telefoonTaal } from '../taal.js'
import { isWeb, webAchtervoegsel } from '../platform.js'
import { bewaarDeepl, controleerSleutel, leesDeepl, wisDeepl } from '../deepl.js'
import { deeplBeschikbaar, deeplHttp } from '../deeplHttp.js'
import { HERHAAL_KEUZES } from '../onderweg/herhaal.js'
import {
  STANDAARD_STEM,
  bewaarEleven,
  controleerSleutel as controleerEleven,
  leesEleven,
  schoneStem,
  wisEleven,
} from '../elevenlabs.js'
import { elevenBeschikbaar, elevenHttp } from '../elevenlabsHttp.js'
import { huidigeStand, luister, wisStemmen } from '../onderweg/elevenOpslag.js'
import { grootteTekst } from '../onderweg/mp3bron.js'
import { installerenUrl } from './bronnen.js'
import './Over.css'

// Naam van een taal; zonder naam in talen/*.js (bijv. 'ja') die van de browser.
function naamVanTaal(code) {
  const naam = taalNaam(code)
  if (naam !== code) return naam
  try {
    return new Intl.DisplayNames([bedieningsTaal()], { type: 'language' }).of(code) || code
  } catch {
    return code
  }
}

// Regel over de taal van de aankondigingen (I1), of '' zolang onbekend.
function aankondigRegel(k) {
  if (!k) return ''
  const taal = taalNaam(k.taal)
  if (k.reden === 'telefoon') return t('inst.aankondiging', { taal })
  const telefoon = naamVanTaal(k.telefoon)
  if (k.reden === 'geenStem') return t('inst.aankondigingGeenStem', { taal, telefoon })
  return t('inst.aankondigingNietInLijst', { taal, telefoon })
}

// "20-10 14:05"
function momentTekst(ms) {
  const d = new Date(ms)
  const twee = (n) => String(n).padStart(2, '0')
  return `${twee(d.getDate())}-${twee(d.getMonth() + 1)} ${twee(d.getHours())}:${twee(d.getMinutes())}`
}

function uitkomstTekst(u, versie) {
  if (!u) return ''
  if (u.soort === 'nieuw')
    return t('inst.update.nieuw', { versie: u.versie, beta: u.prerelease ? t('update.beta') : '' })
  if (u.soort === 'actueel') return t('inst.update.actueel', { versie })
  if (u.soort === 'geen') return t('inst.update.geen')
  return t('inst.update.fout', {
    reden: u.code ? t(`inst.update.reden.${u.code}`, { status: u.status }) : u.tekst,
  })
}

// Keuzes voor de taal: Automatisch en de talen waarin de bediening er is.
const TAAL_KNOPPEN = ['auto', ...BEDIENINGS_TALEN]

function Keuzeknoppen({ waarden, waarde, tekst, onKies }) {
  return (
    <div className="inst-knoppen">
      {waarden.map((w) => (
        <button
          key={w}
          type="button"
          className={w === waarde ? 'btn btn-yellow btn-small' : 'btn btn-indigo btn-small'}
          aria-pressed={w === waarde}
          onClick={() => onKies(w)}
        >
          {tekst(w)}
        </button>
      ))}
    </div>
  )
}

// Keuzelijst met een eerste, bijzondere keuze (bediening/geen) en de talen.
function Taallijst({ id, label, eerste, waarde, onKies }) {
  return (
    <label className="inst-taallijst" htmlFor={id}>
      <span>{label}</span>
      <select id={id} value={waarde} onChange={(e) => onKies(e.target.value)}>
        <option value={eerste.waarde}>{eerste.tekst}</option>
        {voorleesOpties().map((o) => (
          <option key={o.code} value={o.code}>
            {o.naam}
          </option>
        ))}
      </select>
    </label>
  )
}

// Streek van een stem: 'fr-CA' → "Canada" (in de bedieningstaal); '' zonder streek.
function streekVan(lang) {
  const regio = String(lang || '').split('-')[1]
  if (!regio || !/^[A-Za-z]{2}$/.test(regio)) return ''
  try {
    return new Intl.DisplayNames([bedieningsTaal()], { type: 'region' }).of(regio.toUpperCase()) || ''
  } catch {
    return ''
  }
}

// Soort stem (0.38.1-beta, GV1a) en Stem per taal (0.38.0-beta, ST1a).
function StemPerTaal({ soort, onSoort, routeTalen }) {
  const [lijst, setLijst] = useState(null)
  const [keuze, setKeuze] = useState(() => leesStemKeuze())
  const [taal, setTaal] = useState('')
  useEffect(() => {
    let actief = true
    laadStemLijst()
      .then((l) => {
        if (!actief) return
        const ls = l || []
        setLijst(ls)
        const talen = talenMetStemmen(ls, { web: isWeb })
        const tel = String(telefoonTaal() || '').split('-')[0]
        setTaal((t0) => t0 || (talen.includes(tel) ? tel : talen[0] || ''))
      })
      .catch(() => actief && setLijst([]))
    return () => {
      actief = false
    }
  }, [])
  if (lijst === null) return null
  const talen = talenMetStemmen(lijst, { web: isWeb })
  const stemmen = stemmenVoorTaal(lijst, taal, { web: isWeb })
  const gekozen = keuze[taal] || ''
  const weg = gekozen && !stemmen.some((s) => s.uri === gekozen)
  // Man/vrouw is alleen bekend bij de Google-spraakengine (stemGeslacht.js).
  const soortBekend = lijst.some((v) => geslachtVan(v.voiceURI))
  const inRoute = new Set((routeTalen || []).map(basis))
  const opties = { web: isWeb, soort, telefoon: telefoonTaal() }
  const vanzelf = kiesStem(lijst, {}, taal, opties).stem
  const stemTekst = (s) => {
    const streek = streekVan(s.lang)
    const wie = s.geslacht ? t(`inst.stemIs.${s.geslacht}`) : '?'
    return [t('inst.stemNr', { nr: s.nr }), streek, soortBekend ? wie : ''].filter(Boolean).join(' · ')
  }
  const kies = (uri) => setKeuze({ ...bewaarStemKeuze(taal, uri) })
  async function proberen() {
    const s = kiesStem(lijst, keuze, taal, opties).stem
    try {
      await TextToSpeech.stop()
    } catch {
      // niets aan het spreken
    }
    const zin = { text: proefZin(taal), lang: s ? s.lang : taal, rate: 1.0 }
    if (s) zin.voice = s.index
    TextToSpeech.speak(zin).catch(() => {})
  }
  return (
    <>
      {/* Webversie: browserstemmen staan niet in de lijst, dan valt er niets te kiezen. */}
      {(soortBekend || !isWeb) && (
        <>
          <h3 className="over-kop">{t('inst.stemSoort')}</h3>
          <p className="over-klein">{t('inst.stemSoortUitleg')}</p>
          <Keuzeknoppen
            waarden={STEM_SOORTEN}
            waarde={soort}
            tekst={(w) => t(`inst.stemSoort.${w}`)}
            onKies={onSoort}
          />
          {!soortBekend && <p className="over-klein">{t('inst.stemSoortGeen')}</p>}
        </>
      )}
      <h3 className="over-kop">{t('inst.stem')}</h3>
      <p className="over-klein">{t('inst.stemUitleg')}</p>
      {talen.length === 0 ? (
        <p className="over-klein">{t('inst.stemGeen')}</p>
      ) : (
        <>
          <label className="inst-taallijst" htmlFor="inst-stemtaal">
            <span>{t('inst.stemTaal')}</span>
            <select id="inst-stemtaal" value={taal} onChange={(e) => setTaal(e.target.value)}>
              {talen
                .map((c) => ({ c, naam: naamVanTaal(c), route: inRoute.has(c) }))
                .sort((a, b) => Number(b.route) - Number(a.route) || a.naam.localeCompare(b.naam))
                .map(({ c, naam, route }) => (
                  <option key={c} value={c}>
                    {(route ? t('inst.stemInRoute', { taal: naam }) : naam) + (keuze[c] ? ' ✓' : '')}
                  </option>
                ))}
            </select>
          </label>
          <label className="inst-taallijst" htmlFor="inst-stem">
            <span>{t('inst.stemKeuze')}</span>
            <select id="inst-stem" value={weg ? '' : gekozen} onChange={(e) => kies(e.target.value)}>
              <option value="">
                {vanzelf ? t('inst.stemVanzelf', { stem: stemTekst(vanzelf) }) : t('inst.stemStandaard')}
              </option>
              {stemmen.map((s) => (
                <option key={s.uri} value={s.uri}>
                  {stemTekst(s)}
                </option>
              ))}
            </select>
          </label>
          <div className="inst-knoppen">
            <button type="button" className="btn btn-indigo btn-small" onClick={proberen}>
              {t('inst.stemProberen')}
            </button>
          </div>
          {weg && <p className="over-klein">{t('inst.stemWeg')}</p>}
        </>
      )}
    </>
  )
}

// "123.456" (nl) / "123,456" (en)
function duizendtallen(n) {
  try {
    return new Intl.NumberFormat(bedieningsTaal()).format(n)
  } catch {
    return String(n)
  }
}

// Toestand van de sleutel in één regel (V6a).
function deeplStatus(d, bezig) {
  if (bezig) return t('inst.deeplBezig')
  // Ingetypt maar nog niet bewaard (0.24.7, S2a): bewaren gebeurt bij "Controleren".
  if (d.nietOpgeslagen) return t('inst.deeplNietOpgeslagen')
  if (!d.sleutel) return t('inst.deeplGeen')
  // Uitgeschakeld (0.26.1, D6a): sleutel bewaard, geen vertaling.
  if (d.geldig && d.uit) return t('inst.deeplUit')
  if (d.geldig) {
    return t('inst.deeplGeldig', {
      gebruikt: duizendtallen(d.gebruikt || 0),
      limiet: duizendtallen(d.limiet || 0),
    })
  }
  if (d.fout) return t('inst.deeplOngeldig', { reden: t(`deepl.fout.${d.fout}`) })
  return t('inst.deeplNietGecontroleerd')
}

// DeepL-sleutel (D1a): alleen in de app; vertalen pas na een geslaagde controle.
function DeeplSleutel() {
  const [bewaard, setBewaard] = useState(() => leesDeepl())
  const [invoer, setInvoer] = useState(bewaard.sleutel)
  const [tonen, setTonen] = useState(false)
  const [bezig, setBezig] = useState(false)
  const gewijzigd = invoer.trim() !== bewaard.sleutel
  // Een andere sleutel geldt pas na "Controleren".
  const status =
    gewijzigd && invoer.trim() ? { sleutel: invoer, geldig: false, nietOpgeslagen: true } : bewaard

  async function controleer() {
    const sleutel = invoer.trim()
    if (!sleutel || bezig) return
    setBezig(true)
    try {
      const r = await controleerSleutel(sleutel, deeplHttp)
      const nieuw = {
        sleutel,
        geldig: r.geldig,
        gebruikt: r.gebruikt ?? null,
        limiet: r.limiet ?? null,
        fout: r.geldig ? null : r.fout || 'onbekend',
        uit: bewaard.uit,
      }
      bewaarDeepl(nieuw)
      setBewaard(leesDeepl())
    } finally {
      setBezig(false)
    }
  }

  // Aan/uit (0.26.1, D6a): de sleutel blijft bewaard.
  function zetAan(aan) {
    bewaarDeepl({ ...bewaard, uit: !aan })
    setBewaard(leesDeepl())
  }

  function verwijder() {
    wisDeepl()
    setBewaard(leesDeepl())
    setInvoer('')
  }

  return (
    <>
      <h3 className="over-kop">{t('inst.deepl')}</h3>
      <p className="over-klein">{t('inst.deeplUitleg')}</p>
      {!deeplBeschikbaar && <p className="over-klein">{t('inst.deeplWeb')}</p>}
      <label className="inst-taallijst" htmlFor="inst-deepl">
        <span>{t('inst.deeplSleutel')}</span>
        <input
          id="inst-deepl"
          type={tonen ? 'text' : 'password'}
          autoComplete="off"
          spellCheck={false}
          disabled={!deeplBeschikbaar}
          value={invoer}
          onChange={(e) => setInvoer(e.target.value)}
        />
      </label>
      {deeplBeschikbaar && (
        <div className="inst-knoppen">
          <button type="button" className="btn btn-indigo btn-small" onClick={() => setTonen((v) => !v)}>
            {tonen ? t('inst.deeplVerbergen') : t('inst.deeplTonen')}
          </button>
          <button
            type="button"
            className={
              bezig || !invoer.trim() ? 'btn btn-indigo btn-small is-disabled' : 'btn btn-indigo btn-small'
            }
            disabled={bezig || !invoer.trim()}
            onClick={controleer}
          >
            {t('inst.deeplControleren')}
          </button>
          <button
            type="button"
            className={
              !bewaard.sleutel && !invoer
                ? 'btn btn-indigo btn-small is-disabled'
                : 'btn btn-indigo btn-small'
            }
            disabled={!bewaard.sleutel && !invoer}
            onClick={verwijder}
          >
            {t('inst.deeplVerwijderen')}
          </button>
        </div>
      )}
      {deeplBeschikbaar && bewaard.geldig && !gewijzigd && (
        <label className="inst-vinkje">
          <input type="checkbox" checked={!bewaard.uit} onChange={() => zetAan(bewaard.uit)} />{' '}
          {t('inst.deeplAan')}
        </label>
      )}
      {deeplBeschikbaar && (
        <p className="inst-uitkomst" role="status">
          {deeplStatus(status, bezig)}
        </p>
      )}
    </>
  )
}

// Toestand van de ElevenLabs-sleutel in één regel (E1a, E9a).
function elevenStatus(e, bezig) {
  if (bezig) return t('inst.deeplBezig')
  if (e.nietOpgeslagen) return t('inst.deeplNietOpgeslagen')
  if (!e.sleutel) return t('inst.elevenGeen')
  if (e.geldig && e.uit) return t('inst.elevenUit')
  if (e.geldig) {
    if (!Number.isFinite(e.limiet) || !Number.isFinite(e.gebruikt)) return t('inst.elevenGeldigOnbekend')
    return t('inst.elevenGeldig', {
      over: duizendtallen(Math.max(0, e.limiet - e.gebruikt)),
      limiet: duizendtallen(e.limiet),
    })
  }
  if (e.fout) return t('inst.elevenOngeldig', { reden: t(`eleven.fout.${e.fout}`) })
  return t('inst.deeplNietGecontroleerd')
}

// ElevenLabs (E1a): alleen in de app; voorlezen pas na een geslaagde controle.
function ElevenSleutel() {
  const [bewaard, setBewaard] = useState(() => leesEleven())
  const [invoer, setInvoer] = useState(bewaard.sleutel)
  const [stem, setStem] = useState(bewaard.stem)
  const [tonen, setTonen] = useState(false)
  const [bezig, setBezig] = useState(false)
  const [opslag, setOpslag] = useState(() => huidigeStand())
  useEffect(() => luister(setOpslag), [])
  const gewijzigd = invoer.trim() !== bewaard.sleutel || schoneStem(stem) !== bewaard.stem
  const status =
    gewijzigd && invoer.trim() ? { sleutel: invoer, geldig: false, nietOpgeslagen: true } : bewaard

  async function controleer() {
    const sleutel = invoer.trim()
    if (!sleutel || bezig) return
    setBezig(true)
    try {
      const r = await controleerEleven(sleutel, stem, elevenHttp)
      bewaarEleven({
        sleutel,
        stem: schoneStem(stem),
        geldig: r.geldig,
        gebruikt: r.gebruikt ?? null,
        limiet: r.limiet ?? null,
        fout: r.geldig ? null : r.fout || 'onbekend',
        // E12a/E13b: letterlijke melding en waarschuwing als de proefzin met deze stem mislukte.
        detail: r.detail || null,
        stemFout: r.stemFout || null,
        uit: bewaard.uit,
      })
      const nu = leesEleven()
      setBewaard(nu)
      setStem(nu.stem)
    } finally {
      setBezig(false)
    }
  }

  function zetAan(aan) {
    bewaarEleven({ ...bewaard, uit: !aan })
    setBewaard(leesEleven())
  }

  function verwijder() {
    wisEleven()
    const nu = leesEleven()
    setBewaard(nu)
    setInvoer('')
    setStem(nu.stem)
  }

  return (
    <>
      <h3 className="over-kop">{t('inst.eleven')}</h3>
      <p className="over-klein">{t('inst.elevenUitleg')}</p>
      {!elevenBeschikbaar && <p className="over-klein">{t('inst.deeplWeb')}</p>}
      <label className="inst-taallijst" htmlFor="inst-eleven">
        <span>{t('inst.deeplSleutel')}</span>
        <input
          id="inst-eleven"
          type={tonen ? 'text' : 'password'}
          autoComplete="off"
          spellCheck={false}
          disabled={!elevenBeschikbaar}
          value={invoer}
          onChange={(e) => setInvoer(e.target.value)}
        />
      </label>
      <label className="inst-taallijst" htmlFor="inst-eleven-stem">
        <span>{t('inst.elevenStem')}</span>
        <input
          id="inst-eleven-stem"
          type="text"
          autoComplete="off"
          spellCheck={false}
          disabled={!elevenBeschikbaar}
          placeholder={STANDAARD_STEM}
          value={stem}
          onChange={(e) => setStem(e.target.value)}
        />
      </label>
      {elevenBeschikbaar && (
        <div className="inst-knoppen">
          <button type="button" className="btn btn-indigo btn-small" onClick={() => setTonen((v) => !v)}>
            {tonen ? t('inst.deeplVerbergen') : t('inst.deeplTonen')}
          </button>
          <button
            type="button"
            className={
              bezig || !invoer.trim() ? 'btn btn-indigo btn-small is-disabled' : 'btn btn-indigo btn-small'
            }
            disabled={bezig || !invoer.trim()}
            onClick={controleer}
          >
            {t('inst.deeplControleren')}
          </button>
          <button
            type="button"
            className={
              !bewaard.sleutel && !invoer
                ? 'btn btn-indigo btn-small is-disabled'
                : 'btn btn-indigo btn-small'
            }
            disabled={!bewaard.sleutel && !invoer}
            onClick={verwijder}
          >
            {t('inst.deeplVerwijderen')}
          </button>
        </div>
      )}
      {elevenBeschikbaar && bewaard.geldig && !gewijzigd && (
        <label className="inst-vinkje">
          <input type="checkbox" checked={!bewaard.uit} onChange={() => zetAan(bewaard.uit)} />{' '}
          {t('inst.elevenAan')}
        </label>
      )}
      {elevenBeschikbaar && (
        <p className="inst-uitkomst" role="status">
          {elevenStatus(status, bezig)}
        </p>
      )}
      {/* E13a/E13b: de proefzin (of het maken in stap 6) lukte niet met deze stem. */}
      {elevenBeschikbaar && !gewijzigd && !bezig && bewaard.geldig && bewaard.stemFout && (
        <p className="error" role="alert">
          {t('inst.elevenStemFout', { reden: t(`eleven.fout.${bewaard.stemFout}`) })}
        </p>
      )}
      {elevenBeschikbaar &&
        !gewijzigd &&
        !bezig &&
        bewaard.detail &&
        (bewaard.stemFout || !bewaard.geldig) && (
          <p className="over-klein">{t('eleven.melding', { melding: bewaard.detail })}</p>
        )}
      {/* Bewaarde stemmen (E4a): gebruikt geheugen + wissen. */}
      {elevenBeschikbaar && (
        <>
          <p className="over-klein">
            {t('inst.elevenOpslag', { aantal: opslag.aantal, grootte: grootteTekst(opslag.bytes) })}
          </p>
          {opslag.aantal > 0 && (
            <div className="inst-knoppen">
              <button
                type="button"
                className="btn btn-indigo btn-small"
                onClick={() => window.confirm(t('inst.elevenWissenVraag')) && wisStemmen()}
              >
                {t('inst.elevenWissen')}
              </button>
            </div>
          )}
        </>
      )}
    </>
  )
}

function Instellingen({
  instellingen,
  versie,
  routeTalen,
  update,
  onWijzig,
  onStandaard,
  onControleer,
  onSluiten,
}) {
  const i = instellingen
  // Taal van de aankondigingen (I1); hangt via de terugval af van de bediening.
  const [aankondig, setAankondig] = useState(null)
  useEffect(() => {
    let actief = true
    bepaalAankondigTaal({ zet: false })
      .then((k) => {
        if (actief) setAankondig(k)
      })
      .catch(() => {})
    return () => {
      actief = false
    }
  }, [i.taal])
  return createPortal(
    <div
      className="over-achtergrond"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inst-titel"
      onClick={onSluiten}
    >
      <div className="over-venster over-venster-lang" onClick={(e) => e.stopPropagation()}>
        <h2 id="inst-titel" className="over-titel">
          {t('kop.instellingen')}
        </h2>

        <h3 className="over-kop">{t('inst.taal')}</h3>
        <Keuzeknoppen
          waarden={TAAL_KNOPPEN}
          waarde={TAAL_KNOPPEN.includes(i.taal) ? i.taal : 'auto'}
          tekst={(w) => (w === 'auto' ? t('inst.taalAuto') : EIGEN_NAAM[w])}
          onKies={(w) => onWijzig({ taal: w })}
        />

        <h3 className="over-kop">{t('inst.voorlees')}</h3>
        <p className="over-klein">{t('inst.voorleesUitleg')}</p>
        <Taallijst
          id="inst-voorlees1"
          label={t('inst.voorlees1')}
          eerste={{
            waarde: VOORLEES_BEDIENING,
            tekst: t('inst.voorleesBediening', { taal: taalNaam(bedieningsTaal()) }),
          }}
          waarde={i.voorlees1}
          onKies={(w) => onWijzig({ voorlees1: w })}
        />
        <Taallijst
          id="inst-voorlees2"
          label={t('inst.voorlees2')}
          eerste={{ waarde: VOORLEES_GEEN, tekst: t('inst.voorleesGeen') }}
          waarde={i.voorlees2}
          onKies={(w) => onWijzig({ voorlees2: w })}
        />
        {aankondig && <p className="over-klein">{aankondigRegel(aankondig)}</p>}

        <StemPerTaal
          soort={i.stemSoort}
          onSoort={(w) => onWijzig({ stemSoort: w })}
          routeTalen={routeTalen}
        />

        <DeeplSleutel />

        <ElevenSleutel />

        <h3 className="over-kop">{t('inst.grens')}</h3>
        <p className="over-klein">{t('inst.grensUitleg')}</p>
        <Keuzeknoppen
          waarden={EIGEN_MAX_KEUZES}
          waarde={i.eigenMaxM}
          tekst={kmTekst}
          onKies={(w) => onWijzig({ eigenMaxM: w })}
        />

        <h3 className="over-kop">{t('inst.corridor')}</h3>
        <label className="inst-schuif">
          <span>{t('inst.corridorWaarde', { meters: i.corridorM })}</span>
          <input
            type="range"
            min={CORRIDOR_MIN_METERS}
            max={CORRIDOR_MAX_METERS}
            step={CORRIDOR_STEP_METERS}
            value={i.corridorM}
            onChange={(e) => onWijzig({ corridorM: Number(e.target.value) })}
          />
        </label>

        <label className="inst-vinkje">
          <input
            type="checkbox"
            checked={i.ookZonderTekst}
            onChange={() => onWijzig({ ookZonderTekst: !i.ookZonderTekst })}
          />{' '}
          {t('inst.zonderTekst')}
        </label>

        <h3 className="over-kop">{t('inst.vervoer')}</h3>
        <Keuzeknoppen
          waarden={VERVOER_KEUZES}
          waarde={i.vervoer}
          tekst={(w) => t(`vervoer.${w}`)}
          onKies={(w) => onWijzig({ vervoer: w })}
        />

        <h3 className="over-kop">{t('inst.afteltijd')}</h3>
        <p className="over-klein">{t('inst.afteltijdUitleg')}</p>
        <Keuzeknoppen
          waarden={KEUZE_S_KEUZES}
          waarde={i.keuzeS}
          tekst={(w) => `${w} s`}
          onKies={(w) => onWijzig({ keuzeS: w })}
        />

        {/* Opnieuw voorlezen tijdens dezelfde rit (0.25.3, H1a/H2b). */}
        <h3 className="over-kop">{t('inst.herhaal')}</h3>
        <p className="over-klein">{t('inst.herhaalUitleg')}</p>
        <Keuzeknoppen
          waarden={HERHAAL_KEUZES}
          waarde={i.herhaalMin}
          tekst={(w) => (w === 0 ? t('inst.herhaalNooit') : `${w} min`)}
          onKies={(w) => onWijzig({ herhaalMin: w })}
        />

        {/* Updatecontrole zoekt een nieuwe APK: niet in de webversie (0.24.4, W3a). */}
        {!isWeb && (
          <>
            <h3 className="over-kop">{t('inst.updates')}</h3>
            <label className="inst-vinkje">
              <input
                type="checkbox"
                checked={i.updateAuto}
                onChange={() => onWijzig({ updateAuto: !i.updateAuto })}
              />{' '}
              {t('inst.updateAuto')}
            </label>
            <div className="inst-knoppen">
              <button
                type="button"
                className={update.bezig ? 'btn btn-indigo btn-small is-disabled' : 'btn btn-indigo btn-small'}
                disabled={update.bezig}
                onClick={onControleer}
              >
                {update.bezig ? t('inst.update.bezig') : t('inst.update.knop')}
              </button>
            </div>
            {/* 0.27.2 (I8a): uitleg over bijwerken (over de oude heen installeren). */}
            <p className="over-klein">
              <a href={installerenUrl(bedieningsTaal())} target="_blank" rel="noopener noreferrer">
                {t('update.hoe')}
              </a>
            </p>
            {update.uitkomst && (
              <p className="inst-uitkomst" role="status">
                {uitkomstTekst(update.uitkomst, versie)}{' '}
                {update.uitkomst.soort === 'nieuw' && (
                  <a href={update.uitkomst.url} target="_blank" rel="noopener noreferrer">
                    {t('alg.bekijken')}
                  </a>
                )}
              </p>
            )}
          </>
        )}
        <p className="over-klein">
          {t('inst.dezeVersie', { versie: versie + webAchtervoegsel })}
          {!isWeb && update.laatsteMs ? t('inst.laatst', { moment: momentTekst(update.laatsteMs) }) : ''}
        </p>

        <div className="over-knoppen">
          <button type="button" className="btn btn-indigo btn-small" onClick={onStandaard}>
            {t('inst.standaard')}
          </button>
          <button type="button" className="btn btn-green btn-small" onClick={onSluiten}>
            {t('alg.sluiten')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default Instellingen
