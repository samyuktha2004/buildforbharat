// Keyless recipe understanding: a word list, not a model. Browser speech returns
// native script (Tamil, Devanagari), so every entry carries script and romanised forms.

export type Lang = 'ta' | 'hi'

type Entry = { key: string; en: string; ta: string; hi: string; aliases: string[] }

const INGREDIENTS: Entry[] = [
  { key: 'mango', en: 'raw mango', ta: 'மாங்காய்', hi: 'कच्चा आम', aliases: ['mango', 'mangoes', 'manga', 'maanga', 'mangai', 'maangai', 'மாங்காய்', 'மாங்கா', 'aam', 'आम'] },
  { key: 'jaggery', en: 'jaggery', ta: 'வெல்லம்', hi: 'गुड़', aliases: ['jaggery', 'vellam', 'வெல்லம்', 'வெல்ல', 'gud', 'gur', 'गुड़'] },
  { key: 'mustard', en: 'mustard seeds', ta: 'கடுகு', hi: 'राई', aliases: ['mustard', 'kadugu', 'கடுகு', 'rai', 'राई', 'sarson', 'सरसों'] },
  { key: 'cumin', en: 'cumin', ta: 'சீரகம்', hi: 'जीरा', aliases: ['cumin', 'jeera', 'zeera', 'jeeragam', 'seeragam', 'சீரகம்', 'சீரக', 'जीरा'] },
  { key: 'potato', en: 'potato', ta: 'உருளைக்கிழங்கு', hi: 'आलू', aliases: ['potato', 'potatoes', 'aloo', 'alu', 'आलू', 'urulai', 'உருளைக்கிழங்கு', 'உருளை'] },
  { key: 'cauliflower', en: 'cauliflower', ta: 'காலிஃபிளவர்', hi: 'गोभी', aliases: ['cauliflower', 'gobhi', 'gobi', 'गोभी', 'காலிஃபிளவர்'] },
  { key: 'salt', en: 'salt', ta: 'உப்பு', hi: 'नमक', aliases: ['salt', 'uppu', 'உப்பு', 'namak', 'नमक'] },
  { key: 'chilli', en: 'chilli', ta: 'மிளகாய்', hi: 'मिर्च', aliases: ['chilli', 'chili', 'milagai', 'மிளகாய்', 'mirch', 'mirchi', 'मिर्च', 'मिर्ची'] },
  { key: 'pepper', en: 'black pepper', ta: 'மிளகு', hi: 'काली मिर्च', aliases: ['pepper', 'milagu', 'மிளகு', 'kali mirch', 'काली मिर्च'] },
  { key: 'turmeric', en: 'turmeric', ta: 'மஞ்சள்', hi: 'हल्दी', aliases: ['turmeric', 'manjal', 'மஞ்சள்', 'haldi', 'हल्दी'] },
  { key: 'oil', en: 'oil', ta: 'எண்ணெய்', hi: 'तेल', aliases: ['oil', 'ennai', 'ennei', 'எண்ணெய்', 'எண்ணை', 'tel', 'तेल'] },
  { key: 'ghee', en: 'ghee', ta: 'நெய்', hi: 'घी', aliases: ['ghee', 'nei', 'ney', 'நெய்', 'घी'] },
  { key: 'onion', en: 'onion', ta: 'வெங்காயம்', hi: 'प्याज़', aliases: ['onion', 'onions', 'vengayam', 'வெங்காயம்', 'pyaz', 'pyaaz', 'प्याज', 'प्याज़', 'kanda'] },
  { key: 'tomato', en: 'tomato', ta: 'தக்காளி', hi: 'टमाटर', aliases: ['tomato', 'tomatoes', 'thakkali', 'தக்காளி', 'tamatar', 'टमाटर'] },
  { key: 'tamarind', en: 'tamarind', ta: 'புளி', hi: 'इमली', aliases: ['tamarind', 'puli', 'புளி', 'imli', 'इमली'] },
  { key: 'curryleaf', en: 'curry leaves', ta: 'கறிவேப்பிலை', hi: 'करी पत्ता', aliases: ['curry leaves', 'karuveppilai', 'kariveppilai', 'கறிவேப்பிலை', 'கருவேப்பிலை', 'kadi patta', 'curry patta', 'करी पत्ता', 'कड़ी पत्ता'] },
  { key: 'coriander', en: 'coriander', ta: 'கொத்தமல்லி', hi: 'धनिया', aliases: ['coriander', 'kothamalli', 'கொத்தமல்லி', 'dhaniya', 'धनिया'] },
  { key: 'garlic', en: 'garlic', ta: 'பூண்டு', hi: 'लहसुन', aliases: ['garlic', 'poondu', 'பூண்டு', 'lehsun', 'lahsun', 'लहसुन'] },
  { key: 'ginger', en: 'ginger', ta: 'இஞ்சி', hi: 'अदरक', aliases: ['ginger', 'inji', 'இஞ்சி', 'adrak', 'अदरक'] },
  { key: 'rice', en: 'rice', ta: 'அரிசி', hi: 'चावल', aliases: ['rice', 'arisi', 'அரிசி', 'chawal', 'चावल'] },
  { key: 'dal', en: 'dal', ta: 'பருப்பு', hi: 'दाल', aliases: ['dal', 'daal', 'paruppu', 'பருப்பு', 'दाल'] },
  { key: 'water', en: 'water', ta: 'தண்ணீர்', hi: 'पानी', aliases: ['water', 'thanni', 'thanneer', 'தண்ணீர்', 'தண்ணி', 'pani', 'paani', 'पानी'] },
  { key: 'milk', en: 'milk', ta: 'பால்', hi: 'दूध', aliases: ['milk', 'paal', 'பால்', 'doodh', 'दूध'] },
  { key: 'sugar', en: 'sugar', ta: 'சர்க்கரை', hi: 'चीनी', aliases: ['sugar', 'sakkarai', 'சர்க்கரை', 'cheeni', 'चीनी'] },
  { key: 'coconut', en: 'coconut', ta: 'தேங்காய்', hi: 'नारियल', aliases: ['coconut', 'thengai', 'thenga', 'தேங்காய்', 'nariyal', 'नारियल'] },
  { key: 'hing', en: 'asafoetida', ta: 'பெருங்காயம்', hi: 'हींग', aliases: ['asafoetida', 'hing', 'perungayam', 'பெருங்காயம்', 'हींग'] },
  { key: 'urad', en: 'urad dal', ta: 'உளுந்து', hi: 'उड़द', aliases: ['urad', 'ulundhu', 'ulundu', 'உளுந்து', 'उड़द'] },
  { key: 'flour', en: 'wheat flour', ta: 'கோதுமை மாவு', hi: 'आटा', aliases: ['flour', 'atta', 'aata', 'आटा', 'maavu', 'மாவு'] },
  { key: 'masala', en: 'garam masala', ta: 'மசாலா', hi: 'गरम मसाला', aliases: ['masala', 'garam masala', 'மசாலா', 'मसाला', 'गरम मसाला'] },
]

