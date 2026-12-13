import { test } from 'node:test'
import assert from 'node:assert/strict'
import { extract, handle, newSession, parseAnswer, type Lang, type Session } from './parse.ts'

// 5 everyday recipes per language, said the way an elder says them, in romanised and native
// script. Each must give exactly these ingredients ('?' = vague, asked about; '' = no amount said).
// New words go into parse.ts; a recipe that stops passing is a parser regression.
const RECIPES: { name: string; lang: Lang; lines: string[]; expect: Record<string, string> }[] = [
  // ---------- Hindi ----------
  { name: 'dal tadka (roman)', lang: 'hi', lines: [
    'Ek katori toor dal dho ke cooker mein daalo, teen katori paani, thodi haldi aur namak',
    'Teen seeti aane do',
    'Tadke ke liye do chammach ghee garam karo, ek chammach jeera, do sookhi lal mirch aur chutki bhar hing',
    'Ek pyaaz kaat ke daalo, do tamatar, ek inch adrak aur chaar kali lehsun',
    'Thodi der pakao, phir dal mein milao, upar se hara dhaniya',
  ], expect: { dal: '1 bowl', water: '3 bowls', turmeric: '?', salt: '', ghee: '2 spoons', cumin: '1 spoon', chilli: '2', hing: '?', onion: '1', tomato: '2', ginger: '1 inch', garlic: '4 cloves', coriander: '' } },
  { name: 'dal tadka (script)', lang: 'hi', lines: [
    'एक कटोरी तूर दाल धो के कुकर में डालो तीन कटोरी पानी थोड़ी हल्दी और नमक',
    'तीन सीटी आने दो',
    'तड़के के लिए दो चम्मच घी गरम करो एक चम्मच जीरा दो सूखी लाल मिर्च और चुटकी भर हींग',
    'एक प्याज काट के डालो दो टमाटर एक इंच अदरक और चार कली लहसुन',
    'थोड़ी देर पकाओ फिर दाल में मिलाओ ऊपर से हरा धनिया',
  ], expect: { dal: '1 bowl', water: '3 bowls', turmeric: '?', salt: '', ghee: '2 spoons', cumin: '1 spoon', chilli: '2', hing: '?', onion: '1', tomato: '2', ginger: '1 inch', garlic: '4 cloves', coriander: '' } },
  { name: 'rajma (roman)', lang: 'hi', lines: [
    'Do katori rajma raat bhar bhigo do',
    'Subah cooker mein paanch seeti lagao, namak daal ke',
    'Kadhai mein teen chammach tel, ek tej patta, ek chammach jeera',
    'Do pyaaz baarik kaat ke bhuno, phir teen tamatar ki puree',
    'Ek chammach lal mirch, aadha chammach haldi, do chammach dhaniya powder, ek chammach garam masala',
    'Rajma daal ke bees minute dhimi aanch pe pakao',
  ], expect: { rajma: '2 bowls', salt: '', oil: '3 spoons', bayleaf: '1', cumin: '1 spoon', onion: '2', tomato: '3', chilli: '1 spoon', turmeric: '½ spoon', corianderpowder: '2 spoons', masala: '1 spoon' } },
  { name: 'rajma (script)', lang: 'hi', lines: [
    'दो कटोरी राजमा रात भर भिगो दो',
    'सुबह कुकर में पांच सीटी लगाओ नमक डाल के',
    'कढ़ाई में तीन चम्मच तेल एक तेज पत्ता एक चम्मच जीरा',
    'दो प्याज बारीक काट के भूनो फिर तीन टमाटर की प्यूरी',
    'एक चम्मच लाल मिर्च आधा चम्मच हल्दी दो चम्मच धनिया पाउडर एक चम्मच गरम मसाला',
    'राजमा डाल के बीस मिनट धीमी आंच पे पकाओ',
  ], expect: { rajma: '2 bowls', salt: '', oil: '3 spoons', bayleaf: '1', cumin: '1 spoon', onion: '2', tomato: '3', chilli: '1 spoon', turmeric: '½ spoon', corianderpowder: '2 spoons', masala: '1 spoon' } },
  { name: 'aloo paratha (roman)', lang: 'hi', lines: [
    'Do katori atta, thoda namak, paani daal ke naram aata goondh lo',
    'Chaar aloo ubaal ke mash karo',
    'Ek hari mirch, aadha chammach ajwain, thoda dhaniya, namak swad anusar',
    'Loi mein bharke bel lo, tawe pe ghee laga ke sekho',
  ], expect: { flour: '2 bowls', salt: '?', water: '', potato: '4', chilli: '1', ajwain: '½ spoon', coriander: '?', ghee: '' } },
  { name: 'masala chai (script)', lang: 'hi', lines: [
    'दो कप पानी उबालो',
    'एक इंच अदरक कूट के डालो दो इलायची भी',
    'दो चम्मच चाय पत्ती और ढाई चम्मच चीनी',
    'एक कप दूध डाल के दो उबाल आने दो',
  ], expect: { water: '2 cups', ginger: '1 inch', cardamom: '2', tea: '2 spoons', sugar: '2½ spoons', milk: '1 cup' } },
  { name: 'sooji halwa (roman)', lang: 'hi', lines: [
    'Aadha katori ghee garam karo',
    'Ek katori sooji daal ke sunhari hone tak bhuno',
    'Saade teen katori paani aur ek katori cheeni alag se ubaal lo',
    'Paani sooji mein dheere dheere daalo, chaar elaichi, das kaju, thodi kishmish',
  ], expect: { ghee: '½ bowl', sooji: '1 bowl', water: '3½ bowls', sugar: '1 bowl', cardamom: '4', cashew: '10', raisin: '?' } },

  // ---------- Tamil ----------
  { name: 'sambar (roman)', lang: 'ta', lines: [
    'Oru kinnam thuvaram paruppu kazhuvi cooker la podunga, moonu kinnam thanni, konjam manjal',
    'Naalu visil vidunga',
    'Elumichai alavu puli oora vechu karaichukonga',
    'Kadaila rendu spoon ennai, kadugu, vendhayam, perungayam, karuveppilai thaalikkanum',
    'Oru pidi chinna vengayam, rendu thakkali, rendu murungakkai, moonu kathirikkai podunga',
    'Rendu spoon sambar podi, uppu pottu, paruppu sethu kothikka vidunga',
    'Kothamalli thoovi irakkunga',
  ], expect: { dal: '1 bowl', water: '3 bowls', turmeric: '?', tamarind: '?', oil: '2 spoons', mustard: '', methi: '', hing: '', curryleaf: '', shallot: '1 handful', tomato: '2', drumstick: '2', brinjal: '3', sambarpowder: '2 spoons', salt: '', coriander: '' } },
  { name: 'sambar (script)', lang: 'ta', lines: [
    'ஒரு கிண்ணம் துவரம் பருப்பு கழுவி குக்கர்ல போடுங்க மூணு கிண்ணம் தண்ணி கொஞ்சம் மஞ்சள்',
    'நாலு விசில் விடுங்க',
    'எலுமிச்சை அளவு புளி ஊற வெச்சு கரைச்சுக்கோங்க',
    'கடாய்ல ரெண்டு ஸ்பூன் எண்ணெய் கடுகு வெந்தயம் பெருங்காயம் கறிவேப்பிலை தாளிக்கணும்',
    'ஒரு பிடி சின்ன வெங்காயம் ரெண்டு தக்காளி ரெண்டு முருங்கைக்காய் மூணு கத்தரிக்காய் போடுங்க',
    'ரெண்டு ஸ்பூன் சாம்பார் பொடி உப்பு போட்டு பருப்பு சேர்த்து கொதிக்க விடுங்க',
    'கொத்தமல்லி தூவி இறக்குங்க',
  ], expect: { dal: '1 bowl', water: '3 bowls', turmeric: '?', tamarind: '?', oil: '2 spoons', mustard: '', methi: '', hing: '', curryleaf: '', shallot: '1 handful', tomato: '2', drumstick: '2', brinjal: '3', sambarpowder: '2 spoons', salt: '', coriander: '' } },
  { name: 'rasam (roman)', lang: 'ta', lines: [
    'Nellikai alavu puli rendu tumbler thanni la karaichukonga',
    'Rendu thakkali pisanju podunga, oru spoon rasam podi, uppu, manjal',
    'Oru spoon milagu, oru spoon jeeragam, naalu pal poondu idichu podunga',
    'Nurai vandhadhum irakkunga, nei la kadugu thaalichu kothamalli podunga',
  ], expect: { tamarind: '?', water: '2 glasses', tomato: '2', rasampowder: '1 spoon', salt: '', turmeric: '', pepper: '1 spoon', cumin: '1 spoon', garlic: '4 cloves', ghee: '', mustard: '', coriander: '' } },
  { name: 'ven pongal (script)', lang: 'ta', lines: [
    'ஒரு கப் பச்சரிசி அரை கப் பாசிப்பருப்பு வறுத்து கழுவுங்க',
    'நாலு கப் தண்ணி வெச்சு குக்கர்ல அஞ்சு விசில்',
    'மூணு ஸ்பூன் நெய்ல ஒரு ஸ்பூன் மிளகு ஒரு ஸ்பூன் சீரகம் ஒரு துண்டு இஞ்சி பத்து முந்திரி',
    'கறிவேப்பிலை உப்பு சேர்த்து பொங்கல்ல கலக்குங்க',
  ], expect: { rice: '1 cup', moong: '½ cup', water: '4 cups', ghee: '3 spoons', pepper: '1 spoon', cumin: '1 spoon', ginger: '1 piece', cashew: '10', curryleaf: '', salt: '' } },
  { name: 'thayir sadam (roman)', lang: 'ta', lines: [
    'Oru cup sadham nalla kozhaya vechu aara vidunga',
    'Rendu cup thayir, arai cup paal, uppu sethu kalakkunga',
    'Oru spoon ennai la kadugu, oru spoon ulundhu paruppu, rendu pachai milagai, konjam inji, karuveppilai thaalichu podunga',
  ], expect: { rice: '1 cup', curd: '2 cups', milk: '½ cup', salt: '', oil: '1 spoon', mustard: '', urad: '1 spoon', chilli: '2', ginger: '?', curryleaf: '' } },
  { name: 'lemon rice (roman)', lang: 'ta', lines: [
    'Rendu cup sadham aara vidunga',
    'Rendu spoon ennai la kadugu, oru spoon kadalai paruppu, oru pidi verkadalai varukkanum',
    'Rendu pachai milagai, karuveppilai, arai spoon manjal, perungayam',
    'Rendu elumichai pazham pizhinju sadham la uppu sethu kalakkunga',
  ], expect: { rice: '2 cups', oil: '2 spoons', mustard: '', chana: '1 spoon', peanut: '1 handful', chilli: '2', curryleaf: '', turmeric: '½ spoon', hing: '', lemon: '2', salt: '' } },
]

