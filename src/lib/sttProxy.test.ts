import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handle, limited } from '../../api/stt.ts'

const SITE = 'pakwaani.example'
const ask = (fields: Record<string, string | File>, headers: Record<string, string> = {}) => {
  const body = new FormData()
  for (const [k, v] of Object.entries(fields)) body.append(k, v)
  return new Request(`https://${SITE}/api/stt`, { method: 'POST', body, headers: { origin: `https://${SITE}`, host: SITE, 'x-forwarded-for': `10.0.0.${Math.random() * 250 | 0}`, ...headers } })
}
const clip = (bytes = 100) => new File([new Uint8Array(bytes)], 'turn.webm', { type: 'audio/webm' })
const ok = { file: clip(), language_code: 'hi-IN', keyterms: '["dal"]', model: 'pricier-model' }

test('the server sends Sarvam its own model and key, and passes the transcript back', async () => {
  let sent: FormData | null = null
  let headers: HeadersInit | undefined
  const res = await handle(ask(ok), ['k'], async (_url, init) => { sent = init?.body as FormData; headers = init?.headers; return Response.json({ transcript: 'do aloo' }) })
  assert.equal(res.status, 200)
  assert.deepEqual(await res.json(), { transcript: 'do aloo' })
  assert.equal(sent!.get('model'), 'saaras:v4')
  assert.equal(sent!.get('language_code'), 'hi-IN')
  assert.equal(sent!.get('keyterms'), '["dal"]')
  assert.deepEqual(headers, { 'api-subscription-key': 'k' })
})

test('the server refuses before spending credit', async () => {
  const never = async () => { throw new Error('Sarvam was called') }
  assert.equal((await handle(ask(ok), [undefined, undefined], never)).status, 503)
  assert.equal((await handle(ask(ok, { origin: 'https://other.site' }), ['k'], never)).status, 403)
  assert.equal((await handle(ask({ ...ok, language_code: 'en-US' }), ['k'], never)).status, 400)
  assert.equal((await handle(ask({ language_code: 'hi-IN' }), ['k'], never)).status, 400)
  assert.equal((await handle(ask({ ...ok, file: clip(1_000_001) }), ['k'], never)).status, 413)
})

test('a Sarvam refusal keeps its status, so the app can switch to browser listening', async () => {
  const res = await handle(ask(ok), ['k'], async () => new Response('', { status: 402 }))
  assert.equal(res.status, 402)
})

test('a spent first key falls back to the second; a good first key is the only one used', async () => {
  const used: string[] = []
  const send = (dead: string) => async (_u: unknown, init?: RequestInit) => {
    const k = (init!.headers as Record<string, string>)['api-subscription-key']
    used.push(k)
    return k === dead ? new Response('', { status: 402 }) : Response.json({ transcript: 'do aloo' })
  }
  const res = await handle(ask(ok), ['a', undefined, 'b'], send('a'))
  assert.deepEqual(await res.json(), { transcript: 'do aloo' })
  assert.deepEqual(used, ['a', 'b'])
  used.length = 0
  await handle(ask(ok), ['a', 'b'], send('none'))
  assert.deepEqual(used, ['a'])
  // both keys spent: the last status passes through
  assert.equal((await handle(ask(ok), ['a', 'b'], async () => new Response('', { status: 402 }))).status, 402)
})

test('one address gets 120 turns in 10 minutes', () => {
  const t = 1_000_000
  for (let i = 0; i < 120; i++) assert.equal(limited('1.2.3.4', t + i), false)
  assert.equal(limited('1.2.3.4', t + 121), true)
  assert.equal(limited('1.2.3.4', t + 10 * 60_000 + 200), false)
})
