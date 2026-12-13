import { handle, newSession, type Lang } from './parse.ts'
import type { Card } from './store.ts'

// Sample cards for the "Other kitchens" shelf, until the public archive exists. Written by us, not by a family.
// Every amount is said, so no "check the voice clip" rows (seeds.test.ts checks it).
// Course, not dish type or theme: the shelf groups the way a home plans a meal. The asker picks it on publish.
export const COURSES = ['Breakfast', 'Main course', 'Sides', 'Snacks', 'Sweets', 'Drinks', 'Pickles & podi'] as const
export type Course = typeof COURSES[number]

// Cuisine is a tag for the filter, set per card: a town does not decide it (Karaikudi is Chettinad, Madurai is Tamil).
const SEEDS: { town: string; cuisine: string; course: Course; lang: Lang; to: string; dish: string; lines: string[] }[] = [
  { town: 'Thanjavur', cuisine: 'Tamil', course: 'Breakfast', lang: 'ta', to: 'Paati', dish: 'ven pongal', lines: [
    'ஒரு கப் பச்சரிசி அரை கப் பாசிப்பருப்பு வறுத்து கழுவுங்க',
    'நாலு கப் தண்ணி வெச்சு குக்கர்ல அஞ்சு விசில்',
    'மூணு ஸ்பூன் நெய்ல ஒரு ஸ்பூன் மிளகு ஒரு ஸ்பூன் சீரகம் ஒரு துண்டு இஞ்சி பத்து முந்திரி',
    'கறிவேப்பிலை உப்பு சேர்த்து பொங்கல்ல கலக்குங்க',
  ] },
  { town: 'Lucknow', cuisine: 'Awadhi', course: 'Drinks', lang: 'hi', to: 'Dadi', dish: 'masala chai', lines: [
    'दो कप पानी उबालो',
    'एक इंच अदरक कूट के डालो दो इलायची भी',
    'दो चम्मच चाय पत्ती और ढाई चम्मच चीनी',
    'एक कप दूध डाल के दो उबाल आने दो',
  ] },
  { town: 'Madurai', cuisine: 'Tamil', course: 'Main course', lang: 'ta', to: 'Amma', dish: 'lemon rice', lines: [
    'Rendu cup sadham aara vidunga',
    'Rendu spoon ennai la kadugu, oru spoon kadalai paruppu, oru pidi verkadalai varukkanum',
    'Rendu pachai milagai, karuveppilai, arai spoon manjal, perungayam',
    'Rendu elumichai pazham pizhinju sadham la uppu sethu kalakkunga',
  ] },
  { town: 'Amritsar', cuisine: 'Punjabi', course: 'Main course', lang: 'hi', to: 'Biji', dish: 'rajma', lines: [
    'दो कटोरी राजमा रात भर भिगो दो',
    'सुबह कुकर में पांच सीटी लगाओ नमक डाल के',
    'कढ़ाई में तीन चम्मच तेल एक तेज पत्ता एक चम्मच जीरा',
    'दो प्याज बारीक काट के भूनो फिर तीन टमाटर की प्यूरी',
    'एक चम्मच लाल मिर्च आधा चम्मच हल्दी दो चम्मच धनिया पाउडर एक चम्मच गरम मसाला',
    'राजमा डाल के बीस मिनट धीमी आंच पे पकाओ',
  ] },
  { town: 'Chennai', cuisine: 'Tamil', course: 'Sides', lang: 'ta', to: 'Amma', dish: 'beans poriyal', lines: [
    'Rendu cup beans podiya narukkunga',
    'Oru spoon ennai la kadugu, oru spoon ulutham paruppu thaalikkanum',
    'Beans pottu arai spoon manjal, oru spoon uppu, arai cup thanni oothi moodi vekkanum',
    'Vendhadhum naalu spoon thengai thuruval pottu kilarunga',
  ] },
  { town: 'Jaipur', cuisine: 'Rajasthani', course: 'Snacks', lang: 'hi', to: 'Nani', dish: 'pyaaz pakode', lines: [
    'दो प्याज लंबे लंबे काट लो',
    'एक कटोरी बेसन आधा चम्मच अजवाइन एक चम्मच नमक आधा चम्मच मिर्च पाउडर',
    'आधी कटोरी पानी डाल के गाढ़ा घोल बनाओ',
    'कढ़ाई में दो कटोरी तेल गरम करो और सुनहरे होने तक तलो',
  ] },
  { town: 'Tirunelveli', cuisine: 'Tamil', course: 'Sweets', lang: 'ta', to: 'Athai', dish: 'rava kesari', lines: [
    'Oru cup ravai naalu spoon nei la varunga',
    'Rendu cup thanni kothikka vidunga',
    'Ravai pottu kilari oru cup sakkarai podunga',
    'Moonu elakkai, pathu mundhiri nei la varuthu podunga',
  ] },
  { town: 'Karaikudi', cuisine: 'Chettinad', course: 'Main course', lang: 'ta', to: 'Aachi', dish: 'chicken chettinad', lines: [
    'Arai kilo chicken kazhuvi vechukonga',
    'Moonu spoon ennai la oru spoon sombu, rendu pattai, naalu kirambu thaalikkanum',
    'Rendu vengayam, rendu thakkali, oru spoon inji, aaru pal poondu vathakkunga',
    'Rendu spoon milagai thool, oru spoon malli thool, arai spoon manjal, oru spoon milagu, oru spoon uppu',
    'Arai cup thanni oothi irupathu nimisham moodi vekkanum',
  ] },
  { town: 'Rameswaram', cuisine: 'Tamil', course: 'Main course', lang: 'ta', to: 'Paati', dish: 'meen kuzhambu', lines: [
    'Arai kilo meen kazhuvi vechukonga',
    'Rendu cup thanni la pathu gram puli karaichukonga',
    'Moonu spoon ennai la oru spoon kadugu, oru spoon vendhayam, pathu chinna vengayam',
    'Rendu thakkali, rendu spoon milagai thool, oru spoon malli thool, arai spoon manjal, oru spoon uppu',
    'Puli thanni oothi kothichadhum meen pottu pathu nimisham',
  ] },
  { town: 'Kolkata', cuisine: 'Bengali', course: 'Main course', lang: 'hi', to: 'Dida', dish: 'anda curry', lines: [
    'चार अंडे उबाल के छील लो',
    'कढ़ाई में तीन चम्मच तेल, एक तेज पत्ता, दो आलू टुकड़े काट के तलो',
    'दो प्याज, एक चम्मच अदरक, दो टमाटर भूनो',
    'एक चम्मच हल्दी, एक चम्मच मिर्च पाउडर, एक चम्मच नमक डालो',
    'एक कप पानी डाल के अंडे डालो, दस मिनट पकाओ',
  ] },
  { town: 'Delhi', cuisine: 'Mughlai', course: 'Main course', lang: 'hi', to: 'Nani', dish: 'butter chicken', lines: [
    'आधा किलो चिकन में एक कप दही, एक चम्मच नमक, दो चम्मच मिर्च पाउडर लगा के दो घंटे रखो',
    'तीन चम्मच मक्खन में चिकन भूनो',
    'चार टमाटर की प्यूरी, एक चम्मच अदरक, एक चम्मच गरम मसाला',
    'आधा कप मलाई डाल के दस मिनट धीमी आंच पे पकाओ',
  ] },
  { town: 'Lucknow', cuisine: 'Awadhi', course: 'Main course', lang: 'hi', to: 'Ammi', dish: 'mutton korma', lines: [
    'आधा किलो मटन धो लो',
    'चार चम्मच घी में दो प्याज सुनहरे भूनो, एक चम्मच अदरक, एक चम्मच लहसुन',
    'एक कप दही, दो चम्मच धनिया पाउडर, एक चम्मच मिर्च पाउडर, एक चम्मच नमक, चार इलायची',
    'दो कप पानी डाल के कुकर में छह सीटी',
  ] },
  { town: 'Bikaner', cuisine: 'Rajasthani', course: 'Breakfast', lang: 'hi', to: 'Dadi', dish: 'moong dal chilla', lines: [
    'एक कटोरी मूंग दाल चार घंटे भिगो के पीस लो',
    'एक प्याज, दो हरी मिर्च, एक चम्मच अदरक, आधा चम्मच नमक मिलाओ',
    'तवे पे एक चम्मच तेल लगा के पतला फैलाओ, दोनों तरफ सेको',
  ] },
  { town: 'Ludhiana', cuisine: 'Punjabi', course: 'Breakfast', lang: 'hi', to: 'Biji', dish: 'paneer bhurji', lines: [
    '200 ग्राम पनीर मसल लो',
    'दो चम्मच घी में एक चम्मच जीरा, एक प्याज, एक टमाटर, एक हरी मिर्च भूनो',
    'आधा चम्मच हल्दी, आधा चम्मच नमक डाल के पनीर मिलाओ, पांच मिनट पकाओ',
  ] },
  { town: 'Coimbatore', cuisine: 'Tamil', course: 'Sides', lang: 'ta', to: 'Amma', dish: 'muttai podimas', lines: [
    'Rendu spoon ennai la oru vengayam, rendu pachai milagai vathakkunga',
    'Naalu muttai odachu oothi arai spoon milagu thool, arai spoon uppu pottu kilarunga',
  ] },
  { town: 'Chennai', cuisine: 'Tamil', course: 'Snacks', lang: 'ta', to: 'Paati', dish: 'kondakadalai sundal', lines: [
    'Oru cup kondakadalai rathiri muzhukka oora vechu kukkar la anju visil',
    'Oru spoon ennai la oru spoon kadugu, oru spoon ulutham paruppu, rendu kaaindha milagai, karuveppilai',
    'Kadalai pottu arai spoon uppu, naalu spoon thengai thuruval kilarunga',
  ] },
  { town: 'Trichy', cuisine: 'Tamil', course: 'Breakfast', lang: 'ta', to: 'Amma', dish: 'rava upma', lines: [
    'Oru cup ravai varuthu vechukonga',
    'Rendu spoon ennai la oru spoon kadugu, oru spoon ulutham paruppu, oru vengayam, rendu pachai milagai, karuveppilai',
    'Rendu cup thanni, oru spoon uppu pottu kothikka vidunga',
    'Ravai pottu kattiyillama kilarunga',
  ] },
  { town: 'Patna', cuisine: 'Bihari', course: 'Main course', lang: 'hi', to: 'Nani', dish: 'dal tadka', lines: [
    'एक कटोरी अरहर दाल कुकर में तीन सीटी',
    'दो चम्मच घी में एक चम्मच जीरा, चार लहसुन, दो सूखी लाल मिर्च',
    'एक प्याज, एक टमाटर, आधा चम्मच हल्दी, एक चम्मच नमक',
    'तड़का दाल में डाल के पांच मिनट उबालो',
  ] },
  { town: 'Jalandhar', cuisine: 'Punjabi', course: 'Sides', lang: 'hi', to: 'Biji', dish: 'jeera aloo', lines: [
    'चार आलू उबाल के काट लो',
    'तीन चम्मच तेल में दो चम्मच जीरा, एक हरी मिर्च',
    'आधा चम्मच हल्दी, एक चम्मच नमक, एक चम्मच अमचूर डाल के आलू भूनो',
  ] },
  { town: 'Kumbakonam', cuisine: 'Tamil', course: 'Sides', lang: 'ta', to: 'Paati', dish: 'keerai masiyal', lines: [
    'Rendu cup keerai, kaal cup paasi paruppu, rendu pachai milagai, oru thakkali vega vechu masinga',
    'Oru spoon ennai la oru spoon kadugu, oru spoon seeragam, oru vara milagai thaalichu kottunga',
    'Arai spoon uppu pottu kalakkunga',
  ] },
  { town: 'Thiruvarur', cuisine: 'Tamil', course: 'Snacks', lang: 'ta', to: 'Paati', dish: 'medhu vadai', lines: [
    'Oru cup ulutham paruppu rendu mani neram oora vechu araikkanum',
    'Oru vengayam, rendu pachai milagai, oru spoon milagu, karuveppilai, arai spoon uppu kalakkunga',
    'Rendu cup ennai kaaya vechu vadai suttu edunga',
  ] },
  { town: 'Amritsar', cuisine: 'Punjabi', course: 'Snacks', lang: 'hi', to: 'Biji', dish: 'aloo tikki', lines: [
    'चार आलू उबाल के मसल लो',
    'आधा कप मटर, एक चम्मच नमक, आधा चम्मच लाल मिर्च पाउडर, एक चम्मच अमचूर मिलाओ',
    'तवे पे चार चम्मच तेल में टिक्की दोनों तरफ सेको',
  ] },
  { town: 'Kolkata', cuisine: 'Bengali', course: 'Sweets', lang: 'hi', to: 'Dida', dish: 'payesh', lines: [
    'चार कप दूध उबालो',
    'आधा कप चावल धो के दूध में डालो',
    'आधा कप चीनी, चार इलायची, दस काजू, दस किशमिश डाल के बीस मिनट पकाओ',
  ] },
  { town: 'Srirangam', cuisine: 'Tamil', course: 'Sweets', lang: 'ta', to: 'Paati', dish: 'sakkarai pongal', lines: [
    'Arai cup pachai arisi, kaal cup paasi paruppu kukkar la moonu visil',
    'Oru cup vellam kaal cup thanni la karaichu vadikattunga',
    'Pongal la vellam paagu oothi, naalu spoon nei, pathu munthiri, rendu elakkai pottu kilarunga',
  ] },
  { town: 'Patiala', cuisine: 'Punjabi', course: 'Sweets', lang: 'hi', to: 'Biji', dish: 'sooji halwa', lines: [
    'एक कप सूजी चार चम्मच घी में भूनो',
    'दो कप पानी में एक कप चीनी उबालो',
    'चाशनी सूजी में डाल के चार इलायची, दस बादाम मिलाओ',
  ] },
  { town: 'Madurai', cuisine: 'Tamil', course: 'Drinks', lang: 'ta', to: 'Amma', dish: 'neer mor', lines: [
    'Oru cup thayir la moonu cup thanni oothi kadanjukonga',
    'Oru thundu inji, oru pachai milagai, karuveppilai, arai spoon uppu pottu kalakkunga',
  ] },
  { town: 'Amritsar', cuisine: 'Punjabi', course: 'Drinks', lang: 'hi', to: 'Biji', dish: 'meethi lassi', lines: [
    'दो कप दही, चार चम्मच चीनी, एक कप ठंडा पानी मथ लो',
    'दो इलायची कूट के डालो',
  ] },
  { town: 'Thiruvaiyaru', cuisine: 'Tamil', course: 'Drinks', lang: 'ta', to: 'Paati', dish: 'panakam', lines: [
    'Arai cup vellam naalu cup thanni la karaichukonga',
    'Oru spoon sukku podi, rendu elakkai, oru elumichai pizhinju kalakkunga',
  ] },
]

// Run through the real parser, so a shelf card is exactly what a call would have made.
export const SHELF: { town: string; cuisine: string; course: Course; card: Card }[] = SEEDS.map(({ town, cuisine, course, lang, to, dish, lines }) => {
  let s = newSession(lang)
  for (const l of lines) s = handle(s, l, true).session
  return { town, cuisine, course, card: { id: `seed:${lang}:${dish}`, dish, to, from: '', lang, date: '2026-12-01T00:00:00.000Z', ingredients: s.ingredients, steps: s.steps, audio: null, sample: true } }
})