for (const r of RECIPES) {
  test(`recipe: ${r.name}`, () => {
    let s: Session = newSession(r.lang)
    for (const line of r.lines) s = handle(s, line).session
    const got = Object.fromEntries(s.ingredients.map(i => [i.key, i.std ?? (i.vague ? '?' : '')]))
    assert.deepEqual(got, r.expect)
  })
}

test('a timed step while a question is open is a step, not the answer', () => {
  let s: Session = newSession('hi')
  for (const l of ['thodi haldi daalo', 'teen seeti aane do']) s = handle(s, l).session
  assert.equal(s.steps.length, 2)
  assert.equal(s.ingredients.find(i => i.key === 'turmeric')?.std, null)
  assert.equal(parseAnswer('naalu visil'), null)
})

test('half-steps, size words and units', () => {
  const at = (t: string, l: Lang) => extract(t, l, 0, true).map(i => [i.key, i.std])
  assert.deepEqual(at('saade teen katori paani', 'hi'), [['water', '3½ bowls']])
  assert.deepEqual(at('sava do kilo aloo', 'hi'), [['potato', '2¼ kg']])
  assert.deepEqual(at('do bada chammach tel', 'hi'), [['oil', '2 tbsp']])
  assert.deepEqual(at('rendarai cup thanni', 'ta'), [['water', '2½ cups']])
  assert.deepEqual(at('naalu pal poondu', 'ta'), [['garlic', '4 cloves']])
  assert.deepEqual(at('rendu tumbler thanni', 'ta'), [['water', '2 glasses']])
  assert.deepEqual(at('1.5 spoon milagai', 'ta'), [['chilli', '1½ spoons']])
})

