/**
 * test-kaartlagen.js — netwerkloze test van kaartlagen.js en de User-Agent in capacitor.config.json.
 * Uitvoeren vanuit app/:  node src/components/test-kaartlagen.js
 */
import assert from 'node:assert'
import { readFileSync } from 'node:fs'
import { KAARTLAGEN, referrerBeleid } from './kaartlagen.js'

assert.strictEqual(KAARTLAGEN.osm.url, 'https://tile.openstreetmap.org/{z}/{x}/{y}.png')
assert.deepStrictEqual(KAARTLAGEN.osm.vermelding[0], {
  tekst: '© OpenStreetMap contributors',
  url: 'https://www.openstreetmap.org/copyright',
})
assert.strictEqual(KAARTLAGEN.osm.foutMelden, 'https://www.openstreetmap.org/fixthemap')
assert.ok(KAARTLAGEN.sat.vermelding.some((v) => v.tekst.includes('Maxar')))
assert.strictEqual(referrerBeleid(true), 'strict-origin-when-cross-origin')
assert.strictEqual(referrerBeleid(false), 'no-referrer')

const config = JSON.parse(readFileSync(new URL('../../capacitor.config.json', import.meta.url), 'utf8'))
assert.strictEqual(config.android.appendUserAgent, 'WikiPoi (+https://github.com/berkelblik/WikiPoi)')

console.log('test-kaartlagen: alle controles geslaagd')
