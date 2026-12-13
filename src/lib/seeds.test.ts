import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SHELF } from './seeds.ts'

// A shelf card has no voice, so a vague amount would show "check the voice clip" with nothing to check.
test('shelf samples parse with every amount said', () => {
  for (const { card } of SHELF) {
    assert.ok(card.steps.length > 0, card.dish)
    assert.deepEqual(card.ingredients.filter(i => i.vague || i.key.startsWith('unlisted-')).map(i => i.key), [], card.dish)
  }
})
