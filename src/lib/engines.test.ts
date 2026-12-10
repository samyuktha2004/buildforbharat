import { test } from 'node:test'
import assert from 'node:assert/strict'
import { EngineError, failure, retryable, transcribe, trimSilence, wav } from './engines.ts'

test('trimSilence() keeps the voice plus 0.3 s before and 0.5 s after, and keeps a silent clip whole', () => {
  const rate = 1000
  // 3 s of faint room noise, 1 s of voice, 2 s of noise.
  const s = Float32Array.from({ length: 6000 }, (_, i) => (i >= 3000 && i < 4000 ? 0.3 : 0.002) * (i % 2 ? 1 : -1))
  const t = trimSilence(s, rate)
  assert.equal(t.length, 300 + 1000 + 500)
  assert.equal(t[300], s[3000], 'voice starts after the 0.3 s pad')
  const quiet = new Float32Array(2000).fill(0.001)
  assert.equal(trimSilence(quiet, rate).length, 2000)
})

test('wav() writes a valid 16 kHz mono 16-bit header and clamps samples', () => {
  const v = new DataView(wav(new Float32Array([0, 1, -1, 2]), 16000))
  const tag = (at: number) => String.fromCharCode(...[0, 1, 2, 3].map(i => v.getUint8(at + i)))
  assert.equal(tag(0), 'RIFF')
  assert.equal(tag(8), 'WAVE')
  assert.equal(v.getUint16(22, true), 1, 'mono')
  assert.equal(v.getUint32(24, true), 16000)
  assert.equal(v.getUint16(34, true), 16, '16-bit')
  assert.equal(v.getUint32(40, true), 8)
  assert.deepEqual([0, 1, 2, 3].map(i => v.getInt16(44 + i * 2, true)), [0, 32767, -32767, 32767])
})

test('an engine failure says what fixes it: Settings for a key problem, waiting for a busy or down service', () => {
  for (const status of [401, 403, 402]) assert.match(failure(status, 'Sarvam').message, /remove the key in Settings/)
  for (const status of [429, 500, 503]) assert.match(failure(status, 'Sarvam').message, /Wait a minute/)
  assert.doesNotMatch(failure(429, 'Sarvam').message, /Settings/)
  assert.equal(failure(400, 'Gnani').message, 'Gnani: could not understand that part. Say it again, or type below.')
  // Every message gives a non-technical user a next step, and no status code.
  for (const status of [400, 401, 402, 403, 429, 500, 503]) assert.match(failure(status, 'x').message, /type below/i)
  for (const status of [400, 429, 500]) assert.doesNotMatch(failure(status, 'x').message, /\d{3}|error|service/i)
})

test('only a blip is retried: offline, 429 or 5xx; never a timeout, a bad key or a bad clip', () => {
  assert.ok(retryable(failure(429, 'x')))
  assert.ok(retryable(failure(502, 'x')))
  assert.ok(retryable(new TypeError('Failed to fetch')))
  assert.ok(!retryable(failure(401, 'x')))
  assert.ok(!retryable(failure(402, 'x')))
  assert.ok(!retryable(failure(400, 'x')))
  assert.ok(!retryable(new DOMException('timed out', 'TimeoutError')))
  assert.ok(!retryable(new DOMException('cannot decode', 'EncodingError')))
  assert.ok(failure(503, 'x') instanceof EngineError)
})

test('a 429 from our server\'s per-network limit is not retried; a 429 from Sarvam itself is', async t => {
  Object.assign(globalThis, { localStorage: { getItem: () => null } })
  for (const [error, full] of [['busy', true], ['sarvam', false]] as const) {
    t.mock.method(globalThis, 'fetch', async () => Response.json({ error }, { status: 429 }))
    const e = await transcribe('sarvam', new Blob(['x'], { type: 'audio/webm' }), 'ta').catch(x => x)
    assert.ok(e instanceof EngineError)
    assert.equal(e.full, full, error)
    assert.equal(retryable(e), !full, error)
  }
})
