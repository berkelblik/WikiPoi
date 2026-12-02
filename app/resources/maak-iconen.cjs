/**
 * maak-iconen.cjs (0.26.0, I4a)
 *
 * Maakt alle iconen en splash-plaatjes uit één bronbestand: resources/icoon.svg.
 * Alleen nodig als het ontwerp verandert; de gemaakte bestanden staan in de repo.
 * Uitvoeren vanuit app/:  node resources/maak-iconen.cjs
 *
 * Android (I3a): achtergrond en tekening als losse lagen (adaptief icoon), de tekening ook als
 * eenkleurige laag voor "Thema-iconen" (Android 13+), plus losse plaatjes voor Android 7.
 * Splash (S1a): effen donkerblauw met het ronde icoon in het midden, licht en donker gelijk;
 * de bestaande splash.png-bestanden worden in hun eigen formaat opnieuw gemaakt.
 * Web (W1a): icon-48/180/192/512.png in public/, en src/assets/icoon.svg voor Welkom en Over (O1a).
 */
const fs = require('fs')
const path = require('path')
const sharp = require('sharp')

const APP = path.join(__dirname, '..')
const RES = path.join(APP, 'android/app/src/main/res')
const SPLASH_KLEUR = '#0b1430'

const bron = fs.readFileSync(path.join(__dirname, 'icoon.svg'), 'utf8')
const defs = bron.match(/<defs>[\s\S]*<\/defs>/)[0]
const achtergrond = bron.match(/<rect id="achtergrond"[^>]*\/>/)[0]
const tekening = bron.match(/<g id="tekening">[\s\S]*?<\/g>/)[0]

// Een svg van `maat` pixels; `inhoud` staat in het 1024-raster van het bronbestand.
// `schaal` < 1 verkleint de inhoud rond het midden; `vorm` 'rond' of 'afgerond' knipt hem bij.
function svg({ inhoud, schaal = 1, vorm = null }) {
  const v = (1024 * (1 - schaal)) / 2
  let clip = ''
  let clipAttr = ''
  if (vorm === 'rond') clip = '<clipPath id="vorm"><circle cx="512" cy="512" r="512"/></clipPath>'
  if (vorm === 'afgerond') clip = '<clipPath id="vorm"><rect width="1024" height="1024" rx="184"/></clipPath>'
  if (clip) clipAttr = ' clip-path="url(#vorm)"'
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${defs}<defs>${clip}</defs>` +
    `<g${clipAttr}><g transform="translate(${v} ${v}) scale(${schaal})">${inhoud}</g></g></svg>`
  )
}

const VOLLEDIG = achtergrond + tekening
// Adaptief icoon: lagen van 108dp, waarvan het midden van 72dp zichtbaar is → tekening op 72/108.
const LAAG = 72 / 108

async function png(svgTekst, maat, doel) {
  fs.mkdirSync(path.dirname(doel), { recursive: true })
  await sharp(Buffer.from(svgTekst), { density: 144 }) // 2048 px, daarna verkleind
    .resize(maat, maat)
    .png()
    .toFile(doel)
}

// Splash: effen kleur, rond icoon (40% van de korte zijde) in het midden.
async function splash(doel) {
  const { width, height } = await sharp(doel).metadata()
  const d = Math.round(Math.min(width, height) * 0.4)
  const icoon = await sharp(Buffer.from(svg({ inhoud: VOLLEDIG, vorm: 'rond' })), { density: 144 }).resize(d, d).png().toBuffer()
  const nieuw = await sharp({ create: { width, height, channels: 4, background: SPLASH_KLEUR } })
    .composite([{ input: icoon, left: Math.round((width - d) / 2), top: Math.round((height - d) / 2) }])
    .png()
    .toBuffer()
  fs.writeFileSync(doel, nieuw)
}

function zoekSplash(map) {
  const uit = []
  for (const naam of fs.readdirSync(map)) {
    const p = path.join(map, naam, 'splash.png')
    if (naam.startsWith('drawable') && fs.existsSync(p)) uit.push(p)
  }
  return uit
}

async function main() {
  const dichtheden = { ldpi: 0.75, mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }
  for (const [naam, f] of Object.entries(dichtheden)) {
    const map = path.join(RES, 'mipmap-' + naam)
    const klein = Math.round(48 * f)
    const laag = Math.round(108 * f)
    await png(svg({ inhoud: VOLLEDIG, vorm: 'afgerond' }), klein, path.join(map, 'ic_launcher.png'))
    await png(svg({ inhoud: VOLLEDIG, vorm: 'rond' }), klein, path.join(map, 'ic_launcher_round.png'))
    await png(svg({ inhoud: achtergrond }), laag, path.join(map, 'ic_launcher_background.png'))
    await png(svg({ inhoud: tekening, schaal: LAAG }), laag, path.join(map, 'ic_launcher_foreground.png'))
    await png(svg({ inhoud: tekening, schaal: LAAG }), laag, path.join(map, 'ic_launcher_monochrome.png'))
  }
  const splashes = zoekSplash(RES)
  for (const p of splashes) await splash(p)

  for (const maat of [48, 180, 192, 512]) {
    await png(svg({ inhoud: VOLLEDIG }), maat, path.join(APP, 'public', `icon-${maat}.png`))
  }
  // In de app (kop, Welkom, Over) is het icoon klein (44–48 px): tekening 1,3× groter, rond het midden.
  const g = 1.3
  const groot = `<g transform="translate(${512 - 520 * g} ${512 - 535 * g}) scale(${g})">${tekening}</g>`
  fs.writeFileSync(path.join(APP, 'src/assets/icoon.svg'), svg({ inhoud: achtergrond + groot, vorm: 'afgerond' }))
  console.log(`Klaar: ${Object.keys(dichtheden).length} mipmap-mappen, ${splashes.length} splash-plaatjes, 4 webiconen.`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
