import { handle, newSession, type Lang } from './parse.ts'
import type { Card } from './store.ts'

// Sample cards for the "Other kitchens" shelf, until the public archive exists. Written by us, not by a family.
// Every amount is said, so no "check the voice clip" rows (seeds.test.ts checks it).
// Course, not dish type or theme: the shelf groups the way a home plans a meal. The asker picks it on publish.
export const COURSES = ['Breakfast', 'Main course', 'Sides', 'Snacks', 'Sweets', 'Drinks', 'Pickles & podi'] as const
export type Course = typeof COURSES[number]

const SEEDS: { town: string; course: Course; lang: Lang; to: string; dish: string; lines: string[] }[] = [
  { town: 'Thanjavur', course: 'Breakfast', lang: 'ta', to: 'Paati', dish: 'ven pongal', lines: [
    'ஒரு கப் பச்சரிசி அரை கப் பாசிப்பருப்பு வறுத்து கழுவுங்க',
    'நாலு கப் தண்ணி வெச்சு குக்கர்ல அஞ்சு விசில்',
    'மூணு ஸ்பூன் நெய்ல ஒரு ஸ்பூன் மிளகு ஒரு ஸ்பூன் சீரகம் ஒரு துண்டு இஞ்சி பத்து முந்திரி',
    'கறிவேப்பிலை உப்பு சேர்த்து பொங்கல்ல கலக்குங்க',
  ] },
  { town: 'Lucknow', course: 'Drinks', lang: 'hi', to: 'Dadi', dish: 'masala chai', lines: [
    'दो कप पानी उबालो',
    'एक इंच अदरक कूट के डालो दो इलायची भी',
    'दो चम्मच चाय पत्ती और ढाई चम्मच चीनी',
    'एक कप दूध डाल के दो उबाल आने दो',
  ] },
  { town: 'Madurai', course: 'Main course', lang: 'ta', to: 'Amma', dish: 'lemon rice', lines: [
    'Rendu cup sadham aara vidunga',
    'Rendu spoon ennai la kadugu, oru spoon kadalai paruppu, oru pidi verkadalai varukkanum',
    'Rendu pachai milagai, karuveppilai, arai spoon manjal, perungayam',
    'Rendu elumichai pazham pizhinju sadham la uppu sethu kalakkunga',
  ] },
  { town: 'Amritsar', course: 'Main course', lang: 'hi', to: 'Biji', dish: 'rajma', lines: [
    'दो कटोरी राजमा रात भर भिगो दो',
    'सुबह कुकर में पांच सीटी लगाओ नमक डाल के',
    'कढ़ाई में तीन चम्मच तेल एक तेज पत्ता एक चम्मच जीरा',
    'दो प्याज बारीक काट के भूनो फिर तीन टमाटर की प्यूरी',
    'एक चम्मच लाल मिर्च आधा चम्मच हल्दी दो चम्मच धनिया पाउडर एक चम्मच गरम मसाला',
    'राजमा डाल के बीस मिनट धीमी आंच पे पकाओ',
  ] },
  { town: 'Chennai', course: 'Sides', lang: 'ta', to: 'Amma', dish: 'beans poriyal', lines: [
    'Rendu cup beans podiya narukkunga',
    'Oru spoon ennai la kadugu, oru spoon ulutham paruppu thaalikkanum',
    'Beans pottu arai spoon manjal, oru spoon uppu, arai cup thanni oothi moodi vekkanum',
    'Vendhadhum naalu spoon thengai thuruval pottu kilarunga',
  ] },
  { town: 'Jaipur', course: 'Snacks', lang: 'hi', to: 'Nani', dish: 'pyaaz pakode', lines: [
    'दो प्याज लंबे लंबे काट लो',
    'एक कटोरी बेसन आधा चम्मच अजवाइन एक चम्मच नमक आधा चम्मच मिर्च पाउडर',
    'आधी कटोरी पानी डाल के गाढ़ा घोल बनाओ',
    'कढ़ाई में दो कटोरी तेल गरम करो और सुनहरे होने तक तलो',
  ] },
  { town: 'Tirunelveli', course: 'Sweets', lang: 'ta', to: 'Athai', dish: 'rava kesari', lines: [
    'Oru cup ravai naalu spoon nei la varunga',
    'Rendu cup thanni kothikka vidunga',
    'Ravai pottu kilari oru cup sakkarai podunga',
    'Moonu elakkai, pathu mundhiri nei la varuthu podunga',
  ] },
]

// Run through the real parser, so a shelf card is exactly what a call would have made.
export const SHELF: { town: string; course: Course; card: Card }[] = SEEDS.map(({ town, course, lang, to, dish, lines }) => {
  let s = newSession(lang)
  for (const l of lines) s = handle(s, l, true).session
  return { town, course, card: { id: `seed:${lang}:${dish}`, dish, to, from: '', lang, date: '2026-12-01T00:00:00.000Z', ingredients: s.ingredients, steps: s.steps, audio: null, sample: true } }
})
