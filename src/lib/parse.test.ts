import { test } from 'node:test'
import assert from 'node:assert/strict'
import { askNext, command, COOKS, cuesIn, editStep, extract, finished, holds, mentions, moveStep, pauses, handle, newSession, splitStep, parseAnswer, PROMPTS, timesIn, vocab, typedQty, type Lang, type Session } from './parse.ts'
import { SAMPLES } from './samples.ts'
import { HEARD } from './sampleHeard.ts'
import { CLIPS } from './promptClips.ts'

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
  assert.equal(ing(s, 'mango')?.std, '1')
  assert.equal(ing(s, 'oil')?.std, '1 spoon')
  assert.equal(ing(s, 'jaggery')?.std, '½ cup')
  assert.equal(ing(s, 'jaggery')?.spoken, 'konjam vellam')
  assert.equal(ing(s, 'salt')?.std, '1 pinch')
  assert.equal(replies.filter(r => r?.startsWith('Roughly')).length, 2)
  assert.equal(s.steps.length, 5, 'answers are not steps')
})

test('Hindi sample: thoda jeera triggers one follow-up', () => {
  const { s, done } = run('hi', SAMPLES.hi.lines)
  assert.equal(done, true)
  assert.equal(ing(s, 'potato')?.std, '2')
  assert.equal(ing(s, 'oil')?.std, '3 spoons')
  assert.equal(ing(s, 'cumin')?.std, '½ spoon')
  assert.equal(ing(s, 'turmeric')?.std, '½ spoon')
})

