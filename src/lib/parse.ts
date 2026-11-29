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
  { key: 'rasampowder', en: 'rasam powder', ta: 'ரசப்பொடி', hi: 'रसम पाउडर', aliases: ['rasam podi', 'rasapodi', 'rasam powder', 'ரசப்பொடி', 'ரசம் பொடி', 'रसम पाउडर'] },
  { key: 'sambarpowder', en: 'sambar powder', ta: 'சாம்பார் பொடி', hi: 'सांभर पाउडर', aliases: ['sambar podi', 'sambar powder', 'சாம்பார் பொடி', 'சாம்பார்பொடி', 'सांभर पाउडर'] },
  { key: 'methi', en: 'fenugreek', ta: 'வெந்தயம்', hi: 'मेथी', aliases: ['kasuri methi', 'methi', 'fenugreek', 'vendhayam', 'vendayam', 'வெந்தயம்', 'मेथी', 'कसूरी मेथी'] },
  { key: 'paneer', en: 'paneer', ta: 'பனீர்', hi: 'पनीर', aliases: ['paneer', 'पनीर', 'பனீர்'] },
  { key: 'curd', en: 'curd', ta: 'தயிர்', hi: 'दही', aliases: ['curd', 'yogurt', 'thayir', 'தயிர்', 'dahi', 'दही'] },
  { key: 'peas', en: 'green peas', ta: 'பட்டாணி', hi: 'मटर', aliases: ['peas', 'matar', 'mattar', 'मटर', 'pattani', 'பட்டாணி'] },
  { key: 'egg', en: 'egg', ta: 'முட்டை', hi: 'अंडा', aliases: ['egg', 'muttai', 'முட்டை', 'anda', 'ande', 'अंडा', 'अंडे'] },
  { key: 'chicken', en: 'chicken', ta: 'கோழி', hi: 'चिकन', aliases: ['chicken', 'kozhi', 'கோழி', 'சிக்கன்', 'चिकन', 'murga', 'murgi', 'मुर्गा', 'मुर्गी'] },
  { key: 'mutton', en: 'mutton', ta: 'ஆட்டுக்கறி', hi: 'मटन', aliases: ['mutton', 'attukari', 'ஆட்டுக்கறி', 'மட்டன்', 'मटन', 'gosht', 'गोश्त'] },
  { key: 'fish', en: 'fish', ta: 'மீன்', hi: 'मछली', aliases: ['fish', 'meen', 'மீன்', 'machli', 'machhli', 'मछली'] },
]

const NUMBERS: Record<string, number> = {
  one: 1, oru: 1, onnu: 1, ek: 1, 'ஒரு': 1, 'ஒன்னு': 1, 'ஒன்று': 1, 'एक': 1,
  two: 2, rendu: 2, irandu: 2, do: 2, 'இரண்டு': 2, 'ரெண்டு': 2, 'दो': 2,
  three: 3, moonu: 3, teen: 3, 'மூணு': 3, 'மூன்று': 3, 'तीन': 3,
  four: 4, naalu: 4, char: 4, chaar: 4, 'நாலு': 4, 'நான்கு': 4, 'चार': 4,
  five: 5, anju: 5, paanch: 5, panch: 5, 'அஞ்சு': 5, 'ஐந்து': 5, 'पांच': 5, 'पाँच': 5,
  six: 6, aaru: 6, chhe: 6, chhah: 6, 'ஆறு': 6, 'छह': 6, 'छः': 6,
  seven: 7, ezhu: 7, yezhu: 7, saat: 7, 'ஏழு': 7, 'सात': 7,
  eight: 8, ettu: 8, aath: 8, 'எட்டு': 8, 'आठ': 8,
  nine: 9, onbadhu: 9, ombodhu: 9, nau: 9, 'ஒன்பது': 9, 'नौ': 9,
  // Not "paathu": in Tamil it also means "carefully".
  ten: 10, pathu: 10, patthu: 10, das: 10, 'பத்து': 10, 'दस': 10,
  twelve: 12, panniranda: 12, baarah: 12, barah: 12, 'பன்னிரண்டு': 12, 'बारह': 12,
  fifteen: 15, padhinanju: 15, pandrah: 15, 'பதினஞ்சு': 15, 'பதினைந்து': 15, 'पंद्रह': 15,
  twenty: 20, irupadhu: 20, bees: 20, 'இருபது': 20, 'बीस': 20,
  thirty: 30, muppadhu: 30, tees: 30, 'முப்பது': 30, 'तीस': 30,
  half: 0.5, arai: 0.5, aadha: 0.5, aadhi: 0.5, 'அரை': 0.5, 'आधा': 0.5, 'आधी': 0.5,
  quarter: 0.25, kaal: 0.25, 'கால்': 0.25, pav: 0.25, paav: 0.25, 'पाव': 0.25,
  mukkal: 0.75, 'முக்கால்': 0.75, paune: 0.75, 'पौना': 0.75,
  dedh: 1.5, 'डेढ़': 1.5, dhai: 2.5, 'ढाई': 2.5,
}

