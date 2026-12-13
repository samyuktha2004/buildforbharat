import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handle, newSession, numbersIn, type Session } from './parse.ts'
import { checkMethod, READINGS, tidy, type Source } from './method.ts'
import { HEARD } from './sampleHeard.ts'
import { METHOD } from './sampleMethod.ts'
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
// Each step carries its line's numbers, because a dropped amount fails.
const good = () => src.steps.map((l, i) => ({ t: `Step ${[...numbersIn(l)].join(' ')}`, from: [i] }))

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
  const k = src.steps.findIndex(s => /oru maanga/i.test(s))
  m[k].t = 'Peel 1 mango and cut it small'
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
  const tamil = good().map(s => ({ ...s, t: s.t.replace('Step', 'மாங்காயை நறுக்கவும்') }))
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

// A live Hindi reply turned "दो आलू, एक गोभी काट लो" into "आलू और गोभी को काट लें".
test('a tidied method that drops an amount said in that line fails; an amount from a follow-up need not appear', () => {
  let s: Session = newSession('hi')
  for (const l of HEARD.hi) s = handle(s, l).session
  const hi: Source = { lang: 'hi', steps: s.steps, ingredients: s.ingredients }
  const kept = METHOD.hi.native.map(x => ({ ...x }))
  assert.ok(checkMethod(kept, hi, 'native'))
  kept[0].t = 'आलू और गोभी को काट लें।'
  assert.equal(checkMethod(kept, hi, 'native'), null, 'two potatoes and one cauliflower dropped')
  // "थोड़ा जीरा" was asked about and answered ½ spoon on another line: the step keeps "थोड़ा".
  assert.equal(hi.ingredients.find(i => i.key === 'cumin')?.std, '½ spoon')
  assert.ok(!numbersIn(hi.steps[1]).has(0.5))
})

test('a tidied method that drops a heat or doneness sign fails, in any reading', () => {
  const said: Source = { lang: 'hi', steps: ['masala ko dheemi aanch pe tel chhodne tak bhuno'], ingredients: [] }
  assert.ok(checkMethod([{ t: 'Fry the masala on low heat until the oil separates', from: [0] }], said, 'en'))
  assert.ok(checkMethod([{ t: 'Masala ko dheemi aanch pe tel chhodne tak bhuno', from: [0] }], said, 'roman'))
  assert.equal(checkMethod([{ t: 'Fry the masala on low heat', from: [0] }], said, 'en'), null, 'oil separating dropped')
  assert.equal(checkMethod([{ t: 'Fry the masala in oil until done', from: [0] }], said, 'en'), null)
  const ta: Source = { lang: 'ta', steps: ['பச்சை வாசனை போகும் வரை வதக்குங்க'], ingredients: [] }
  assert.ok(checkMethod([{ t: 'pachai vaasanai pogum varai vadhakkunga', from: [0] }], ta, 'roman'), 'a doubled vowel is the same word')
  // "sim" is a word: "simla mirch" (capsicum) is no heat sign.
  assert.ok(checkMethod([{ t: 'Add the capsicum', from: [0] }], { lang: 'hi', steps: ['simla mirch daalo'], ingredients: [] }, 'en'))
})

test('a Tanglish step that misspells an ingredient into another word fails', () => {
  let t: Session = newSession('ta')
  t = handle(t, 'வெங்காயம் தக்காளி போட்டு வதக்குங்க').session
  const ta: Source = { lang: 'ta', steps: t.steps, ingredients: t.ingredients }
  assert.ok(checkMethod([{ t: 'vengaayam thakkali pottu vadhakkunga', from: [0] }], ta, 'roman'))
  assert.equal(checkMethod([{ t: 'vennayam thakkali pottu vadhakkunga', from: [0] }], ta, 'roman'), null, 'a live reply: vennai is butter')
})

// A real Sarvam call wrote "1/4 spoon cumin" for "kaal spoon", and the check read it as 1 and 4.
test('numbersIn reads written fractions as one number', () => {
  assert.deepEqual([...numbersIn('Add 1/4 spoon cumin')], [0.25])
  assert.ok(numbersIn('1 1/2 cup rice').has(1.5))
})

