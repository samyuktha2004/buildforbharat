import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { INGREDIENTS } from './parse.ts'
import { CLIPS } from './promptClips.ts'

// The amount question plays "<name>, <ending>" as two clips. A new ingredient with no name clip
// falls to the phone voice: run `node --env-file=.env scripts/sample-voice.mjs --prompts`.
test('every ingredient name has a recorded clip in both languages', () => {
  const missing = INGREDIENTS.flatMap(e => (['ta', 'hi'] as const)
    .filter(l => !CLIPS[e[l]] || !existsSync(`public${CLIPS[e[l]]}`)).map(l => `${l}:${e.key} (${e[l]})`))
  assert.deepEqual(missing, [])
})
