// One mark per cook, in a fixed edge zone so it never sits behind the text. Same card id, same marks.
export type Mark = { sprite: 1 | 2 | 3 | 4; x: number; y: number; rot: number; opacity: number }
export const MAX_MARKS = 8

// Centres in % of the card. Each sits on an edge, so about half the mark is cut off by the card.
const ZONES = [
  { x: [97, 100], y: [38, 55] }, // right edge
  { x: [55, 75], y: [98, 101] }, // bottom edge
  { x: [-1, 2], y: [14, 30] },   // left edge
  { x: [48, 62], y: [-1, 2] },   // top edge, left of the ring
  { x: [80, 95], y: [98, 101] }, // bottom edge
  { x: [30, 45], y: [-1, 2] },   // top edge
  { x: [28, 45], y: [98, 101] }, // bottom edge
  { x: [97, 100], y: [62, 78] }, // right edge
] as const

const hash = (s: string) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
const unit = (seed: number) => ((seed = Math.imul(seed ^ (seed >>> 15), 2246822507)) >>> 0) / 4294967296

export function marks(id: string, cooks: number): Mark[] {
  return ZONES.slice(0, Math.min(cooks, MAX_MARKS)).map((z, i) => {
    const r = (n: number) => unit(hash(`${id}:${i}:${n}`))
    return {
      sprite: ((i % 4) + 1) as Mark['sprite'],
      x: z.x[0] + r(1) * (z.x[1] - z.x[0]),
      y: z.y[0] + r(2) * (z.y[1] - z.y[0]),
      rot: Math.round(r(3) * 360),
      opacity: 0.2 + r(4) * 0.08, // under 0.28: stains read as age, not as ink
    }
  })
}
