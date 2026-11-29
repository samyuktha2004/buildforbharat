import { test } from 'node:test'
import assert from 'node:assert/strict'
import { trimSilence, wav } from './engines.ts'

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
