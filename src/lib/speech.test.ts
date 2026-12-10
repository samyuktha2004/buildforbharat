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

test('cloud listening: a cook who talks on ends a turn at a short pause after 8 s, not at 25 s', async t => {
  t.mock.timers.enable({ apis: ['setInterval', 'Date'] })
  class Rec { state = 'recording'; mimeType = 'audio/webm'; ondataavailable: ((e: { data: Blob }) => void) | null = null; onstop: (() => void) | null = null
    start() {} stop() { this.state = 'inactive'; this.onstop?.() } }
  let level = 0
  class Ctx { resume() {} close() {} createMediaStreamSource() { return { connect() {} } }
    createAnalyser() { return { fftSize: 1024, getFloatTimeDomainData(b: Float32Array) { b.fill(level) } } } }
  Object.assign(globalThis, { MediaRecorder: Rec, AudioContext: Ctx })
  const { turns } = await import('./speech.ts')
  const cuts: number[] = []
  const ear = turns({} as MediaStream, { speaking: () => {}, clip: (_b, ms) => cuts.push(ms) })
  ear.start()
  // Conversational: 2 s of talk, then a 0.6 s breath, over and over. Never a 1.2 s silence.
  for (let ms = 0; ms < 20000 && !cuts.length; ms += 50) { level = ms % 2600 < 2000 ? 0.2 : 0; t.mock.timers.tick(50) }
  assert.equal(cuts.length, 1, 'the turn ended before 20 s')
  assert.ok(cuts[0] > 8000 && cuts[0] < 11000, `cut at the first breath after 8 s, not earlier: ${cuts[0]} ms`)
  ear.stop()
})

test('say: a line made of recorded parts plays the parts in turn; a line with one unrecorded part uses the phone voice whole', async () => {
  const played: string[] = []
  class FakeAudio { onended: (() => void) | null = null; onpause = null; onerror = null; src: string
    constructor(src: string) { this.src = src }
    play() { played.push(this.src); setTimeout(() => this.onended?.()); return Promise.resolve() }
    pause() {} }
  const spoken: string[] = []
  Object.assign(globalThis, { Audio: FakeAudio, speechSynthesis: { cancel() {}, getVoices: () => [], speak(u: { text: string; onend?: () => void }) { spoken.push(u.text); setTimeout(() => u.onend?.()) } },
    SpeechSynthesisUtterance: class { text: string; constructor(text: string) { this.text = text } } })
  ;(globalThis as { window: object }).window = { ...(globalThis as { window: object }).window, speechSynthesis: globalThis.speechSynthesis }
  const { CLIPS } = await import('./promptClips.ts')
  const { say } = await import('./speech.ts')
  Object.assign(CLIPS, { 'கடுகு': '/name.mp3', 'எத்தனை ஸ்பூன் இருக்கும்?': '/end.mp3' })
  await say('கடுகு, எத்தனை ஸ்பூன் இருக்கும்?', 'ta')
  assert.deepEqual(played, ['/name.mp3', '/end.mp3'])
  assert.deepEqual(spoken, [])
  await say('பீட்ரூட், எத்தனை ஸ்பூன் இருக்கும்?', 'ta')
  assert.deepEqual(played, ['/name.mp3', '/end.mp3'], 'no clip plays when one part has none')
  assert.equal(spoken.length, 1)
})

test('say: an intro is read in the Indian English voice before the recorded greeting', async () => {
  const { CLIPS } = await import('./promptClips.ts')
  const { say } = await import('./speech.ts')
  const order: string[] = []
  const g = globalThis as unknown as { Audio: { prototype: { play: () => Promise<void> } }; speechSynthesis: { speak: (u: { text: string; lang: string; onend?: () => void }) => void } }
  g.speechSynthesis.speak = u => { order.push(`${u.lang}: ${u.text}`); setTimeout(() => u.onend?.()) }
  const play = g.Audio.prototype.play
  g.Audio.prototype.play = function (this: { src: string; onended?: () => void }) { order.push(`clip ${this.src}`); setTimeout(() => this.onended?.()); return Promise.resolve() }
  Object.assign(CLIPS, { 'வணக்கம்! உங்க ரெசிபி சொல்லுங்க.': '/hello.mp3' })
  await say('வணக்கம்! உங்க ரெசிபி சொல்லுங்க.', 'ta', 'Mir. Mango pachadi.')
  assert.deepEqual(order, ['en-IN: Mir.', 'en-IN: Mango pachadi.', 'clip /hello.mp3'])
  g.Audio.prototype.play = play
})

test('warm: a clip fetched before the call plays from memory, not from the network', async () => {
  const { CLIPS } = await import('./promptClips.ts')
  const { say, warm } = await import('./speech.ts')
  const g = globalThis as unknown as { fetch: unknown; Audio: { prototype: { play: () => Promise<void> } } }
  const fetched: string[] = []
  const realFetch = g.fetch
  g.fetch = async (src: string) => { fetched.push(src); return new Response(new Blob(['mp3'])) }
  const srcs: string[] = []
  const play = g.Audio.prototype.play
  g.Audio.prototype.play = function (this: { src: string; onended?: () => void }) { srcs.push(this.src); setTimeout(() => this.onended?.()); return Promise.resolve() }
  warm('ta')
  warm('ta')
  await new Promise(r => setTimeout(r, 10))
  assert.ok(fetched.length > 50 && fetched.every(s => s.includes('/ta-')), 'only Tamil clips are fetched')
  assert.equal(new Set(fetched).size, fetched.length, 'a second warm() fetches nothing again')
  await say(Object.keys(CLIPS).find(t => CLIPS[t] === '/prompt/ta-got.mp3')!, 'ta')
  assert.match(srcs[0], /^blob:/)
  g.Audio.prototype.play = play
  g.fetch = realFetch
})
