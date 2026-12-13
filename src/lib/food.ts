import type { Card } from './store.ts'
import { formatQty } from './parse.ts'

export type Diet = 'Veg' | 'Egg' | 'Non-veg'
const MEAT = new Set(['chicken', 'mutton', 'fish', 'prawns'])

// Egg is its own class: many Indian homes eat egg but not meat.
export function diet(c: Card): Diet {
  const keys = c.ingredients.map(i => i.key)
  return keys.some(k => MEAT.has(k)) ? 'Non-veg' : keys.includes('egg') ? 'Egg' : 'Veg'
}

// Jain food: veg with no root or bulb (they hold many lives) and no honey. Some homes also skip brinjal; this does not.
const NOT_JAIN = new Set(['onion', 'shallot', 'garlic', 'ginger', 'potato', 'sweetpotato', 'carrot', 'radish', 'yam', 'taro', 'honey'])
export const jain = (c: Card) => diet(c) === 'Veg' && !c.ingredients.some(i => NOT_JAIN.has(i.key))

// Per 100 g edible raw weight: [kcal, protein g, grams in one piece]. IFCT 2017 (NIN) where it has the food, else USDA FoodData Central.
// ponytail: one table, no API; an unlisted key is skipped and counted in `missed`.
const SPICE: [number, number] = [300, 13]
const N: Record<string, [number, number, number?]> = {
  oil: [884, 0], coconutoil: [884, 0], ghee: [900, 0], butter: [717, 1], cream: [300, 2],
  chicken: [185, 19.5], mutton: [170, 21], fish: [120, 20], prawns: [75, 15], egg: [135, 13.3, 50], paneer: [305, 18.9],
  curd: [61, 3.5], milk: [73, 3.3], buttermilk: [20, 1], coconutmilk: [230, 2.3], coconut: [409, 3.8, 400],
  rice: [356, 7.9], moong: [347, 24], urad: [341, 25], chana: [360, 20], dal: [340, 22], rajma: [299, 19.9], chickpeas: [287, 18.8],
  besan: [387, 22.4], sooji: [360, 12], flour: [340, 12], maida: [364, 10], poha: [350, 7], riceflour: [366, 6], batter: [150, 4], maavu: [150, 4],
  sugar: [387, 0], jaggery: [354, 1.9], honey: [304, 0.3], cashew: [553, 18, 1.5], raisin: [299, 3, 0.5], peanut: [520, 23.7], almond: [579, 21, 1.2], pistachio: [560, 20],
  onion: [48, 1.5, 110], shallot: [57, 1.8, 10], tomato: [18, 0.9, 100], potato: [77, 2, 150], sweetpotato: [86, 1.6, 150], beans: [31, 1.8],
  cauliflower: [25, 1.9, 600], cabbage: [25, 1.3, 800], spinach: [23, 2.9], greens: [30, 3], carrot: [41, 0.9, 60], peas: [81, 5.4], okra: [33, 1.9, 12],
  brinjal: [25, 1, 80], capsicum: [20, 0.9, 120], drumstick: [37, 2.1, 50], mango: [60, 0.8, 250], banana: [89, 1.1, 120], lemon: [29, 1.1, 60],
  chilli: [40, 2, 5], ginger: [80, 1.8, 20], garlic: [149, 6.4, 5], tamarind: [239, 2.8], cardamom: [...SPICE, 0.2], clove: [...SPICE, 0.1], bayleaf: [...SPICE, 0.2],
  cinnamon: [...SPICE, 2], cumin: [304, 13.9], mustard: [510, 19.5], fennel: SPICE, pepper: SPICE, chillipowder: [237, 12.7], corianderpowder: SPICE, turmeric: [281, 7.7],
  dryginger: [335, 9], amchur: [320, 2.5], masala: SPICE, methi: SPICE, hing: SPICE, ajwain: SPICE, sambarpowder: SPICE, rasampowder: SPICE, sesame: [573, 18],
  water: [0, 0], salt: [0, 0], blacksalt: [0, 0], rocksalt: [0, 0], tea: [0, 0], curryleaf: [0, 0], coriander: [0, 0], mint: [0, 0],
}
// "Sadham", "bhaat": rice already cooked, which weighs about 2.7 times the raw rice (USDA: 130 kcal per 100 g, 158 g a cup).
const COOKED_RICE = /sadh|saadh|சாத|bhaat|भात/i

