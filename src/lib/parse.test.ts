import { test } from 'node:test'
import assert from 'node:assert/strict'
import { command, extract, handle, newSession, PROMPTS, type Session } from './parse.ts'
import { SAMPLES } from './samples.ts'

const run = (lang: 'ta' | 'hi', lines: string[]) => {
  let s: Session = newSession(lang)
  const replies: (string | null)[] = []
  let done = false
  for (const l of lines) {
    const r = handle(s, l)
    s = r.session
    replies.push(r.reply?.show ?? null)
    done = r.done
  }
  return { s, replies, done }
}
const ing = (s: Session, key: string) => s.ingredients.find(i => i.key === key)

test('Tamil sample: asks about vague jaggery and salt, then stores the answers', () => {
  const { s, replies, done } = run('ta', SAMPLES.ta.lines)
  assert.equal(done, true)
  assert.equal(ing(s, 'mango')?.std, '2')
  assert.equal(ing(s, 'oil')?.std, '1 spoon')
  assert.equal(ing(s, 'jaggery')?.std, '3 spoons')
  assert.equal(ing(s, 'jaggery')?.spoken, 'konjam vellam')
  assert.equal(ing(s, 'salt')?.std, '½ spoon')
  assert.equal(replies.filter(r => r?.startsWith('Roughly')).length, 2)
  assert.equal(s.steps.length, 4, 'answers are not steps')
})

test('Hindi sample: thoda jeera triggers one follow-up', () => {
  const { s, done } = run('hi', SAMPLES.hi.lines)
  assert.equal(done, true)
  assert.equal(ing(s, 'potato')?.std, '2')
  assert.equal(ing(s, 'oil')?.std, '2 spoons')
  assert.equal(ing(s, 'cumin')?.std, '1 spoon')
  assert.equal(ing(s, 'turmeric')?.std, null)
})

test('native script from browser speech is understood', () => {
  const [v] = extract('கொஞ்சம் வெல்லத்தை போடணும்', 'ta', 0)
  assert.equal(v.key, 'jaggery')
  assert.equal(v.vague, true)
  const h = extract('थोड़ा जीरा और दो आलू', 'hi', 0)
  assert.deepEqual(h.map(i => [i.key, i.std, i.vague]), [['cumin', null, true], ['potato', '2', false]])
})

test('change that removes the last line and its ingredients', () => {
  const { s } = run('hi', ['do aloo kaat lo', 'teen chammach namak', 'badlo'])
  assert.equal(s.steps.length, 1)
  assert.equal(ing(s, 'salt'), undefined)
})

test('a vague amount is asked about only once, and a non-answer moves on', () => {
  const { s, replies } = run('ta', ['konjam uppu', 'theriyala', 'konjam uppu'])
  assert.equal(replies.filter(r => r?.startsWith('Roughly')).length, 1)
  assert.equal(ing(s, 'salt')?.std, null)
})

test('a number after the ingredient counts: "thakkali rendu", "aloo do"', () => {
  const at = (t: string, lang: 'ta' | 'hi') => extract(t, lang, 0).map(i => [i.key, i.std, i.vague])
  assert.deepEqual(at('தக்காளி ரெண்டு போடணும்', 'ta'), [['tomato', '2', false]])
  assert.deepEqual(at('aloo do kaat lo', 'hi'), [['potato', '2', false]])
  assert.deepEqual(at('manga pachadi rendu maanga', 'ta').map(r => r[1]), [null, '2'])
})

test('an amount used after one ingredient is not reused by the next', () => {
  const at = (t: string) => extract(t, 'ta', 0).map(i => [i.key, i.std, i.vague])
  assert.deepEqual(at('புளி கொஞ்சம் கரைச்சு, தக்காளி ரெண்டு போடணும்'), [['tamarind', null, true], ['tomato', '2', false]])
  assert.deepEqual(at('uppu oru spoon milagai'), [['salt', '1 spoon', false], ['chilli', null, false]])
})

test('romanised verbs are not ingredients: "daalo" is not dal', () => {
  assert.deepEqual(extract('thoda jeera daalo', 'hi', 0).map(i => i.key), ['cumin'])
})

test('a misheard ingredient after a vague word gets "a little of what?"', () => {
  const { s, replies } = run('hi', ['दो आलू काट लो, थोड़ा जरा डालो', 'jeera, ek chammach'])
  assert.match(replies[0] ?? '', /of what/)
  assert.equal(ing(s, 'cumin')?.std, '1 spoon')
  assert.equal(s.steps.length, 1, 'the answer is not a step')
})

test('an amount for a misheard word is kept, marked unclear (Safari log)', () => {
  const { s, replies } = run('hi', ['2 अलका थोड़ा देर डालो', 'थोड़ा मतलब एक चम्मच'])
  assert.match(replies[1] ?? '', /Got it/)
  assert.deepEqual(s.ingredients.map(i => [i.native, i.std]), [['अलका', '2'], ['थोड़ा देर', '1 spoon']])
})

