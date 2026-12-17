import { test } from 'node:test'
import assert from 'node:assert/strict'
import { amountAsked } from './parse.ts'

test('cook: "how much X?" finds that ingredient on the card, in any of the three languages', () => {
  const card = ['salt', 'tamarind', 'tomato']
  assert.equal(amountAsked('uppu evvalavu', 'ta', card), 'salt')
  assert.equal(amountAsked('உப்பு எவ்வளவு', 'ta', card), 'salt')
  assert.equal(amountAsked('namak kitna', 'hi', card), 'salt')
  assert.equal(amountAsked('how much tamarind', 'ta', card), 'tamarind')
})

test('cook: no question word, or a food not on the card, is not an amount question', () => {
  const card = ['salt']
  assert.equal(amountAsked('uppu podunga', 'ta', card), null)
  assert.equal(amountAsked('evvalavu', 'ta', card), null)
  assert.equal(amountAsked('how much ghee', 'ta', card), null)
})
