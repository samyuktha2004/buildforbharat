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

test('a card link with missing fields is refused, so it can never blank the app', async () => {
  await assert.rejects(decodeCard(await encodeCard({ id: 'x1' } as Card)), /not a recipe card/)
  await assert.rejects(decodeCard(await encodeCard({ id: 'x1', dish: 'rasam', to: 'Amma', lang: 'ta', ingredients: [], steps: [{}] } as unknown as Card)), /not a recipe card/)
})