test('cook commands in English, Tamil and Hindi, romanised and native script', () => {
  const said = ['next', 'aduthu', 'அடுத்து', 'नेक्स्ट', 'peeche jao', 'முன்னாடி', 'thirumba sollunga', 'phir se batao', 'दोबारा', 'uppu podu']
  assert.deepEqual(said.map(command), ['next', 'next', 'next', 'next', 'back', 'back', 'repeat', 'repeat', 'repeat', null])
})

test('number words past five, and amounts of unlisted ingredients become "check" rows', () => {
  const rows = (t: string, lang: 'ta' | 'hi' = 'ta') => extract(t, lang, 0, true).map(i => [i.native, i.std])
  assert.deepEqual(rows('aaru milagai podanum'), [['மிளகாய்', '6']])
  assert.deepEqual(rows('pattai rendu kirambu moonu'), [['pattai', '2'], ['kirambu', '3']])
  assert.deepEqual(rows('rendu pattai podanum'), [['pattai', '2']])
  assert.deepEqual(rows('athula oru spoon podunga'), [], 'a verb is not a name')
  assert.deepEqual(rows('moonu visil vaikkanum'), [], 'time is not an amount')
  assert.deepEqual(rows('thakkali rendu nimisham vadhakkanum'), [['தக்காளி', null]])
  assert.deepEqual(rows('das minute pakao', 'hi'), [])
  assert.deepEqual(rows('thayir rendu', 'ta').length, 1, 'a known ingredient gets no second row')
  assert.equal(extract('pattai rendu', 'ta', 0).length, 0, 'answers (no unlisted flag) never add rows')
})

test('spoken prompts contain no dash for the voice to read aloud', () => {
  const { s } = run('hi', ['थोड़ा जीरा'])
  assert.doesNotMatch(PROMPTS.hi.ask(s.ingredients[0]) + PROMPTS.hi.what('थोड़ा'), /—/)
})

test('off-script sentences: nearest amount wins, sizes and "to taste" are asked about', () => {
  const amt = (t: string, lang: 'ta' | 'hi') => Object.fromEntries(extract(t, lang, 0).map(i => [i.key, i.std ?? (i.vague ? '?' : '-')]))
  assert.deepEqual(amt('Paneer 200 gram, 2 tamatar, 1 spoon kasuri methi', 'hi'), { paneer: '200 g', tomato: '2', methi: '1 spoon' })
  assert.deepEqual(amt('Oru elumichai alavu puli, kaal cup thuvaram paruppu, konjam karuveppilai', 'ta'), { tamarind: '?', dal: '¼ cup', curryleaf: '?' })
  assert.deepEqual(amt('ரசப்பொடி ஒரு ஸ்பூன்', 'ta'), { rasampowder: '1 spoon' })
  assert.deepEqual(amt('आधा किलो चिकन, स्वाद अनुसार नमक', 'hi'), { chicken: '½ kg', salt: '?' })
  assert.deepEqual(amt('Ek katori arhar dal', 'hi'), { dal: '1 bowl' })
})

test('messy call: a comma ends an amount ("vengayam rendu, thakkali moonu")', () => {
  const amt = (t: string, lang: 'ta' | 'hi') => Object.fromEntries(extract(t, lang, 0, true).map(i => [i.key, i.std ?? (i.vague ? '?' : '-')]))
  assert.deepEqual(amt('vengayam rendu, thakkali moonu narukkunga', 'ta'), { onion: '2', tomato: '3' })
  assert.deepEqual(amt('kadaila ennai rendu spoon, kadugu konjam, sambar podi moonu spoon', 'ta'), { oil: '2 spoons', mustard: '?', sambarpowder: '3 spoons' })
  assert.deepEqual(amt('pyaaz do, tamatar teen pees lo', 'hi'), { onion: '2', tomato: '3' })
  assert.deepEqual(amt('garam masala do chutki, namak swad anusar', 'hi'), { masala: '?', salt: '?' })
  assert.equal(extract('garam masala do chutki, namak swad anusar', 'hi', 0).find(i => i.key === 'salt')?.spoken, 'namak swad anusar')
})

test('messy call: "illa illa, maathu" is a correction', () => {
  const { s } = run('ta', ['kadugu moonu spoon podunga', 'illa illa, maathu, kadugu rendu spoon'])
  assert.deepEqual(s.steps, ['kadugu rendu spoon'])
  assert.equal(ing(s, 'mustard')?.std, '2 spoons')
})

test('messy call: a recipe line with a done word in it is kept, before and after the end question', () => {
  const mid = run('ta', ['thanni oru cup', 'kothichathum mudinjathu nu irakkidunga'])
  assert.equal(mid.s.ending, false)
  assert.equal(mid.s.steps.length, 2)
  const after = run('ta', ['thanni oru cup', 'mudinjathu', 'aama, appuram uppu podanum'])
  assert.equal(after.done, false)
  assert.equal(after.s.steps.length, 2)
})

