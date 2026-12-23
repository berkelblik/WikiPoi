/**
 * stemGeslacht.js
 *
 * Man of vrouw per telefoonstem (0.38.1-beta, GV1a–GV3a). Android geeft van
 * een stem geen geslacht, maar de stemmen van de Google-spraakengine hebben
 * een vaste naam: 'nl-nl-x-bmh-local' = streek nl-nl, stem bmh. Deze lijst
 * zegt per streek welke stemmen een man en welke een vrouw zijn.
 *
 * Bronnen (vergeleken 23 december 2026):
 * - Google zelf: voices.json in het ChromeOS-pakket googletts-35.3 (128
 *   stemmen, veld gender); die gaat voor;
 * - aangevuld met de stemmenlijst van Readium Speech (json/*.json,
 *   https://github.com/readium/speech, BSD-3-Clause, © 2024 Readium
 *   Foundation). Van de 114 stemmen die in beide staan verschillen er 7
 *   (id, vi, yue); geen enkele in nl, de, en, fr, es of it.
 *
 * Een stem die er niet in staat, of van een andere spraakengine: null
 * ("?" op het scherm); WikiPoi kiest zo'n stem nooit vanzelf. Ook de
 * algemene stemmen 'nl-NL-language' zijn onbekend: die verwijzen naar een
 * andere stem en Android zegt niet naar welke.
 *
 * Puur (geen React, geen Capacitor): getest in test-stemGeslacht.js.
 */

export const MAN = 'man'
export const VROUW = 'vrouw'

// Per streek: [mannen, vrouwen].
const STEMMEN = {
  'ar-xa': ['ard are', 'arc arz'],
  'bg-bg': ['', 'ifk'],
  'bn-bd': ['ban', ''],
  'bn-in': ['bin bnd bnm', 'bnc bnf bnx'],
  'ca-es': ['', 'caf'],
  'cs-cz': ['', 'jfs'],
  'da-dk': ['nmm', 'kfm sfp vfb'],
  'de-de': ['deb deg', 'dea nfh'],
  'el-gr': ['', 'vfz'],
  'en-au': ['aub aud', 'afh aua auc'],
  'en-gb': ['gbb gbd rjs', 'fis gba gbc gbg'],
  'en-in': ['end ene', 'ena enc'],
  'en-us': ['iol iom tpd', 'iob iog sfg tpc tpf'],
  'es-es': ['eed eef', 'eea eec eee'],
  'es-us': ['esd esf', 'esc sfb'],
  'fi-fi': ['', 'afi'],
  'fil-ph': ['fid fie', 'cfc fic'],
  'fr-ca': ['cab cad', 'caa cac'],
  'fr-fr': ['frb frd', 'fra frc vlf'],
  'he-il': ['heb hed', 'hec hee'],
  'hi-in': ['hid hie', 'cfn hia hic'],
  'hr-hr': ['hrb', 'hra'],
  'hu-hu': ['', 'kfl'],
  'id-id': ['idd ide', 'dfz idc'],
  'it-it': ['itc itd', 'itb kda'],
  'ja-jp': ['jac jad', 'htm jab'],
  'km-kh': ['', 'khm'],
  'kn-in': ['knm', 'knf'],
  'ko-kr': ['koc kod', 'ism kob'],
  'mr-in': ['', 'mrf'],
  'ms-my': ['msd msg', 'msc mse'],
  'nb-no': ['cmj tmg', 'cfl rfj tfs'],
  'ne-np': ['', 'nep'],
  'nl-be': ['bed', 'bec'],
  'nl-nl': ['bmh dma', 'lfc tfb yfr'],
  'pl-pl': ['bmg jmk', 'afb oda zfg'],
  'pt-br': ['ptd', 'afs pte'],
  'pt-pt': ['jmn pmj', 'ifm jfb sfs'],
  'ro-ro': ['', 'vfv'],
  'ru-ru': ['rud ruf', 'dfc ruc rue'],
  'si-lk': ['', 'sin'],
  'sk-sk': ['', 'sfk'],
  'sl-si': ['', 'frm'],
  'sv-se': ['cmh dmc', 'afp cfg lfs'],
  'ta-in': ['tad', 'tac'],
  'te-in': ['tem', 'tef'],
  'th-th': ['', 'mol thc'],
  'tr-tr': ['ama tmc', 'cfs efu mfm'],
  'uk-ua': ['', 'hfd'],
  'vi-vn': ['vid vif', 'gft vic vie'],
  'yue-hk': ['yud yuf', 'jar yuc yue'],
}

const PER_STEM = new Map()
Object.entries(STEMMEN).forEach(([streek, [mannen, vrouwen]]) => {
  mannen.split(' ').forEach((s) => s && PER_STEM.set(`${streek}-x-${s}`, MAN))
  vrouwen.split(' ').forEach((s) => s && PER_STEM.set(`${streek}-x-${s}`, VROUW))
})

/**
 * Man of vrouw voor de naam van een stem (voiceURI).
 * 'fr-fr-x-frd-local' → 'man'; ook '…-network' en oude namen met
 * '#male_1'/'#female_2'; onbekend → null.
 *
 * @param {string} uri
 * @returns {'man'|'vrouw'|null}
 */
export function geslachtVan(uri) {
  const naam = String(uri || '').toLowerCase()
  const oud = /#(female|male)(?:_|-|$)/.exec(naam)
  if (oud) return oud[1] === 'male' ? MAN : VROUW
  const m = /^([a-z]{2,3}-[a-z]{2}-x-[a-z0-9]+)(?:-|$)/.exec(naam)
  return (m && PER_STEM.get(m[1])) || null
}
