import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App, { Bi, T } from './App.tsx'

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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Boundary>
      <App />
    </Boundary>
  </StrictMode>,
)
