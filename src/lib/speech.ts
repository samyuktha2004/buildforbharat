import type { Lang } from './parse.ts'
import { joinWebm } from './webm.ts'
import { CLIPS } from './promptClips.ts'

const LOCALE: Record<Lang | 'en', string> = { ta: 'ta-IN', hi: 'hi-IN', en: 'en-IN' }

type Rec = {
  lang: string; continuous: boolean; interimResults: boolean
  start(): void; stop(): void; abort(): void
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}
const SR = (window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec })
const RecCtor = SR.SpeechRecognition ?? SR.webkitSpeechRecognition

export const canRecognise = !!RecCtor

let playing: HTMLAudioElement | null = null

export const hasClip = (text: string) => text in CLIPS

// Vercel has the browser re-check a file before each play: a round trip per clip, and a gap mid-question.
// A call fetches its language's clips (about 1 MB) into memory once; a clip not in yet plays from the network.
const held = new Map<string, string>()
export function warm(lang: Lang) {
  for (const src of Object.values(CLIPS)) {
    if (held.has(src) || !src.includes(`/${lang}-`)) continue
    held.set(src, src)
    fetch(src).then(r => (r.ok ? r.blob() : Promise.reject(new Error(String(r.status))))).then(b => { held.set(src, URL.createObjectURL(b)) }, () => held.delete(src))
  }
}

// Stops whatever the app is saying, recorded or synthetic.
// Raised by hush(): a line read sentence by sentence stops between sentences too.
let talk = 0
export function hush() {
  talk++
  playing?.pause()
  playing = null
  if ('speechSynthesis' in window) speechSynthesis.cancel()
}

// Fixed lines play their recorded clip: many phones have no Tamil voice. A line made of recorded
// parts ("கடுகு, எத்தனை ஸ்பூன்?") plays them in turn. Anything else, or a blocked play(), is synthesised.
// intro: words typed in English letters (asker, dish), read first in the phone's Indian English voice,
// like a station name in a train announcement. Almost every phone has that voice; many have no Tamil one.
export async function say(text: string, lang: Lang, intro = ''): Promise<void> {
  hush()
  const me = talk
  if (intro) { await synth(intro, 'en'); if (me !== talk) return }
  const parts = text.split(', ')
  // All parts or none: one sentence never mixes the recorded voice and the phone voice.
  const srcs = CLIPS[text] ? [CLIPS[text]] : parts.length > 1 && parts.every(t => CLIPS[t]) ? parts.map(t => CLIPS[t]) : []
  // Made up front, so the next part loads while this one plays.
  const audios = srcs.map(src => new Audio(held.get(src) ?? src))
  for (const [k, a] of audios.entries()) {
    playing = a
    const ok = await new Promise<boolean>(resolve => {
      // A pause is hush() from a newer line or Skip: the caller moves on, as with cancel().
      const end = () => { clearTimeout(cap); resolve(true) }
      // A slow or stalled clip is stopped, so it cannot start late over the speaker.
      const cap = setTimeout(() => { a.pause(); end() }, 15000)
      a.onended = end
      a.onpause = end
      a.onerror = () => { clearTimeout(cap); resolve(false) }
      a.play().catch(() => { clearTimeout(cap); resolve(false) })
    })
    const current = playing === a
    if (current) playing = null
    // A newer line took over: never fall back to speaking this old one.
    if (!current || me !== talk) return
    if (!ok) { console.warn('say: clip failed, using the browser voice'); return synth(k ? parts.slice(k).join(', ') : text, lang) }
    if (k === audios.length - 1) return
  }
  return synth(text, lang)
}

// Chrome loads its voice list on the first call. A line spoken before then gets the default English voice.
if (typeof speechSynthesis !== 'undefined') speechSynthesis.getVoices()

// A short pause after each sentence, so a long step is not read as one run.
async function synth(text: string, lang: Lang | 'en'): Promise<void> {
  const me = talk
  const sentences = text.split(/(?<=[.।?!])\s+/).filter(s => s.trim())
  for (const [k, s] of sentences.entries()) {
    if (me !== talk || !(await sentence(s, lang))) return
    if (k < sentences.length - 1) await new Promise(r => setTimeout(r, 350))
  }
}

// Resolves false when cut off, so the next sentence does not start.
function sentence(text: string, lang: Lang | 'en'): Promise<boolean> {
  return new Promise(resolve => {
    if (!('speechSynthesis' in window)) return resolve(false)
    // A phone with no Tamil or Hindi voice reads the line in English: it skips the script but says "question mark" aloud.
    const u = new SpeechSynthesisUtterance(text.replace(/[?!…]/g, ' '))
    u.lang = LOCALE[lang]
    // Older listeners follow synthetic speech better a little slower.
    u.rate = 0.9
    const voice = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith(LOCALE[lang]))
    if (voice) u.voice = voice
    // Chrome can drop an utterance spoken right after cancel() and never fire onend.
    // Callers await this before saving, so it must settle: cap at a generous speaking time.
    const cap = setTimeout(() => { console.warn('say: no end event, moving on'); resolve(true) }, Math.max(3000, text.length * 120))
    u.onend = () => { clearTimeout(cap); resolve(true) }
    u.onerror = e => { clearTimeout(cap); resolve(e.error !== 'interrupted' && e.error !== 'canceled') }
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  })
}