const NUMBERS: Record<string, number> = {
  one: 1, oru: 1, onnu: 1, ek: 1, 'ஒரு': 1, 'ஒன்னு': 1, 'ஒன்று': 1, 'एक': 1,
  two: 2, rendu: 2, irandu: 2, do: 2, 'இரண்டு': 2, 'ரெண்டு': 2, 'दो': 2,
  three: 3, moonu: 3, teen: 3, 'மூணு': 3, 'மூன்று': 3, 'तीन': 3,
  four: 4, naalu: 4, char: 4, chaar: 4, 'நாலு': 4, 'நான்கு': 4, 'चार': 4,
  five: 5, anju: 5, paanch: 5, panch: 5, 'அஞ்சு': 5, 'ஐந்து': 5, 'पांच': 5, 'पाँच': 5,
  half: 0.5, arai: 0.5, aadha: 0.5, aadhi: 0.5, 'அரை': 0.5, 'आधा': 0.5, 'आधी': 0.5,
}

const UNITS: Record<string, string> = {
  spoon: 'spoon', spoons: 'spoon', tsp: 'tsp', tbsp: 'tbsp', teaspoon: 'tsp', tablespoon: 'tbsp',
  chammach: 'spoon', chamach: 'spoon', 'चम्मच': 'spoon', 'ஸ்பூன்': 'spoon', spoonu: 'spoon', karandi: 'spoon', 'கரண்டி': 'spoon',
  cup: 'cup', cups: 'cup', 'कप': 'cup', 'கப்': 'cup', glass: 'glass', tumbler: 'glass', 'டம்ளர்': 'glass', 'गिलास': 'glass',
  kg: 'kg', kilo: 'kg', 'கிலோ': 'kg', 'किलो': 'kg', gram: 'g', grams: 'g', 'கிராம்': 'g', 'ग्राम': 'g',
  litre: 'litre', liter: 'litre', 'லிட்டர்': 'litre', 'लीटर': 'litre', whistle: 'whistle', whistles: 'whistle',
}