// Grams per unit as the parser writes it. A home "spoon" is the everyday steel spoon, about 5 g.
const UNIT_G: Record<string, number> = {
  g: 1, kg: 1000, spoon: 5, tsp: 5, tbsp: 15, 'big spoon': 15, cup: 200, bowl: 150, glass: 250, mug: 250, ladle: 60, handful: 30, clove: 5, inch: 10,
}
// A cup of flour is not a cup of dal. Grams per 200 ml cup (Indian kitchen chart); bowl and glass scale from it.
// ponytail: poha and grated coconut (85 g) are common kitchen figures with no published source.
const CUP_G: Record<string, number> = { flour: 120, maida: 125, besan: 150, riceflour: 130, poha: 85, coconut: 85, oil: 184, coconutoil: 184, ghee: 225 }
const BY_CUP: Record<string, number> = { cup: 1, bowl: 0.75, glass: 1.25, mug: 1.25 }
// Curry-cut meat and fish steaks are weighed with bone. ponytail: the shares are kitchen estimates with no source; fillets would be 1.
const EDIBLE: Record<string, number> = { chicken: 0.75, mutton: 0.75, fish: 0.85 }
const FAT = new Set(['oil', 'coconutoil', 'ghee'])
const FRAC: Record<string, number> = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 }

/** "1½ cups" → [1.5, 'cup']; null when there is no number. */
export function qty(std: string): [number, string] | null {
  const m = std.match(/^(\d+(?:\.\d+)?)?([½¼¾⅓⅔])?\s*(.*)$/)
  if (!m || (!m[1] && !m[2])) return null
  const n = Number(m[1] ?? 0) + (m[2] ? FRAC[m[2]] : 0)
  return [n, m[3].replace(/(?<=[a-z])s$/, '').trim()]
}

export const SERVES = 4

/** Rough kcal and protein per serving, for SERVES servings. `missed` counts rows the table could not weigh. */
export function nutrition(c: Card): { kcal: number; protein: number; missed: number } {
  let kcal = 0, protein = 0, missed = 0, solids = 0, fry = 0
  for (const i of c.ingredients) {
    const cooked = i.key === 'rice' && COOKED_RICE.test(i.spoken)
    const n: [number, number, number?] | undefined = cooked ? [130, 2.7] : N[i.key], q = i.std ? qty(i.std) : null
    if (!n) { missed++; continue }
    if (!q) continue // a listed item with no amount (hing, curry leaves) is a trace
    const cup = cooked ? 158 : CUP_G[i.key]
    const g = q[1] === '' || q[1] === 'piece' ? n[2] : cup && BY_CUP[q[1]] ? cup * BY_CUP[q[1]] : UNIT_G[q[1]]
    if (g === undefined) { missed++; continue }
    const w = q[0] * g * (EDIBLE[i.key] ?? 1)
    // Over 100 g of fat is frying oil: the food takes up oil by its own weight, not by how much is in the pan.
    if (FAT.has(i.key) && w > 100) { fry += n[0] / 100; continue }
    if (n[0] > 0 && !FAT.has(i.key)) solids += w
    kcal += w * n[0] / 100
    protein += w * n[1] / 100
  }
  // ponytail: 15 g of oil per 100 g of what is fried (studies: about 10 for vegetables, 20 for batter). Counts every solid as fried.
  if (fry) kcal += solids * 0.15 * 100 * fry / 100
  // To the nearest 10: amounts, cup sizes and cooking change a dish by 10 to 20%, so a figure like 437 claims too much.
  return { kcal: Math.round(kcal / SERVES / 10) * 10, protein: Math.round(protein / SERVES), missed }
}

/** FSSAI's "high protein" claim: 10% of the 54 g RDA per 100 kcal, so 5.4 g per 100 kcal. */
export const highProtein = (n: { kcal: number; protein: number }) => n.kcal > 0 && n.protein * 100 / n.kcal >= 5.4

// In every cupboard, so they never decide whether you can cook a dish.
const STAPLE = new Set(['salt', 'water', 'oil', 'ghee', 'curryleaf', 'coriander', 'mint', 'hing', 'turmeric', 'chillipowder', 'corianderpowder',
  'mustard', 'cumin', 'fennel', 'pepper', 'masala', 'methi', 'ajwain', 'cardamom', 'clove', 'bayleaf', 'cinnamon', 'sambarpowder', 'rasampowder'])

/** The ingredients that decide a dish: no salt, oil or spices. */
export function mains(c: Card): { key: string; en: string }[] {
  const seen = new Set<string>()
  return c.ingredients.filter(i => !STAPLE.has(i.key) && !seen.has(i.key) && seen.add(i.key)).map(({ key, en }) => ({ key, en }))
}

/** How many of the dish's mains are in `have`, out of how many. */
export function fit(c: Card, have: Set<string>): [number, number] {
  const m = mains(c)
  return [m.filter(i => have.has(i.key)).length, m.length]
}

/** An amount for `f` times the people: a measure to the nearest quarter ("2 cups" × ¼ → "½ cup"), a count of
 *  things to the nearest half and never under 1 (no "¾ cardamom"). An amount with no number stays as said. */