// Recognition stops on its own after silence in every browser, so it restarts
// itself until stop() is called. paused stops it hearing the app's own voice.
// Safari never marks results final, so a draft that is silent for SILENCE_MS
// counts as a finished line; abort() then clears Safari's result buffer.
const SILENCE_MS = 1500

// repeats: cook mode, where "aduthu, aduthu" is two steps. Cost: a Safari resend can move a step twice.
export function listener(lang: Lang, on: { interim(t: string): void; final(t: string): void; error(code: string): void }, opts: { repeats?: boolean } = {}) {
  if (!RecCtor) return null
  let live = false
  let paused = false
  let draft = ''
  let timer: ReturnType<typeof setTimeout> | undefined
  const rec = new RecCtor()
  rec.lang = LOCALE[lang]
  rec.continuous = true
  rec.interimResults = true

  // Safari can send a line again after abort(), sometimes with a word in front
  // (seen 13.6 s later). Only repeats inside 20 s are dropped, so a real repeat survives.
  let last = ''
  let lastAt = 0
  const emit = (text: string) => {
    if (Date.now() - lastAt > 20_000) last = ''
    let t = text.trim()
    if (!opts.repeats && last && t.includes(last)) t = t.replace(last, '').trim()
    if (!opts.repeats && t.split(/\s+/).filter(Boolean).length < 2 && last && text.includes(last)) return
    if (!t) return
    last = text.trim()
    lastAt = Date.now()
    on.final(t)
  }

  const flush = () => {
    clearTimeout(timer)
    const t = draft.trim()
    draft = ''
    on.interim('')
    if (!t) return
    emit(t)
    rec.abort()
  }

  let netFails = 0
  rec.onresult = e => {
    netFails = 0
    let fin = ''
    for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) fin += e.results[i][0].transcript
    draft = Array.from(e.results).filter(r => !r.isFinal).map(r => r[0].transcript).join(' ')
    clearTimeout(timer)
    if (fin.trim()) emit(fin)
    on.interim(draft)
    if (draft.trim()) timer = setTimeout(flush, SILENCE_MS)
  }
  rec.onerror = e => {
    if (e.error === 'no-speech' || e.error === 'aborted') return
    // Chrome recognises on a server. One network blip must not end listening for the whole call.
    if (e.error === 'network' && ++netFails <= 3) return console.warn(`speech: network error, restart ${netFails}/3`)
    live = false
    on.error(e.error)
  }
  const restart = () => { if (live && !paused) try { rec.start() } catch { /* already started */ } }
  rec.onend = () => { if (netFails) setTimeout(restart, netFails * 1000); else restart() }
  return {
    start() { live = true; paused = false; try { rec.start() } catch { /* already started */ } },
    flush,
    pause() { paused = true; clearTimeout(timer); draft = ''; rec.abort() },
    resume() { if (live) { paused = false; try { rec.start() } catch { /* already started */ } } },
    stop() { live = false; clearTimeout(timer); rec.abort() },
  }
}

const WEBM = 'audio/webm;codecs=opus'

// The voice before a stop and after it, as one file. WebM joins byte for byte; any other
// format (older Safari's MP4) is decoded and written as 16 kHz WAV, about 1.9 MB a minute.
// null: neither works, so the caller keeps the first part.
export async function joinAudio(a: Blob, b: Blob): Promise<Blob | null> {
  if (!a.size) return b
  if (!b.size) return a
  const [x, y] = await Promise.all([a, b].map(p => p.arrayBuffer().then(d => new Uint8Array(d))))
  const j = joinWebm(x, y)
  if (j) return new Blob([j as BlobPart], { type: a.type || 'audio/webm' })
  try {
    const bufs = await Promise.all([x, y].map(d => new OfflineAudioContext(1, 1, 16000).decodeAudioData(d.slice().buffer)))
    return wav(bufs.map(buf => buf.getChannelData(0)), 16000)
  } catch { return null }
}

function wav(parts: Float32Array[], rate: number) {
  const n = parts.reduce((s, p) => s + p.length, 0)
  const v = new DataView(new ArrayBuffer(44 + n * 2))
  const str = (o: number, s: string) => [...s].forEach((c, k) => v.setUint8(o + k, c.charCodeAt(0)))
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true)
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true)
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, n * 2, true)
  let o = 44
  for (const p of parts) for (const s of p) { v.setInt16(o, Math.max(-1, Math.min(1, s)) * 0x7fff, true); o += 2 }
  return new Blob([v], { type: 'audio/wav' })
}

