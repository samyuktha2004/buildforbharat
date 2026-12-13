// Holds the Sarvam key, so a phone with no key (an elder on an ask link) still gets cloud listening.
// Same request src/lib/engines.ts sends Sarvam. The server sets the model, so a caller cannot pick a dearer one.
const SARVAM = 'https://api.sarvam.ai/speech-to-text'
const LANGS = ['ta-IN', 'hi-IN']
// A 25 s turn at 32 kbps is about 100 KB.
const MAX_BYTES = 1_000_000
const WINDOW_MS = 10 * 60_000
// About 3 recipe calls. A venue's shared Wi-Fi is one IP, so not lower.
const PER_WINDOW = 120
// ponytail: memory of one warm instance, reset on a cold start. A shared store (Upstash) if abuse shows up.
const hits = new Map<string, number[]>()

const json = (body: unknown, status = 200) => Response.json(body, { status })

export const limited = (ip: string, now = Date.now()) => {
  const recent = (hits.get(ip) ?? []).filter(t => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > PER_WINDOW
}

// Statuses where a second key may still work: refused, out of credit, or rate limited.
const SPENT = [401, 402, 403, 429]

export async function handle(req: Request, keys: (string | undefined)[], send: typeof fetch = fetch): Promise<Response> {
  const list = keys.filter((k): k is string => !!k)
  if (!list.length) return json({ error: 'not set' }, 503)
  // Stops other sites' pages only: any script can fake Origin. The free credit balance is the real cap.
  const origin = req.headers.get('origin')
  const host = req.headers.get('x-forwarded-host') ?? req.headers.get('host')
  const from = (() => { try { return new URL(origin ?? '').host } catch { return '' } })()
  if (!host || from !== host) return json({ error: 'wrong site' }, 403)
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) return json({ error: 'clip too long' }, 413)
  if (limited(req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown')) return json({ error: 'busy' }, 429)
  const form = await req.formData().catch(() => null)
  const file = form?.get('file')
  const lang = form?.get('language_code')
  if (!(file instanceof File) || typeof lang !== 'string' || !LANGS.includes(lang)) return json({ error: 'bad request' }, 400)
  if (file.size > MAX_BYTES) return json({ error: 'clip too long' }, 413)
  const out = new FormData()
  out.append('file', file)
  out.append('model', 'saaras:v4')
  out.append('mode', 'codemix')
  out.append('language_code', lang)
  const terms = form?.get('keyterms')
  if (typeof terms === 'string' && terms.length <= 4000) out.append('keyterms', terms)
  let res: Response | null = null
  for (const key of list) {
    res = await send(SARVAM, { method: 'POST', headers: { 'api-subscription-key': key }, body: out, signal: AbortSignal.timeout(18_000) }).catch(() => null)
    if (!res || !SPENT.includes(res.status)) break
  }
  if (!res) return json({ error: 'not answering' }, 504)
  // The status passes through: 401, 402 or 403 tells the app to switch to browser listening.
  if (!res.ok) return json({ error: 'sarvam' }, res.status)
  const { transcript = '' } = (await res.json()) as { transcript?: string }
  return json({ transcript })
}

// Keys are tried in order. The second one is the demo fallback.
const keys = () => [process.env.SARVAM_API_KEY, process.env.SARVAM_API_KEY_2]
export const GET = () => json({ on: keys().some(Boolean) })
export const POST = (req: Request) => handle(req, keys())
