import { cuesIn, keepsCue, listOnly, namedIn, numbersIn, timesIn, typedQty, type Ingredient, type Lang } from './parse.ts'

// Tidied method steps, made by Sarvam from the spoken turns. The spoken turns stay the
// source of truth: any doubt about the tidied version and the card shows her words instead.
export type Reading = 'native' | 'roman' | 'en'
export type Step = { t: string; from: number[] }
export type Source = { lang: Lang; steps: string[]; ingredients: Ingredient[] }

export const READINGS: Reading[] = ['native', 'roman', 'en']
export const READING_NAME: Record<Reading, Record<Lang, string>> = {
  native: { ta: 'தமிழ்', hi: 'हिंदी' },
  // Tamil or Hindi typed in English letters, the way it is typed on WhatsApp.
  roman: { ta: 'Tanglish', hi: 'Hinglish' },
  en: { ta: 'English', hi: 'English' },
}

const SCRIPT: Record<Lang, RegExp> = { ta: /[஀-௿]/, hi: /[ऀ-ॿ]/ }
const INDIC = /[ऀ-ॿ஀-௿]/
// Digits from any other script would slip past the number check, so they fail it.
const OTHER_DIGIT = /(?![0-9௦-௯०-९])\p{Nd}/u
const MAX_STEP = 300
const MAX_INPUT = 6000