export async function recorder() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  // 24 kbps Opus is clear for speech: 30 minutes is about 4 MB (the 128 kbps default: 27 MB).
  // WebM where the browser has it, so a call that stopped and resumed joins with no re-encode.
  const media = new MediaRecorder(stream, { audioBitsPerSecond: 24000, ...(MediaRecorder.isTypeSupported?.(WEBM) ? { mimeType: WEBM } : {}) })
  const chunks: Blob[] = []
  media.ondataavailable = e => chunks.push(e.data)
  // A chunk every second, so a draft saved mid-call holds the voice up to then.
  media.start(1000)
  return {
    stream,
    soFar: () => new Blob(chunks, { type: media.mimeType }),
    // A phone call can end the mic track; the recorder is then inactive for good.
    alive: () => media.state !== 'inactive',
    pause: () => { if (media.state === 'recording') media.pause() },
    resume: () => { if (media.state === 'paused') media.resume() },
    stop: () =>
      new Promise<Blob>(resolve => {
        const done = () => {
          stream.getTracks().forEach(t => t.stop())
          resolve(new Blob(chunks, { type: media.mimeType }))
        }
        // A mic that died mid-call (headset pulled, phone call) already stopped the recorder; onstop will not fire again.
        if (media.state === 'inactive') return done()
        media.onstop = done
        media.stop()
      }),
  }
}

// Tuning knobs for the turn cutter. Raise minLevel or ratio in a noisy kitchen.
// Cloud speech bills every second sent, silence too: idleMs caps the silence before she speaks.
// silenceMs stays long, because elders pause mid-sentence. maxMs stays under Sarvam's 30 s limit.
// After longMs a turn ends at a phrase gap (pauseMs): a cook who talks on without a 1.2 s pause
// made one 25 s turn, one step, and cook mode played it all for that step.
export const VAD = { minLevel: 0.012, ratio: 3, silenceMs: 1200, idleMs: 2000, maxMs: 25000, minVoiceMs: 400, longMs: 8000, pauseMs: 500 }

// Cuts the mic stream into one audio clip per spoken turn, by volume alone, so it
// works where browser recognition does not (Safari Tamil). Same controls as listener().
// A clip recorder runs all the time, so the first syllable is never cut off.
export function turns(stream: MediaStream, on: { speaking(v: boolean): void; clip(b: Blob, ms: number, voiceMs: number): void }) {
  const ctx = new AudioContext()
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 1024
  ctx.createMediaStreamSource(stream).connect(analyser)
  const buf = new Float32Array(analyser.fftSize)

  let seg: MediaRecorder | null = null
  let chunks: Blob[] = []
  let segAt = 0
  let voiceMs = 0
  let lastVoiceAt = 0
  let speaking = false
  let floor = VAD.minLevel
  let loop: ReturnType<typeof setInterval> | undefined

  const begin = () => {
    // Each recorder keeps its own list: its data arrives after stop(), when the next clip has begun.
    const mine: Blob[] = []
    chunks = mine
    // 32 kbps Opus: above the 28 kbps that speech recognisers recommend, and about 4 KB a second to upload.
    seg = new MediaRecorder(stream, { audioBitsPerSecond: 32000 })
    seg.ondataavailable = e => mine.push(e.data)
    seg.start()
    segAt = Date.now()
    voiceMs = 0
    speaking = false
  }
  const end = (keep: boolean) =>
    new Promise<void>(resolve => {
      const r = seg
      if (!r) return resolve()
      seg = null
      const got = chunks
      const enough = keep && voiceMs >= VAD.minVoiceMs
      const ms = Date.now() - segAt, voice = voiceMs
      r.onstop = () => { if (enough) on.clip(new Blob(got, { type: r.mimeType }), ms, voice); resolve() }
      // A mic that died mid-turn already stopped the recorder; onstop will not fire again, and End would hang.
      if (r.state === 'inactive') r.onstop(new Event('stop'))
      else r.stop()
      if (speaking) on.speaking(false)
      speaking = false
    })
  const tick = () => {
    analyser.getFloatTimeDomainData(buf)
    let sum = 0
    for (const v of buf) sum += v * v
    const rms = Math.sqrt(sum / buf.length)
    const now = Date.now()
    const loud = rms > Math.max(VAD.minLevel, floor * VAD.ratio)
    if (!loud && !speaking) floor = floor * 0.95 + rms * 0.05
    if (loud) {
      lastVoiceAt = now
      voiceMs += 50
      if (!speaking) { speaking = true; on.speaking(true) }
    }
    if (!seg) return
    const quiet = now - lastVoiceAt, long = now - segAt
    if (speaking && (quiet > VAD.silenceMs || (long > VAD.longMs && quiet > VAD.pauseMs) || long > VAD.maxMs)) { void end(true); begin() }
    else if (!speaking && now - segAt > VAD.idleMs) { void end(false); begin() }
  }

  return {
    // start() and resume() can each arrive twice (a pause during the greeting): never two loops or two clips.
    start() { void ctx.resume(); clearInterval(loop); if (!seg) begin(); loop = setInterval(tick, 50) },
    // Resolves once the last clip has reached on.clip, so End can wait for it.
    async flush() { clearInterval(loop); await end(true) },
    pause() { clearInterval(loop); void end(false) },
    resume() { clearInterval(loop); if (!seg) begin(); loop = setInterval(tick, 50) },
    stop() { clearInterval(loop); void end(false); void ctx.close() },
  }
}