test('words that look like ingredients but are not', () => {
  const keys = (t: string, l: Lang) => extract(t, l, 0, true).map(i => i.key)
  assert.deepEqual(keys('sooji daal ke bhuno', 'hi'), ['sooji'], '"daal ke" is the verb put in')
  assert.deepEqual(keys('दालचीनी का टुकड़ा', 'hi'), ['cinnamon'], 'not दाल')
  assert.deepEqual(keys('elumichai alavu puli', 'ta'), ['tamarind'], 'lemon-sized, not lemon')
  assert.deepEqual(keys('uppu alavu paathu podunga', 'ta'), ['salt'])
  assert.deepEqual(keys('do ubaal aane do', 'hi'), [], 'boils are a count of time')
})

test('"thodi der" is a while, but Safari\'s "थोड़ा देर" (misheard jeera) is still asked about', () => {
  assert.equal(handle(newSession('hi'), 'थोड़ी देर पकाओ').reply, null)
  assert.match(handle(newSession('hi'), '2 अलका थोड़ा देर डालो').reply?.show ?? '', /a little of what/)
})

// SUBMIT.md "Hindi cue lines": the stage demo. Each line must give the reply the script promises.
test('Hindi stage cue lines', () => {
  const said: [string, string | null][] = [
    ['Hello hello, aawaz aa rahi hai?', 'Yes, we can hear you. Go on.'],
    ['Ek katori toor dal dho ke cooker mein daalo, teen katori paani, aadha chammach haldi aur namak', null],
    ['Teen seeti aane do', null],
    ['Tadke ke liye do chammach ghee garam karo, thoda jeera daalo', 'Roughly how many spoons of cumin?'],
    ['Ek chammach', 'Got it: 1 spoon'],
    ['Badlo, ek chammach ghee garam karo, ek chammach jeera daalo', 'Changed the last line.'],
    ['Do sookhi lal mirch aur ek chutki hing', null],
    ['Ek pyaaz kaat ke daalo, do tamatar matlab teen tamatar, ek inch adrak', null],
    ['Thodi der pakao, phir dal mein milao, upar se hara dhaniya', null],
    ['Bas ho gaya', 'Is the recipe finished? Say yes, or keep talking.'],
    ['Haan', 'Saved. Thank you!'],
  ]
  let s = newSession('hi')
  for (const [line, show] of said) {
    const r = handle(s, line)
    s = r.session
    assert.equal(r.reply?.show ?? null, show, line)
  }
  assert.deepEqual(Object.fromEntries(s.ingredients.map(i => [i.key, i.std ?? ''])), {
    dal: '1 bowl', water: '3 bowls', turmeric: '½ spoon', salt: '', ghee: '1 spoon', cumin: '1 spoon',
    chilli: '2', hing: '1 pinch', onion: '1', tomato: '3', ginger: '1 inch', coriander: '' })
})