const UNITS: Record<string, string> = {
  spoon: 'spoon', spoons: 'spoon', tsp: 'tsp', tbsp: 'tbsp', teaspoon: 'tsp', tablespoon: 'tbsp',
  chammach: 'spoon', chamach: 'spoon', 'चम्मच': 'spoon', 'ஸ்பூன்': 'spoon', spoonu: 'spoon', karandi: 'spoon', 'கரண்டி': 'spoon',
  cup: 'cup', cups: 'cup', 'कप': 'cup', 'கப்': 'cup', glass: 'glass', tumbler: 'glass', 'டம்ளர்': 'glass', 'गिलास': 'glass',
  kg: 'kg', kilo: 'kg', 'கிலோ': 'kg', 'किलो': 'kg', gram: 'g', grams: 'g', 'கிராம்': 'g', 'ग्राम': 'g',
  litre: 'litre', liter: 'litre', 'லிட்டர்': 'litre', 'लीटर': 'litre', whistle: 'whistle', whistles: 'whistle',
  katori: 'bowl', 'कटोरी': 'bowl', bowl: 'bowl', kinnam: 'bowl', 'கிண்ணம்': 'bowl',
}

// Approximate amounts the app asks about: the heart of "ask, never guess".
const VAGUE = new Set([
  'konjam', 'கொஞ்சம்', 'pidi', 'பிடி', 'thoda', 'thodi', 'thoda sa', 'थोड़ा', 'थोड़ी', 'थोडा', 'थोडी',
  'andaza', 'andaz', 'andaaz', 'अंदाज़ा', 'अंदाजा', 'अंदाज़', 'pinch', 'chutki', 'चुटकी', 'chitikai', 'சிட்டிகை', 'mutthi', 'muthi', 'मुट्ठी',
  'little', 'some', 'handful', 'bit',
  // "elumichai alavu puli" (lemon-sized tamarind), "swad anusar" (to taste): sizes, not amounts.
  'alavu', 'அளவு', 'anusar', 'अनुसार', 'taste', 'ruchikku', 'ருசிக்கு', 'thevaikku', 'தேவைக்கு',
])
const LIKE = new Set(['alavu', 'அளவு'])

