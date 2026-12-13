// The recipe card as a PNG for the share sheet. Drawn on a canvas, not rasterised from the DOM:
// DOM-to-image needs a library or foreignObject, and Safari taints a canvas that draws foreignObject.
export type CardPic = {
  id: string
  cooks: number
  name: string
  title: string
  byline: string
  ingredients: { native: string; en: string; amt: string | null; said: string | null }[]
  method: string
  steps: { t: string; times: string[] }[]
  stamp: SVGSVGElement | null
  notes: { title: string; text: string } | null
  mark: string
  home: string
}

import ring from './assets/ring.svg'
import stainSrc from './assets/stain.png'
import m1 from './assets/mark-1.png'
import m2 from './assets/mark-2.png'
import m3 from './assets/mark-3.png'
import m4 from './assets/mark-4.png'
import { marks } from './lib/wear.ts'

// Widths of the screen marks (index.css .m1 to .m4) times 1.5: the image is laid out at 720, the screen card near 390.
const MARK_SRC = [m1, m2, m3, m4]
const MARK_W = [135, 172, 84, 128]

// Laid out at 720 and drawn 1.5x onto 1080px: WhatsApp shows the image about 390px wide,
// so 40px body text lands near 22px, the app's body size. Laid out at 1080 it read at 14px.
const W = 720
const S = 1.5
const PAD = 48

const load = (src: string) => new Promise<HTMLImageElement | null>(res => {
  const i = new Image()
  i.onload = () => res(i)
  i.onerror = () => res(null)
  i.src = src
})

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = []
  let line = ''
  for (const w of text.split(/\s+/)) {
    const t = line ? `${line} ${w}` : w
    if (line && ctx.measureText(t).width > max) { out.push(line); line = w } else line = t
  }
  if (line) out.push(line)
  return out
}

