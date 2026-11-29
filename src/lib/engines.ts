import type { Lang } from './parse.ts'

export type EngineId = 'browser' | 'sarvam' | 'wispr'

// Keys live only in this browser's localStorage. A key typed here is visible to
// anyone using this browser. ponytail: a server-held key behind a small proxy is the
// upgrade, so an elder opening an ask link gets cloud listening with no settings.
const K = { sarvam: 'vv.key.sarvam', wispr: 'vv.key.wispr', engine: 'vv.engine' }
export const getKey = (e: 'sarvam' | 'wispr') => localStorage.getItem(K[e]) ?? ''
export const setKey = (e: 'sarvam' | 'wispr', v: string) => (v.trim() ? localStorage.setItem(K[e], v.trim()) : localStorage.removeItem(K[e]))
export const getEngine = (): EngineId => {
  const e = localStorage.getItem(K.engine) as EngineId | null
  return e && (e === 'browser' || getKey(e)) ? e : 'browser'
}
export const setEngine = (e: EngineId) => localStorage.setItem(K.engine, e)

export const ENGINE_NAME: Record<EngineId, string> = { browser: 'Browser (free)', sarvam: 'Sarvam AI', wispr: 'Wispr Flow' }

export class EngineError extends Error {}

const LOCALE: Record<Lang, string> = { ta: 'ta-IN', hi: 'hi-IN' }
// Turns are transcribed in order, so one request that never answers would block every later turn.
const TIMEOUT_MS = 20_000

async function failure(res: Response, name: string) {
  const why = res.status === 401 || res.status === 403 ? 'key rejected' : res.status === 402 ? 'credits used up' : `error ${res.status}`
  return new EngineError(`${name}: ${why}`)
}

// Saaras v4, codemix mode: English words stay in English, the rest in native script,
// which is the mix the parser's word list expects. Takes webm and mp4 as recorded.
async function sarvam(clip: Blob, lang: Lang): Promise<string> {
  const type = clip.type.split(';')[0] || 'audio/webm'
  const form = new FormData()
  form.append('file', new File([clip], `turn.${type.includes('mp4') ? 'm4a' : 'webm'}`, { type }))
  form.append('model', 'saaras:v4')
  form.append('mode', 'codemix')
  form.append('language_code', LOCALE[lang])
  const res = await fetch('https://api.sarvam.ai/speech-to-text', { method: 'POST', headers: { 'api-subscription-key': getKey('sarvam') }, body: form, signal: AbortSignal.timeout(TIMEOUT_MS) })
  if (!res.ok) throw await failure(res, 'Sarvam')
  return ((await res.json()) as { transcript?: string }).transcript ?? ''
}

// Untested without an approved key. Wispr wants base64 16 kHz mono WAV.
async function wispr(clip: Blob, lang: Lang): Promise<string> {
  const audio = await toWav16k(clip)
  const res = await fetch('https://platform-api.wisprflow.ai/api/v1/dash/api', {
    method: 'POST',
    headers: { Authorization: `Bearer ${getKey('wispr')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ audio, language: [lang, 'en'] }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!res.ok) throw await failure(res, 'Wispr Flow')
  return ((await res.json()) as { text?: string }).text ?? ''
}

export const transcribe = (engine: Exclude<EngineId, 'browser'>, clip: Blob, lang: Lang) =>
  engine === 'sarvam' ? sarvam(clip, lang) : wispr(clip, lang)

async function toWav16k(clip: Blob): Promise<string> {
  const ctx = new AudioContext()
  const decoded = await ctx.decodeAudioData(await clip.arrayBuffer())
  void ctx.close()
  const off = new OfflineAudioContext(1, Math.ceil(decoded.duration * 16000), 16000)
  const src = off.createBufferSource()
  src.buffer = decoded
  src.connect(off.destination)
  src.start()
  const pcm = (await off.startRendering()).getChannelData(0)
  const bytes = new Uint8Array(wav(pcm, 16000))
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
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