// Amounts of time, not of food: "rendu nimisham" is 2 minutes, not 2 of something.
export const TIME: Record<string, 'min' | 'hour' | 'whistle'> = {
  minute: 'min', minutes: 'min', min: 'min', mins: 'min', nimisham: 'min', nimidam: 'min', 'நிமிஷம்': 'min', 'நிமிடம்': 'min', 'நிமிஷத்துக்கு': 'min', 'मिनट': 'min',
  hour: 'hour', hours: 'hour', ghanta: 'hour', 'घंटा': 'hour', 'घंटे': 'hour', mani: 'hour', 'மணி': 'hour',
  whistle: 'whistle', whistles: 'whistle', visil: 'whistle', 'விசில்': 'whistle', seeti: 'whistle', 'सीटी': 'whistle',
}
// Words beside a number that are never an ingredient name.
const NOT_NAMES = new Set([
  'times', 'baar', 'बार', 'thadavai', 'தடவை', 'people', 'log', 'लोग', 'peru', 'பேரு', 'pan', 'cooker', 'kukkar',
  'athula', 'adhula', 'அதுல', 'usme', 'isme', 'उसमें', 'इसमें', 'innaiku', 'இன்னைக்கு', 'aaj', 'आज', 'appuram', 'அப்புறம்',
  'phir', 'फिर', 'aur', 'और', 'and', 'then', 'mein', 'में', 'la', 'ku',
  // Common cooking verbs, so "oru spoon podunga" is not an ingredient called podunga.
  'podu', 'podunga', 'podanum', 'pottu', 'podavum', 'போடுங்க', 'போடணும்', 'போட்டு', 'sethu', 'serthu', 'சேர்த்து', 'vidunga', 'vidanum', 'vittu',
  'daalo', 'dalo', 'daal', 'daalein', 'डालो', 'डालें', 'डाल', 'milao', 'मिलाओ', 'karo', 'करो', 'lo', 'लो', 'pakao', 'पकाओ',
  'kaat', 'kaato', 'काट', 'काटो', 'narukku', 'narukkunga', 'நறுக்கு', 'நறுக்குங்க',
])
const notName = (w?: string) => !w || num(w) !== undefined || !!UNITS[w] || !!TIME[w] || VAGUE.has(w) || NOT_NAMES.has(w) || FILLER.has(w) || /^(kadai|கடாய்|कढ़ाई)/.test(w)

// A number answered with a size word ("oru pidi") keeps that size; it is not a spoon.
const SIZES: Record<string, string> = {
  pidi: 'handful', 'பிடி': 'handful', mutthi: 'handful', muthi: 'handful', 'मुट्ठी': 'handful', handful: 'handful',
  chitikai: 'pinch', 'சிட்டிகை': 'pinch', chutki: 'pinch', 'चुटकी': 'pinch', pinch: 'pinch',
}

// Cook mode commands. Tamil-script forms too, because ta-IN speech writes English words in Tamil script.
const NEXT = ['next', 'aduthu', 'adutha', 'அடுத்து', 'அடுத்தது', 'நெக்ஸ்ட்', 'aage', 'agla', 'आगे', 'अगला', 'नेक्स्ट']
const BACK = ['back', 'previous', 'munnadi', 'முன்னாடி', 'பின்னாடி', 'பேக்', 'peeche', 'pichla', 'पीछे', 'पिछला', 'बैक']
const REPEAT = ['repeat', 'again', 'thirumba', 'திரும்ப', 'ரிப்பீட்', 'phir se', 'dobara', 'फिर से', 'दोबारा', 'रिपीट']
export const command = (text: string): 'next' | 'back' | 'repeat' | null =>
  hasPhrase(text, REPEAT) ? 'repeat' : hasPhrase(text, NEXT) ? 'next' : hasPhrase(text, BACK) ? 'back' : null

const DONE = ['done', 'mudinjidhu', 'mudinjathu', 'mudinchidhu', 'mudinjiduchu', 'முடிஞ்சது', 'முடிந்தது', 'முடிஞ்சிது', 'bas ho gaya', 'ho gaya', 'हो गया', 'बस हो गया', 'that is all', "that's all"]
const YES = ['yes', 'ok', 'okay', 'aama', 'aamaa', 'aamam', 'ஆமா', 'ஆமாம்', 'sari', 'சரி', 'haan', 'haa', 'han', 'हाँ', 'हां', 'हा', 'ji', 'जी', 'theek hai', 'ठीक है']
const NO = ['no', 'illa', 'illai', 'இல்ல', 'இல்லை', 'innum', 'இன்னும்', 'nahi', 'nahin', 'नहीं', 'नही', 'abhi nahi', 'अभी नहीं']
const CHANGE = ['change that', 'maathu', 'maattu', 'mathu', 'மாத்து', 'மாற்று', 'badlo', 'बदलो', 'badal do', 'बदल दो', 'galat', 'गलत']

