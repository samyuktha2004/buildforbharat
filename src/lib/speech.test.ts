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