test('the sample voice, as Gnani heard it, makes the same card as the script', () => {
  for (const lang of ['ta', 'hi'] as const) {
    const a = run(lang, SAMPLES[lang].lines), b = run(lang, [...HEARD[lang]])
    assert.equal(b.done, true, lang)
    assert.equal(b.s.steps.length, a.s.steps.length, lang)
    assert.deepEqual(b.s.ingredients.map(i => [i.key, i.std]), a.s.ingredients.map(i => [i.key, i.std]), lang)
  }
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

test('pushback on "how many spoons?" moves on out loud, and is not a step', () => {
  for (const [lang, first, answer] of [['ta', 'konjam uppu podunga', 'konjo'], ['ta', 'konjam uppu podunga', 'unaku porthu'], ['ta', 'konjam uppu podunga', 'uppu ruchikku podu'], ['hi', 'thoda namak daalo', 'namak andaaz se'], ['hi', 'thoda namak daalo', 'to taste']] as const) {
    const { s, replies } = run(lang, [first, answer])
    assert.equal(s.steps.length, 1, answer)
    assert.equal(s.pending, null, answer)
    assert.match(replies[1] ?? '', /Moving on/, answer)
  }
  assert.equal(ing(run('ta', ['konjam uppu podunga', 'uppu oru spoon']).s, 'salt')?.std, '1 spoon', 'an answer that names the ingredient still counts')
  assert.equal(run('ta', ['konjam uppu podunga', 'uppu pottu kothikka vidunga']).s.steps.length, 2, 'a longer line is the next step')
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

test('"konjam vellam" answering "of what?" asks the amount, never "Got it" over a "?"', () => {
  const { s, replies } = run('ta', ['uppu oru spoon konjam podunga', 'konjam vellam podunga'])
  assert.match(replies[0] ?? '', /of what/)
  assert.doesNotMatch(replies[1] ?? '', /Got it/)
  assert.equal(s.pending, ing(s, 'jaggery')?.key)
  assert.equal(ing(s, 'jaggery')?.std, null)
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

test('pause words stop a clip; recipe talk is not a pause', () => {
  const said = ['ruko', 'रुको ज़रा', 'nillunga', 'நில்லு', 'stop', 'wait wait', 'vengayam podunga', 'तेल गरम होने दो']
  assert.deepEqual(said.map(command), ['pause', 'pause', 'pause', 'pause', 'pause', 'pause', null, null])
})

test('stop words are counted, so one ruko more than the step holds is the asker', () => {
  assert.deepEqual(['thoda ruko, brown hone do', 'ruko ruko', 'ruk jao, ruko', 'vengayam podunga'].map(pauses), [1, 2, 2, 0])
})

test('continue words resume; repeat and next still win when both appear', () => {
  const said = ['chalo', 'sollunga', 'சொல்லுங்க', 'continue', 'thirumba sollunga', 'phir se bolo', 'chalo aage']
  assert.deepEqual(said.map(command), ['resume', 'resume', 'resume', 'resume', 'repeat', 'repeat', 'next'])
})

test('number words past five, and amounts of unlisted ingredients become "check" rows', () => {
  const rows = (t: string, lang: 'ta' | 'hi' = 'ta') => extract(t, lang, 0, true).map(i => [i.native, i.std])
  assert.deepEqual(rows('aaru milagai podanum'), [['மிளகாய்', '6']])
  assert.deepEqual(rows('annasi rendu kalpasi moonu'), [['annasi', '2'], ['kalpasi', '3']])
  assert.deepEqual(rows('rendu annasi podanum'), [['annasi', '2']])
  assert.deepEqual(rows('athula oru spoon podunga'), [], 'a verb is not a name')
  assert.deepEqual(rows('moonu visil vaikkanum'), [], 'time is not an amount')
  assert.deepEqual(rows('thakkali rendu nimisham vadhakkanum'), [['தக்காளி', null]])
  assert.deepEqual(rows('das minute pakao', 'hi'), [])
  assert.deepEqual(rows('thayir rendu', 'ta').length, 1, 'a known ingredient gets no second row')
  assert.equal(extract('annasi rendu', 'ta', 0).length, 0, 'answers (no unlisted flag) never add rows')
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
  assert.deepEqual(amt('garam masala do chutki, namak swad anusar', 'hi'), { masala: '2 pinches', salt: '?' })
  assert.equal(extract('garam masala do chutki, namak swad anusar', 'hi', 0).find(i => i.key === 'salt')?.spoken, 'namak swad anusar')
})

test('messy call: "illa illa, maathu" is a correction', () => {
  const { s } = run('ta', ['kadugu moonu spoon podunga', 'illa illa, maathu, kadugu rendu spoon'])
  assert.deepEqual(s.steps, ['kadugu rendu spoon podunga'], 'only the amount changes; the rest of the line stays')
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
  assert.deepEqual(extract('rajma ek katori raat bhar bhigo do', 'hi', 0, true).map(i => [i.key, i.std]), [['rajma', '1 bowl']])
})

test('"elumichai alavu puli": the card quote keeps the size word, and the app still asks', () => {
  const { s, replies } = run('ta', ['oru elumichai alavu puli karaichu vidunga'])
  assert.equal(ing(s, 'tamarind')?.spoken, 'elumichai alavu puli')
  assert.match(replies[0] ?? '', /Roughly/)
  assert.equal(s.ingredients.length, 1, 'the size word is not an unlisted row')
})

test('"ho gaya" and "mudinjathu" inside a recipe line do not end the call', () => {
  for (const [lang, line] of [['hi', 'pyaaz sunehra ho gaya, ab do tamatar daalo'], ['hi', 'jab paani garam ho gaya tab chawal daalo'], ['hi', 'sabzi sunehri ho gayi, ab do tamatar daalo'], ['ta', 'vengayam vadhangi mudinjathu, appuram thakkali podanum'], ['ta', 'vengayam vadhangi mudinjichu, appuram thakkali podanum']] as const) {
    const r = handle(newSession(lang), line)
    assert.equal(r.done, false, line)
    assert.equal(r.session.steps.length, 1, line)
  }
  for (const [lang, line] of [['hi', 'bas ho gaya'], ['hi', 'haan ji, ho gaya'], ['hi', 'ho gayi'], ['hi', 'बस हो गई'], ['hi', 'हो गयी'], ['ta', 'sari, mudinjathu'], ['ta', 'முடிஞ்சது'], ['ta', 'mudinjichu'], ['ta', 'முடிஞ்சிச்சு'], ['ta', 'முடிஞ்சிடுச்சு']] as const) assert.equal(handle(oneStep(lang), line).session.ending, true, line)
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

test('"galat" fixes the last line; a bare handful is asked about', () => {
  const { s } = run('hi', ['do aloo kaat lo', 'galat'])
  assert.equal(s.steps.length, 0)
  assert.equal(handle(newSession('hi'), 'mutthi bhar chawal daalo').session.pending, 'rice')
})

test('a number with a size word is the amount, with no question: "do chutki" is 2 pinches', () => {
  const amt = (t: string, lang: 'ta' | 'hi') => extract(t, lang, 0).map(i => [i.key, i.std, i.spoken])
  assert.deepEqual(amt('garam masala do chutki daalo', 'hi'), [['masala', '2 pinches', 'garam masala do chutki']])
  assert.deepEqual(amt('do chutki namak', 'hi'), [['salt', '2 pinches', 'do chutki namak']])
  assert.deepEqual(amt('oru pidi karuveppilai', 'ta'), [['curryleaf', '1 handful', 'oru pidi karuveppilai']])
  assert.equal(handle(newSession('hi'), 'ek mutthi chawal daalo').session.pending, null)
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

test('"oru paathiram la thanni" names a vessel, not 1 of water', () => {
  const water = handle(newSession('ta'), 'oru paathiram la thanni vidunga').session.ingredients.find(i => i.key === 'water')
  assert.equal(water?.std, null)
})

test('two rising numbers in a row are a range, not the second number', () => {
  const std = (lang: 'ta' | 'hi', lines: string[], key: string) => run(lang, lines).s.ingredients.find(i => i.key === key)?.std
  assert.equal(std('ta', ['rendu moonu thakkali podunga'], 'tomato'), '2-3')
  assert.equal(std('hi', ['tamatar do teen'], 'tomato'), '2-3')
  assert.equal(std('hi', ['do teen chammach tel'], 'oil'), '2-3 spoons')
  assert.equal(std('ta', ['konjam vengayam podunga', 'rendu moonu'], 'onion'), '2-3')
  // Not ranges: "do sau" is 200, and a correction still wins.
  assert.equal(std('hi', ['do sau gram paneer'], 'paneer'), '200 g')
  assert.equal(std('hi', ['do teen chammach nahi chaar chammach tel'], 'oil'), '4 spoons')
  assert.deepEqual(timesIn('do teen seeti aane do').map(x => x.label), ['2-3 whistles'])
  assert.deepEqual(timesIn('chawal bhigo do teen ghanta').map(x => x.label), ['3 hours'])
})

test('a long line after a question is the next step, never dropped (rasam)', () => {
  const tip = 'Nurai vandhathum adupa off pannidunga, kothika koodathu'
  const a = run('ta', ['milagu seeragam podi konjam podunga', tip])
  assert.equal(a.s.steps.at(-1), tip)
  assert.equal(a.s.pending, null)
  const b = run('ta', ['appuram konjam podunga', 'Ellam serthu nalla kilarunga'])
  assert.equal(b.s.steps.at(-1), 'Ellam serthu nalla kilarunga', 'after "a little of what?" too')
})

test('a correction on its own line fixes the amount from the line before', () => {
  const ta = run('ta', ['Oru cup arisi, naalu cup thanni', 'Illa illa, anju cup thanni'])
  assert.equal(ing(ta.s, 'water')?.std, '5 cups')
  assert.equal(ing(ta.s, 'rice')?.std, '1 cup', 'the rest of the line stays')
  assert.match(ta.replies[1] ?? '', /Changed: water, 5 cups/)
  assert.equal(ing(run('hi', ['do lal mirch daalo', 'Umm nahi nahi, teen lal mirch']).s, 'chilli')?.std, '3')
  assert.equal(ing(run('hi', ['do tamatar daalo', 'pyaaz kaato', 'nahi, teen tamatar']).s, 'tomato')?.std, '2', 'only the line before')
  assert.equal(run('ta', ['rendu thakkali', 'mudinjathu', 'illa, moonu thakkali podanum']).s.ending, false, 'after the end question it is just more recipe')
})

// End words need a step first: a call with nothing said must not save a card with only a name.
const oneStep = (lang: Lang) => handle(newSession(lang), lang === 'ta' ? 'rendu spoon ennai oothu' : 'do chammach tel daalo').session

test('"avlo dhaan" before any step says go on, and never ends with an empty card', () => {
  for (const [lang, line] of [['ta', 'avlo dhaan'], ['hi', 'bas'], ['ta', 'mudinjathu']] as const) {
    const r = handle(newSession(lang), line)
    assert.equal(r.session.ending, false, line)
    assert.equal(r.reply?.say, PROMPTS[lang].more, line)
  }
  assert.equal(run('ta', ['avlo dhaan', 'aamaa']).done, false)
})

test('"bas" and "avlo dhaan" end the call only as the whole line', () => {
  for (const [lang, line] of [['hi', 'Bas'], ['hi', 'bas ji'], ['hi', 'bas itna hi'], ['ta', 'avlo dhaan'], ['ta', 'அவ்வளவு தான்']] as const) assert.equal(handle(oneStep(lang), line).session.ending, true, line)
  assert.equal(handle(newSession('hi'), 'bas paanch minute').session.ending, false)
  assert.equal(run('hi', ['ek cup rajma bhigo do', 'Bas', 'Haan']).done, true)
})

test('an amount on its own line goes to the one ingredient said before, else asks "of what?"', () => {
  const one = run('ta', ['uppu pottu kothikka vidunga', 'Ore oru spoon'])
  assert.equal(ing(one.s, 'salt')?.std, '1 spoon')
  assert.match(one.replies[1] ?? '', /Got it: salt, 1 spoon/)
  assert.equal(one.s.ingredients.length, 1, 'no row called "ore"')
  assert.equal(one.s.steps.length, 1)
  const two = run('hi', ['haldi namak daal do', 'Aadha chammach', 'namak'])
  assert.match(two.replies[1] ?? '', /of what/)
  assert.equal(ing(two.s, 'salt')?.std, '½ spoon')
  assert.equal(ing(two.s, 'turmeric')?.std, null)
  assert.equal(two.s.steps.length, 2, 'the amount line is kept in case no answer comes')
  const vague = run('ta', ['appuram uppu', 'Konjam'])
  assert.match(vague.replies[1] ?? '', /spoons of salt/)
  assert.equal(vague.s.pending, 'salt')
})

test('"oru elumichai alavu" as an answer is lemon-sized, not a spoon', () => {
  assert.equal(ing(run('ta', ['konjam puli karaichu vidunga', 'Oru elumichai alavu']).s, 'tamarind')?.std, '1 lemon-sized')
})

test('Tamil "in" endings on romanised words: "neyyila" is ghee, "ennaila" oil', () => {
  assert.deepEqual(extract('neyyila kadugu thaalichu', 'ta', 0).map(i => i.key), ['ghee', 'mustard'])
  assert.deepEqual(extract('ennaila vathakkanum', 'ta', 0).map(i => i.key), ['oil'])
})

test('an amount whose "of what?" goes unanswered stays on the card as a check row', () => {
  const { s } = run('hi', ['haldi namak daal do', 'Aadha chammach', 'Tadke ke liye do chammach ghee garam karo'])
  assert.deepEqual(s.ingredients.filter(i => i.key.startsWith('unclear')).map(i => [i.native, i.std]), [['aadha chammach', '½ spoon']])
  assert.equal(ing(s, 'ghee')?.std, '2 spoons')
  assert.equal(s.steps.length, 3)
})

test('backtrack words: the later amount wins, with no junk row', () => {
  const rows = (lang: 'ta' | 'hi', t: string) => extract(t, lang, 0, true).map(i => [i.key, i.std])
  assert.deepEqual(rows('hi', 'namak do chammach actually teen chammach'), [['salt', '3 spoons']])
  assert.deepEqual(rows('hi', 'namak do chammach nahi matlab teen chammach'), [['salt', '3 spoons']])
  assert.deepEqual(rows('ta', 'uppu rendu spoon sorry moonu spoon'), [['salt', '3 spoons']])
  assert.deepEqual(rows('hi', 'salt two spoon no wait three spoon'), [['salt', '3 spoons']])
  assert.deepEqual(rows('hi', 'salt two spoon i mean three spoon'), [['salt', '3 spoons']])
  assert.equal(ing(run('ta', ['uppu konjam', 'rendu sorry moonu']).s, 'salt')?.std, '3 spoons', 'in an answer too')
  assert.deepEqual(rows('hi', 'paanch minute wait, phir do chammach namak'), [['salt', '2 spoons']], 'a wait after a time is not a correction')
})

test('Tamil script drops the final ் before an ending: கடாயில is the kadai, எண்ணெயில oil (Gnani output)', () => {
  const s = handle(newSession('ta'), 'கடாயில ரெண்டு spoon எண்ணெய விட்டு கடுகு போட்டு, அப்புறம் கொஞ்சம் வெல்லம் போடணும்.').session
  assert.deepEqual(s.ingredients.map(i => [i.key, i.std]), [['oil', '2 spoons'], ['mustard', null], ['jaggery', null]])
  assert.deepEqual(extract('எண்ணெயில கடுகு', 'ta', 0).map(i => i.key), ['oil', 'mustard'])
  assert.deepEqual(extract('மிளகாய் மிளகு', 'ta', 0).map(i => i.key), ['chilli', 'pepper'], 'chilli and pepper stay apart')
})

test('Tamil cook hints: the words they tell the reader to say do what they say', () => {
  assert.equal(command('திரும்பச் சொல்லுங்க'), 'repeat')
  assert.equal(command('திரும்ப சொல்லுங்க'), 'repeat')
  assert.equal(command('சொல்லுங்க'), 'resume')
  assert.equal(command('பின்னாடி'), 'back')
  assert.equal(command('நில்லுங்க'), 'pause')
})

test('Cook done: a short done line ends the cook, a step that holds the word does not', () => {
  assert.equal(finished('முடிஞ்சது'), true)
  assert.equal(finished('ho gaya'), true)
  assert.equal(finished('pyaaz ho gaya, ab tamatar daalo aur paanch minute pakao'), false)
  assert.equal(finished('bas'), false, 'bas also means stop')
  assert.equal(mentions('pyaaz ho gaya, ab tamatar daalo', 'done'), true)
})

test('ml and lumps of jaggery keep their unit, never spoons or cups', () => {
  const std = (lines: string[], key: string) => run('ta', lines).s.ingredients.find(i => i.key === key)?.std
  assert.equal(std(['konjam thanni oothunga', '200 ml'], 'water'), '200 ml')
  assert.equal(std(['200 ml paal oothunga'], 'milk'), '200 ml')
  assert.equal(std(['konjam vellam podunga', 'oru katti'], 'jaggery'), '1 piece')
  assert.equal(std(['oru katti vellam podunga'], 'jaggery'), '1 piece')
  assert.equal(std(['konjam vellam podunga', 'rendu urundai'], 'jaggery'), '2 balls')
  assert.equal(run('hi', ['thoda gud daalo', 'ek dali']).s.ingredients.find(i => i.key === 'jaggery')?.std, '1 piece')
})

test('everyday measures keep their unit (old rice measures, bunch, sprig, drops, packet, typed short forms)', () => {
  const cases: [Lang, string, string, string][] = [
    ['ta', 'oru padi arisi', 'rice', '1 padi'], ['ta', 'rendu aazhakku arisi', 'rice', '2 aazhakku'], ['ta', 'oru ulakku arisi', 'rice', '1 ulakku'],
    ['ta', 'oru kattu keerai', 'greens', '1 bunch'], ['hi', 'do gaddi dhaniya', 'coriander', '2 bunches'], ['ta', 'oru kothu karuveppilai', 'curryleaf', '1 sprig'],
    ['ta', 'rendu sottu ennai', 'oil', '2 drops'], ['hi', 'char boond tel', 'oil', '4 drops'], ['ta', 'oru packet paal', 'milk', '1 packet'],
    ['ta', 'oru paakettu sambar podi', 'sambarpowder', '1 packet'], ['ta', 'rendu dumbler thanni', 'water', '2 glasses'], ['hi', 'do gilas paani', 'water', '2 glasses'],
    ['hi', 'ek lota paani', 'water', '1 lota'], ['ta', '200 gm paneer', 'paneer', '200 g'], ['ta', '200 gms paneer', 'paneer', '200 g'],
    ['ta', '2 kgs arisi', 'rice', '2 kg'], ['ta', '1 ltr paal', 'milk', '1 litre'], ['ta', 'oru karandi maavu', 'maavu', '1 ladle'],
    // சின்ன கரண்டி: the small ladle for ghee, oil or rasam. The size word stays on the card.
    ['ta', 'oru chinna karandi nei', 'ghee', '1 small ladle'], ['ta', 'rendu periya karandi thanni', 'water', '2 big ladles'],
  ]
  for (const [lang, line, key, want] of cases) assert.equal(run(lang, [line]).s.ingredients.find(i => i.key === key)?.std, want, line)
})

test('more household measures: ladle and spoon synonyms, pav, rounds, tins, spelling variants', () => {
  const cases: [Lang, string, string, string][] = [
    ['hi', 'ek karchi ghee', 'ghee', '1 ladle'], ['hi', 'do kalchi dal', 'dal', '2 ladles'], ['hi', 'ek chamcha ghee', 'ghee', '1 big spoon'],
    // Pav is a fixed 250 g, so it converts (padi varies by home, so it does not).
    ['hi', 'ek pav dahi', 'curd', '250 g'], ['hi', 'aadha pav paneer', 'paneer', '125 g'], ['hi', 'dedh pav cheeni', 'sugar', '375 g'], ['hi', 'pav kilo paneer', 'paneer', '¼ kg'],
    ['ta', 'oru suthu ennai', 'oil', '1 round'], ['ta', 'oru kai pidi kothamalli', 'coriander', '1 handful'],
    ['ta', 'oru kuzhi karandi maavu', 'maavu', '1 big ladle'], ['ta', 'oru kopai paal', 'milk', '1 cup'], ['ta', 'oru thamlar arisi', 'rice', '1 glass'],
    ['ta', 'oru sittikai perungayam', 'hing', '1 pinch'], ['ta', 'oru tin paal', 'milk', '1 tin'], ['ta', 'oru dabba thayir', 'curd', '1 box'],
  ]
  for (const [lang, line, key, want] of cases) assert.equal(run(lang, [line]).s.ingredients.find(i => i.key === key)?.std, want, line)
})

test('a size or a tip is vague, and a size word is not an ingredient', () => {
  const rows = (lang: Lang, t: string) => extract(t, lang, 0).map(i => [i.key, i.vague])
  assert.deepEqual(rows('hi', 'matar jitna hing daalo'), [['hing', true]])
  assert.deepEqual(rows('ta', 'pattani alavu perungayam podunga'), [['hing', true]])
  assert.deepEqual(rows('hi', 'chammach ki nok bhar haldi daalo'), [['turmeric', true]])
  assert.deepEqual(rows('ta', 'spoon nuni manjal podunga'), [['turmeric', true]])
  assert.deepEqual(rows('hi', 'ek dhaar tel daalo'), [['oil', true]])
  assert.deepEqual(rows('ta', 'paaku alavu puli podunga'), [['tamarind', true]])
})

test('pav the bread is not pav the weight', () => {
  const rows = (t: string) => extract(t, 'hi', 0, true).map(i => [i.key, i.std])
  assert.deepEqual(rows('chaar pav garam karo'), [['unlisted-pav', '4']], '4 bread rolls, a "check" row, not grams')
  assert.deepEqual(rows('vada pav ke liye do aloo'), [['potato', '2']])
  assert.equal(parseAnswer('ek pav', 'much'), '250 g', 'an answer ending in pav is the weight')
})

test('English command words work in Latin, Tamil and Devanagari script', () => {
  const ending = (lang: Lang, word: string) => {
    let s = handle(newSession(lang), lang === 'ta' ? 'rendu thakkali' : 'do tamatar').session
    s = handle(s, lang === 'ta' ? 'mudinjidhu' : 'ho gaya').session
    return handle(s, word).done
  }
  for (const w of ['ஓகே', 'எஸ்']) assert.ok(ending('ta', w), w)
  for (const w of ['ओके', 'यस']) assert.ok(ending('hi', w), w)
  for (const w of ['khatam', 'finished', 'डन']) assert.ok(handle(handle(newSession('hi'), 'do tamatar').session, w).session.ending, w)
  for (const w of ['வெயிட்', 'वेट', 'पॉज़', 'thehro']) assert.equal(command(w), 'pause', w)
  for (const w of ['ப்ளே', 'प्ले']) assert.equal(command(w), 'resume', w)
  assert.equal(command('pinnadi'), 'back')
  const s = handle(handle(newSession('ta'), 'rendu thakkali podunga').session, 'colour change aagum').session
  assert.equal(s.ingredients.find(i => i.key === 'tomato')?.std, '2', '"colour change" is cooking talk, not a correction')
})

test('every fixed spoken line has its recorded clip (re-run sample-voice.mjs --prompts after a wording change)', () => {
  for (const lang of ['ta', 'hi'] as const) {
    const p = PROMPTS[lang]
    for (const t of [p.got, p.again, p.thanks, p.over, p.more, p.replay, p.micOff, p.allow, p.finish, p.silent, p.offline, ...Object.keys(COOKS[lang]).map(p.hello)]) assert.ok(CLIPS[t], t)
  }
})

test('ending with no steps said does not claim the recipe was saved', () => {
  for (const lang of ['ta', 'hi'] as const) {
    const s = { ...newSession(lang), ending: true }
    const r = handle(s, lang === 'ta' ? 'ஆமா' : 'हाँ')
    assert.equal(r.done, true)
    assert.ok(!/சேமி|सेव/.test(r.reply!.say), r.reply!.say)
    const withStep = handle({ ...s, steps: ['boil water'] }, lang === 'ta' ? 'ஆமா' : 'हाँ')
    assert.equal(withStep.reply!.say, PROMPTS[lang].thanks)
  }
})

test('a term of address or a linking word beside an amount is not an ingredient', () => {
  for (const [lang, line] of [
    ['ta', 'அரை ஸ்பூன் தம்பி'], ['ta', 'ஒரு ஸ்பூன் வந்துட்டு'], ['ta', 'அரை ஸ்பூன் போடு தம்பி'], ['ta', 'half spoon thambi'],
    ['ta', 'oru spoon kanna'], ['hi', 'aadha chammach beta'], ['hi', 'एक चम्मच बेटा'],
  ] as const) {
    const r = handle(newSession(lang), line)
    assert.deepEqual(r.session.ingredients.map(i => i.native), [], line)
  }
  // A real unlisted name still becomes a row to check.
  assert.deepEqual(handle(newSession('ta'), 'ரெண்டு பட்டை').session.ingredients.map(i => i.native), ['பட்டை'])
})

test('an English ingredient name written in Tamil or Hindi script is found', () => {
  const found = (lang: Lang, line: string) => handle(newSession(lang), line).session.ingredients.map(i => i.key)
  assert.deepEqual(found('ta', 'ரெண்டு கேப்சிகம் நறுக்கு'), ['capsicum'])
  assert.deepEqual(found('ta', 'ரெண்டு டொமேட்டோ'), ['tomato'])
  assert.deepEqual(found('ta', 'ரெண்டு ஆனியன் போட்டு'), ['onion'])
  assert.deepEqual(found('hi', 'दो टोमैटो डालो'), ['tomato'])
  // பட்டர் is butter; பட்டை stays cinnamon.
  assert.deepEqual(found('ta', 'ரெண்டு பட்டை'), ['cinnamon'])
})

test('a recipe said in one breath becomes steps; "change that" removes the whole line', () => {
  const line = 'ரெண்டு மாங்காய் எடுத்து தோல் சீவி நறுக்கிக்கோ அப்புறம் கடாயில ஒரு ஸ்பூன் எண்ணெய் ஊத்தி கடுகு போட்டு தாளிச்சு அதுக்கப்புறம் மாங்காய் போட்டு தண்ணீர் ஊத்தி வேக வை'
  const r = handle(newSession('ta'), line)
  assert.equal(r.session.steps.length, 3, r.session.steps.join(' | '))
  assert.ok(r.session.steps[1].startsWith('அப்புறம்'))
  assert.equal(r.session.ingredients.find(i => i.key === 'oil')?.step, 1)
  assert.equal(r.session.ingredients.find(i => i.key === 'water')?.step, 2)
  // The same line sent twice is still dropped.
  assert.equal(handle(r.session, line).session.steps.length, 3)
  const undone = handle(r.session, 'மாத்து')
  assert.equal(undone.session.steps.length, 0)
  assert.equal(undone.session.ingredients.length, 0)
  // Hindi: "phir se" (again) is not a break; "uske baad" is.
  const h = handle(newSession('hi'), 'दो आलू उबालो और छील कर काट लो फिर से धो लो उसके बाद कढ़ाई में तेल डालो और जीरा डालो')
  assert.equal(h.session.steps.length, 2, h.session.steps.join(' | '))
  assert.ok(h.session.steps[1].startsWith('उसके बाद'))
  // A short line is never split.
  assert.equal(handle(newSession('ta'), 'கடுகு போட்டு அப்புறம் உளுந்து போடு').session.steps.length, 1)
})

test('"a little" before a word we do not know names it and asks how much', () => {
  const r = handle(newSession('ta'), 'கொஞ்சம் பீட்ரூட் போடு')
  assert.equal(r.session.pending, 'unlisted-பீட்ரூட்')
  assert.equal(r.reply!.say, 'கொஞ்சம் பீட்ரூட், எவ்வளவு?')
  assert.equal(handle(r.session, 'ரெண்டு கப்').session.ingredients[0].std, '2 cups')
  // No word after it, or a verb: still "a little of what?".
  assert.equal(handle(newSession('ta'), 'கொஞ்சம் போடு').session.pending, '?')
})

test('the unknown food can come before "a little" (Tamil order) or after it (Hindi order)', () => {
  const rows = (lang: Lang, l: string) => handle(newSession(lang), l).session.ingredients.map(i => i.native)
  assert.deepEqual(rows('ta', 'பீட்ரூட் கொஞ்சம் நறுக்கி போடு'), ['பீட்ரூட்'])
  assert.deepEqual(rows('hi', 'तोरई थोड़ा डालो'), ['तोरई'])
  assert.deepEqual(rows('ta', 'கொஞ்சம் நறுக்கி போடு'), [])
})

// A real WhatsApp voice note (Appa, paneer bhurji, 70 s), cut at his pauses and transcribed by Gnani
// with the app's settings. Speech engines spell words as they are said, so this guards the spelling fold.
const APPA = [
  'ஒரு வெங்காயம், ஒரு தக்காளி.',
  'ரெண்டு பச்சை மிளகாய், ஒரு துண்டு கொடமிளகாய், எல்லாத்தையும் பொடி பொடியாக நறுக்கிக்கோ. பன்னீர் ஒரு இரநூத்தி ஐம்பது கிராம் எடுத்துக்கிட்டு, நல்லா அதையும் பொடி பொடியாக ஆக்கிடு.',
  'கடாயம் எடுத்து அடுப்பில் வை. ரெண்டு spoon எண்ணெய், அரை spoon ஜீரகம். அரை spoon கடுகு.',
  'பொடி பொடியாக நறுக்கின கொடமிளகாய், வெங்காயம், பச்சை மிளகாய் மூணுத்தையும் எடுத்து கடாயில் போடு.',
  'நல்லா வதக்கு. ரெண்டு நிமிஷத்துக்கு அப்புறமா பொடி பொடியான இருக்குன்னா, தக்காளியும் போடு. ரெண்டு நிமிஷம் கழிச்சுட்டு. ஒரு spoon உப்பு, அரை spoon மிளகாத்தூள், கால் spoon மஞ்சள் பொடி.',
  'அரை spoon கரம் மசாலா powder போட்டு நல்லா இளக்கிக்கோ. பொடி பொடியாக ஆக்கினா பன்னீரையும் போடு. போட்டு நல்லா mix பண்ணி, மஞ்சள் color-ஆ இருக்கும். mix பண்ணு முடித்ததுக்கப்புறமா அடுப்பை off பண்ணிவிட்டு.',
  'கொத்தமல்லியை பொடி பொடியாக நறுக்கி மேலே தூவிடு. அவ்வளோதான், பன்னீர் பொரிஞ்சு ready.',
]
test('a real voice note, as Gnani spelled it, gives every ingredient and asks "finished?"', () => {
  const { s, replies } = run('ta', APPA)
  assert.deepEqual(s.ingredients.map(i => [i.key, i.std]), [
    ['onion', '1'], ['tomato', '1'], ['chilli', '2'], ['capsicum', '1 piece'], ['paneer', '250 g'], ['oil', '2 spoons'], ['cumin', '½ spoon'],
    ['mustard', '½ spoon'], ['salt', '1 spoon'], ['chillipowder', '½ spoon'], ['turmeric', '¼ spoon'], ['masala', '½ spoon'], ['coriander', null],
  ])
  assert.equal(s.ending, true)
  assert.match(replies.at(-1) ?? '', /finished/)
})

test('spoken spellings fold to the listed one, without new false matches', () => {
  const key = (t: string) => extract(t, 'ta', 0)[0]?.key
  assert.equal(key('ஜீரகம்'), 'cumin')
  assert.equal(key('பன்னீர்'), 'paneer')
  assert.equal(key('மிளகாத்தூள்'), 'chillipowder')
  for (const t of ['மிளகா', 'மொளகா', 'milaga', 'molaga']) assert.equal(key(`2 ${t}`), 'chilli', t)
  assert.equal(key('தேங்கா'), 'coconut', 'spoken Tamil drops a final ய்')
  for (const [t, k] of [['கடலப்பருப்பு', 'chana'], ['உருளக்கிழங்கு', 'potato'], ['வெண்டக்கா', 'okra'], ['முருங்கக்கா', 'drumstick'], ['பச்சமிளகா', 'chilli'], ['வரமிளகா', 'chilli'], ['மொளகு', 'pepper'], ['பெருங்காத்தூள்', 'hing'], ['ரவ', 'sooji'], ['sakkara', 'sugar']]) assert.equal(key(`2 ${t}`), k, t)
  assert.equal(key('வெள்ளை உளுந்து'), 'urad', 'வெள்ளை (white) is not வெல்லம் (jaggery)')
  for (const t of ['அரை முட்டைகோஸ்', 'muttagose', 'முட்டைகோஸை']) assert.equal(key(t), 'cabbage', t)
  assert.equal(key('rendu muttai'), 'egg')
  assert.equal(extract('aadhi patta gobhi', 'hi', 0)[0]?.key, 'cabbage')
})

test('number words combine: hundreds multiply, a smaller number adds, "oru" before a big number is "about"', () => {
  const std = (lang: Lang, t: string) => extract(t, lang, 0)[0]?.std
  assert.equal(std('hi', 'dhai sau gram paneer'), '250 g')
  assert.equal(std('ta', 'பனீர் ஒரு இருநூறு கிராம்'), '200 g')
  assert.equal(std('ta', 'ரெண்டு நூறு கிராம் பனீர்'), '200 g')
  assert.equal(std('hi', 'ek do mirch'), '1-2', 'a small range stays a range')
})

test('a correction rewrites the amount in place: the step says it once, and the rest of the line stays', () => {
  assert.deepEqual(run('ta', ['ஒரு மிளகாய் போடு. இல்ல ரெண்டு']).s.steps, ['ரெண்டு மிளகாய் போடு.'])
  const next = run('ta', ['oru milagai podu', 'illa rendu'])
  assert.deepEqual(next.s.steps, ['rendu milagai podu'])
  assert.equal(ing(next.s, 'chilli')?.std, '2')
  assert.deepEqual(run('ta', ['oru milagai podu', 'maathu, rendu']).s.steps, ['rendu milagai podu'], '"maathu" with only an amount keeps the line')
  const two = run('ta', ['rendu spoon uppu, moonu thakkali', 'illa, rendu thakkali'])
  assert.deepEqual(two.s.steps, ['rendu spoon uppu, rendu thakkali'], 'the named food\'s amount, not the nearest one')
  assert.equal(ing(two.s, 'salt')?.std, '2 spoons')
  assert.deepEqual(run('ta', ['oru spoon uppu podu', 'illa rendu spoon']).s.steps, ['rendu spoon uppu podu'])
  const half = run('ta', ['oru spoon uppu podu, illa arai'])
  assert.deepEqual(half.s.steps, ['arai spoon uppu podu'], 'a correction with no unit keeps the old unit once')
  assert.equal(ing(half.s, 'salt')?.std, '½ spoon')
  assert.equal(ing(run('ta', ['oru spoon uppu podu', 'illa 1/2 spoon']).s, 'salt')?.std, '½ spoon', 'typed fractions are numbers')
  assert.equal(extract('½ spoon uppu', 'ta', 0)[0]?.std, '½ spoon')
})

test('everyday kitchen words land on the right food: the longest prefix wins, and look-alikes are not food', () => {
  const cases: [string, Lang, string][] = [
    ['பாலக்கீரையை நறுக்கு', 'ta', 'spinach'], ['பால் ஒரு கப்', 'ta', 'milk'], ['புளிப்பா இருக்கும்', 'ta', ''], ['upma', 'ta', ''],
    ['மல்லித்தூள் ஒரு spoon', 'ta', 'corianderpowder'], ['கொத்தமல்லி தூள்', 'ta', 'corianderpowder'], ['கொத்தமல்லி', 'ta', 'coriander'],
    ['ek chammach dhaniya powder', 'hi', 'corianderpowder'], ['hara dhaniya', 'hi', 'coriander'], ['lal mirch powder', 'hi', 'chillipowder'],
    ['கருவேப்பில கொஞ்சம்', 'ta', 'curryleaf'], ['சக்கரை', 'ta', 'sugar'], ['ஜீனி', 'ta', 'sugar'], ['shakkar', 'hi', 'sugar'],
    ['நல்லெண்ணெய்', 'ta', 'oil'], ['கோஸ் அரை', 'ta', 'cabbage'], ['மைதா', 'ta', 'maida'], ['mooli', 'hi', 'radish'], ['மோர்', 'ta', 'buttermilk'], ['badam', 'hi', 'almond'],
  ]
  for (const [t, lang, want] of cases) assert.equal(extract(t, lang, 0)[0]?.key ?? '', want, t)
})

test('an amount typed on the edit screen takes the card\'s fraction style', () => {
  assert.equal(typedQty('1/2 spoon'), '½ spoon')
  assert.equal(typedQty('1 1/2 cup'), '1½ cup')
  assert.equal(typedQty('3/4'), '¾')
  assert.equal(typedQty('1/3 cup'), '1/3 cup', 'no glyph style for thirds: kept as typed')
  assert.equal(typedQty('11/2 spoon'), '11/2 spoon', 'not inside a bigger number')
  assert.equal(typedQty('2 spoons'), '2 spoons')
})

test('amounts written in other ways: mixed fractions, Indian-script digits, a glued unit, "2 to 3"', () => {
  const std = (t: string, lang: Lang = 'ta') => extract(t, lang, 0)[0]?.std
  assert.equal(std('1 1/2 spoon uppu'), '1½ spoons', 'not ½')
  assert.equal(std('1 ½ spoon uppu'), '1½ spoons')
  assert.equal(std('२ चम्मच तेल', 'hi'), '2 spoons')
  assert.equal(std('௨ spoon எண்ணெய்'), '2 spoons')
  assert.equal(std('2tsp oil'), '2 tsp')
  for (const t of ['2 to 3 spoon tel', 'do ya teen chammach tel', 'do se teen chammach tel']) assert.equal(std(t, 'hi'), '2-3 spoons', t)
  assert.equal(std('ரெண்டு அல்லது மூணு தக்காளி'), '2-3')
  assert.deepEqual(timesIn('5 to 10 minutes').map(x => x.label), ['5-10 mins'])
  assert.equal(std('upar se aadha chammach garam masala', 'hi'), '½ spoon', '"se" without a number on both sides is not a range')
  assert.equal(typedQty('0.5 spoon'), '½ spoon')
})

test('a cook who pauses after "illa" still corrects: the next line carries the amount', () => {
  const a = run('ta', ['அரை spoon சீரகம். இல்ல,', 'கால் spoon சீரகம்'])
  assert.deepEqual(a.s.steps, ['கால் spoon சீரகம்.'], 'the trailing இல்ல leaves the step')
  assert.equal(ing(a.s, 'cumin')?.std, '¼ spoon')
  assert.equal(ing(run('ta', ['arai spoon seeragam', 'illa', 'kaal spoon seeragam']).s, 'cumin')?.std, '¼ spoon')
  assert.equal(ing(run('ta', ['arai spoon seeragam', 'aama', 'kaal spoon kadugu']).s, 'cumin')?.std, '½ spoon', '"aama" is no correction')
  assert.deepEqual(run('ta', ['பாத்திரத்தை மூடிட்டு ஒரு 5 நிமிஷம் கழிச்சு open பண்ணு']).s.ingredients, [], '"oru 5 nimisham" is about 5 minutes, not 1 of something')
  assert.equal(ing(run('ta', ['arai spoon மஞ்சப்பொடி']).s, 'turmeric')?.std, '½ spoon')
})

test('"that\'s all" in any common spelling asks "finished?"; the same words about an amount do not', () => {
  const s0 = handle(newSession('ta'), 'rendu spoon ennai oothu').session
  for (const t of ['avlo thaan', 'avlo thaa', 'avlothaan', 'அவ்ளோ தா', 'அவ்வளவு தா', 'அவ்ளோ தான் பா', 'சரி அவ்ளோ தான்']) assert.equal(handle(s0, t).session.ending, true, t)
  for (const t of ['avlo uppu podu', 'avlo dhaan uppu venum', 'thaan']) assert.equal(handle(s0, t).session.ending, false, t)
  assert.equal(handle(s0, 'kothamalli thoovu. avlo thaan, ready').session.ending, true, 'after a step, in the same line')
})

test('Regional measures, split "tea spoon", and soak times', () => {
  const amt = (t: string, lang: Lang, key: string) => extract(t, lang, 0).find(i => i.key === key)?.std
  assert.equal(amt('oru tea spoon uppu', 'ta', 'salt'), '1 tsp')
  assert.equal(amt('do table spoon tel', 'hi', 'oil'), '2 tbsp')
  assert.equal(amt('sava kilo aloo', 'hi', 'potato'), '1¼ kg')
  assert.equal(amt('ek pao paneer', 'hi', 'paneer'), '250 g')
  assert.equal(amt('do kap paani', 'hi', 'water'), '2 cups')
  assert.equal(amt('ek dozen ande', 'hi', 'egg'), '1 dozen')
  assert.equal(amt('ek ser chawal', 'hi', 'rice'), '1 ser', 'old weights stay as said')
  assert.equal(amt('ek kadchi ghee', 'hi', 'ghee'), '1 ladle')
  // The soak is a time, not 4 of the rajma.
  assert.equal(amt('4 ghante rajma bhigo do', 'hi', 'rajma'), null)
  assert.deepEqual(timesIn('4 ghante rajma bhigo do').map(x => x.label), ['4 hours'])
  assert.deepEqual(timesIn('ek raat bhigo do').map(x => x.label), ['1 night'])
  assert.deepEqual(timesIn('tees second').map(x => x.label), ['30 secs'])
  assert.deepEqual(timesIn('paintalis minute').map(x => x.label), ['45 mins'])
})

test('"konjam irunga" mid-call is a hold, not a vague amount of "irunga"', () => {
  for (const t of ['konjam irunga', 'கொஞ்சம் இருங்க', 'konjam irunga pa', 'thoda rukiye', 'haan, rukiye beta', 'एक मिनट रुकिए', 'wait']) assert.ok(holds(t), t)
  // Recipe lines and cooking times keep their words.
  for (const t of ['konjam irunga, appuram uppu podunga', 'oru nimisham', 'ek minute', 'konjam uppu', 'wait for the oil to heat']) assert.ok(!holds(t), t)
})

test('English-letter spellings fold to one name; paal, meen and illai stay apart', () => {
  const keys = (t: string, lang: Lang) => extract(t, lang, 0).map(i => `${i.key}:${i.std ?? ''}`)
  assert.deepEqual(keys('do aalu kaat lo', 'hi'), ['potato:2'])
  assert.deepEqual(keys('ek pyaj', 'hi'), ['onion:1'])
  assert.deepEqual(keys('do tamaatar', 'hi'), ['tomato:2'])
  assert.deepEqual(keys('rendu thakali', 'ta'), ['tomato:2'])
  assert.deepEqual(keys('ek chammach zeera', 'hi'), ['cumin:1 spoon'])
  assert.deepEqual(keys('naalu pal poondu', 'ta'), ['garlic:4 cloves'], 'pal is a clove, not paal (milk)')
  assert.deepEqual(keys('5 min vegavidu', 'ta'), [], 'min is minutes, not meen (fish)')
})

test('spoon fullness keeps the amount; sombu before water is the pot; colour signs are cues', () => {
  const keys = (t: string, lang: Lang) => extract(t, lang, 0).map(i => `${i.key}:${i.std ?? ''}`)
  assert.deepEqual(keys('ek chammach bhar ke namak daalo', 'hi'), ['salt:1 spoon'])
  assert.deepEqual(keys('one heaped spoon sugar', 'hi'), ['sugar:1 spoon'])
  assert.deepEqual(keys('oru sombu thanni oothunga', 'ta'), ['water:1 sombu'])
  assert.deepEqual(keys('அரை ஸ்பூன் சோம்பு', 'ta'), ['fennel:½ spoon'], 'sombu alone is still fennel')
  assert.deepEqual(cuesIn('sunehra hone tak bhuno'), ['colour'])
  assert.deepEqual(cuesIn('ponniram varra varaikkum'), ['colour'])
  assert.deepEqual(cuesIn('brown sugar podunga'), [])
})

test('an amount after a verb goes to the food after it, not the food before', () => {
  const keys = (t: string, lang: Lang) => extract(t, lang, 0).map(i => `${i.key}:${i.std ?? ''}`)
  assert.deepEqual(keys('Beans pottu arai spoon manjal', 'ta'), ['beans:', 'turmeric:½ spoon'])
  assert.deepEqual(keys('uppu oru spoon manjal arai spoon', 'ta'), ['salt:1 spoon', 'turmeric:½ spoon'], 'right after the food, it is still that food')
})

test('written vague amounts, two-word tablespoon, and medium, aroma and thick cues', () => {
  const keys = (t: string, lang: Lang) => extract(t, lang, 0).map(i => `${i.key}:${i.vague ? '?' : i.std ?? ''}`)
  assert.deepEqual(keys('சிறிதளவு மஞ்சள் தூள்', 'ta'), ['turmeric:?'])
  assert.deepEqual(keys('கைப்பிடி கொத்தமல்லி', 'ta'), ['coriander:?'])
  assert.deepEqual(keys('மிளகாய்த்தூள் காரத்திற்கேற்ப', 'ta'), ['chillipowder:?'])
  assert.deepEqual(keys('ஒரு மேஜை கரண்டி எண்ணெய்', 'ta'), ['oil:1 tbsp'])
  assert.deepEqual(cuesIn('மிதமான தீயில் வதக்கவும்'), ['medium'])
  assert.deepEqual(cuesIn('medium flame la vadhakkunga'), ['medium'])
  assert.deepEqual(cuesIn('nalla vaasanai varra varaikkum varunga'), ['aroma'])
  assert.deepEqual(cuesIn('pacha vaasanai pogum varai'), ['raw'], 'raw smell is not aroma')
  assert.deepEqual(cuesIn('गाढ़ा होने तक पकाओ'), ['thick'])
  assert.deepEqual(cuesIn('kettiyaagum varai kilarunga'), ['thick'])
  assert.deepEqual(cuesIn('oru katti vellam'), [], 'katti is a lump, not thick')
})

test('Hebbar Hindi signs and spice-table names: caught, and their look-alikes left alone', () => {
  const keys = (t: string, lang: Lang) => extract(t, lang, 0).map(i => `${i.key}:${i.std ?? ''}`)
  assert.deepEqual(cuesIn('तब तक पकाएं जब तक तेल अलग न हो जाए'), ['oil'])
  assert.deepEqual(cuesIn('tel alag hone tak bhuno'), ['oil'])
  assert.deepEqual(cuesIn('दाल को खुशबूदार होने तक भूनें'), ['aroma'])
  assert.deepEqual(cuesIn('khushbu aane tak bhuno'), ['aroma'])
  assert.deepEqual(cuesIn('manam varra varaikkum varuthu'), ['aroma'])
  assert.deepEqual(cuesIn('तड़के को फूटने दें'), ['splutter'])
  assert.deepEqual(cuesIn('pacha vaasanai pogum varai'), ['raw'], 'raw smell is not aroma')
  assert.deepEqual(cuesIn('alag kadhai mein tel garam karo'), [], 'another pan is not oil separating')
  assert.deepEqual(keys('ek chammach kala namak', 'hi'), ['blacksalt:1 spoon'])
  assert.deepEqual(keys('sendha namak daalo', 'hi'), ['rocksalt:'])
  assert.deepEqual(keys('ek chammach namak', 'hi'), ['salt:1 spoon'])
  assert.deepEqual(keys('kal uppu podunga', 'ta'), ['salt:'], 'kal uppu is everyday salt')
  assert.deepEqual(keys('do kali mirch', 'hi'), ['pepper:2'])
  assert.deepEqual(keys('ek chammach sabut dhaniya', 'hi'), ['corianderseed:1 spoon'])
  assert.deepEqual(keys('hara dhaniya daalo', 'hi'), ['coriander:'])
  assert.deepEqual(keys('dhaniya powder', 'hi'), ['corianderpowder:'])
  assert.deepEqual(keys('அரை ஸ்பூன் சுக்கு', 'ta'), ['dryginger:½ spoon'])
  assert.deepEqual(keys('thoda adrak', 'hi').map(k => k.split(':')[0]), ['ginger'])
  assert.deepEqual(keys('ek chutki jaiphal', 'hi'), ['nutmeg:1 pinch'])
  assert.deepEqual(keys('ek chammach shahi jeera', 'hi'), ['shahjeera:1 spoon'])
  assert.deepEqual(keys('ek chammach jeera', 'hi'), ['cumin:1 spoon'])
  assert.deepEqual(keys('do chammach shahad', 'hi'), ['honey:2 spoons'])
  assert.deepEqual(keys('ஒரு ஸ்பூன் தேன்', 'ta'), ['honey:1 spoon'])
  assert.deepEqual(keys('ஒரு தேங்காய்', 'ta'), ['coconut:1'], 'தேங்காய் is not தேன்')
  assert.deepEqual(keys('then add salt', 'ta'), ['salt:'], 'English "then" is not honey')
})

test('spelling hints: the asked dish first, then that language staples, inside Sarvam 50', () => {
  const ta = vocab('ta', 'Murungakkai sambar').slice(0, 50), hi = vocab('hi').slice(0, 50)
  assert.equal(ta[0], 'Murungakkai sambar')
  for (const w of ['முருங்கைக்காய்', 'கத்தரிக்காய்', 'எலுமிச்சை', 'வேர்க்கடலை']) assert.ok(ta.includes(w), w)
  for (const w of ['राजमा', 'तेज पत्ता', 'अजवाइन', 'सूजी']) assert.ok(hi.includes(w), w)
  assert.equal(vocab('hi', '  ').length, vocab('hi').length, 'no blank dish hint')
})

test('the spoken "how to end" line names a word that really ends the call', () => {
  for (const l of ['ta', 'hi'] as Lang[]) {
    const w = PROMPTS[l].finish.match(/"([^"]+)"/)![1]
    assert.ok(handle(oneStep(l), w).session.ending, `${l}: ${w}`)
  }
})

test('"hello hello, kekkudha?" is answered, never saved as a step', () => {
  const checks: [Lang, string][] = [['hi', 'hello hello, aawaz aa rahi hai?'], ['hi', 'हेलो हेलो, आवाज़ आ रही है?'], ['hi', 'हेलो? मेरी आवाज आ रही है क्या?'],
    ['hi', 'haan ji hello'], ['ta', 'hello, kekkudha ma?'], ['ta', 'ஹலோ ஹலோ கேக்குதா?'], ['ta', 'கேக்குதா பா']]
  for (const [l, line] of checks) {
    const { s, replies } = run(l, [line])
    assert.deepEqual(s.steps, [], line)
    assert.equal(replies[0], 'Yes, we can hear you. Go on.', line)
  }
  // Mid-ask, the open question survives the check.
  const { s } = run('hi', ['thoda namak daalo', 'hello?', 'ek chammach'])
  assert.equal(ing(s, 'salt')?.std, '1 spoon')
  // A recipe line with a hello in it stays a step; so does "bas itna hi".
  assert.equal(run('ta', ['hello, rendu spoon uppu podunga']).s.steps.length, 1)
  assert.equal(run('hi', ['do chammach tel daalo', 'bas itna hi']).s.ending, true)
})

test('typed text: each sentence is a step at any length; spoken text keeps the 12-word rule', () => {
  const line = 'கடுகு கொஞ்சம் போட்டு தாளிங்க. ரெண்டு வெங்காயம் நறுக்கி போடுங்க. உப்பு போடுங்க.'
  assert.equal(splitStep(line, 'ta', true).length, 3)
  assert.equal(splitStep(line, 'ta').length, 1)
  assert.deepEqual(splitStep('Fry the onions well. Done.', 'ta', true), ['Fry the onions well. Done.'])
  const r = handle(newSession('ta'), line, true)
  assert.equal(r.session.steps.length, 3)
  assert.equal(ing(r.session, 'onion')?.step, 1, 'each food sits on its own sentence')
  assert.equal(ing(r.session, 'salt')?.step, 2, '"konjam uppu" is not placed by its first word, which step 1 also has')
})

test('moveStep: steps reorder and each food follows its step', () => {
  let s = handle(newSession('ta'), 'ரெண்டு வெங்காயம் நறுக்கி போடுங்க', true).session
  s = handle(s, 'மூணு தக்காளி போட்டு வதக்குங்க', true).session
  const m = moveStep(s, 1, 0)
  assert.deepEqual(m.steps, [s.steps[1], s.steps[0]])
  assert.equal(ing(m, 'tomato')?.step, 0)
  assert.equal(ing(m, 'onion')?.step, 1)
  assert.equal(moveStep(s, 0, -1), s, 'off the end: no change')
})

test('editStep: an answered amount stays, a food no longer named leaves, a new one joins', () => {
  let s = handle(newSession('ta'), 'கொஞ்சம் கடுகு போட்டு தாளிங்க, ரெண்டு வெங்காயம் போடுங்க', true).session
  s = handle(s, '1', true).session
  assert.equal(ing(s, 'mustard')?.std, '1 spoon')
  const e = editStep(s, 0, 'கொஞ்சம் கடுகு போட்டு தாளிங்க, மூணு தக்காளி போடுங்க')
  assert.equal(ing(e, 'mustard')?.std, '1 spoon')
  assert.equal(ing(e, 'onion'), undefined)
  assert.equal(ing(e, 'tomato')?.std, '3')
  assert.equal(e.steps.length, 1)
  // An edit that says the amount being asked closes that question.
  const asked = handle(newSession('ta'), 'கொஞ்சம் உப்பு போடுங்க', true).session
  assert.equal(asked.pending, 'salt')
  assert.equal(editStep(asked, 0, 'அரை ஸ்பூன் உப்பு போடுங்க').pending, null)
})

test('editStep: an emptied step goes, with its foods; later foods move up', () => {
  const s = { ...newSession('ta'), steps: ['a', 'b'], ingredients: [{ key: 'salt', step: 0 }, { key: 'onion', step: 1 }], pending: 'salt' } as unknown as Session
  const e = editStep(s, 0, '   ')
  assert.deepEqual(e.steps, ['b'])
  assert.deepEqual(e.ingredients.map(i => [i.key, i.step]), [['onion', 0]])
  assert.equal(e.pending, null)
})

test('askNext: each open amount is asked once, in turn', () => {
  let s = handle(newSession('ta'), 'கொஞ்சம் கடுகு போட்டு தாளிங்க. கொஞ்சம் உப்பு போடுங்க.', true).session
  assert.equal(s.pending, 'mustard')
  s = handle(s, '1', true).session
  const a = askNext(s)
  assert.equal(a?.session.pending, 'salt')
  assert.equal(askNext(handle(a!.session, '1', true).session), null, 'nothing left to ask')
})

test('Tamil yes spellings finish after the end question', () => {
  const ask = handle(handle(newSession('ta'), 'oru maanga podanum').session, 'mudinjichu').session
  for (const yes of ['aama', 'ஆம்', 'ஆமாங்க', 'ama']) assert.equal(handle(ask, yes).done, true, yes)
})

test('Hindi yes spellings finish after the end question', () => {
  const ask = handle(handle(newSession('hi'), 'do aloo kaat lo').session, 'bas ho gayi').session
  for (const yes of ['ha', 'bilkul', 'बिल्कुल']) assert.equal(handle(ask, yes).done, true, yes)
})