test('a line that only lists a food and its amount may be left out; a line with an action may not', () => {
  let s: Session = newSession('ta')
  for (const l of ['5 உருளைக்கிழங்கு.', 'தோலை நல்லா உரிச்சிட்டு பொடி பொடியா நறுக்கிக்கோ.', 'அரை spoon கடுகு போடு.']) s = handle(s, l).session
  const two: Source = { lang: 'ta', steps: s.steps, ingredients: s.ingredients }
  assert.ok(checkMethod([{ t: 'Peel and chop the potatoes', from: [1] }, { t: 'Add ½ spoon mustard', from: [2] }], two, 'en'), '"5 potatoes" is in the ingredient list')
  assert.equal(checkMethod([{ t: 'Peel and chop the potatoes', from: [0, 1] }], two, 'en'), null, '"add mustard" is an action and was dropped')
})

test('tidy tries once more when a reply fails the checks, never after a network error', async () => {
  const real = globalThis.fetch
  const ok = JSON.stringify({ steps: good().map(s => ({ t: s.t, from: s.from.map(f => f + 1) })) })
  const bad = JSON.stringify({ steps: good().map(s => ({ t: 'Add 7 spoons of oil', from: s.from.map(f => f + 1) })) })
  const answer = (content: string) => new Response(JSON.stringify({ choices: [{ finish_reason: 'stop', message: { content } }] }))
  let calls = 0
  try {
    globalThis.fetch = (async () => answer(++calls === 1 ? bad : ok)) as typeof fetch
    assert.ok(await tidy(src, 'en', 'k'), 'second try passes')
    assert.equal(calls, 2)
    calls = 0
    globalThis.fetch = (async () => { calls++; return answer(bad) }) as typeof fetch
    assert.equal(await tidy(src, 'en', 'k'), null)
    assert.equal(calls, 2, 'two tries, not more')
    calls = 0
    globalThis.fetch = (async () => { calls++; throw new TypeError('offline') }) as typeof fetch
    assert.equal(await tidy(src, 'en', 'k'), null)
    assert.equal(calls, 1, 'no retry after a network error')
  } finally {
    globalThis.fetch = real
  }
})

test('a method out of spoken order is put back in spoken order', () => {
  assert.deepEqual(checkMethod(good().reverse(), src, 'en')?.map(s => s.from[0]), src.steps.map((_, i) => i))
  const m = good()
  m.splice(1, 0, { t: 'Also from line one', from: [0] })
  assert.ok(checkMethod(m, src, 'en'), 'two steps from one line stay in order')
})

test('the stored sample readings still pass the checks against what the demo parses', () => {
  for (const lang of ['ta', 'hi'] as const) {
    let s: Session = newSession(lang)
    for (const l of HEARD[lang]) s = handle(s, l).session
    for (const r of READINGS) assert.ok(checkMethod(METHOD[lang][r], { lang, steps: s.steps, ingredients: s.ingredients }, r), `${lang} ${r}: remake with scripts/sample-voice.mjs --method`)
  }
})

test('the English reading gets the card\'s English names; other readings and unlisted words do not', async () => {
  const real = globalThis.fetch
  let system = ''
  globalThis.fetch = (async (_: unknown, init?: RequestInit) => {
    system = JSON.parse(String(init?.body)).messages[0].content
    return new Response('{}', { status: 500 })
  }) as typeof fetch
  const odd = { ...src.ingredients[0], key: 'unlisted-kozhi', native: 'கொழி', en: 'Kozhi' }
  const withOdd = { ...src, ingredients: [...src.ingredients, odd] }
  const named = src.ingredients.find(i => i.en)!
  try {
    await tidy(withOdd, 'en', 'k')
    assert.ok(system.includes(`${named.native} = ${named.en}`), 'a listed name is sent')
    assert.ok(!system.includes('Kozhi'), 'an unlisted word is not')
    await tidy(withOdd, 'native', 'k')
    assert.ok(!system.includes('English names'), 'native reading gets no names')
  } finally {
    globalThis.fetch = real
  }
})