test('messy call: "accha toh" is not a step, and "bhigo do" (soak) is not 2 of something', () => {
  assert.deepEqual(run('hi', ['accha toh', 'do aloo kaat lo']).s.steps, ['do aloo kaat lo'])
  assert.deepEqual(extract('rajma ek katori raat bhar bhigo do', 'hi', 0, true).map(i => i.native), ['rajma'])
})

test('"elumichai alavu puli": the card quote keeps the size word, and the app still asks', () => {
  const { s, replies } = run('ta', ['oru elumichai alavu puli karaichu vidunga'])
  assert.equal(ing(s, 'tamarind')?.spoken, 'elumichai alavu puli')
  assert.match(replies[0] ?? '', /Roughly/)
  assert.equal(s.ingredients.length, 1, 'the size word is not an unlisted row')
})

test('"ho gaya" and "mudinjathu" inside a recipe line do not end the call', () => {
  for (const [lang, line] of [['hi', 'pyaaz sunehra ho gaya, ab do tamatar daalo'], ['hi', 'jab paani garam ho gaya tab chawal daalo'], ['ta', 'vengayam vadhangi mudinjathu, appuram thakkali podanum']] as const) {
    const r = handle(newSession(lang), line)
    assert.equal(r.done, false, line)
    assert.equal(r.session.steps.length, 1, line)
  }
  for (const [lang, line] of [['hi', 'bas ho gaya'], ['hi', 'haan ji, ho gaya'], ['ta', 'sari, mudinjathu'], ['ta', 'முடிஞ்சது']] as const) assert.equal(handle(newSession(lang), line).session.ending, true, line)
})

test('ending is confirmed out loud: yes ends, no or more recipe carries on', () => {
  assert.equal(run('ta', ['rendu thakkali podanum', 'mudinjathu', 'aama']).done, true)
  assert.equal(run('hi', ['do aloo kaat lo', 'bas ho gaya', 'हाँ']).done, true)
  const no = run('ta', ['rendu thakkali podanum', 'mudinjathu', 'illa'])
  assert.equal(no.done, false)
  assert.equal(no.s.ending, false)
  const more = run('hi', ['do aloo kaat lo', 'ho gaya', 'phir ek chammach namak daalo'])
  assert.equal(more.done, false)
  assert.equal(more.s.steps.length, 2)
})

test('"galat" fixes the last line; a handful is asked about', () => {
  const { s } = run('hi', ['do aloo kaat lo', 'galat'])
  assert.equal(s.steps.length, 0)
  assert.equal(handle(newSession('hi'), 'ek mutthi chawal daalo').session.pending, 'rice')
})

test('a bare "aama" or "haan ji" with no question asked is not a step', () => {
  assert.deepEqual(run('ta', ['rendu thakkali podanum', 'aama', 'aama, appuram uppu podanum']).s.steps, ['rendu thakkali podanum', 'aama, appuram uppu podanum'])
  assert.deepEqual(run('hi', ['do aloo kaat lo', 'haan', 'haan ji']).s.steps, ['do aloo kaat lo'])
})

test('messy call: a correction that carries the right amount keeps it', () => {
  const hi = run('hi', ['tel garam karo teen chammach', 'galat, tel do chammach'])
  assert.equal(ing(hi.s, 'oil')?.std, '2 spoons')
  assert.equal(hi.s.steps.length, 1)
  const ta = run('ta', ['vellam moonu spoon', 'maathu, vellam naalu spoon'])
  assert.equal(ing(ta.s, 'jaggery')?.std, '4 spoons')
  assert.equal(ing(run('hi', ['teen chammach tel', 'galat, tel do chammach daalo garam karke']).s, 'oil')?.std, '2 spoons', 'a long fix that starts with galat')
})

test('messy call: "moonu spoon illa illa naalu spoon" means 4, with no junk row', () => {
  const { s } = run('ta', ['vellam moonu spoon illa illa naalu spoon'])
  assert.deepEqual(s.ingredients.map(i => [i.key, i.std]), [['jaggery', '4 spoons']])
  assert.equal(ing(run('ta', ['vellam rendu spoon innum oru spoon']).s, 'jaggery')?.std, '2 spoons', '"innum" (more) is not a correction')
})

test('messy call: "oru pidi" as an answer is a handful, not a spoon', () => {
  assert.equal(ing(run('ta', ['karuveppilai pidi podunga', 'oru pidi']).s, 'curryleaf')?.std, '1 handful')
  assert.equal(ing(run('hi', ['namak thoda', 'ek chutki']).s, 'salt')?.std, '1 pinch')
})

test('messy call: "umm", "accha" and a repeated line add no steps or rows', () => {
  assert.deepEqual(run('ta', ['umm', 'ம்ம்', 'vellam naalu spoon podunga', 'vellam naalu spoon podunga']).s.steps, ['vellam naalu spoon podunga'])
  assert.deepEqual(run('hi', ['accha', 'hmm']).s.steps, [])
  assert.deepEqual(extract('do aloo kaat lo', 'hi', 0, true).map(i => i.key), ['potato'])
})
