import { test } from 'node:test'
import assert from 'node:assert/strict'
import { extract, handle, newSession, PROMPTS, type Session } from './parse.ts'
import { SAMPLES } from './samples.ts'

const run = (lang: 'ta' | 'hi', lines: string[]) => {
  let s: Session = newSession(lang)
  const replies: (string | null)[] = []
  let done = false
  for (const l of lines) {
    const r = handle(s, l)
    s = r.session
    replies.push(r.reply?.show ?? null)
    done = r.done
  }
  return { s, replies, done }
}
const ing = (s: Session, key: string) => s.ingredients.find(i => i.key === key)

test('Tamil sample: asks about vague jaggery and salt, then stores the answers', () => {
  const { s, replies, done } = run('ta', SAMPLES.ta.lines)
  assert.equal(done, true)
  assert.equal(ing(s, 'mango')?.std, '2')
  assert.equal(ing(s, 'oil')?.std, '1 spoon')
  assert.equal(ing(s, 'jaggery')?.std, '3 spoons')
  assert.equal(ing(s, 'jaggery')?.spoken, 'konjam vellam')
  assert.equal(ing(s, 'salt')?.std, '½ spoon')
  assert.equal(replies.filter(r => r?.startsWith('Roughly')).length, 2)
  assert.equal(s.steps.length, 4, 'answers are not steps')
})

test('Hindi sample: thoda jeera triggers one follow-up', () => {
  const { s, done } = run('hi', SAMPLES.hi.lines)
  assert.equal(done, true)
  assert.equal(ing(s, 'potato')?.std, '2')
  assert.equal(ing(s, 'oil')?.std, '2 spoons')
  assert.equal(ing(s, 'cumin')?.std, '1 spoon')
  assert.equal(ing(s, 'turmeric')?.std, null)
})

test('native script from browser speech is understood', () => {
  const [v] = extract('கொஞ்சம் வெல்லத்தை போடணும்', 'ta', 0)
  assert.equal(v.key, 'jaggery')
  assert.equal(v.vague, true)
  const h = extract('थोड़ा जीरा और दो आलू', 'hi', 0)
  assert.deepEqual(h.map(i => [i.key, i.std, i.vague]), [['cumin', null, true], ['potato', '2', false]])
})

test('change that removes the last line and its ingredients', () => {
  const { s } = run('hi', ['do aloo kaat lo', 'teen chammach namak', 'badlo'])
  assert.equal(s.steps.length, 1)
  assert.equal(ing(s, 'salt'), undefined)
})

test('a vague amount is asked about only once, and a non-answer moves on', () => {
  const { s, replies } = run('ta', ['konjam uppu', 'theriyala', 'konjam uppu'])
  assert.equal(replies.filter(r => r?.startsWith('Roughly')).length, 1)
  assert.equal(ing(s, 'salt')?.std, null)
})

test('romanised verbs are not ingredients: "daalo" is not dal', () => {
  assert.deepEqual(extract('thoda jeera daalo', 'hi', 0).map(i => i.key), ['cumin'])
})

test('a misheard ingredient after a vague word gets "a little of what?"', () => {
  const { s, replies } = run('hi', ['दो आलू काट लो, थोड़ा जरा डालो', 'jeera, ek chammach'])
  assert.match(replies[0] ?? '', /of what/)
  assert.equal(ing(s, 'cumin')?.std, '1 spoon')
  assert.equal(s.steps.length, 1, 'the answer is not a step')
})

test('an amount for a misheard word is kept, marked unclear (Safari log)', () => {
  const { s, replies } = run('hi', ['2 अलका थोड़ा देर डालो', 'थोड़ा मतलब एक चम्मच'])
  assert.match(replies[1] ?? '', /Got it/)
  assert.deepEqual(s.ingredients.map(i => [i.native, i.std]), [['थोड़ा देर', '1 spoon']])
})

test('spoken prompts contain no dash for the voice to read aloud', () => {
  const { s } = run('hi', ['थोड़ा जीरा'])
  assert.doesNotMatch(PROMPTS.hi.ask(s.ingredients[0]) + PROMPTS.hi.what('थोड़ा'), /—/)
})
