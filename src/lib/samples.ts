import type { Lang } from './parse.ts'

// Scripted sessions for judges with no mic. Each line is one spoken turn.
// `say` is each line in native script for the sample voice (Sarvam Bulbul reads native script best).
// `heard` (sampleHeard.ts) is what Gnani transcribed from that voice: the demo feeds it to the parser.
// Regenerate both audio and `heard` with: node --env-file=.env scripts/sample-voice.mjs
export const SAMPLES: Record<Lang, { to: string; from: string; dish: string; lines: string[]; say: string[] }> = {
  ta: {
    to: 'Appa',
    from: 'Arjun',
    dish: 'manga pachadi',
    lines: [
      'Innaikku manga pachadi. Oru maanga, thol seevi, chinna chinna thundu podanum',
      'Kaal spoon manjal pottu, oru cup thanni vittu vegavidanum',
      'Appuram konjam vellam podanum',
      'Arai cup',
      'Konjam uppu pottu kothikka vidunga',
      'Oru chitikai',
      'Kadaisiya oru spoon ennai la kadugu, oru vara milagai, karuveppilai thaalichu kottunga',
      'Mudinjidhu',
      'Aama',
    ],
    say: [
      'இன்னைக்கு மாங்கா பச்சடி. ஒரு மாங்கா, தோல் சீவி, சின்ன சின்ன துண்டு போடணும்',
      'கால் spoon மஞ்சள் போட்டு, ஒரு cup தண்ணி விட்டு வேகவிடணும்',
      'அப்புறம் கொஞ்சம் வெல்லம் போடணும்',
      'அரை cup',
      'கொஞ்சம் உப்பு போட்டு கொதிக்க விடுங்க',
      'ஒரு சிட்டிகை',
      'கடைசியா ஒரு spoon எண்ணெய்ல கடுகு, ஒரு வர மிளகாய், கறிவேப்பிலை தாளிச்சு கொட்டுங்க',
      'அவ்வளவு தான், முடிஞ்சது',
      'ஆமா',
    ],
  },
  hi: {
    to: 'Dadi',
    from: 'Rohan',
    dish: 'aloo gobhi',
    lines: [
      'Aaj aloo gobhi banayenge. Do aloo, ek gobhi kaat lo',
      'Kadhai mein teen chammach tel garam karo, thoda jeera daalo',
      'Aadha chammach',
      'Ek inch adrak kaddukas karke daalo, phir aloo gobhi daalo',
      'Aadha chammach haldi, ek chammach lal mirch, ek chammach dhaniya powder aur namak daal ke dhak do, pandrah minute pakao',
      'Upar se aadha chammach garam masala aur hara dhaniya',
      'Bas ho gaya',
      'Haan',
    ],
    say: [
      'आज आलू गोभी बनाएंगे. दो आलू, एक गोभी काट लो',
      'कढ़ाई में तीन चम्मच तेल गरम करो, थोड़ा जीरा डालो',
      'आधा चम्मच',
      'एक इंच अदरक कद्दूकस करके डालो, फिर आलू गोभी डालो',
      'आधा चम्मच हल्दी, एक चम्मच लाल मिर्च, एक चम्मच धनिया पाउडर और नमक डाल के ढक दो, पंद्रह मिनट पकाओ',
      'ऊपर से आधा चम्मच गरम मसाला और हरा धनिया',
      'बस हो गया',
      'हाँ',
    ],
  },
}