const tidyText = (t: string) =>
  t.replace(/[*_`#]/g, '').replace(/^\s*(\d+[.)]|[-•])\s*/, '').replace(/\s+/g, ' ').trim()

/**
 * Checks a tidied method against the spoken turns. Returns cleaned steps, or null when
 * anything is off. Used on Sarvam's answer and on a method that arrives in a link.
 */
export function checkMethod(raw: unknown, src: Source, reading: Reading): Step[] | null {
  const n = src.steps.length
  if (!Array.isArray(raw) || !raw.length || raw.length > n * 3 + 2) return null
  const out: Step[] = []
  for (const r of raw as { t?: unknown; from?: unknown }[]) {
    if (!r || typeof r.t !== 'string' || !Array.isArray(r.from)) return null
    const t = typedQty(tidyText(r.t))
    const from = [...new Set(r.from)].filter((f): f is number => Number.isInteger(f) && f >= 0 && f < n)
    if (!t || t.length > MAX_STEP || !from.length || from.length !== new Set(r.from).size) return null
    if (OTHER_DIGIT.test(t)) return null
    // A number the model adds is an invented amount or time.
    const allowed = new Set(from.flatMap(f => [
      ...numbersIn(src.steps[f]),
      ...src.ingredients.filter(i => i.step === f && i.std).flatMap(i => [...numbersIn(i.std!)]),
    ]))
    if ([...numbersIn(t)].some(x => !allowed.has(x))) return null
    if (reading !== 'native' && INDIC.test(t)) return null
    out.push({ t, from })
  }
  if (reading === 'native' && out.filter(s => SCRIPT[src.lang].test(s.t)).length * 2 < out.length) return null
  // A turn that named an ingredient must survive tidying, unless it only lists foods and
  // amounts ("5 potatoes"): the ingredient list shows all of that line.
  const cited = new Set(out.flatMap(s => s.from))
  if (src.ingredients.some(i => i.step >= 0 && i.step < n && !cited.has(i.step) && !listOnly(src.steps[i.step]))) return null
  // In English letters the model misspells names into other foods ("vennayam", near vennai, butter, for onion):
  // a cited turn's ingredient must still be named, in some known spelling, in a step from that turn.
  if (reading === 'roman' && src.ingredients.some(i => cited.has(i.step) && !i.key.startsWith('unlisted-')
    && !out.some(s => s.from.includes(i.step) && namedIn(s.t, i.key)))) return null
  // So does every timing: "teen seeti" must reach a step that cites its line.
  for (let f = 0; f < n; f++) {
    for (const { n: x } of timesIn(src.steps[f])) if (!out.some(s => s.from.includes(f) && numbersIn(s.t).has(x))) return null
    // And every heat or doneness sign: "dheemi aanch" must not become just "cook".
    for (const c of cuesIn(src.steps[f])) if (!out.some(s => s.from.includes(f) && keepsCue(s.t, c))) return null
  }
  // And every amount said in a cited line ("do aloo" must not become "aloo"). An amount answered
  // on a later line is not in this line's words, so the step may keep "thoda".
  // ponytail: 1 is exempt, because "oru", "ek" and English "a" are also articles; a dropped "1 spoon" still passes.
  for (const i of src.ingredients) {
    if (!i.std || !cited.has(i.step)) continue
    const said = numbersIn(src.steps[i.step])
    for (const x of numbersIn(i.std)) if (x !== 1 && said.has(x) && !out.some(s => s.from.includes(i.step) && numbersIn(s.t).has(x))) return null
  }
  // Steps follow the spoken order: the model returns the Tamil Tanglish reading backwards. Sort is stable.
  return out.sort((a, b) => Math.min(...a.from) - Math.min(...b.from))
}

const LANG_NAME: Record<Lang, string> = { ta: 'Tamil', hi: 'Hindi' }
const TARGET: Record<Reading, (l: Lang) => string> = {
  native: l => `${LANG_NAME[l]} in ${l === 'ta' ? 'Tamil' : 'Devanagari'} script. Keep English cooking words that were said in English.`,
  // The model kept Tamil script for this reading until told the letters outright.
  roman: l => `${LANG_NAME[l]} written in English letters (a to z) only, the way people type it on WhatsApp. Never use ${l === 'ta' ? 'Tamil' : 'Devanagari'} script; spell each word out, e.g. "${l === 'ta' ? 'rendu spoon ennai' : 'do chammach tel'}".`,
  en: () => 'simple English.',
}

const SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['steps'],
  properties: {
    steps: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['t', 'from'],
        properties: { t: { type: 'string' }, from: { type: 'array', items: { type: 'integer' } } },
      },
    },
  },
}

/** Sarvam tidying for one reading. Null on any failure: the caller keeps her words. */
export async function tidy(src: Source, reading: Reading, key: string, timeoutMs = 20_000): Promise<Step[] | null> {
  // The model varies run to run (it once wrote ½ for a corrected ¼): a reply that fails the checks gets one more try.
  const first = await tidyOnce(src, reading, key, timeoutMs)
  const out = first === 'retry' ? await tidyOnce(src, reading, key, timeoutMs) : first
  return out === 'retry' ? null : out
}

async function tidyOnce(src: Source, reading: Reading, key: string, timeoutMs: number): Promise<Step[] | null | 'retry'> {
  const lines = src.steps.map((s, i) => `${i + 1}|${s.replace(/\s+/g, ' ').trim()}`).join('\n')
  if (!key || !src.steps.length || lines.length > MAX_INPUT) return null
  // The card already knows them; without them the model once wrote "cabbage" for gobhi.
  const names = src.ingredients.filter(i => i.en && !i.key.startsWith('unlisted-')).map(i => `${i.native} = ${i.en}`).join(', ')
  const system = `You turn a home recipe, spoken aloud, into short cooking steps.
Use only what was said. Never add an ingredient, amount, time or step. Keep every amount and time as said.
Keep every heat level and doneness sign as said (low flame, until the oil separates, until the raw smell goes).
Drop greetings and chatter. One action per step. "from" lists the line numbers each step comes from.
Every line that names an ingredient or an amount must be in some step's "from", even a short line like "5 potatoes".
Write the steps in ${TARGET[reading](src.lang)}${reading === 'en' && names ? `\nEnglish names of the ingredients: ${names}.` : ''}`
  try {
    const res = await fetch('https://api.sarvam.ai/v1/chat/completions', {
      method: 'POST',
      headers: { 'api-subscription-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'sarvam-105b',
        messages: [{ role: 'system', content: system }, { role: 'user', content: lines }],
        // Reasoning is on by default and billed as output; this task needs none.
        reasoning_effort: null,
        temperature: 0.2,
        max_tokens: Math.min(2000, Math.max(400, lines.length * 2)),
        response_format: { type: 'json_schema', json_schema: { name: 'method', strict: true, schema: SCHEMA } },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!res.ok) return null
    const choice = ((await res.json()) as { choices?: { finish_reason?: string; message?: { content?: string | null } }[] }).choices?.[0]
    // "length" means the answer was cut off: a half method is worse than her words.
    if (choice?.finish_reason !== 'stop' || !choice.message?.content) return null
    const parsed = JSON.parse(choice.message.content) as { steps?: { t?: unknown; from?: unknown }[] }
    if (!Array.isArray(parsed.steps)) return null
    const zeroBased = parsed.steps.map(s => ({ t: s?.t, from: Array.isArray(s?.from) ? s.from.map(f => (typeof f === 'number' ? f - 1 : f)) : s?.from }))
    return checkMethod(zeroBased, src, reading) ?? 'retry'
  } catch {
    return null
  }
}
