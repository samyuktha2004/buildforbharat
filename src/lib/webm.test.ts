import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { joinWebm, webmSeconds } from './webm.ts'

// Two real Chrome MediaRecorder files (fake mic, 24 kbps Opus): 3 s and 2 s.
const a = new Uint8Array(readFileSync(new URL('./fixtures/part0.webm', import.meta.url)))
const b = new Uint8Array(readFileSync(new URL('./fixtures/part1.webm', import.meta.url)))

test('two recordings join into one file no bigger than both, and as long as both', () => {
  const j = joinWebm(a, b)!
  assert.ok(j, 'joined')
  assert.ok(j.length <= a.length + b.length, `${j.length} <= ${a.length + b.length}`)
  assert.ok(j.length > a.length + b.length - 200, 'only a header is dropped')
  const [sa, sb, sj] = [webmSeconds(a)!, webmSeconds(b)!, webmSeconds(j)!]
  assert.ok(Math.abs(sj - (sa + sb)) < 0.05, `${sj} ≈ ${sa} + ${sb}`)
})

test('a recording cut off mid-call (a crashed draft) still joins', () => {
  const cut = a.subarray(0, a.length - 37)
  const j = joinWebm(cut, b)!
  assert.ok(j && j.length < a.length + b.length)
  assert.ok(webmSeconds(j)! > webmSeconds(b)!)
})

test('a joined file joins again (a call that stopped twice)', () => {
  const j = joinWebm(joinWebm(a, b)!, b)!
  assert.ok(Math.abs(webmSeconds(j)! - (webmSeconds(a)! + 2 * webmSeconds(b)!)) < 0.05)
})

test('anything that is not a MediaRecorder WebM file is refused, not mangled', () => {
  assert.equal(joinWebm(new TextEncoder().encode('not audio'), b), null)
  assert.equal(joinWebm(a, new Uint8Array()), null)
})