// Approximate amounts the app asks about: the heart of "ask, never guess".
const VAGUE = new Set([
  'konjam', 'கொஞ்சம்', 'pidi', 'பிடி', 'thoda', 'thodi', 'thoda sa', 'थोड़ा', 'थोड़ी', 'थोडा', 'थोडी',
  'andaza', 'andaz', 'andaaz', 'अंदाज़ा', 'अंदाजा', 'अंदाज़', 'pinch', 'chutki', 'चुटकी', 'chitikai', 'சிட்டிகை',
  'little', 'some', 'handful', 'bit',
])

const DONE = ['done', 'mudinjidhu', 'mudinjathu', 'mudinchidhu', 'mudinjiduchu', 'முடிஞ்சது', 'முடிந்தது', 'முடிஞ்சிது', 'bas ho gaya', 'ho gaya', 'हो गया', 'बस हो गया', 'that is all', "that's all"]
const CHANGE = ['change that', 'maathu', 'maattu', 'mathu', 'மாத்து', 'மாற்று', 'badlo', 'बदलो', 'badal do', 'बदल दो']

const norm = (s: string) =>
  s.normalize('NFC').toLowerCase().replace(/[.,!?;:"'()।॥\-–]/g, ' ').replace(/\s+/g, ' ').trim()

const tokens = (s: string) => norm(s).split(' ').filter(Boolean)

const hasPhrase = (text: string, list: string[]) => {
  const t = ` ${norm(text)} `
  return list.some(p => t.includes(` ${norm(p)} `))
}

// Tamil script inflects (வெல்லத்தை), so script aliases of 3+ letters match as prefixes.
function matchAt(toks: string[], i: number): { entry: Entry; len: number } | null {
  for (const entry of INGREDIENTS) {
    for (const alias of entry.aliases) {
      const a = alias.normalize('NFC').split(' ')
      if (a.length === 2) {
        if (toks[i] === a[0] && toks[i + 1] === a[1]) return { entry, len: 2 }
        continue
      }
      const tok = toks[i]
      if (tok === a[0]) return { entry, len: 1 }
      // Romanised: plurals only, so "daalo" (put in) is not "daal".
      const isScript = /[^a-z0-9 ]/.test(a[0])
      if (isScript ? a[0].length >= 3 && tok.startsWith(a[0]) : tok === a[0] + 's' || tok === a[0] + 'es') return { entry, len: 1 }
    }
  }
  return null
}

const num = (t: string) => (/^\d+(\.\d+)?$/.test(t) ? Number(t) : NUMBERS[t])

type Qty = { std: string | null; vague: boolean; from: number }

// Bare numbers are taken only before the ingredient ("rendu maanga"); after it,
// only a number with a unit or a vague word, so "manga pachadi, rendu maanga" stays right.
function qtyIn(toks: string[], start: number, end: number, forward: boolean): Qty | null {
  for (let j = start; j < end; j++) {
    const t = toks[j]
    if (VAGUE.has(t)) return { std: null, vague: true, from: j }
    const n = num(t)
    if (n !== undefined) {
      const unit = UNITS[toks[j + 1]]
      if (forward && !unit) continue
      return { std: formatQty(n, unit), vague: false, from: j }
    }
  }
  return null
}

export function formatQty(n: number, unit?: string) {
  const shown = n === 0.5 ? '½' : String(n)
  if (!unit) return shown
  return `${shown} ${unit}${n > 1 && !['g', 'kg', 'tsp', 'tbsp'].includes(unit) ? 's' : ''}`
}

export type Ingredient = {
  key: string
  en: string
  native: string
  spoken: string
  std: string | null
  vague: boolean
  asked: boolean
  step: number
}

export function extract(text: string, lang: Lang, step: number): Ingredient[] {
  const toks = tokens(text)
  const found: Ingredient[] = []
  let lastEnd = 0
  const hits: { i: number; m: { entry: Entry; len: number } }[] = []
  for (let i = 0; i < toks.length; i++) {
    const m = matchAt(toks, i)
    if (m) { hits.push({ i, m }); i += m.len - 1 }
  }
  hits.forEach(({ i, m }, h) => {
    const nextHit = hits[h + 1]?.i ?? toks.length
    const back = qtyIn(toks, Math.max(lastEnd, i - 3), i, false)
    const fwd = back ? null : qtyIn(toks, i + m.len, Math.min(nextHit, i + m.len + 2), true)
    const q = back ?? fwd
    const spokenFrom = back ? back.from : i
    const spokenTo = fwd ? Math.min(nextHit, fwd.from + (fwd.vague ? 1 : 2)) : i + m.len
    found.push({
      key: m.entry.key,
      en: m.entry.en,
      native: m.entry[lang],
      spoken: toks.slice(spokenFrom, spokenTo).join(' '),
      std: q?.std ?? null,
      vague: q?.vague ?? false,
      asked: false,
      step,
    })
    lastEnd = i + m.len
  })
  return found
}

// An answer to "how many spoons?" must carry a number; "moonu spoon" → "3 spoons".
export function parseAnswer(text: string): string | null {
  const toks = tokens(text)
  for (let j = 0; j < toks.length; j++) {
    const n = num(toks[j])
    if (n !== undefined) return formatQty(n, UNITS[toks[j + 1]] ?? 'spoon')
  }
  return null
}

export type Session = {
  lang: Lang
  steps: string[]
  ingredients: Ingredient[]
  pending: string | null
  unclear: string | null
}

export type Reply = { say: string; show: string } | null

export const newSession = (lang: Lang): Session => ({ lang, steps: [], ingredients: [], pending: null, unclear: null })

export const PROMPTS = {
  ta: {
    greet: (to: string, from: string, dish: string) =>
      from ? `வணக்கம் ${to}! ${from} உங்க ${dish} ரெசிபி கேக்குறாங்க. சொல்லுங்க.` : `வணக்கம் ${to}! இன்னைக்கு என்ன சமையல்? சொல்லுங்க.`,
    ask: (i: Ingredient) => `${i.spoken}, எத்தனை ஸ்பூன் இருக்கும்?`,
    what: (w: string) => `${w}, எது, எவ்வளவு?`,
    got: 'சரி, எழுதிட்டேன்.',
    again: 'சரி, மறுபடி சொல்லுங்க.',
    thanks: 'நன்றி! ரெசிபி சேமிச்சாச்சு.',
  },
  hi: {
    greet: (to: string, from: string, dish: string) =>
      from ? `नमस्ते ${to}! ${from} आपकी ${dish} की रेसिपी पूछ रहे हैं। बताइए।` : `नमस्ते ${to}! आज क्या बना रहे हैं? बताइए।`,
    ask: (i: Ingredient) => `${i.spoken}, लगभग कितने चम्मच?`,
    what: (w: string) => `${w}, क्या, और कितना?`,
    got: 'ठीक है, लिख लिया।',
    again: 'ठीक है, फिर से बोलिए।',
    thanks: 'धन्यवाद! रेसिपी सेव हो गई।',
  },
}

export function handle(s: Session, text: string): { session: Session; reply: Reply; done: boolean } {
  const p = PROMPTS[s.lang]
  if (!norm(text)) return { session: s, reply: null, done: false }
  if (hasPhrase(text, DONE)) return { session: s, reply: { say: p.thanks, show: 'Saved. Thank you!' }, done: true }

  if (hasPhrase(text, CHANGE)) {
    const last = s.steps.length - 1
    if (last < 0) return { session: s, reply: null, done: false }
    return {
      session: { ...s, steps: s.steps.slice(0, -1), ingredients: s.ingredients.filter(i => i.step !== last), pending: null },
      reply: { say: p.again, show: 'Removed the last line. Please say it again.' },
      done: false,
    }
  }

  const fresh = extract(text, s.lang, s.steps.length)

  // Answer to "a little of what?": the ingredients it names are not a new step.
  if (s.pending === '?') {
    const std = parseAnswer(text)
    const ingredients = [...s.ingredients]
    for (const f of fresh) {
      const add = { ...f, std: f.std ?? std, vague: !(f.std ?? std), asked: true, step: s.steps.length - 1 }
      const at = ingredients.findIndex(i => i.key === f.key)
      if (at < 0) ingredients.push(add)
      else ingredients[at] = add
    }
    if (!fresh.length && std && s.unclear) {
      ingredients.push({ key: `unclear-${s.steps.length}`, en: 'unclear word: check the voice clip', native: s.unclear, spoken: s.unclear, std, vague: false, asked: true, step: s.steps.length - 1 })
    }
    const got = fresh.map(f => f.en).join(', ') || (std && s.unclear ? `"${s.unclear}"` : '')
    return { session: { ...s, ingredients, pending: null, unclear: null }, reply: got ? { say: p.got, show: `Got it: ${got}${std ? `, ${std}` : ''}` } : null, done: false }
  }

  if (s.pending && fresh.length === 0) {
    const std = parseAnswer(text)
    const ingredients = s.ingredients.map(i => (i.key === s.pending && std ? { ...i, std, vague: false } : i))
    return { session: { ...s, ingredients, pending: null }, reply: std ? { say: p.got, show: `Got it: ${std}` } : null, done: false }
  }

  const ingredients = [...s.ingredients]
  for (const f of fresh) {
    const at = ingredients.findIndex(i => i.key === f.key)
    if (at < 0) ingredients.push(f)
    else if (f.std && !ingredients[at].std) ingredients[at] = { ...f, asked: ingredients[at].asked }
  }
  let pending: string | null = null
  let unclear: string | null = null
  let reply: Reply = null
  const at = ingredients.findIndex(i => i.vague && !i.asked)
  if (at >= 0) {
    const vague = (ingredients[at] = { ...ingredients[at], asked: true })
    pending = vague.key
    reply = { say: p.ask(vague), show: `Roughly how many spoons of ${vague.en}?` }
  } else {
    // A vague word with no ingredient we know, often a misheard one ("थोड़ा जरा"): ask, never guess.
    const toks = tokens(text)
    const at = toks.findIndex(t => VAGUE.has(t))
    if (at >= 0 && !fresh.some(f => f.vague)) {
      const orphan = toks[at]
      pending = '?'
      unclear = toks.slice(at, at + 2).join(' ')
      reply = { say: p.what(orphan), show: `"${orphan}": a little of what, and how much?` }
    }
  }
  return { session: { ...s, steps: [...s.steps, text.trim()], ingredients, pending, unclear }, reply, done: false }
}
