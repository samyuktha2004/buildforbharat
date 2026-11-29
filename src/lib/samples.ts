import type { Lang } from './parse.ts'

// Scripted sessions for judges with no mic. Each line is one spoken turn.
export const SAMPLES: Record<Lang, { to: string; from: string; dish: string; lines: string[] }> = {
  ta: {
    to: 'Paati',
    from: 'Priya',
    dish: 'manga pachadi',
    lines: [
      'Innaiku manga pachadi. Rendu maanga, thol seevi, chinna chinna thundu podanum',
      'Kadaila oru spoon ennai, kadugu thaalichu, maanga pottu thanni vittu vegavidanum',
      'Appuram konjam vellam podanum',
      'Moonu spoon',
      'Uppu oru pinch, kothichathum irakkidunga',
      'Arai spoon',
      'Mudinjidhu',
      'Aama',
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
  },
}
