import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// One screen shows at a time, so one boundary covers the app: a render error gets a way out, not a blank page.
class Boundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  componentDidCatch(e: Error) { console.error('render failed:', e) }
  render() {
    if (!this.state.broken) return this.props.children
    return (
      <main className="phone">
        <p className="banner" role="alert">Something went wrong on this screen. Saved recipes are still on this phone.</p>
        <button className="big green" onClick={() => location.reload()}>Try again</button>
        <button className="big ghost" onClick={() => location.assign(location.pathname)}>Go to the start</button>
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
