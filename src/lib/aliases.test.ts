import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { extract, INGREDIENTS, type Lang } from './parse.ts'

// What a new word must catch: every alias, in both languages, gives exactly its own ingredient.
// This catches order bugs too: a two-word name below the entry for its first word never matches.
test('every alias catches its own ingredient, and only it', () => {
  const bad = INGREDIENTS.flatMap(e => e.aliases.flatMap(a => (['ta', 'hi'] as Lang[]).flatMap(l => {
    const got = extract(`2 ${a}`, l, 0).map(i => i.key)
    return got.length === 1 && got[0] === e.key ? [] : [`${l} "${a}" (${e.key}) → [${got}]`]
  })))
  assert.deepEqual(bad, [])
})

test('no alias belongs to two ingredients', () => {
  const seen = new Map<string, string>()
  const twice = INGREDIENTS.flatMap(e => e.aliases.flatMap(a => {
    const k = a.normalize('NFC').toLowerCase(), was = seen.get(k)
    seen.set(k, e.key)
    return was && was !== e.key ? [`"${a}": ${was}, ${e.key}`] : []
  }))
  assert.deepEqual(twice, [])
})

// The look-alike a word must leave alone: one shared file per language, one line per trap.
for (const lang of ['ta', 'hi'] as Lang[]) {
  test(`everyday ${lang} lines name no ingredient`, () => {
    const lines = readFileSync(new URL(`./fixtures/everyday-${lang}.txt`, import.meta.url), 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'))
    const hits = lines.flatMap(l => { const got = extract(l, lang, 0).map(i => i.key); return got.length ? [`"${l}" → [${got}]`] : [] })
    assert.deepEqual(hits, [])
  })
}
