import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SHELF } from './seeds.ts'
import { diet, fit, highProtein, jain, likeness, nutrition, qty, scale, shoppingList, tasteOf } from './food.ts'

const card = (dish: string) => SHELF.find(s => s.card.dish === dish)!.card

test('diet comes from the ingredients', () => {
  assert.equal(diet(card('rajma')), 'Veg')
  assert.equal(diet(card('muttai podimas')), 'Egg')
  assert.equal(diet(card('meen kuzhambu')), 'Non-veg')
})

test('qty reads the parser amounts', () => {
  assert.deepEqual(qty('1½ cups'), [1.5, 'cup'])
  assert.deepEqual(qty('½ kg'), [0.5, 'kg'])
  assert.deepEqual(qty('4'), [4, ''])
  assert.equal(qty('a little'), null)
})

// Every sample must be fully weighed, or its kcal line under-counts without saying so.
test('every sample is weighed, frying oil is not eaten whole', () => {
  for (const { card } of SHELF) assert.equal(nutrition(card).missed, 0, card.dish)
  const c = nutrition(card('chicken chettinad'))
  assert.ok(c.protein >= 18 && c.kcal < 400, JSON.stringify(c))
  // Frying oil follows the food's weight: the same pakode in twice the oil must not gain calories.
  const pk = card('pyaaz pakode'), more = { ...pk, ingredients: pk.ingredients.map(i => i.key === 'oil' ? { ...i, std: '4 bowls' } : i) }
  assert.equal(nutrition(more).kcal, nutrition(pk).kcal)
  assert.ok(nutrition(pk).kcal < 400)
  // "Sadham" is cooked rice: lemon rice lands near published values (Tarla Dalal: 175), not at raw-rice 440.
  assert.ok(nutrition(card('lemon rice')).kcal < 250)
})

test('fit ignores salt, oil and spices', () => {
  assert.deepEqual(fit(card('muttai podimas'), new Set(['egg', 'onion', 'salt'])), [2, 3])
})

test('jain: veg without roots', () => {
  assert.equal(jain(card('rava kesari')), true)
  assert.equal(jain(card('ven pongal')), false) // ginger
  assert.equal(jain(card('anda curry')), false)
})

test('scale to the nearest quarter, unsaid stays', () => {
  assert.equal(scale('2 cups', 1 / 4), '½ cup')
  assert.equal(scale('6 cloves', 1 / 4), '1½ cloves')
  assert.equal(scale('4', 1 / 4), '1')
  assert.equal(scale('3', 1 / 4), '1') // not ¾ of a cardamom
  assert.equal(scale('10', 1 / 4), '2½')
  assert.equal(scale('½ spoon', 1 / 4), '¼ spoon') // never rounds to zero
  assert.equal(scale('1 spoon', 1.5), '1½ spoons')
  assert.equal(scale('a little', 2), 'a little')
})

test('taste: a Tamil coconut box picks Tamil coconut dishes first', () => {
  const t = tasteOf([card('beans poriyal'), card('kondakadalai sundal'), card('chicken chettinad')])
  assert.equal(t.region, 'South Indian')
  assert.ok(t.traits.includes('Coconut'), t.traits.join())
  const rank = SHELF.map(s => s.card).filter(c => !['beans poriyal', 'kondakadalai sundal', 'chicken chettinad'].includes(c.dish))
    .sort((a, b) => likeness(b, t) - likeness(a, t)).map(c => c.dish)
  assert.ok(rank.indexOf('masala chai') > rank.length / 2, rank.join())
  assert.ok(rank.slice(0, 4).includes('meen kuzhambu'), rank.join())
})

test('high protein is the FSSAI per-100 kcal rule, not a flat gram count', () => {
  assert.equal(highProtein({ kcal: 400, protein: 15 }), false) // 3.75 g per 100 kcal
  assert.equal(highProtein(nutrition(card('meen kuzhambu'))), true)
  assert.equal(highProtein(nutrition(card('rava kesari'))), false)
})

test('shopping list adds the same unit, joins different units, never guesses an unsaid amount', () => {
  const ing = (key: string, std: string | null) => ({ key, en: key, native: key, spoken: '', std, vague: !std, asked: false, step: 0 })
  const a = { ...card('rajma'), dish: 'a', ingredients: [ing('onion', '2'), ing('rice', '1 cup'), ing('salt', null), ing('water', '2 cups')] }
  const b = { ...card('rajma'), dish: 'b', ingredients: [ing('onion', '1'), ing('rice', '1 handful'), ing('chilli', null)] }
  const rows = Object.fromEntries(shoppingList([{ card: a, serves: 4 }, { card: b, serves: 2 }]).map(r => [r.key, r]))
  assert.equal(rows.onion.amount, '3', 'b is halved to ½ an onion, and a shop sells whole onions')
  assert.equal(rows.rice.amount, '1 cup + ½ handful')
  assert.equal(rows.chilli.amount, 'amount not said')
  const c = { ...a, dish: 'c', ingredients: [ing('chilli', '2'), ing('chilli', '1 spoon')] }
  assert.equal(shoppingList([{ card: c, serves: 4 }])[0].amount, '2 whole + 1 spoon', 'a bare count beside a measure says what it counts')
  assert.equal(rows.salt.staple, true)
  assert.equal(rows.water, undefined)
  assert.deepEqual(rows.onion.dishes, ['a', 'b'])
})