// From recipe.harushi.com's Tamil-English word lists: words the parser lacked or named wrong.
test('regional vegetables, keerai, maavu and shallots', () => {
  const k = (line: string, lang: Lang) => extract(line, lang, 0).map(i => `${i.key}:${i.std ?? ''}`)
  assert.deepEqual(k('oru pidi chinna vengayam, rendu vengayam', 'ta'), ['shallot:1 handful', 'onion:2'])
  assert.deepEqual(k('முருங்கை கீரை ஒரு கட்டு', 'ta'), ['greens:1 bunch'])
  // Keerai is any green; palak or pasalai keerai is spinach, one row even when said as two words.
  assert.deepEqual(k('oru kattu palak keerai', 'ta'), ['spinach:1 bunch'])
  assert.deepEqual(k('பாலக் கீரை ஒரு கட்டு', 'ta'), ['spinach:1 bunch'])
  assert.deepEqual(k('oru kattu pasalai keerai', 'ta'), ['spinach:1 bunch'])
  assert.deepEqual(k('rendu cup dosa maavu, oru cup kadalai maavu', 'ta'), ['batter:2 cups', 'besan:1 cup'])
  assert.deepEqual(k('நெல்லிக்காய் அளவு புளி', 'ta'), ['tamarind:'])
  assert.deepEqual(k('oru suraikkai, rendu pudalangai, oru pidi sundakkai, oru spoon perunjeeragam', 'ta'),
    ['bottlegourd:1', 'snakegourd:2', 'turkeyberry:1 handful', 'fennel:1 spoon'])
  assert.deepEqual(k('ek lauki, do karela, पाव किलो अरबी', 'hi'), ['bottlegourd:1', 'bittergourd:2', 'taro:¼ kg'])
  // From Kaggle indian-food-101: two-word foods are one row, not two.
  assert.deepEqual(k('rendu cup arisi maavu, oru spoon thengai ennai, oru cup thengai paal, rendu spoon ellu ennai', 'ta'),
    ['riceflour:2 cups', 'coconutoil:1 spoon', 'coconutmilk:1 cup', 'oil:2 spoons'])
  // A comma or an amount between them makes two foods: a list, not coconut milk.
  assert.deepEqual(k('thengai, paal', 'ta'), ['coconut:', 'milk:'])
  assert.deepEqual(k('oru thengai rendu cup paal', 'ta'), ['coconut:1', 'milk:2 cups'])
  assert.deepEqual(k('arai spoon soda uppu, oru spoon ellu', 'ta'), ['bakingsoda:½ spoon', 'sesame:1 spoon'])
  assert.deepEqual(k('ek katori chole, ek katori chana dal, do kele', 'hi'), ['chickpeas:1 bowl', 'chana:1 bowl', 'banana:2'])
})

test('"thenga vera paal vera" splits coconut milk back into coconut and milk', () => {
  const rows = (lang: Lang, lines: string[]) => {
    let s: Session = newSession(lang)
    for (const l of lines) s = handle(s, l).session
    return { pending: s.pending, steps: s.steps.length, rows: s.ingredients.map(i => `${i.key}:${i.std ?? (i.vague ? '?' : '')}@${i.step}`) }
  }
  // Vague: both parts are asked about; the split line is not a step.
  assert.deepEqual(rows('ta', ['konjam thenga paal oothunga', 'illa thenga vera paal vera', 'oru moodi', 'arai cup']),
    { pending: null, steps: 1, rows: ['coconut:1@0', 'milk:½ cup@0'] })
  assert.deepEqual(rows('hi', ['thoda nariyal doodh daalo', 'nahi nariyal alag doodh alag']),
    { pending: 'coconut', steps: 1, rows: ['coconut:?@0', 'milk:?@0'] })
  // "vera" in an ordinary step ("in another vessel") changes nothing.
  assert.deepEqual(rows('ta', ['rendu thakkali podunga', 'vera paathiram la paal kaachunga']).rows, ['tomato:2@0', 'milk:@1'])
})
