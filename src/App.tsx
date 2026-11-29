import { useEffect, useMemo, useRef, useState } from 'react'
import { handle, newSession, PROMPTS, type Lang, type Session } from './lib/parse.ts'
import { canRecognise, listener, recorder, say, turns } from './lib/speech.ts'
import { ENGINE_NAME, EngineError, getEngine, getKey, setEngine, setKey, transcribe, type EngineId } from './lib/engines.ts'
import { listCards, saveCard, type Card } from './lib/store.ts'
import { SAMPLES } from './lib/samples.ts'
import { Stamp } from './Stamp.tsx'
import stain from './assets/stain.png'

type Screen = 'home' | 'ring' | 'call' | 'card'
type Ear = { start(): void; flush(): void | Promise<void>; pause(): void; resume(): void; stop(): void }
type Who = { from: string; to: string; dish: string; lang: Lang }

const LANG_NAME: Record<Lang, string> = { ta: 'தமிழ் Tamil', hi: 'हिंदी Hindi' }
const params = new URLSearchParams(location.search)
const fromUrl: Who | null = params.get('dish')
  ? { from: params.get('from') ?? '', to: params.get('to') || 'Amma', dish: params.get('dish')!, lang: params.get('lang') === 'hi' ? 'hi' : 'ta' }
  : null

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

// ?debug=1 shows a "Copy log" button, for device bug reports.
const LOG: string[] = []
const dbg = (m: string) => { LOG.push(`${(performance.now() / 1000).toFixed(1)}s ${m}`); console.log(m) }
const title = (s: string) => s.replace(/\b\w/g, c => c.toUpperCase())

export default function App() {
  const [screen, setScreen] = useState<Screen>(fromUrl ? 'ring' : 'home')
  const [who, setWho] = useState<Who>(fromUrl ?? { from: '', to: 'Amma', dish: '', lang: 'ta' })
  const [card, setCard] = useState<Card | null>(null)
  const [saved, setSaved] = useState(true)

  const [sample, setSample] = useState(false)
  const startCall = (w: Who, isSample: boolean) => { setWho(w); setSample(isSample); setScreen('call') }

  return (
    <main className={screen === 'card' ? 'desk' : 'phone'}>
      {screen === 'home' && <Home who={who} setWho={setWho} onRecord={w => { setWho(w); setScreen('ring') }} onOpen={c => { setCard(c); setSaved(true); setScreen('card') }} />}
      {screen === 'ring' && <Ring who={who} onAnswer={() => startCall(who, false)} onSample={() => startCall({ ...SAMPLES[who.lang], lang: who.lang }, true)} />}
      {screen === 'call' && <Call who={who} sample={sample} onDone={(c, ok) => { setCard(c); setSaved(ok); setScreen('card') }} />}
      {screen === 'card' && card && <CardView card={card} saved={saved} onAgain={() => { history.replaceState(null, '', location.pathname); setScreen('home') }} />}
      {params.has('debug') && <button className="debug" onClick={() => navigator.clipboard.writeText(LOG.join('\n'))}>Copy log</button>}
    </main>
  )
}

function LangPills({ lang, set }: { lang: Lang; set: (l: Lang) => void }) {
  return (
    <div className="pills" role="radiogroup" aria-label="Language">
      {(['ta', 'hi'] as Lang[]).map(l => (
        <button key={l} role="radio" aria-checked={lang === l} className={lang === l ? 'pill on' : 'pill'} onClick={() => set(l)}>{LANG_NAME[l]}</button>
      ))}
    </div>
  )
}

