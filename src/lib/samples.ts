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
      'Innaikku manga pachadi. Rendu maanga, thol seevi, chinna chinna thundu podanum',
      'Kadaila oru spoon ennai, kadugu thaalichu, maanga pottu thanni vittu vegavidanum',
      'Appuram konjam vellam podanum',
      'Moonu spoon',
      'Konjam uppu pottu, kothichathum irakkidunga',
      'Arai spoon',
      'Mudinjidhu',
      'Aama',
    ],
    say: [
      'இன்னைக்கு மாங்கா பச்சடி. ரெண்டு மாங்கா, தோல் சீவி, சின்ன சின்ன துண்டு போடணும்',
      'கடாயில ஒரு spoon எண்ணெய், கடுகு தாளிச்சு, மாங்கா போட்டு தண்ணி விட்டு வேகவிடணும்',
      'அப்புறம் கொஞ்சம் வெல்லம் போடணும்',
      'மூணு spoon',
      'கொஞ்சம் உப்பு போட்டு, கொதிச்சதும் இறக்கிடுங்க',
      'அரை spoon',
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
      'Kadhai mein do chammach tel garam karo, thoda jeera daalo',
      'Ek chammach',
      'Haldi, namak aur mirch daal ke dhak do, das minute pakao',
      'Bas ho gaya',
      'Haan',
    ],
    say: [
      'आज आलू गोभी बनाएंगे. दो आलू, एक गोभी काट लो',
      'कढ़ाई में दो चम्मच तेल गरम करो, थोड़ा जीरा डालो',
      'एक चम्मच',
      'हल्दी, नमक और मिर्च डाल के ढक दो, दस मिनट पकाओ',
      'बस हो गया',
      'हाँ',
    ],
  },
}
