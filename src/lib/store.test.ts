import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decodeCard, encodeCard, type Card } from './store.ts'

test('a card survives the trip through a link, without audio', async () => {
  const card: Card = {
    id: 'x1', dish: 'rasam', to: 'Amma', from: 'Priya', lang: 'ta', date: '2026-11-29T10:00:00.000Z',
    ingredients: [{ key: 'tamarind', en: 'tamarind', native: 'புளி', spoken: 'konjam puli', std: '1 spoon', vague: false, asked: true, step: 0 }],
    steps: ['புளி கரைச்சு, ரெண்டு தக்காளி போடணும்'], audio: new Blob(['abc']), sample: false,
  }
  const s = await encodeCard(card)
  assert.match(s, /^[A-Za-z0-9_-]+$/, 'safe inside a URL')
  assert.ok(s.length < 1500, `short enough for a WhatsApp link (${s.length})`)
  assert.deepEqual(await decodeCard(s), { ...card, audio: null })
})

test("the asker's notes travel in the link; a note that is not text is dropped", async () => {
  const card: Card = {
    id: 'x3', dish: 'rasam', to: 'Appa', from: 'Arjun', lang: 'ta', date: '2026-11-29T10:00:00.000Z',
    ingredients: [], steps: ['புளி கரைச்சு'], audio: null, sample: false, notes: 'I use 2 chillies, not 3.',
  }
  assert.equal((await decodeCard(await encodeCard(card))).notes, 'I use 2 chillies, not 3.')
  assert.equal('notes' in await decodeCard(await encodeCard({ ...card, notes: { evil: 1 } } as unknown as Card)), false)
})

test('a card link with missing fields is refused, so it can never blank the app', async () => {
  await assert.rejects(decodeCard(await encodeCard({ id: 'x1' } as Card)), /not a recipe card/)
  await assert.rejects(decodeCard(await encodeCard({ id: 'x1', dish: 'rasam', to: 'Amma', lang: 'ta', ingredients: [], steps: [{}] } as unknown as Card)), /not a recipe card/)
})

test('a tidied method in a link is kept when it checks out, and dropped when it was tampered with', async () => {
  const base: Card = {
    id: 'x2', dish: 'rasam', to: 'Amma', from: 'Priya', lang: 'ta', date: '2026-11-29T10:00:00.000Z',
    ingredients: [{ key: 'tomato', en: 'tomato', native: 'தக்காளி', spoken: 'ரெண்டு தக்காளி', std: '2', vague: false, asked: false, step: 0 }],
    steps: ['புளி கரைச்சு, ரெண்டு தக்காளி போடணும்'], audio: null, sample: false,
  }
  const good = { ...base, method: { en: [{ t: 'Dissolve the tamarind and add 2 tomatoes', from: [0] }] } }
  assert.deepEqual((await decodeCard(await encodeCard(good))).method, good.method)
  const forged = { ...base, method: { en: [{ t: 'Add 9 tomatoes', from: [0] }] } }
  assert.equal((await decodeCard(await encodeCard(forged))).method, undefined)
})

test('a link card with no date is refused; bad marks and a draft flag are dropped', async () => {
  const base = { id: 'x3', dish: 'rasam', to: 'Amma', from: '', lang: 'ta', ingredients: [], steps: ['a'], sample: false }
  // No date breaks the saved-list sort, which hides every saved recipe.
  await assert.rejects(decodeCard(await encodeCard(base as unknown as Card)), /not a recipe card/)
  const odd = await decodeCard(await encodeCard({ ...base, date: '2026-11-29T10:00:00.000Z', marks: 'abc', draft: true } as unknown as Card))
  assert.equal(odd.marks, undefined)
  assert.equal(odd.draft, undefined)
  const marks = [[0, 2.5], null]
  assert.deepEqual((await decodeCard(await encodeCard({ ...base, date: '2026-11-29T10:00:00.000Z', marks } as unknown as Card))).marks, marks)
})