// An SVG drawn as an image cannot see page CSS or web fonts, so the clone carries its colour; the text falls back to Georgia.
function stampSrc(svg: SVGSVGElement) {
  const c = svg.cloneNode(true) as SVGSVGElement
  c.style.color = getComputedStyle(svg).color
  c.style.fontFamily = 'Lora, Georgia, serif'
  c.setAttribute('width', '200')
  c.setAttribute('height', '200')
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(c))}`
}

export async function cardImage(p: CardPic): Promise<File | null> {
  try {
    const tok = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim()
    const [paper, ink, soft, postal, pen, hand, serif, sans] = ['--paper', '--ink', '--ink-soft', '--postal', '--pen', '--hand', '--serif', '--sans'].map(tok)
    // Loads the Tamil or Devanagari subsets this card needs; a canvas does not trigger font loading itself.
    const text = [p.title, p.byline, ...p.ingredients.flatMap(i => [i.native, i.en]), ...p.steps.map(s => s.t), p.notes?.text ?? ''].join(' ')
    await Promise.all([`600 40px ${hand}`, `400 40px ${serif}`, `600 40px ${serif}`, `italic 400 40px ${serif}`]
      .map(f => document.fonts.load(f, text).catch(() => [])))
    const [stamp, stain, mark, cup, ...spots] = await Promise.all([p.stamp ? load(stampSrc(p.stamp)) : null, load(stainSrc), load(p.mark), load(ring), ...MARK_SRC.map(load)])

    const paint = (ctx: CanvasRenderingContext2D, h: number) => {
      const right = W - PAD
      ctx.textBaseline = 'top'
      ctx.fillStyle = paper
      ctx.fillRect(0, 0, W, h)
      // Same marks as the screen card: the stain in the bottom-left margin, the coffee ring by the postmark.
      // A mark that failed to load is skipped: the card is whole without it.
      const mark2 = (img: HTMLImageElement | null, cx: number, cy: number, w: number, alpha: number, rot = 0) => {
        if (!img) return
        const hh = (w * img.height) / img.width
        ctx.save()
        ctx.globalAlpha = alpha
        ctx.globalCompositeOperation = 'multiply'
        ctx.translate(cx, cy)
        ctx.rotate((rot * Math.PI) / 180)
        ctx.drawImage(img, -w / 2, -hh / 2, w, hh)
        ctx.restore()
      }
      mark2(stain, -28, h - 28, 380, 0.18)
      mark2(cup, W - 106, 72, 292, 0.11)
      for (const m of marks(p.id, p.cooks)) mark2(spots[m.sprite - 1], (m.x / 100) * W, (m.y / 100) * h, MARK_W[m.sprite - 1], m.opacity, m.rot)
      const rule = (y: number) => {
        ctx.globalAlpha = 0.18
        ctx.fillStyle = ink
        ctx.fillRect(PAD, y, W - 2 * PAD, 2)
        ctx.globalAlpha = 1
      }
      const put = (t: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'left') => {
        ctx.font = font
        ctx.fillStyle = color
        ctx.textAlign = align
        ctx.fillText(t, x, y)
      }

      let y = PAD
      if (stamp) ctx.drawImage(stamp, right - 140, y - 14, 140, 140)
      ctx.font = `600 100px ${hand}`
      for (const l of wrap(ctx, p.title, W - 2 * PAD - 160)) { put(l, PAD, y, ctx.font, ink); y += 106 }
      put(p.byline, PAD, y + 8, `italic 400 34px ${serif}`, soft)
      y = Math.max(y + 70, PAD + 140)

      const section = (label: string) => {
        y += 24
        rule(y)
        y += 36
        put(label.toUpperCase(), PAD, y, `600 28px ${serif}`, soft)
        y += 56
      }

      section('Ingredients')
      for (const i of p.ingredients) {
        const top = y
        ctx.font = `600 40px ${serif}`
        for (const l of wrap(ctx, i.native, (W - 2 * PAD) * 0.55)) { put(l, PAD, y, ctx.font, ink); y += 52 }
        put(i.en, PAD, y, `400 30px ${serif}`, soft)
        y += 44
        let ry = top
        if (i.amt) put(i.amt, right, ry, `600 40px ${serif}`, ink, 'right')
        else put('amount not said', right, ry + 6, `italic 400 30px ${serif}`, soft, 'right')
        ry += 52
        if (i.said) {
          ctx.font = `italic 400 30px ${serif}`
          for (const l of wrap(ctx, `“${i.said}”`, (W - 2 * PAD) * 0.42)) { put(l, right, ry, ctx.font, soft, 'right'); ry += 40 }
        }
        y = Math.max(y, ry) + 16
      }

      section(p.method)
      const top = y
      p.steps.forEach((s, n) => {
        put(`${n + 1}.`, PAD + 36, y, `400 40px ${serif}`, ink, 'right')
        for (const l of wrap(ctx, s.t, W - 2 * PAD - 60)) { put(l, PAD + 60, y, ctx.font, ink); y += 56 }
        if (s.times.length) { put(s.times.join(' · '), PAD + 60, y + 2, `600 28px ${sans}`, postal); y += 40 }
        y += 18
      })
      // The notebook margin rule, as on the screen card.
      ctx.globalAlpha = 0.55
      ctx.fillStyle = postal
      ctx.fillRect(PAD + 46, top - 4, 3, y - 18 - top)
      ctx.globalAlpha = 1

      if (p.notes) {
        section(p.notes.title)
        ctx.font = `600 44px ${hand}`
        for (const para of p.notes.text.split('\n')) for (const l of wrap(ctx, para, W - 2 * PAD)) { put(l, PAD, y, ctx.font, pen); y += 54 }
      }

      y += 24
      rule(y)
      y += 36
      if (mark) ctx.drawImage(mark, PAD, y, 64, 64)
      put('Pakwaani', PAD + 80, y + 2, `600 52px ${hand}`, ink)
      // Its own line: beside the mark it ran into "Pakwaani" at 720 wide. Wrapped: the live host ran past the edge.
      ctx.font = `400 28px ${sans}`
      const foot = wrap(ctx, `Ask your own family: ${p.home}`, right - PAD)
      foot.forEach((l, i) => put(l, PAD, y + 84 + i * 38, ctx.font, soft))
      return y + 84 + 38 * (foot.length - 1) + 36 + PAD
    }

    // Pass one measures on a 1px canvas; pass two draws at the real height.
    const c = document.createElement('canvas')
    const ctx = () => { const x = c.getContext('2d')!; x.setTransform(S, 0, 0, S, 0, 0); return x }
    c.width = W * S
    c.height = 1
    const h = paint(ctx(), 1)
    c.height = Math.ceil(h * S)
    paint(ctx(), h)
    const blob = await new Promise<Blob | null>(r => c.toBlob(r, 'image/png'))
    return blob && new File([blob], p.name, { type: 'image/png' })
  } catch {
    return null
  }
}
