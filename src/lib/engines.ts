import { typedQty, vocab, type Lang } from './parse.ts'

export type EngineId = 'browser' | 'sarvam' | 'gnani' | 'wispr'
export type Keyed = Exclude<EngineId, 'browser'>
export const KEYED: Keyed[] = ['sarvam', 'gnani', 'wispr']

// Keys live only in this browser's localStorage. A key typed here is visible to anyone using this browser.
const K = { sarvam: 'vv.key.sarvam', gnani: 'vv.key.gnani', wispr: 'vv.key.wispr', engine: 'vv.engine' }
export const getKey = (e: Keyed) => localStorage.getItem(K[e]) ?? ''
export const setKey = (e: Keyed, v: string) => (v.trim() ? localStorage.setItem(K[e], v.trim()) : localStorage.removeItem(K[e]))

// api/stt.ts holds a Sarvam key on the live site, so a phone with no key still gets Sarvam.
// Docker and `npm run dev` have no /api: the probe fails and the browser listens, as before.
let server = false
export const serverReady: Promise<void> = typeof fetch === 'undefined' ? Promise.resolve()
  : fetch('/api/stt', { signal: AbortSignal.timeout(3000) }).then(r => r.json()).then((j: { on?: boolean }) => { server = j.on === true }, () => {})
export const viaServer = () => server && !getKey('sarvam')
// Credits used up or a bad server key: this visit goes back to browser listening.
export const serverOff = () => { server = false }

const usable = (e: EngineId) => e === 'browser' || !!getKey(e) || (e === 'sarvam' && server)
export const getEngine = (): EngineId => {
  const e = localStorage.getItem(K.engine) as EngineId | null
  return e && usable(e) ? e : server ? 'sarvam' : 'browser'
}
export const setEngine = (e: EngineId) => localStorage.setItem(K.engine, e)

export const ENGINE_NAME: Record<EngineId, string> = { browser: 'Browser (free)', sarvam: 'Sarvam AI', gnani: 'Gnani', wispr: 'Wispr Flow' }

export class EngineError extends Error {
  status: number
  // Our server's share for this network (api/stt.ts PER_WINDOW) is used up: waiting seconds never helps.
  full = false
  constructor(message: string, status: number) { super(message); this.status = status }
}

const LOCALE: Record<Lang, string> = { ta: 'ta-IN', hi: 'hi-IN' }
// Turns are transcribed in order, so one request that never answers would block every later turn.
const TIMEOUT_MS = 20_000

// The advice fits the cause: only a key problem is fixed in Settings; waiting fixes a busy or down service.
export function failure(status: number, name: string) {
  const why = status === 401 || status === 403 ? 'key rejected. Type below, or remove the key in Settings to use browser listening'
    : status === 402 ? 'credits used up. Type below, or remove the key in Settings to use browser listening'
    : status === 429 ? 'too many people right now. Wait a minute and say it again, or type below'
    : status >= 500 ? 'not answering right now. Wait a minute and say it again, or type below'
    : `could not understand that part. Say it again, or type below`
  return new EngineError(`${name}: ${why}.`, status)
}

// One more try is worth it only for a blip: offline (fetch throws TypeError), 429 or 5xx.
// Not a timeout (20 s already went by, and later turns wait in line), and not a bad key or a bad clip.
export const retryable = (e: unknown) => (e instanceof EngineError ? (e.status === 429 && !e.full) || e.status >= 500 : e instanceof TypeError)

