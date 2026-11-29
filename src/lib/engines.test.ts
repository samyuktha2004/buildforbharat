import { test } from 'node:test'
import assert from 'node:assert/strict'
import { wav } from './engines.ts'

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