function Home({ who, setWho, onRecord, onOpen }: { who: Who; setWho: (w: Who) => void; onRecord: (w: Who) => void; onOpen: (c: Card) => void }) {
  const [cards, setCards] = useState<Card[]>([])
  useEffect(() => { listCards().then(setCards).catch(() => setCards([])) }, [])
  const ready = who.dish.trim() && who.to.trim()

  const ask = () => {
    const q = new URLSearchParams({ from: who.from, to: who.to, dish: who.dish, lang: who.lang })
    const link = `${location.origin}${location.pathname}?${q}`
    const msg = who.lang === 'ta'
      ? `${who.to}, ${who.from} உங்க ${who.dish} ரெசிபி கேக்குறாங்க. இதைத் தொட்டு பேசுங்க: ${link}`
      : `${who.to}, ${who.from} आपकी ${who.dish} की रेसिपी पूछ रहे हैं। इसे खोलें और बोलें: ${link}`
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank')
  }

  return (
    <section className="home">
      <Settings />
      <h1 className="brand">VaaniVirasat</h1>
      <p className="lede">Ask Amma for a recipe. She just talks. You get a recipe card with her voice on it.</p>
      <label>Your name<input value={who.from} onChange={e => setWho({ ...who, from: e.target.value })} placeholder="Priya" /></label>
      <label>Who knows the recipe<input value={who.to} onChange={e => setWho({ ...who, to: e.target.value })} placeholder="Amma" /></label>
      <label>Which dish<input value={who.dish} onChange={e => setWho({ ...who, dish: e.target.value })} placeholder="rasam" /></label>
      <LangPills lang={who.lang} set={lang => setWho({ ...who, lang })} />
      <button className="big green" disabled={!ready} onClick={ask}>Ask on WhatsApp</button>
      <button className="big ghost" disabled={!ready} onClick={() => onRecord(who)}>Record on this phone</button>
      {cards.length > 0 && (
        <div className="saved">
          <h2>Saved recipes</h2>
          {cards.map(c => <button key={c.id} className="saved-row" onClick={() => onOpen(c)}>{title(c.dish)} <span>· {c.to}</span></button>)}
        </div>
      )}
    </section>
  )
}

function Settings() {
  const [open, setOpen] = useState(false)
  const [engine, setEng] = useState<EngineId>(getEngine())
  const [keys, setKeys] = useState({ sarvam: getKey('sarvam'), wispr: getKey('wispr') })
  const pick = (e: EngineId) => { setEngine(e); setEng(e) }
  const save = (e: 'sarvam' | 'wispr', v: string) => {
    setKey(e, v)
    setKeys(k => ({ ...k, [e]: v.trim() }))
    if (!v.trim() && engine === e) pick('browser')
  }
  return (
    <>
      <button className="gear" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Close settings' : `Listening: ${ENGINE_NAME[engine]}`}</button>
      {open && (
        <div className="settings">
          <p className="settings-note">Browser listening is free and needs no key. A key gives more accurate Tamil and Hindi. Each spoken turn is then sent to that service. Keys stay in this browser only.</p>
          <div className="pills" role="radiogroup" aria-label="Listening engine">
            {(['browser', 'sarvam', 'wispr'] as EngineId[]).map(e => (
              <button key={e} role="radio" aria-checked={engine === e} disabled={e !== 'browser' && !keys[e]} className={engine === e ? 'pill on' : 'pill'} onClick={() => pick(e)}>{ENGINE_NAME[e]}</button>
            ))}
          </div>
          {(['sarvam', 'wispr'] as const).map(e => (
            <label key={e}>
              {ENGINE_NAME[e]} key <span className="keystate">{keys[e] ? 'key saved' : 'key not set'}</span>
              <input type="password" autoComplete="off" defaultValue={keys[e]} onBlur={ev => save(e, ev.target.value)} placeholder={e === 'sarvam' ? 'Free ₹100 credit at dashboard.sarvam.ai' : 'Needs Wispr API access'} />
            </label>
          ))}
        </div>
      )}
    </>
  )
}

function Ring({ who, onAnswer, onSample }: { who: Who; onAnswer: () => void; onSample: () => void }) {
  return (
    <section className="ring">
      <p className="caller-label">{who.from ? `${who.from} is asking for` : 'Family recipe call'}</p>
      <h1 className="caller">{title(who.dish)}</h1>
      <p className="caller-sub">Tap the green button and talk, {who.to}.</p>
      <div className="pulse"><span>{who.to.slice(0, 1).toUpperCase()}</span></div>
      <button className="answer" onClick={onAnswer} aria-label="Answer">
        <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden><path fill="currentColor" d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>
      </button>
      <button className="judge" onClick={onSample}>No mic? Try a sample call</button>
    </section>
  )
}

