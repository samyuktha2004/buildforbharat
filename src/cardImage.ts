// The recipe card as a PNG for the share sheet. Drawn on a canvas, not rasterised from the DOM:
// DOM-to-image needs a library or foreignObject, and Safari taints a canvas that draws foreignObject.
export type CardPic = {
  name: string
  title: string
  byline: string
  ingredients: { native: string; en: string; amt: string | null; said: string | null }[]
  method: string
  steps: { t: string; times: string[] }[]
  stamp: SVGSVGElement | null
  stain: string
  mark: string
  home: string
}

const W = 1080
const PAD = 80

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
    const [paper, ink, soft, postal, hand, serif, sans] = ['--paper', '--ink', '--ink-soft', '--postal', '--hand', '--serif', '--sans'].map(tok)
    // Loads the Tamil or Devanagari subsets this card needs; a canvas does not trigger font loading itself.
    const text = [p.title, p.byline, ...p.ingredients.flatMap(i => [i.native, i.en]), ...p.steps.map(s => s.t)].join(' ')
    await Promise.all([`600 40px ${hand}`, `400 40px ${serif}`, `600 40px ${serif}`, `italic 400 40px ${serif}`]
      .map(f => document.fonts.load(f, text).catch(() => [])))
    const [stamp, stain, mark] = await Promise.all([p.stamp ? load(stampSrc(p.stamp)) : null, load(p.stain), load(p.mark)])

    const paint = (ctx: CanvasRenderingContext2D, h: number) => {
      const right = W - PAD
      ctx.textBaseline = 'top'
      ctx.fillStyle = paper
      ctx.fillRect(0, 0, W, h)
      if (stain) {
        ctx.globalAlpha = 0.18
        ctx.drawImage(stain, W - 400, h - 360, 480, (480 * stain.height) / stain.width)
        ctx.globalAlpha = 1
      }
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
      if (stamp) ctx.drawImage(stamp, right - 200, y - 20, 200, 200)
      ctx.font = `600 110px ${hand}`
      for (const l of wrap(ctx, p.title, W - 2 * PAD - 230)) { put(l, PAD, y, ctx.font, ink); y += 116 }
      put(p.byline, PAD, y + 8, `italic 400 34px ${serif}`, soft)
      y = Math.max(y + 70, PAD + 200)

      const section = (label: string) => {
        y += 24
        rule(y)
        y += 36
        put(label.toUpperCase(), PAD, y, `600 26px ${serif}`, soft)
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
      p.steps.forEach((s, n) => {
        put(`${n + 1}.`, PAD, y, `400 40px ${serif}`, ink)
        for (const l of wrap(ctx, s.t, W - 2 * PAD - 60)) { put(l, PAD + 60, y, ctx.font, ink); y += 56 }
        if (s.times.length) { put(s.times.join(' · '), PAD + 60, y + 2, `600 26px ${sans}`, postal); y += 40 }
        y += 18
      })

      y += 24
      rule(y)
      y += 36
      if (mark) ctx.drawImage(mark, PAD, y, 64, 64)
      put('Pakwaani', PAD + 80, y + 2, `600 52px ${hand}`, ink)
      put(`Ask your own family: ${p.home}`, right, y + 20, `400 26px ${sans}`, soft, 'right')
      return y + 64 + PAD
    }

    // Pass one measures on a 1px canvas; pass two draws at the real height.
    const c = document.createElement('canvas')
    c.width = W
    c.height = 1
    const h = paint(c.getContext('2d')!, 1)
    c.height = h
    paint(c.getContext('2d')!, h)
    const blob = await new Promise<Blob | null>(r => c.toBlob(r, 'image/png'))
    return blob && new File([blob], p.name, { type: 'image/png' })
  } catch {
    return null
  }
}
