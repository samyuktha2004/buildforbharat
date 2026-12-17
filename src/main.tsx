import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App, { Bi, T } from './App.tsx'
import { SHELF } from './lib/seeds.ts'
import { deleteCard, draftId, saveCard } from './lib/store.ts'
import { local } from './lib/local.ts'
import type { Lang } from './lib/parse.ts'

// One screen shows at a time, so one boundary covers the app: a render error gets a way out, not a blank page.
class Boundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch(e: Error) { console.error('render failed:', e) }
  render() {
    if (!this.state.broken) return this.props.children
    // An elder opened a ?dish= link: native labels first, and the start keeps her link, or she lands on the asker's Home.
    const q = new URLSearchParams(location.search)
    const l = q.get('lang') === 'hi' ? 'hi' : 'ta'
    const elder = q.has('dish')
    return (
      <main className="phone">
        <p className="banner" role="alert">Something went wrong on this screen. Saved recipes are still on this phone.</p>
        <button className="big green" onClick={() => location.reload()}>{elder ? <Bi n={T.repeat[l]} e="Try again" /> : 'Try again'}</button>
        <button className="big ghost" onClick={() => location.assign(location.pathname + location.search)}>{elder ? <Bi n={T.restart[l]} e="Go to the start" /> : 'Go to the start'}</button>
      </main>
    )
  }
}

// For whoever opens DevTools. Printed before the call's debug lines.
console.info('%cPakwaani%c: amounts are read by rules, no LLM. Type "rendu spoon sorry moonu spoon uppu" in a call\'s type box.\nCode and tests: https://github.com/samyuktha2004/buildforbharat',
  'font: 600 16px serif', '')

// ?finale=<dish>[&to=Appa&from=Arjun&lang=ta]: the asker's stage phone, with a lived-in box and a 3-day-old ask. Everything after is live.
async function stage() {
  const q = new URLSearchParams(location.search)
  // Dev server only: on the live site a leaked link would wipe a real family's tallies and delete a card.
  if (!import.meta.env.DEV || !q.has('finale') || q.has('dish')) return
  const ask = { from: q.get('from') || 'Arjun', to: q.get('to') || 'Appa', dish: q.get('finale') || 'sambar', lang: (q.get('lang') === 'hi' ? 'hi' : 'ta') as Lang }
  // A reload must not run this again: it would delete the card made on stage.
  history.replaceState(null, '', location.pathname)
  // A rehearsal card for the same ask marks it answered, and Home then hides the waiting row.
  await deleteCard(draftId(ask)).catch(() => {})
  for (const { card } of SHELF.filter(s => ['lemon rice', 'ven pongal', 'masala chai'].includes(s.card.dish)))
    await saveCard({ ...card, id: `finale:${card.id}`, from: ask.from, sample: false }).catch(() => {})
  local.set('pk.asks', JSON.stringify([{ ...ask, at: Date.now() - 3 * 864e5 }]))
  // Made ticks start at zero (PRD Finale 22).
  for (const k of Object.keys(localStorage)) if (/^pk\.(made|told)\./.test(k)) local.remove(k)
}

void stage().finally(() => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Boundary>
      <App />
    </Boundary>
  </StrictMode>,
))
