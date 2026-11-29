import type { Lang } from './parse.ts'

const LOCALE: Record<Lang, string> = { ta: 'ta-IN', hi: 'hi-IN' }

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

export function say(text: string, lang: Lang): Promise<void> {
  return new Promise(resolve => {
    if (!('speechSynthesis' in window)) return resolve()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = LOCALE[lang]
    // Older listeners follow synthetic speech better a little slower.
    u.rate = 0.9
    const voice = speechSynthesis.getVoices().find(v => v.lang.replace('_', '-').startsWith(LOCALE[lang]))
    if (voice) u.voice = voice
    // Chrome can drop an utterance spoken right after cancel() and never fire onend.
    // Callers await this before saving, so it must settle: cap at a generous speaking time.
    const cap = setTimeout(() => { console.warn('say: no end event, moving on'); resolve() }, Math.max(3000, text.length * 120))
    u.onend = () => { clearTimeout(cap); resolve() }
    u.onerror = () => { clearTimeout(cap); resolve() }
    speechSynthesis.cancel()
    speechSynthesis.speak(u)
  })
}

// Recognition stops on its own after silence in every browser, so it restarts
// itself until stop() is called. paused stops it hearing the app's own voice.
// Safari never marks results final, so a draft that is silent for SILENCE_MS
// counts as a finished line; abort() then clears Safari's result buffer.
const SILENCE_MS = 1500

export function listener(lang: Lang, on: { interim(t: string): void; final(t: string): void; error(code: string): void }) {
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
    if (last && t.includes(last)) t = t.replace(last, '').trim()
    if (t.split(/\s+/).filter(Boolean).length < 2 && last && text.includes(last)) return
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

  rec.onresult = e => {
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
    live = false
    on.error(e.error)
  }
  rec.onend = () => { if (live && !paused) try { rec.start() } catch { /* already started */ } }
  return {
    start() { live = true; paused = false; try { rec.start() } catch { /* already started */ } },
    flush,
    pause() { paused = true; clearTimeout(timer); draft = ''; rec.abort() },
    resume() { if (live) { paused = false; try { rec.start() } catch { /* already started */ } } },
    stop() { live = false; clearTimeout(timer); rec.abort() },
  }
}

export async function recorder() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const media = new MediaRecorder(stream)
  const chunks: Blob[] = []
  media.ondataavailable = e => chunks.push(e.data)
  media.start()
  return {
    stream,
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
export const VAD = { minLevel: 0.012, ratio: 3, silenceMs: 1200, idleMs: 8000, maxMs: 25000, minVoiceMs: 400 }

// Cuts the mic stream into one audio clip per spoken turn, by volume alone, so it
// works where browser recognition does not (Safari Tamil). Same controls as listener().
// A clip recorder runs all the time, so the first syllable is never cut off.
export function turns(stream: MediaStream, on: { speaking(v: boolean): void; clip(b: Blob): void }) {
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
    chunks = []
    seg = new MediaRecorder(stream)
    seg.ondataavailable = e => chunks.push(e.data)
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
      r.onstop = () => { if (enough) on.clip(new Blob(got, { type: r.mimeType })); resolve() }
      r.stop()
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
    if (speaking && (now - lastVoiceAt > VAD.silenceMs || now - segAt > VAD.maxMs)) { void end(true); begin() }
    else if (!speaking && now - segAt > VAD.idleMs) { void end(false); begin() }
  }

  return {
    start() { void ctx.resume(); begin(); loop = setInterval(tick, 50) },
    // Resolves once the last clip has reached on.clip, so End can wait for it.
    async flush() { clearInterval(loop); await end(true) },
    pause() { clearInterval(loop); void end(false) },
    resume() { begin(); loop = setInterval(tick, 50) },
    stop() { clearInterval(loop); void end(false); void ctx.close() },
  }
}