const norm = (s: string) =>
  s.normalize('NFC').toLowerCase().replace(/[.,!?;:"'()।॥\-–]/g, ' ').replace(/\s+/g, ' ').trim()

const tokens = (s: string) => norm(s).split(' ').filter(Boolean)
const FILLER = new Set([...YES, ...NO, 'umm', 'um', 'hmm', 'hm', 'ம்ம்', 'ம்', 'accha', 'acha', 'achha', 'अच्छा', 'हम्म', 'toh', 'तो'].flatMap(p => norm(p).split(' ')))
// Not "innum": "rendu spoon innum oru spoon" adds a spoon, it does not correct one.
const NEG = new Set(['no', 'illa', 'illai', 'இல்ல', 'இல்லை', 'nahi', 'nahin', 'नहीं', 'नही'])

// "moonu spoon illa illa naalu spoon" is a spoken self-correction: the later amount wins.
function unsay(toks: string[]): string[] {
  for (let j = 0; j < toks.length; j++) {
    if (num(toks[j]) === undefined) continue
    const neg = j + 1 + (UNITS[toks[j + 1]] ? 1 : 0)
    let k = neg
    while (NEG.has(toks[k])) k++
    if (k > neg && num(toks[k]) !== undefined) return unsay([...toks.slice(0, j), ...toks.slice(k)])
  }
  return toks
}

const hasPhrase = (text: string, list: string[]) => {
  const t = ` ${norm(text)} `
  return list.some(p => t.includes(` ${norm(p)} `))
}

// Cooks say "pyaaz ho gaya, ab tamatar daalo" mid-recipe, so a command counts only as a short
// line of its own: the phrase, fillers ("sari, mudinjathu"), and at most 2 other words.
const isCommand = (text: string, list: string[]) => {
  const t = ` ${norm(text)} `
  const p = list.map(norm).find(x => t.includes(` ${x} `))
  return !!p && tokens(t.replace(` ${p} `, ' ')).filter(w => !FILLER.has(w)).length <= 2
}

// Tamil script inflects (வெல்லத்தை), so script aliases of 3+ letters match as prefixes.
function matchAt(toks: string[], i: number): { entry: Entry; len: number } | null {
  if (!toks[i]) return null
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

// A bare number after the ingredient counts only right after it ("thakkali rendu")
// and not before another ingredient, so "manga pachadi, rendu maanga" stays right.
// ponytail: "aloo do gobhi ek" stays ambiguous (speech has no commas); number-first wins.
function qtyIn(toks: string[], start: number, end: number, forward: boolean): Qty | null {
  for (let k = start; k < end; k++) {
    // Before the ingredient, the nearest amount wins: "paneer 200 gram, 2 tamatar" is 2 tomatoes.
    const j = forward ? k : start + end - 1 - k
    const t = toks[j]
    // "elumichai alavu": the word before "alavu" is the size, so the quote keeps it.
    if (VAGUE.has(t)) return forward && matchAt(toks, j + 1) ? null : { std: null, vague: true, from: !forward && LIKE.has(t) && j > start ? j - 1 : j }
    const n = num(t)
    if (n !== undefined) {
      const unit = UNITS[toks[j + 1]]
      if (TIME[toks[j + 1]]) continue
      if (forward && !unit && (j !== start || matchAt(toks, j + 1) || VAGUE.has(toks[j + 1]))) continue
      return { std: formatQty(n, unit), vague: false, from: j }
    }
  }
  return null
}

export function formatQty(n: number, unit?: string) {
  const shown = ({ 0.25: '¼', 0.5: '½', 0.75: '¾', 1.5: '1½', 2.5: '2½' } as Record<number, string>)[n] ?? String(n)
  if (!unit) return shown
  return `${shown} ${unit}${n > 1 && !['g', 'kg', 'tsp', 'tbsp'].includes(unit) ? (unit.endsWith('ch') ? 'es' : 's') : ''}`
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

// unlisted: also turn amounts no known ingredient claimed into "check" rows (new steps only,
// so an answer like "थोड़ा मतलब एक चम्मच" never becomes a row).
export function extract(text: string, lang: Lang, step: number, unlisted = false): Ingredient[] {
  // Typed and Wispr Flow text has commas: an amount never crosses one ("vengayam rendu, thakkali moonu").
  // ponytail: browser speech sends no commas, so there the number-first reading still wins.
  const parts = text.split(/[,;।]|\.\s/)
  if (parts.length > 1) return parts.flatMap(p => extract(p, lang, step, unlisted))
  const toks = unsay(tokens(text))
  const found: Ingredient[] = []
  const used = new Set<number>()
  const claim = (a: number, b: number) => { for (let k = a; k < b; k++) used.add(k) }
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
    const spokenTo = fwd ? Math.min(nextHit, fwd.from + (fwd.vague || !UNITS[toks[fwd.from + 1]] ? 1 : 2)) : i + m.len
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
    lastEnd = fwd ? spokenTo : i + m.len
    claim(Math.min(spokenFrom, i), Math.max(spokenTo, i + m.len))
  })
  if (!unlisted) return found

  // Names are an open set, amounts a closed one: a number nobody claimed names its
  // neighbour. Word before wins ("pattai rendu"), else the word after ("rendu pattai").
  // ponytail: a filler word beside a number can still become a row; it is marked "check".
  for (let j = 0; j < toks.length; j++) {
    const n = num(toks[j])
    if (n === undefined || used.has(j) || TIME[toks[j + 1]]) continue
    const unit = UNITS[toks[j + 1]]
    const end = j + (unit ? 2 : 1)
    // "bhigo do", "dhak do": after a word, Hindi "do" is the verb "give", not 2.
    const before = !['do', 'दो'].includes(toks[j]) && !used.has(j - 1) && !notName(toks[j - 1])
    const at = before ? j - 1 : !used.has(end) && !notName(toks[end]) ? end : -1
    if (at < 0) continue
    const name = toks[at]
    claim(Math.min(at, j), Math.max(at + 1, end))
    if (found.some(f => f.native === name)) continue
    const [a, b] = at < j ? [at, end] : [j, end + 1]
    found.push({ key: `unlisted-${name}`, en: 'not in our list: check', native: name, spoken: toks.slice(a, b).join(' '), std: formatQty(n, unit), vague: false, asked: true, step })
  }
  return found
}

// An answer to "how many spoons?" must carry a number; "moonu spoon" → "3 spoons".
export function parseAnswer(text: string): string | null {
  const toks = unsay(tokens(text))
  for (let j = 0; j < toks.length; j++) {
    const n = num(toks[j])
    if (n !== undefined) return formatQty(n, UNITS[toks[j + 1]] ?? SIZES[toks[j + 1]] ?? 'spoon')
  }
  return null
}

export type Session = {
  lang: Lang
  steps: string[]
  ingredients: Ingredient[]
  pending: string | null
  unclear: string | null
  // "Is the recipe finished?" was asked; the next line answers it.
  ending: boolean
}

export type Reply = { say: string; show: string } | null

export const newSession = (lang: Lang): Session => ({ lang, steps: [], ingredients: [], pending: null, unclear: null, ending: false })

export const PROMPTS = {
  ta: {
    greet: (to: string, from: string, dish: string) =>
      from ? `வணக்கம் ${to}! ${from} உங்க ${dish} ரெசிபி கேக்குறாங்க. சொல்லுங்க.` : `வணக்கம் ${to}! இன்னைக்கு என்ன சமையல்? சொல்லுங்க.`,
    ask: (i: Ingredient) => `${i.spoken}, எத்தனை ஸ்பூன் இருக்கும்?`,
    what: (w: string) => `${w}, எது, எவ்வளவு?`,
    got: 'சரி, எழுதிட்டேன்.',
    again: 'சரி, மறுபடி சொல்லுங்க.',
    thanks: 'நன்றி! ரெசிபி சேமிச்சாச்சு.',
    over: 'ரெசிபி முடிஞ்சதா? ஆமான்னு சொல்லுங்க.',
    more: 'சரி, சொல்லுங்க.',
  },
  hi: {
    greet: (to: string, from: string, dish: string) =>
      from ? `नमस्ते ${to}! ${from} आपकी ${dish} की रेसिपी पूछ रहे हैं। बताइए।` : `नमस्ते ${to}! आज क्या बना रहे हैं? बताइए।`,
    ask: (i: Ingredient) => `${i.spoken}, लगभग कितने चम्मच?`,
    what: (w: string) => `${w}, क्या, और कितना?`,
    got: 'ठीक है, लिख लिया।',
    again: 'ठीक है, फिर से बोलिए।',
    thanks: 'धन्यवाद! रेसिपी सेव हो गई।',
    over: 'रेसिपी पूरी हो गई? हाँ बोलिए।',
    more: 'ठीक है, बोलिए।',
  },
}

export const endAsk = (lang: Lang): Reply => ({ say: PROMPTS[lang].over, show: 'Is the recipe finished? Say yes, or keep talking.' })

export function handle(s: Session, text: string): { session: Session; reply: Reply; done: boolean } {
  const p = PROMPTS[s.lang]
  if (!norm(text)) return { session: s, reply: null, done: false }
  // Ending loses nothing said later but cannot be undone, so it is confirmed out loud first.
  if (s.ending) {
    if (isCommand(text, YES) || isCommand(text, DONE)) return { session: s, reply: { say: p.thanks, show: 'Saved. Thank you!' }, done: true }
    s = { ...s, ending: false }
    if (isCommand(text, NO)) return { session: s, reply: { say: p.more, show: 'Not finished. Keep talking.' }, done: false }
  }
  // "Aama", "haan ji" on their own are listening noises, not recipe steps.
  if (tokens(text).every(w => FILLER.has(w))) return { session: s, reply: null, done: false }
  // Speech engines often send the same final line twice.
  if (s.steps.length && norm(s.steps[s.steps.length - 1]) === norm(text)) return { session: s, reply: null, done: false }
  if (isCommand(text, DONE)) return { session: { ...s, ending: true }, reply: endAsk(s.lang), done: false }

  // "illa illa, maathu, ...": leading fillers do not hide a change word.
  const toks = tokens(text)
  const t = toks.slice(Math.max(0, toks.findIndex(w => !FILLER.has(w)))).join(' ')
  const fix = CHANGE.map(norm).find(x => t === x || t.startsWith(`${x} `)) ?? (isCommand(text, CHANGE) ? CHANGE.map(norm).find(x => ` ${t} `.includes(` ${x} `)) : undefined)
  if (fix) {
    const last = s.steps.length - 1
    const undone = last < 0 ? s : { ...s, steps: s.steps.slice(0, -1), ingredients: s.ingredients.filter(i => i.step !== last), pending: null }
    // "galat, tel do chammach": the right amount often comes in the same breath.
    const rest = ` ${t} `.replace(` ${fix} `, ' ').trim()
    if (extract(rest, s.lang, 0, true).length) {
      const r = handle(undone, rest)
      return { ...r, reply: r.reply ?? { say: p.got, show: 'Changed the last line.' } }
    }
    if (last < 0) return { session: s, reply: null, done: false }
    return { session: undone, reply: { say: p.again, show: 'Removed the last line. Please say it again.' }, done: false }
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
  for (const f of extract(text, s.lang, s.steps.length, true)) {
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