function Call({ who, sample, onDone }: { who: Who; sample: boolean; onDone: (c: Card, saved: boolean) => void }) {
  const [session, setSession] = useState<Session>(() => newSession(who.lang))
  const [interim, setInterim] = useState('')
  const [question, setQuestion] = useState<string | null>(null)
  const [banner, setBanner] = useState<string | null>(null)
  const [typed, setTyped] = useState('')
  const [secs, setSecs] = useState(0)
  const s = useRef(session)
  const ear = useRef<Ear | null>(null)
  const [engine] = useState<EngineId>(getEngine)
  const inflight = useRef<Promise<void>>(Promise.resolve())
  const rec = useRef<Awaited<ReturnType<typeof recorder>> | null>(null)
  const finished = useRef(false)
  const started = useRef(false)

  useEffect(() => { const t = setInterval(() => setSecs(x => x + 1), 1000); return () => clearInterval(t) }, [])

  const finish = async () => {
    if (finished.current) return
    finished.current = true
    ear.current?.stop()
    const audio = rec.current ? await rec.current.stop() : null
    const c: Card = {
      id: crypto.randomUUID(), dish: who.dish, to: who.to, from: who.from, lang: who.lang,
      date: new Date().toISOString(), ingredients: s.current.ingredients, steps: s.current.steps, audio, sample,
    }
    let ok = true
    await saveCard(c).catch((e: Error) => { ok = false; dbg(`save failed: ${e.name} ${e.message}`) })
    onDone(c, ok)
  }

  const speak = async (text: string) => {
    ear.current?.pause()
    await say(text, who.lang)
    ear.current?.resume()
  }

  const take = async (text: string) => {
    if (finished.current) return
    const r = handle(s.current, text)
    dbg(`heard: "${text}" → reply: ${r.reply?.show ?? 'none'}${r.done ? ' (done)' : ''}`)
    s.current = r.session
    setSession(r.session)
    setInterim('')
    setQuestion(r.reply && !r.done ? r.reply.show : null)
    if (r.reply) await speak(r.reply.say)
    if (r.done) await finish()
  }

  // Runs once per call; the ref guard stops StrictMode's double effect from opening the mic twice.
  useEffect(() => {
    if (started.current) return
    started.current = true
    ;(async () => {
      if (sample) {
        await say(PROMPTS[who.lang].greet(who.to, who.from, who.dish), who.lang)
        for (const line of SAMPLES[who.lang].lines) {
          if (finished.current) return
          for (let i = 1; i <= line.length; i += 3) { setInterim(line.slice(0, i)); await sleep(30) }
          await sleep(500)
          await take(line)
          await sleep(700)
        }
        return
      }
      let micOff = false
      try { rec.current = await recorder() } catch (e) { dbg(`mic: ${(e as Error).name}`); micOff = true; setBanner('Microphone is off. Type below, or go back and try the sample call.') }
      const eng = engine
      if (eng !== 'browser' && rec.current) {
        // Cloud listening: one clip per turn, transcribed in order.
        ear.current = turns(rec.current.stream, {
          speaking: v => { if (v) setInterim('…') },
          clip: clip => {
            inflight.current = inflight.current.then(async () => {
              setInterim('…')
              try {
                const t = await transcribe(eng, clip, who.lang)
                dbg(`${eng} heard: "${t}"`)
                if (t.trim()) await take(t)
              } catch (e) {
                dbg(`${eng} failed: ${(e as Error).message}`)
                setBanner(e instanceof EngineError
                  ? `${e.message}. Type below, or remove the key in Settings to use browser listening.`
                  : `${ENGINE_NAME[eng]} could not be reached. Check the internet, or type below.`)
              } finally { setInterim('') }
            })
          },
        })
        await say(PROMPTS[who.lang].greet(who.to, who.from, who.dish), who.lang)
        ear.current.start()
        return
      }
      ear.current = listener(who.lang, {
        interim: setInterim,
        final: t => { void take(t) },
        error: code => (dbg(`speech error: ${code}`), setBanner(code === 'not-allowed'
          ? 'Microphone is off. Type below, or go back and try the sample call.'
          : `This browser cannot hear ${LANG_NAME[who.lang]} (${code}). Type or dictate below. Wispr Flow works here.`)),
      })
      if (!ear.current && !micOff) setBanner(`This browser has no speech recognition. Type or dictate below. Wispr Flow works here.`)
      await say(PROMPTS[who.lang].greet(who.to, who.from, who.dish), who.lang)
      ear.current?.start()
    })()
    return () => { ear.current?.stop() }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const mm = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`

  return (
    <section className="call">
      <header className="call-top">
        <span className="timer">{mm}</span>
        <span className="who">{title(who.dish)} · {who.to}</span>
        {sample && <span className="tag">Sample call</span>}
      </header>
      {banner && <p className="banner" role="status">{banner}</p>}
      {question && <p className="question" role="status">{question}</p>}
      <div className="captions" aria-live="polite">
        {session.steps.map((t, i) => <p key={i}>{t}</p>)}
        {interim && <p className="interim">{interim}</p>}
        {!session.steps.length && !interim && <p className="hint">{engine !== 'browser' ? `Listening with ${ENGINE_NAME[engine]}…` : canRecognise ? 'Listening…' : 'Type below'}</p>}
      </div>
      {session.ingredients.length > 0 && (
        <ul className="chips">
          {session.ingredients.map(i => <li key={i.key} className={i.vague ? 'vague' : ''}>{i.native} <b>{i.std ?? (i.vague ? '?' : '')}</b></li>)}
        </ul>
      )}
      {!sample && (
        <form className="type" onSubmit={e => { e.preventDefault(); const t = typed.trim(); setTyped(''); if (t) void take(t); else ear.current?.flush() }}>
          <input value={typed} onChange={e => setTyped(e.target.value)} placeholder="Type or dictate a line" aria-label="Type or dictate a line" />
          <button type="submit">Add</button>
        </form>
      )}
      <button className="big red" onClick={async () => {
        // Wait for the last turn to be transcribed, but never more than 8 s.
        await ear.current?.flush()
        await Promise.race([inflight.current, sleep(8000)])
        void say(PROMPTS[who.lang].thanks, who.lang)
        void finish()
      }}>End and save card</button>
    </section>
  )
}

function shareText(c: Card) {
  const ing = c.ingredients.map(i => `• ${i.native} (${i.en})${i.std ? `: ${i.std}` : ''}${i.spoken && i.std && i.spoken !== i.std ? ` [said: ${i.spoken}]` : ''}`).join('\n')
  const steps = c.steps.map((t, n) => `${n + 1}. ${t}`).join('\n')
  return `${title(c.dish)}: ${c.to}'s recipe\n\nIngredients\n${ing}\n\nMethod\n${steps}\n\nSaved with VaaniVirasat`
}

function CardView({ card, saved, onAgain }: { card: Card; saved: boolean; onAgain: () => void }) {
  const url = useMemo(() => (card.audio ? URL.createObjectURL(card.audio) : null), [card.audio])
  useEffect(() => () => { if (url) URL.revokeObjectURL(url) }, [url])
  const [note, setNote] = useState<string | null>(null)

  const share = async () => {
    const text = shareText(card)
    const ext = card.audio?.type.includes('mp4') ? 'm4a' : 'webm'
    const files = card.audio ? [new File([card.audio], `${card.dish}-${card.to}.${ext}`, { type: card.audio.type })] : []
    try {
      if (files.length && navigator.canShare?.({ files })) return await navigator.share({ files, text, title: title(card.dish) })
    } catch (e) { if ((e as Error).name === 'AbortError') return }
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
  }

  return (
    <section className="card-wrap">
      {!saved && <p className="banner" role="status">This browser would not save the card (Private window?). Share or copy it now.</p>}
      <article className="card">
        <img src={stain} alt="" className="stain" />
        <header className="card-head">
          <div>
            <h1 className="card-title">{title(card.dish)}</h1>
            <p className="byline">{card.to}'s recipe{card.from ? `, for ${card.from}` : ''} · {LANG_NAME[card.lang]}</p>
          </div>
          <Stamp top={`${card.to}'s kitchen`} date={card.date} />
        </header>
        {url
          ? <div className="voice"><p className="voice-label">{card.to}'s voice</p><audio controls src={url} /></div>
          : <p className="voice-label">Sample call: no voice was recorded.</p>}
        <h2>Ingredients</h2>
        {card.ingredients.length === 0 && <p className="muted">No ingredients were recognised.</p>}
        <ul className="ing">
          {card.ingredients.map(i => (
            <li key={i.key}>
              <span className="native" lang={card.lang}>{i.native}</span>
              <span className="en">{i.en}</span>
              <span className="amt">{i.std ?? (i.vague ? 'to taste' : '')}{i.spoken && i.spoken !== i.std && <em>“{i.spoken}”</em>}</span>
            </li>
          ))}
        </ul>
        <h2>Method, in {card.to}'s words</h2>
        <ol className="steps">{card.steps.map((t, i) => <li key={i}>{t}</li>)}</ol>
      </article>
      <div className="actions">
        <button className="big green" onClick={share}>Share on WhatsApp</button>
        <button className="big ghost" onClick={() => navigator.clipboard.writeText(shareText(card)).then(() => setNote('Copied'))}>{note ?? 'Copy text'}</button>
        <button className="big ghost" onClick={onAgain}>Record another</button>
      </div>
    </section>
  )
}
