import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handle, newSession, numbersIn, type Session } from './parse.ts'
import { checkMethod, tidy, type Source } from './method.ts'
import { SAMPLES } from './samples.ts'

// The Tamil sample, run through the real parser.
const sample = (): Source => {
  let s: Session = newSession('ta')
  for (const l of SAMPLES.ta.lines) s = handle(s, l).session
  return { lang: 'ta', steps: s.steps, ingredients: s.ingredients }
}
const src = sample()
const turnsWithIngredients = [...new Set(src.ingredients.map(i => i.step))]
// A method that cites every spoken turn, so coverage always holds unless a test removes it.
const good = () => src.steps.map((_, i) => ({ t: `Step from line ${i + 1}`.replace(/\d+/, ''), from: [i] }))

test('numbersIn reads digits, Tamil and Devanagari digits, fractions and number words', () => {
  assert.deepEqual([...numbersIn('rendu maanga, 3 spoon')].sort(), [2, 3])
  assert.deepEqual([...numbersIn('௩ ஸ்பூன், ५ मिनट')].sort(), [3, 5])
  assert.deepEqual([...numbersIn('½ spoon')], [0.5])
})

test('a clean method passes and is tidied', () => {
  const m = good()
  m[0].t = '1. **Peel** the   mangoes'
  const out = checkMethod(m, src, 'en')
  assert.equal(out?.[0].t, 'Peel the mangoes')
})

test('an invented amount fails', () => {
  const m = good()
  const k = turnsWithIngredients[0]
  m[k].t = 'Add 7 spoons of oil'
  assert.equal(checkMethod(m, src, 'en'), null)
})

test('an amount that was said passes, in words or digits', () => {
  const m = good()
  const k = src.steps.findIndex(s => /rendu maanga/i.test(s))
  m[k].t = 'Peel 2 mangoes and cut them small'
  assert.ok(checkMethod(m, src, 'en'))
})

test('dropping a turn that named an ingredient fails', () => {
  const k = turnsWithIngredients[0]
  const m = good().filter(s => s.from[0] !== k)
  assert.equal(checkMethod(m, src, 'en'), null)
})

test('a line number that does not exist fails', () => {
  const m = good()
  m[0].from = [99]
  assert.equal(checkMethod(m, src, 'en'), null)
})

test('script must match the reading', () => {
  assert.equal(checkMethod(good(), src, 'native'), null, 'native steps with no Tamil script')
  const tamil = good().map(s => ({ ...s, t: 'மாங்காயை நறுக்கவும்' }))
  assert.ok(checkMethod(tamil, src, 'native'))
  assert.equal(checkMethod(tamil, src, 'roman'), null, 'romanised steps with Tamil script')
})

test('digits from another script fail', () => {
  const m = good()
  m[0].t = 'Cook for ৫ minutes'
  assert.equal(checkMethod(m, src, 'en'), null)
})

test('tidy returns null on a cut-off answer, a rejected key or a network error', async () => {
  const real = globalThis.fetch
  const reply = (body: unknown, status = 200) => async () => new Response(JSON.stringify(body), { status })
  const content = JSON.stringify({ steps: good().map(s => ({ t: s.t, from: s.from.map(f => f + 1) })) })
  try {
    globalThis.fetch = reply({ choices: [{ finish_reason: 'stop', message: { content } }] }) as typeof fetch
    assert.ok(await tidy(src, 'en', 'k'), 'good answer')
    globalThis.fetch = reply({ choices: [{ finish_reason: 'length', message: { content } }] }) as typeof fetch
    assert.equal(await tidy(src, 'en', 'k'), null, 'cut off')
    globalThis.fetch = reply({ error: 'bad key' }, 403) as typeof fetch
    assert.equal(await tidy(src, 'en', 'k'), null, 'rejected key')
    globalThis.fetch = (async () => { throw new TypeError('offline') }) as typeof fetch
    assert.equal(await tidy(src, 'en', 'k'), null, 'network error')
    assert.equal(await tidy(src, 'en', ''), null, 'no key: no call')
  } finally {
    globalThis.fetch = real
  }
})

test('a tidied method that drops a spoken time fails', () => {
  const timed: Source = { lang: 'hi', steps: ['teen seeti aane do'], ingredients: [] }
  assert.ok(checkMethod([{ t: 'Pressure cook for 3 whistles', from: [0] }], timed, 'en'))
  assert.equal(checkMethod([{ t: 'Pressure cook it', from: [0] }], timed, 'en'), null)
})
