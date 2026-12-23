/**
 * test-versie.js — netwerkloze test van versie.js.
 * Uitvoeren vanuit app/:  node src/test-versie.js
 */
import assert from 'node:assert'
import { betaAchtervoegsel, isBeta, toonVersie } from './versie.js'

assert.ok(isBeta('0.39.0-beta'))
assert.ok(isBeta('1.0.0-beta.2'))
assert.ok(!isBeta('1.0.0'))
assert.ok(!isBeta(''))
assert.strictEqual(toonVersie('0.39.0-beta'), '0.39.0')
assert.strictEqual(toonVersie('1.0.0'), '1.0.0')
assert.strictEqual(betaAchtervoegsel('0.39.0-beta', 'bèta'), ' · bèta')
assert.strictEqual(betaAchtervoegsel('1.0.0', 'bèta'), '')

console.log('test-versie: alle controles geslaagd')