// Saaras v4, codemix mode: English words stay in English, the rest in native script,
// which is the mix the parser's word list expects. Takes webm and mp4 as recorded.
async function sarvam(clip: Blob, lang: Lang, dish: string): Promise<string> {
  const type = clip.type.split(';')[0] || 'audio/webm'
  const form = new FormData()
  form.append('file', new File([clip], `turn.${type.includes('mp4') ? 'm4a' : 'webm'}`, { type }))
  form.append('model', 'saaras:v4')
  form.append('mode', 'codemix')
  form.append('language_code', LOCALE[lang])
  // Spelling hints, saaras:v4 only, max 50: the dish, then this language's staples (see vocab).
  form.append('keyterms', JSON.stringify(vocab(lang, dish).slice(0, 50)))
  const key = getKey('sarvam')
  const res = await fetch(key ? 'https://api.sarvam.ai/speech-to-text' : '/api/stt', { method: 'POST', headers: key ? { 'api-subscription-key': key } : {}, body: form, signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!res.ok) {
    const err = failure(res.status, 'Sarvam')
    // Our server says "busy" for its own per-network limit; a 429 from Sarvam itself passes through as "sarvam".
    err.full = !key && res.status === 429 && (await res.json().catch(() => ({})) as { error?: string }).error === 'busy'
    throw err
  }
  return ((await res.json()) as { transcript?: string }).transcript ?? ''
}

// Untested without an approved key. Wispr wants base64 16 kHz mono WAV.
async function wispr(clip: Blob, lang: Lang, dish: string): Promise<string> {
  const audio = await toWav16k(clip)
  const res = await fetch('https://platform-api.wisprflow.ai/api/v1/dash/api', {
    method: 'POST',
    headers: { Authorization: `Bearer ${getKey('wispr')}`, 'Content-Type': 'application/json' },
    // ponytail: the whole word list (about 60 names); Wispr warns large lists hurt, so trim to this call's names if accuracy drops.
    body: JSON.stringify({ audio, language: [lang, 'en'], context: { dictionary_context: vocab(lang, dish) } }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!res.ok) throw failure(res.status, 'Wispr Flow')
  return ((await res.json()) as { text?: string }).text ?? ''
}

// Prisma v3, codemix as with Sarvam. Gnani takes no WebM, so the clip goes as 16 kHz WAV.
// Limits: 30 s a clip (turns() caps at 25 s) and one request at a time (turns are sent in order).
async function gnani(clip: Blob, lang: Lang, dish: string): Promise<string> {
  const form = new FormData()
  form.append('audio_file', new File([await wav16k(clip)], 'turn.wav', { type: 'audio/wav' }))
  form.append('model', 'prisma-v3.0')
  form.append('format', 'codemix')
  form.append('language_code', LOCALE[lang])
  // Spelling hints, up to 200. Gnani warns context can also make results worse: compare with and without.
  form.append('keyterms', JSON.stringify(vocab(lang, dish)))
  const res = await fetch('https://api.vachana.ai/stt/v3', { method: 'POST', headers: { 'X-API-Key-ID': getKey('gnani') }, body: form, signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!res.ok) throw failure(res.status, 'Gnani')
  return ((await res.json()) as { transcript?: string }).transcript ?? ''
}

// Sarvam writes "1/2 spoon" and "0.5 spoon": captions and steps take the card's ½ style.
export const transcribe = (engine: Keyed, clip: Blob, lang: Lang, dish = '') =>
  (engine === 'sarvam' ? sarvam(clip, lang, dish) : engine === 'gnani' ? gnani(clip, lang, dish) : wispr(clip, lang, dish)).then(typedQty)

async function toWav16k(clip: Blob): Promise<string> {
  const bytes = new Uint8Array(await wav16k(clip))
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}

async function wav16k(clip: Blob): Promise<ArrayBuffer> {
  const ctx = new AudioContext()
  const decoded = await ctx.decodeAudioData(await clip.arrayBuffer())
  void ctx.close()
  const off = new OfflineAudioContext(1, Math.ceil(decoded.duration * 16000), 16000)
  const src = off.createBufferSource()
  src.buffer = decoded
  src.connect(off.destination)
  src.start()
  return wav(trimSilence((await off.startRendering()).getChannelData(0), 16000), 16000)
}

// A clip holds up to VAD.idleMs of silence before her voice and VAD.silenceMs after it, and
// services bill or upload all of it. The decoded clip is in hand here, so cutting it is free.
// Pads: 0.3 s before, so a soft first syllable survives; 0.5 s after, as Gnani asks for a closing pause.
export function trimSilence(s: Float32Array, rate: number): Float32Array {
  const frame = Math.round(rate * 0.02)
  const rms: number[] = []
  for (let i = 0; i < s.length; i += frame) {
    let sum = 0
    const end = Math.min(i + frame, s.length)
    for (let j = i; j < end; j++) sum += s[j] * s[j]
    rms.push(Math.sqrt(sum / (end - i)))
  }
  // Relative to the loudest frame, so a noisy kitchen's floor is not read as voice.
  const thr = Math.max(0.012, 0.1 * Math.max(0, ...rms))
  const first = rms.findIndex(r => r > thr)
  if (first < 0) return s
  const last = rms.findLastIndex(r => r > thr)
  return s.subarray(Math.max(0, first * frame - Math.round(rate * 0.3)), Math.min(s.length, (last + 1) * frame + Math.round(rate * 0.5)))
}

// 16-bit PCM mono WAV: 44-byte header, then samples.
export function wav(samples: Float32Array, rate: number): ArrayBuffer {
  const out = new DataView(new ArrayBuffer(44 + samples.length * 2))
  const str = (at: number, s: string) => [...s].forEach((c, i) => out.setUint8(at + i, c.charCodeAt(0)))
  str(0, 'RIFF'); out.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVE')
  str(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true)
  out.setUint32(24, rate, true); out.setUint32(28, rate * 2, true); out.setUint16(32, 2, true); out.setUint16(34, 16, true)
  str(36, 'data'); out.setUint32(40, samples.length * 2, true)
  samples.forEach((v, i) => out.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 0x7fff, true))
  return out.buffer
}