export function scale(std: string, f: number): string {
  const q = qty(std)
  if (!q || f === 1) return std
  const n = q[1] ? Math.max(0.25, Math.round(q[0] * f * 4) / 4) : Math.max(1, Math.round(q[0] * f * 2) / 2)
  return formatQty(n, q[1] || undefined)
}

// A taste trait holds when most of your cards carry it. Rule-based on purpose: it can say why it picked a dish.
const HEAT: Record<string, number> = { chilli: 1, chillipowder: 2, pepper: 1 } // per piece or spoon
const TRAITS: [string, (c: Card) => boolean][] = [
  ['Spicy', c => c.ingredients.reduce((h, i) => h + (HEAT[i.key] ?? 0) * (i.std ? qty(i.std)?.[0] ?? 0 : 0), 0) >= 3],
  ['Coconut', c => c.ingredients.some(i => ['coconut', 'coconutmilk', 'coconutoil'].includes(i.key))],
  ['Tangy', c => c.ingredients.some(i => ['tamarind', 'lemon', 'amchur', 'mango'].includes(i.key))],
  ['Sweet', c => c.ingredients.some(i => ['sugar', 'jaggery'].includes(i.key))],
  ['Rich', c => c.ingredients.some(i => ['ghee', 'butter', 'cream', 'cashew'].includes(i.key))],
]
const PLAIN = new Set(['salt', 'water', 'oil'])

export type Taste = { traits: string[]; region: string; share: Map<string, number>; lang: Map<string, number> }

/** What your own recipe box leans to: traits most cards share, the region, and how often each ingredient shows up. */
export function tasteOf(cards: Card[]): Taste {
  const share = new Map<string, number>(), lang = new Map<string, number>()
  for (const c of cards) {
    lang.set(c.lang, (lang.get(c.lang) ?? 0) + 1 / cards.length)
    for (const k of new Set(c.ingredients.map(i => i.key))) if (!PLAIN.has(k)) share.set(k, (share.get(k) ?? 0) + 1 / cards.length)
  }
  const ta = lang.get('ta') ?? 0
  return {
    traits: TRAITS.filter(([, has]) => cards.filter(has).length * 2 > cards.length).map(([t]) => t),
    region: ta > 0.5 ? 'South Indian' : ta < 0.5 ? 'North Indian' : '',
    share, lang,
  }
}

/** 0 to about 1.3: how much a dish looks like your box. Mean share of its ingredients, plus its traits and language. */
export function likeness(c: Card, t: Taste): number {
  const keys = [...new Set(c.ingredients.map(i => i.key))].filter(k => !PLAIN.has(k))
  const base = keys.reduce((s, k) => s + (t.share.get(k) ?? 0), 0) / (keys.length || 1)
  const traits = TRAITS.filter(([n, has]) => t.traits.includes(n) && has(c)).length / (t.traits.length || 1)
  return base + 0.2 * traits + 0.1 * (t.lang.get(c.lang) ?? 0)
}

export type Pick = { id: string; serves: number }
export type ListRow = { key: string; en: string; amount: string; dishes: string[]; staple: boolean }

/** One shopping list from several cards, each scaled to its own servings. Same unit adds up, different units are joined
 *  ("1 cup + 2"), and an amount nobody said stays unsaid: the list never guesses, like the card. */
export function shoppingList(picks: { card: Card; serves: number }[]): ListRow[] {
  const rows = new Map<string, { en: string; sums: Map<string, number>; unsaid: boolean; dishes: Set<string> }>()
  for (const { card, serves } of picks) for (const i of card.ingredients) {
    if (i.key === 'water') continue
    const r = rows.get(i.key) ?? { en: i.en, sums: new Map(), unsaid: false, dishes: new Set() }
    rows.set(i.key, r)
    r.dishes.add(card.dish)
    const q = i.std ? qty(i.std) : null
    if (q) r.sums.set(q[1], (r.sums.get(q[1]) ?? 0) + q[0] * serves / SERVES)
    else r.unsaid = true
  }
  // A shop sells whole onions: a count rounds up. A measure rounds to the nearest quarter.
  return [...rows].map(([key, r]) => {
    const parts = [...r.sums].map(([u, n]) => u ? formatQty(Math.max(0.25, Math.round(n * 4) / 4), u) : `${Math.ceil(n)}${r.sums.size > 1 ? ' whole' : ''}`)
    if (r.unsaid) parts.push(parts.length ? 'some more' : 'amount not said')
    return { key, en: r.en, amount: parts.join(' + '), dishes: [...r.dishes], staple: STAPLE.has(key) }
  }).sort((a, b) => Number(a.staple) - Number(b.staple) || a.en.localeCompare(b.en))
}
