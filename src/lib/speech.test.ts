import { test } from 'node:test'
import assert from 'node:assert/strict'

// Fake recogniser that behaves like Safari: drafts only, never isFinal.
class FakeRec {
  static last: FakeRec
  lang = ''; continuous = false; interimResults = false
  onresult: ((e: unknown) => void) | null = null
  onerror: ((e: unknown) => void) | null = null
  onend: (() => void) | null = null
  constructor() { FakeRec.last = this }
  start() {}
  stop() { this.onend?.() }
  abort() { this.onend?.() }
  draft(text: string) { this.onresult?.({ resultIndex: 0, results: [{ isFinal: false, 0: { transcript: text } }] }) }
}
;(globalThis as { window?: unknown }).window = { webkitSpeechRecognition: FakeRec }
const { listener } = await import('./speech.ts')

const setup = () => {
  const finals: string[] = []
  const ear = listener('hi', { interim: () => {}, final: t => finals.push(t), error: () => {} })!
  ear.start()
  return { ear, finals }
}

test('a Safari draft becomes a line after silence', async () => {
  const { ear, finals } = setup()
  FakeRec.last.draft('दो आलू काट लो')
  FakeRec.last.draft('दो आलू काट लो थोड़ा जरा डालो')
  await new Promise(r => setTimeout(r, 1700))
  assert.deepEqual(finals, ['दो आलू काट लो थोड़ा जरा डालो'])
  ear.stop()
})

test('flush (Add or End button) commits the draft at once', () => {
  const { ear, finals } = setup()
  FakeRec.last.draft('bas ho gaya')
  ear.flush()
  assert.deepEqual(finals, ['bas ho gaya'])
  ear.stop()
})

test('Safari re-sending a line with a word in front is dropped (Safari log)', () => {
  const { ear, finals } = setup()
  FakeRec.last.draft('थोड़ा मतलब एक चम्मच')
  ear.flush()
  FakeRec.last.draft('है थोड़ा मतलब एक चम्मच')
  ear.flush()
  FakeRec.last.draft('बस हो गया')
  ear.flush()
  assert.deepEqual(finals, ['थोड़ा मतलब एक चम्मच', 'बस हो गया'])
  ear.stop()
})

test('a mic that died mid-call still gives back the recording, so End can save the card', async () => {
  // The browser stops the recorder itself when the mic track ends; onstop never fires again.
  class DeadRecorder {
    state = 'inactive'; mimeType = 'audio/webm'
    ondataavailable: ((e: { data: Blob }) => void) | null = null
    onstop: (() => void) | null = null
    start() { this.ondataavailable?.({ data: new Blob(['voice']) }) }
    stop() {}
  }
  Object.assign(globalThis, { MediaRecorder: DeadRecorder })
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [] }) } } })
  const { recorder } = await import('./speech.ts')
  const rec = await recorder()
  const clip = await Promise.race([rec.stop(), new Promise<null>(r => setTimeout(() => r(null), 500))])
  assert.ok(clip, 'stop() settled')
  assert.equal(clip.size, 5)
})

test('a network blip restarts listening; only the 4th error in a row gives up', async () => {
  const errors: string[] = []
  const ear = listener('hi', { interim: () => {}, final: () => {}, error: c => errors.push(c) })!
  ear.start()
  const rec = FakeRec.last
  let starts = 0
  rec.start = () => { starts++ }
  const blip = () => { rec.onerror?.({ error: 'network' }); rec.onend?.() }
  blip()
  await new Promise(r => setTimeout(r, 1200))
  assert.deepEqual(errors, [], 'no error shown for one blip')
  assert.equal(starts, 1, 'listening restarted')
  blip(); blip(); blip()
  assert.deepEqual(errors, ['network'])
  ear.stop()
})

test('cook mode: the same short command twice reaches the app both times', () => {
  const fin = (t: string) => FakeRec.last.onresult?.({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: t } }] })
  const call = setup()
  fin('ruko'); fin('ruko')
  assert.deepEqual(call.finals, ['ruko'], 'the call keeps dropping Safari repeats')
  call.ear.stop()
  const finals: string[] = []
  const cook = listener('ta', { interim: () => {}, final: t => finals.push(t), error: () => {} }, { repeats: true })!
  cook.start()
  fin('ruko'); fin('ruko'); fin('aduthu'); fin('aduthu')
  assert.deepEqual(finals, ['ruko', 'ruko', 'aduthu', 'aduthu'])
  cook.stop()
})

test('cloud listening: End does not hang when the mic died mid-turn', async () => {
  // Starts live, then the browser stops it itself (mic track ended); onstop never fires again.
  class DyingRecorder {
    static last: DyingRecorder
    constructor() { DyingRecorder.last = this }
    state = 'recording'; mimeType = 'audio/webm'
    ondataavailable: ((e: { data: Blob }) => void) | null = null
    onstop: (() => void) | null = null
    start() { this.ondataavailable?.({ data: new Blob(['voice']) }) }
    stop() {}
  }
  class FakeCtx { resume() {} close() {} createAnalyser() { return { fftSize: 0, getFloatTimeDomainData() {} } } createMediaStreamSource() { return { connect() {} } } }
  Object.assign(globalThis, { MediaRecorder: DyingRecorder, AudioContext: FakeCtx })
  const { turns } = await import('./speech.ts')
  const ear = turns({} as MediaStream, { speaking: () => {}, clip: () => {} })
  ear.start()
  DyingRecorder.last.state = 'inactive'
  const settled = await Promise.race([ear.flush().then(() => true), new Promise<false>(r => setTimeout(() => r(false), 500))])
  assert.ok(settled, 'flush() settled')
  ear.stop()
})
