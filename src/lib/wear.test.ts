import { test } from 'node:test'
import assert from 'node:assert/strict'
import { marks, MAX_MARKS } from './wear.ts'

test('one mark per cook, capped, and the same for the same card', () => {
  assert.equal(marks('a', 0).length, 0)
  assert.equal(marks('a', 2).length, 2)
  assert.equal(marks('a', 99).length, MAX_MARKS)
  assert.deepEqual(marks('a', 3), marks('a', 3))
  assert.notDeepEqual(marks('a', 3), marks('b', 3))
})

test('an earlier mark never moves when a later cook adds one', () => {
  assert.deepEqual(marks('a', 4).slice(0, 2), marks('a', 2))
})

test('every mark sits on an edge and stays faint', () => {
  for (const m of marks('card-1', MAX_MARKS)) {
    assert.ok(m.x <= 2 || m.x >= 97 || m.y <= 2 || m.y >= 98, `${m.x},${m.y} is inside the card`)
    assert.ok(m.opacity >= 0.2 && m.opacity <= 0.28)
  }
})
