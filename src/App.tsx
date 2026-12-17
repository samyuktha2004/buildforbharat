import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { amountAsked, askIn, askNext, askOpen, command, COOKS, editStep, endAsk, finished, holds, moveStep, mentions, numbersIn, pauses, handle, newSession, PROMPTS, thanks, timesIn, typedQty, type Lang, type Session } from './lib/parse.ts'
import { local } from './lib/local.ts'
import { canRecognise, hasClip, hush, joinAudio, listener, recorder, say, turns, warm } from './lib/speech.ts'
import { webmSeconds } from './lib/webm.ts'
import { ENGINE_NAME, EngineError, KEYED, getEngine, getKey, retryable, serverOff, serverReady, setEngine, setKey, transcribe, viaServer, type EngineId, type Keyed } from './lib/engines.ts'
import { checkMethod, READING_NAME, READINGS, tidy, type Reading } from './lib/method.ts'
import { decodeCard, deleteCard, draftId, encodeCard, getDraft, listCards, saveCard, type Card } from './lib/store.ts'
import { SAMPLES } from './lib/samples.ts'
import { COURSES, SHELF } from './lib/seeds.ts'
import { diet, fit, highProtein, jain, likeness, mains, nutrition, scale, SERVES, shoppingList, tasteOf, type Diet, type Pick } from './lib/food.ts'
import { HEARD } from './lib/sampleHeard.ts'
import { METHOD } from './lib/sampleMethod.ts'
import { Stamp } from './Stamp.tsx'
import { cardImage } from './cardImage.ts'
import { marks } from './lib/wear.ts'

type Screen = 'home' | 'recipes' | 'ring' | 'call' | 'card' | 'cook'
type Ear = { start(): void; flush(): void | Promise<void>; pause(): void; resume(): void; stop(): void }
type Who = { from: string; to: string; dish: string; lang: Lang }

const LANG_NAME: Record<Lang, string> = { ta: 'தமிழ் Tamil', hi: 'हिंदी Hindi' }
const params = new URLSearchParams(location.search)
const fromUrl: Who | null = params.get('dish')
  ? { from: params.get('from') ?? '', to: params.get('to') || 'Amma', dish: params.get('dish')!, lang: params.get('lang') === 'hi' ? 'hi' : 'ta' }
  : null

// A suggested name has a recorded greeting in a real voice; it drops the asker and dish, which the screen shows.
// "Lakshmi akka" ends in one, so it gets "Vanakkam Akka" in that voice: many phones have no Tamil voice of their own.
const greeting = (w: Who) => {
  const typed = w.to.trim().toLowerCase().split(/\s+/).pop() ?? ''
  const name = Object.entries(COOKS[w.lang]).find(([roman, native]) => roman.toLowerCase() === typed || native === typed)?.[0]
  const p = PROMPTS[w.lang]
  // Any other name gets the nameless recorded line: a real voice beats hearing the name in a robot voice.
  // The demo's full greeting is recorded, and then needs no intro.
  const full = p.greet(w.to, w.from, w.dish)
  if (hasClip(full)) return full
  return name && hasClip(p.hello(name)) ? p.hello(name) : hasClip(p.helloAny) ? p.helloAny : full
}
// Who asks and for which dish, read before the recorded greeting, which leaves them out.
// Only English letters: the intro voice is Indian English. The full greeting already names both.
const intro = (w: Who) => greeting(w) === PROMPTS[w.lang].greet(w.to, w.from, w.dish) ? ''
  : [w.from, w.dish].map(t => t.trim()).filter(t => /^[a-z][a-z .'-]*$/i.test(t)).join('. ')
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

// Elder-facing words. Native line first, English below for judges. Needs a native-speaker check.
// Shared with the error screen in main.tsx. Cost: editing this file reloads the page in dev instead of hot-swapping.
// oxlint-disable-next-line react/only-export-components
export const T = {
  asking: { ta: 'கேக்குறாங்க', hi: 'पूछ रहे हैं', en: 'is asking for' },
  family: { ta: 'குடும்ப ரெசிபி அழைப்பு', hi: 'परिवार की रेसिपी कॉल', en: 'Family recipe call' },
  tap: { ta: 'பச்சை பட்டனைத் தொட்டு பேசுங்க', hi: 'हरा बटन दबाइए और बोलिए', en: 'Tap the green button and talk' },
  expectAsk: { ta: 'அளவு தெரியலைன்னா கேப்போம்', hi: 'मात्रा साफ़ न हो तो पूछेंगे', en: 'We ask if an amount is unclear' },
  expectCard: { ta: (w: string) => `${w}-க்கு ரெசிபி கார்டு போகும்`, hi: (w: string) => `${w} को रेसिपी कार्ड जाएगा`, en: (w: string) => `${w} gets a recipe card` },
  wakeOn: { ta: 'திரை அணையாது.', hi: 'स्क्रीन बंद नहीं होगी।', en: 'Screen stays on.' },
  askHow: { ta: (w: string) => `"${w} எவ்வளவு?"னு கேளுங்க`, hi: (w: string) => `"${w} कितना?" पूछिए`, en: (w: string) => `Ask "how much ${w}?"` },
  tally: { ta: (i: number, s: number) => `${i} பொருள் · ${s} படி`, hi: (i: number, s: number) => `${i} चीज़ें · ${s} स्टेप`, en: (i: number, s: number) => `${i} ${i === 1 ? 'thing' : 'things'} · ${s} ${s === 1 ? 'step' : 'steps'}` },
  listening: { ta: 'கேட்கிறேன்…', hi: 'सुन रहे हैं…', en: 'Listening…' },
  hearing: { ta: 'கேட்டுக்கிட்டே இருக்கேன்', hi: 'सुन रहे हैं', en: 'Hearing you' },
  end: { ta: 'முடிச்சாச்சு', hi: 'हो गया', en: 'End and save card' },
  // Yes and No use words from YES and NO in parse.ts, so a tap and a spoken answer match.
  yesEnd: { ta: 'ஆமா, முடிச்சாச்சு', hi: 'हाँ, हो गया', en: 'Yes, finish' },
  saving: { ta: 'சேமிக்கிறேன்…', hi: 'सेव कर रहे हैं…', en: 'Saving the card…' },
  noMore: { ta: 'இல்ல, தொடருங்க', hi: 'नहीं, जारी रखिए', en: 'No, continue' },
  type: { ta: 'இங்கே எழுதலாம்', hi: 'यहाँ लिख सकते हैं', en: 'Type or dictate a line' },
  add: { ta: 'சேர்', hi: 'जोड़ें', en: 'Add' },
  // Typed mode, for a phone that cannot hear. Draft words, pending a native-speaker check.
  typeInstead: { ta: 'டைப் பண்ணுங்க', hi: 'टाइप कीजिए', en: 'Type the recipe instead' },
  stepN: { ta: (n: number) => `படி ${n}…`, hi: (n: number) => `स्टेप ${n}…`, en: (n: number) => `Step ${n}` },
  up: { ta: 'மேலே', hi: 'ऊपर', en: 'Move up' },
  down: { ta: 'கீழே', hi: 'नीचे', en: 'Move down' },
  edit: { ta: 'திருத்து', hi: 'बदलें', en: 'Edit' },
  ok: { ta: 'சரி', hi: 'ठीक है', en: 'Save' },
  // A no-break space keeps ✓ on its word's line.
  sent: { ta: (f: string) => `${f}-க்கு அனுப்பியாச்சு ✓`, hi: (f: string) => `${f} को भेज दिया ✓`, en: (f: string) => `Sent to ${f}. Tap to send again` },
  send: { ta: (f: string) => `${f}-க்கு அனுப்புங்க`, hi: (f: string) => `${f} को भेजिए`, en: (f: string) => `Send to ${f} on WhatsApp` },
  micOff: { ta: PROMPTS.ta.micOff, hi: PROMPTS.hi.micOff, en: 'Microphone is off. Type below' },
  // Many elders cannot type, so a dead end first names the one person who can help.
  stuck: { ta: (f: string) => `கேட்க முடியலை. ${f}-க்கு ஃபோன் பண்ணுங்க.`, hi: (f: string) => `सुन नहीं पा रहे। ${f} को फ़ोन कीजिए।`, en: (f: string) => `Can't hear you on this phone. Call ${f} for help.` },
  allow: { ta: PROMPTS.ta.allow, hi: PROMPTS.hi.allow, en: 'The phone will ask for the microphone. Tap Allow.' },
  answer: { ta: 'பேசுங்க', hi: 'बोलिए', en: 'Answer' },
  cook: { ta: 'படிப்படியா சமைக்கலாம்', hi: 'स्टेप बाय स्टेप बनाइए', en: 'Cook step by step' },
  next: { ta: 'அடுத்து', hi: 'आगे', en: 'Next' },
  back: { ta: 'பின்னாடி', hi: 'पीछे', en: 'Back' },
  repeat: { ta: 'திரும்ப', hi: 'फिर से', en: 'Repeat' },
  pause: { ta: 'நில்லுங்க', hi: 'रुको', en: 'Stop' },
  resume: { ta: 'சொல்லுங்க', hi: 'चलो', en: 'Carry on' },
  hold: { ta: 'கொஞ்சம் இருங்க', hi: 'रुकिए', en: 'Wait (pause)' },
  // Draft, pending a native-speaker check: End before anything was heard, and the amounts still open at End.
  empty: { ta: 'இன்னும் எதுவும் கேக்கலை. பேசுங்க.', hi: 'अभी कुछ सुना नहीं। बोलिए।', en: 'Nothing heard yet. Start talking.' },
  open: { ta: (n: number) => `${n} அளவு சொல்லலை`, hi: (n: number) => `${n} की मात्रा नहीं बताई`, en: (n: number) => `${n} amount${n === 1 ? '' : 's'} not said` },
  held: { ta: 'நிறுத்தி வெச்சிருக்கேன். எதுவும் எழுதலை.', hi: 'रुका हुआ है। कुछ नहीं लिखा जा रहा।', en: 'Paused. Nothing is being written.' },
  saved: { ta: (n: number) => `${n} படி சேமிச்சு வெச்சிருக்கேன்`, hi: (n: number) => `${n} स्टेप सेव हैं`, en: (n: number) => `${n} ${n === 1 ? 'step' : 'steps'} saved. Answer to carry on` },
  restart: { ta: 'முதல்ல இருந்து', hi: 'शुरू से', en: 'Start again' },
  // Draft, pending a native-speaker check: cook mode reopened at the step the reader left.
  resumed: { ta: (n: number) => `படி ${n}-ல இருந்து தொடருது`, hi: (n: number) => `स्टेप ${n} से जारी`, en: (n: number) => `Carrying on from step ${n}, where you left off` },
  restartAsk: { ta: 'சேமிச்ச படிகள் அழிஞ்சிடும். சரியா?', hi: 'सेव स्टेप मिट जाएँगे। ठीक है?', en: 'The saved steps will be deleted. OK?' },
  // Cook mode hints. Quoted words must stay in the command lists in parse.ts.
  voiceOf: { ta: (w: string) => `▶ ${w} குரல்`, hi: (w: string) => `▶ ${w} की आवाज़`, en: (w: string) => `▶ ${w}'s voice` },
  reading: { ta: '▶ படிச்சுக் காட்டுறேன்', hi: '▶ पढ़कर सुना रहे हैं', en: '▶ Reading aloud' },
  sayStop: { ta: 'நிறுத்த "நில்லுங்க"னு சொல்லுங்க', hi: 'रोकने के लिए "रुको" बोलिए', en: 'Say "nillunga" to stop', enHi: 'Say "ruko" to stop' },
  stopped: { ta: 'நிறுத்தியாச்சு.', hi: 'रुक गया।', en: 'Stopped.' },
  sayGo: { ta: 'தொடர "சொல்லுங்க"னு சொல்லுங்க. மறுபடியும் கேட்க "திரும்பச் சொல்லுங்க"னு சொல்லுங்க.', hi: 'जारी रखने के लिए "चलो", दोबारा सुनने के लिए "फिर से" बोलिए', en: 'Say "sollunga" to carry on, or "thirumba sollunga" to repeat', enHi: 'Say "chalo" to carry on, or "phir se" to repeat' },
  tapGo: { ta: 'தொடர பட்டனைத் தட்டுங்க', hi: 'जारी रखने के लिए बटन दबाइए', en: 'Tap to carry on' },
  sayNav: { ta: '"அடுத்து", "பின்னாடி", "திரும்பச் சொல்லுங்க"னு சொல்லுங்க', hi: '"आगे", "पीछे" या "फिर से" बोलिए', en: 'Say next, back or repeat' },
  sayDone: { ta: 'சமைச்சு முடிஞ்சதும் "முடிஞ்சது"னு சொல்லுங்க', hi: 'बन जाए तो "हो गया" बोलिए', en: 'Say "mudinjathu" when it is made', enHi: 'Say "ho gaya" when it is made' },
  deafNote: { ta: 'குரல் கட்டளைகள் இப்போ வேலை செய்யாது. பட்டன்களைப் பயன்படுத்துங்க.', hi: 'आवाज़ वाले कमांड काम नहीं कर रहे। बटन दबाइए।', en: 'Voice commands are not working. Use the buttons.' },
  // Listening refused with service-not-allowed: the browser offers pages no speech service (in-app browsers do this).
  blockedNote: { ta: 'இந்த பிரவுசர்ல குரல் கட்டளை வேலை செய்யாது. Chrome அல்லது Safari-ல திறங்க, இல்லன்னா பட்டன்களைப் பயன்படுத்துங்க.', hi: 'इस ब्राउज़र में आवाज़ वाले कमांड नहीं चलते। Chrome या Safari में खोलिए, या बटन दबाइए।', en: 'This browser blocks voice commands. Open the link in Chrome or Safari, or use the buttons.' },
  replay: { ta: PROMPTS.ta.replay, hi: PROMPTS.hi.replay, en: 'Your last steps…' },
  // The tap sends this word, so it must stay in CHANGE in parse.ts: the button and the voice share one path.
  change: { ta: 'மாத்து', hi: 'बदलो', en: 'Change that line' },
  done: { ta: 'முடிஞ்சது', hi: 'हो गया', en: 'Done' },
  // Draft wording below, pending a native-speaker check like the rest of this table.
  bigText: { ta: 'பெரிய எழுத்து', hi: 'बड़े अक्षर', en: 'Bigger text' },
  colour: { ta: 'தெளிவான நிறம்', hi: 'साफ़ रंग', en: 'Clearer colours' },
  restartYes: { ta: 'ஆமா, அழி', hi: 'हाँ, मिटाओ', en: 'Yes, delete' },
  restartNo: { ta: 'வேண்டாம்', hi: 'नहीं', en: 'No, keep them' },
  // Ring when this ask already has a finished card: Back after Send lands here.
  given: { ta: 'இந்த ரெசிபி ஏற்கனவே சொல்லியாச்சு.', hi: 'यह रेसिपी पहले ही बता दी है।', en: 'You already gave this recipe.' },
  seeIt: { ta: 'ரெசிபியைப் பாருங்க', hi: 'रेसिपी देखिए', en: 'See the recipe' },
  ingredients: { ta: 'பொருட்கள்', hi: 'सामग्री', en: 'Ingredients' },
  method: { ta: 'செய்முறை', hi: 'विधि', en: 'Method' },
  methodSaid: { ta: (w: string) => `${w} சொன்ன செய்முறை`, hi: (w: string) => `${w} के शब्दों में विधि`, en: (w: string) => `Method, in ${w}'s words` },
  recipeOf: { ta: (w: string) => `${w}-ஓட ரெசிபி`, hi: (w: string) => `${w} की रेसिपी`, en: (w: string) => `${w}'s recipe` },
  // The asker's own changes. No asker name on the card: "my notes".
  notesOf: { ta: (w: string) => (w ? `${w}-ஓட குறிப்பு` : 'என் குறிப்பு'), hi: (w: string) => (w ? `${w} के नोट्स` : 'मेरे नोट्स'), en: (w: string) => (w ? `${w}'s notes` : 'My notes') },
  voice: { ta: (w: string) => `${w} குரல்`, hi: (w: string) => `${w} की आवाज़`, en: (w: string) => `${w}'s voice` },
}
// Tap answers to "roughly how many?". ½ is sent as "half", which the parser reads. "much" has no unit to count, so no buttons.
const AMOUNTS = {
  spoon: { unit: { ta: 'ஸ்பூன்', hi: 'चम्मच' }, picks: ['½', '1', '2', '3'] },
  cup: { unit: { ta: 'கப்', hi: 'कप' }, picks: ['½', '1', '2', '3'] },
  handful: { unit: { ta: 'பிடி', hi: 'मुट्ठी' }, picks: ['1', '2', '3', '4'] },
  count: { unit: { ta: '', hi: '' }, picks: ['1', '2', '3', '4'] },
}
// The page is lang="en": without a tag, a screen reader reads Tamil or Hindi in an English voice.
const scriptLang = (s: string) => (/[஀-௿]/.test(s) ? 'ta' : /[ऀ-ॿ]/.test(s) ? 'hi' : undefined)
// Symbols are for the eye: a screen reader reads ◐ as "circle with left half black".
const unread = (s: string) => s.split(/([◐▶✓])/).map((p, i) => (i % 2 ? <span key={i} aria-hidden>{p}</span> : p))
export const Bi = ({ n, e }: { n: string; e: string }) => <><span lang={scriptLang(n)}>{unread(n)}</span><small className="en-line" lang={scriptLang(e) ?? 'en'}>{unread(e)}</small></>
// Asker screens that carry her words (Cook): English leads, her word under it.
const EnFirst = ({ n, e }: { n: string; e: string }) => <Bi n={e} e={n} />
// Timings the parser read from her words ("teen seeti" → 3 whistles), noted like red pen beside the step.
// A tidied step gets a spoken time only if its text says that number: a line split in two shows it once.
const stepTimes = (said: string[], step?: string) => said.flatMap(timesIn).filter(x => step === undefined || numbersIn(step).has(x.n))
const Times = ({ said, step }: { said: string[]; step?: string }) => {
  const t = stepTimes(said, step)
  return t.length ? <span className="times">{t.map((x, i) => <span key={i} className="time">{x.label}</span>)}</span> : null
}
const timeNote = (t: string) => (timesIn(t).length ? ` [${timesIn(t).map(x => x.label).join(', ')}]` : '')

// Screens push history entries, so Back moves between screens instead of leaving the app.
const cardInLink = location.hash.startsWith('#card=') ? location.hash.slice(6) : null

// ?debug=1 shows a "Copy log" button, for device bug reports.
const LOG: string[] = []
const dbg = (m: string) => { LOG.push(`${(performance.now() / 1000).toFixed(1)}s ${m}`); console.log(m) }
const title = (s: string) => s.replace(/\b\w/g, c => c.toUpperCase())
// Her words beside the amount, only when they add something: a quote that repeats the name or the amount is noise.
const saidOf = (i: Card['ingredients'][number]) => (i.spoken && i.spoken !== i.std && i.spoken !== i.native ? i.spoken : null)

export default function App() {
  const [screen, setScreenRaw] = useState<Screen>(fromUrl ? 'ring' : 'home')
  const [who, setWho] = useState<Who>(fromUrl ?? { from: '', to: '', dish: '', lang: 'ta' })
  const [card, setCard] = useState<Card | null>(null)
  const [saved, setSaved] = useState(true)
  const [sample, setSample] = useState(false)
  const [badLink, setBadLink] = useState(false)
  const screenRef = useRef(screen)
  useEffect(() => { screenRef.current = screen }, [screen])
  // The tapped button is gone after a screen change: move focus to the new heading, or a screen reader is left on <body>.
  const firstPaint = useRef(true)
  useEffect(() => {
    const h = document.querySelector<HTMLElement>('main h1')
    document.title = screen === 'home' || !h ? 'Pakwaani: family recipes in their own voice' : `${h.textContent} · Pakwaani`
    if (firstPaint.current) { firstPaint.current = false; return }
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
  }, [screen])

  // The card replaces the call in history: Back must never restart a finished call.
  // Each screen opens at its top: a call scrolled down to End must not hide the card's Send above the fold.
  const setScreen = (next: Screen, replace = false) => { history[replace ? 'replaceState' : 'pushState']({ screen: next }, ''); setScreenRaw(next); scrollTo(0, 0) }
  useEffect(() => {
    history.replaceState({ screen: fromUrl ? 'ring' : 'home' }, '')
    // Back mid-call would drop the recipe, so the call asks "is it finished?" and stays.
    const back = (e: PopStateEvent) => {
      const ask = new Event('leave-call', { cancelable: true })
      if (screenRef.current === 'call' && !dispatchEvent(ask)) return history.pushState({ screen: 'call' }, '')
      setScreenRaw((e.state?.screen as Screen) ?? 'home')
    }
    addEventListener('popstate', back)
    return () => removeEventListener('popstate', back)
  }, [])

  // A card that arrived in a link goes straight into this phone's recipe box.
  // hashchange covers a link opened in a tab where the app is already running.
  useEffect(() => {
    const open = () => {
      const code = location.hash.startsWith('#card=') ? location.hash.slice(6) : null
      if (!code) return
      decodeCard(code)
        .then(async fromLink => {
          // Opening the same link again must not wipe a voice the asker already added.
          const old = await listCards().then(cs => cs.find(x => x.id === fromLink.id), () => undefined)
          const c = old?.audio ? { ...fromLink, audio: old.audio } : fromLink
          await saveCard(c).catch(() => setSaved(false)); setCard(c); setScreen('card')
        })
        .catch(e => { dbg(`bad card link: ${(e as Error).message}`); setBadLink(true) })
    }
    open()
    addEventListener('hashchange', open)
    return () => removeEventListener('hashchange', open)
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const startCall = (w: Who, isSample: boolean) => { setWho(w); setSample(isSample); setScreen('call') }
  // A call that stopped mid-recipe (crash, battery, reload) waits here as a draft.
  const [draft, setDraft] = useState<Card | null>(null)
  // A finished card for the same ask: Back after Send must not look like a fresh call.
  const [given, setGiven] = useState<Card | null>(null)
  useEffect(() => {
    if (screen !== 'ring') return
    void getDraft(draftId(who)).then(setDraft)
    listCards().then(cs => setGiven(cs.find(c => !c.sample && draftId(c) === draftId(who)) ?? null), () => setGiven(null))
  }, [screen, who])
  const demo = (lang: Lang) => startCall({ ...SAMPLES[lang], lang }, true)
  // Here, not in CardView: cook mode is a sibling screen, and the card remounts on return from it.
  const [cookFor, setCookFor] = useState(SERVES)

  // Back or Forward after a reload can land on a screen whose card or call is gone: show Home, never a blank page.
  const view: Screen = ((screen === 'card' || screen === 'cook') && !card) || (screen === 'call' && !who.dish) ? 'home' : screen

  return (
    <main className={view === 'card' ? 'desk' : 'phone'}>
      {/* Not a link: a tap mid-call must never leave the call. Home has the big brand instead. */}
      {view !== 'home' && <header className="topbar"><img src={`${import.meta.env.BASE_URL}favicon.svg`} alt="" width={28} height={28} />Pakwaani{view !== 'cook' && view !== 'ring' && <Display lang={view === 'call' || (view === 'card' && !!fromUrl && !cardInLink) ? who.lang : null} wear={view === 'card' && !(fromUrl && !cardInLink) && anyMade()} />}</header>}
      {view === 'home' && <Display lang={null} />}
      {view === 'home' && badLink && <p className="banner" role="alert">This recipe link is broken or cut short. Ask them to send it again.</p>}
      {view === 'home' && <Home who={sample ? { ...who, from: '', to: '', dish: '' } : who} setWho={w => { setSample(false); setWho(w) }} onDemo={demo} onRecord={w => { setSample(false); setWho(w); setScreen('ring') }} onOpen={c => { setCard(c); setSaved(true); setScreen('card') }} onBrowse={() => setScreen('recipes')} />}
      {view === 'recipes' && <Recipes onOpen={c => { setCard(c); setSaved(true); setScreen('card') }} onAsk={() => setScreen('home')} />}
      {view === 'ring' && <Ring who={who} saved={draft?.steps.length ?? 0} onSee={given ? () => { setCard(given); setSaved(true); setScreen('card') } : null} onAnswer={() => startCall(who, false)} onSample={fromUrl ? null : () => demo(who.lang)}
        onRestart={() => { if (draft) void deleteCard(draft.id).then(() => setDraft(null)) }} />}
      {view === 'call' && <Call who={who} sample={sample} draft={sample ? null : draft} onDone={(c, ok) => { setDraft(null); setCard(c); setSaved(ok); setScreen('card', true) }} />}
      {view === 'card' && card && <CardView card={card} saved={saved} elder={!!fromUrl && !cardInLink} linked={location.hash.startsWith('#card=')} cookFor={cookFor} setCookFor={setCookFor} onCook={() => setScreen('cook')} onAgain={() => { history.replaceState(null, '', location.pathname); setWho(w => ({ ...w, dish: '' })); setScreen('home') }}
        onTry={() => { history.replaceState(null, '', location.pathname); setWho({ from: '', to: '', dish: card.dish, lang: card.lang }); setScreen('home') }} onChange={setCard} />}
      {/* After Done the card opens at its top, where "Made by ✓" and the thank-you link are; Close keeps the reader's place. */}
      {view === 'cook' && card && <Cook card={card} cookFor={cookFor} onExit={done => {
        history.back()
        if (done) addEventListener('popstate', () => requestAnimationFrame(() => scrollTo(0, 0)), { once: true })
      }} />}
      {params.has('debug') && <button className="debug" onClick={() => navigator.clipboard.writeText(LOG.join('\n'))}>Copy log</button>}
    </main>
  )
}

function LangPills({ lang, set }: { lang: Lang; set: (l: Lang) => void }) {
  return (
    <div className="pills" role="radiogroup" aria-label="Language">
      {(['ta', 'hi'] as Lang[]).map(l => (
        <button key={l} role="radio" aria-checked={lang === l} lang={l} className={lang === l ? 'pill on' : 'pill'} onClick={() => set(l)}>{LANG_NAME[l]}</button>
      ))}
    </div>
  )
}

// Long enough for her to stir, taste or think; under it, a slow speaker would be asked mid-recipe.
const QUIET_MS = (Number(params.get('quiet')) || 30) * 1000
// No voice at all since listening began: a nudge after this, then "Call" and Type instead after twice this.
const SILENT_MS = (Number(params.get('silent')) || 20) * 1000

type Ask = Who & { at: number }
const ASKS = 'pk.asks'
// Bad saved data must not crash Home on every load: keep only well-formed asks.
const isAsk = (a: Ask) => [a?.from, a?.to, a?.dish, a?.lang].every(v => typeof v === 'string') && typeof a.at === 'number'
const readAsks = (): Ask[] => { try { const v = JSON.parse(local.get(ASKS) ?? '[]'); return Array.isArray(v) ? v.filter(isAsk) : [] } catch { return [] } }
const ago = (t: number) => { const d = Math.floor((Date.now() - t) / 864e5); return d < 1 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago` }

function Home({ who, setWho, onDemo, onRecord, onOpen, onBrowse }: { who: Who; setWho: (w: Who) => void; onDemo: (l: Lang) => void; onRecord: (w: Who) => void; onOpen: (c: Card) => void; onBrowse: () => void }) {
  const [cards, setCards] = useState<Card[]>([])
  const [loaded, setLoaded] = useState(false)
  // An ask lives on in WhatsApp, not here: kept on the phone until its card arrives, so the asker can send it again.
  const [asks, setAsks] = useState(readAsks)
  useEffect(() => {
    listCards().then(cs => {
      setCards(cs)
      // An ask whose card has arrived is answered: drop it from the phone too.
      const open = readAsks().filter(a => !cs.some(c => !c.sample && draftId(c) === draftId(a)))
      local.set(ASKS, JSON.stringify(open))
      setAsks(open)
    }).catch(() => setCards([])).finally(() => setLoaded(true))
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const ready = who.dish.trim() && who.to.trim()
  const [asked, setAsked] = useState(false)
  const [tried, setTried] = useState(false)
  const row = (c: Card) => <RecipeRow key={c.id} c={c} onOpen={onOpen} all={cards} />
  const toRef = useRef<HTMLInputElement>(null)
  const dishRef = useRef<HTMLInputElement>(null)
  // Buttons stay tappable: a disabled button gives no feedback, so testers read it as broken.
  const check = () => {
    if (ready) return true
    setTried(true)
    const empty = [toRef, dishRef].find(r => !r.current?.value.trim())?.current
    empty?.focus()
    empty?.reportValidity()
    return false
  }

  const keepAsks = (a: Ask[]) => { setAsks(a); local.set(ASKS, JSON.stringify(a)) }
  const waiting = loaded ? asks : []

  const ask = (who: Who) => {
    keepAsks([{ ...who, at: Date.now() }, ...asks.filter(a => draftId(a) !== draftId(who))])
    const q = new URLSearchParams({ from: who.from, to: who.to, dish: who.dish, lang: who.lang })
    const link = `${location.origin}${location.pathname}?${q}`
    const from = who.from.trim()
    // A how-to the elder reads before the first tap: emoji for who reads little, button words as the screen shows them (T.answer, T.end).
    // The mic line matters most: the browser's permission prompt is where elders get stuck.
    const msg = who.lang === 'ta'
      ? [`${who.to}, ${from ? `${from} உங்க ${who.dish} ரெசிபி கேக்குறாங்க` : `உங்க ${who.dish} ரெசிபி வேணும்`}.`,
        `👇 கீழே இருக்கிற லிங்கைத் தொடுங்க.`,
        `🟢 பச்சை "${T.answer.ta}" பட்டனைத் தொடுங்க. மைக் கேட்டா Allow (அனுமதி) தொடுங்க.`,
        `🗣️ போன்ல பேசற மாதிரி சொல்லுங்க. எழுத வேண்டாம்.`,
        `🔴 முடிஞ்சதும் சிவப்பு "${T.end.ta}" தொடுங்க, அப்புறம் ${from ? `${from}-க்கு ` : ''}அனுப்புங்க.`,
        link].join('\n')
      : [`${who.to}, ${from ? `${from} आपकी ${who.dish} की रेसिपी पूछ रहे हैं` : `आपकी ${who.dish} की रेसिपी चाहिए`}।`,
        `👇 नीचे का लिंक खोलिए।`,
        `🟢 हरा "${T.answer.hi}" बटन दबाइए। माइक पूछे तो Allow (अनुमति दें) दबाइए।`,
        `🗣️ फ़ोन पर बात करने की तरह बताते जाइए। लिखना नहीं है।`,
        `🔴 खत्म हो तो लाल "${T.end.hi}" दबाइए, फिर ${from ? `${from} को ` : ''}भेज दीजिए।`,
        link].join('\n')
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(msg)}`, '_blank')
  }

  return (
    <section className="home">
      <div className="intro">
      <h1 className="brand">Pakwaani</h1>
      <p className="lede">Ask Amma, Appa, Paati, Thatha or your cook for a recipe. They open your WhatsApp link, tap one button and talk. You get a recipe card in their voice, and cook it hands-free, one step at a time.</p>
      {/* One tap, but quieter than Ask: a saffron fill here outranked the asker's real task. */}
      <div className="demo-row demo-banner">
        <span><span aria-hidden>▶ </span>Hear a demo</span>
        <button className="pill" onClick={() => onDemo('hi')}>हिंदी Hindi</button>
        <button className="pill" onClick={() => onDemo('ta')}>தமிழ் Tamil</button>
      </div>
      </div>
      {waiting.length > 0 && (
        <div className="saved" role="group" aria-label="Waiting for a recipe">
          {waiting.map(a => (
            <div key={draftId(a)} className="saved-row waiting">
              <span className="saved-dish" lang={scriptLang(a.dish)}>{title(a.dish)}</span>
              <span className="due">No reply yet</span>
              <span className="saved-by">Asked {title(a.to)} {ago(a.at)}</span>
              <span className="waiting-acts">
                <button className="pill remind" onClick={() => ask(a)}>Remind {title(a.to)}</button>
                <button className="demo-alt" onClick={() => keepAsks(asks.filter(x => draftId(x) !== draftId(a)))}>Stop waiting</button>
              </span>
            </div>
          ))}
        </div>
      )}
      {/* Above the ask form: a returning asker opens the app to cook, not to ask again. */}
      {cards.length > 0 && (
        <div className="saved">
          <h2>Your recipe box</h2>
          {cards.slice(0, 3).map(row)}
          {cards.length > 3 && (
            <details className="said more">
              <summary>{cards.length - 3} more {cards.length === 4 ? 'recipe' : 'recipes'}</summary>
              {cards.slice(3).map(row)}
            </details>
          )}
        </div>
      )}
      <button className="demo-alt browse" onClick={onBrowse}>Recipes from other kitchens →</button>
      <div className="ask">
      <div className="postcard">
        <span className="post-stamp" aria-hidden lang={who.lang}>{who.lang === 'ta' ? 'த' : 'हि'}</span>
        <h2 className="form-head">Ask someone in your family</h2>
        <label>Your name<input value={who.from} onChange={e => setWho({ ...who, from: e.target.value })} placeholder="e.g. Priya" /></label>
        <label>Who knows the recipe<input value={who.to} onChange={e => setWho({ ...who, to: e.target.value })} placeholder={who.lang === 'ta' ? 'e.g. Appa, Paati, Amma' : 'e.g. Papa, Dadi, Maa'} list="cooks" ref={toRef} required /></label>
        {/* One word per option: the name is spoken in the greeting and printed on the card. */}
        <datalist id="cooks">{Object.keys(COOKS[who.lang]).map(n => <option key={n} value={n} />)}</datalist>
        <label>Which dish<input value={who.dish} onChange={e => setWho({ ...who, dish: e.target.value })} placeholder="e.g. rasam" ref={dishRef} required /></label>
        <LangPills lang={who.lang} set={lang => setWho({ ...who, lang })} />
        {/* After a tap only: shown on arrival, red pen read as an error before anything was typed. */}
        {tried && !ready && <p className="form-hint">{who.to.trim() ? 'Type the dish to start.' : 'Type who knows the recipe to start.'}</p>}
      </div>
      <button className="big green" onClick={() => { if (check()) { ask(who); setAsked(true) } }}>Ask on WhatsApp</button>
      {/* WhatsApp opens in another tab or app, so the asker needs to know how the card comes back. */}
      {asked && <p className="lede" role="status">When {who.to} finishes, the recipe card comes back to you on WhatsApp. Tap its link to keep it here.</p>}
      <button className="big ghost" onClick={() => check() && onRecord(who)}>Record on this phone</button>
      </div>
      <Settings lang={who.lang} />
      <HowItWorks lang={who.lang} onDemo={onDemo} />
    </section>
  )
}

const HOW = {
  slip: { ta: 'மிளகு', hi: 'काली मिर्च' },
  ask: { ta: 'கொஞ்சம்னா எவ்வளவு?', hi: 'थोड़ा मतलब कितना?' },
  said: { ta: 'ஒரு கப் புளி', hi: 'एक कप इमली' },
}

// Below the fold, for a visitor who wants the story: each beat shows the real piece of the app it describes.
function HowItWorks({ lang, onDemo }: { lang: Lang; onDemo: (l: Lang) => void }) {
  return (
    <section className="how" aria-labelledby="how-head">
      <h2 id="how-head">How it works</h2>
      <p className="lede">From your message to your stove.</p>
      <div className="beat">
        <div className="frag ring-frag" aria-hidden><span className="answer-dot"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg></span>Arjun is asking for Rasam</div>
        <h3>They answer it like a phone call</h3>
        <p>One green button. They talk in Tamil or Hindi, mixed with English. Nobody types.</p>
      </div>
      <div className="beat">
        <div className="frag ask-frag" aria-hidden><span className="slip vague" lang={lang}>{HOW.slip[lang]} <b>?</b></span><span className="question"><Bi n={HOW.ask[lang]} e={'"A little" means how much?'} /></span></div>
        <h3>It asks, never guesses</h3>
        <p>"A little pepper" gets one question: how much? If no answer comes, the card says so.</p>
      </div>
      <div className="beat">
        <div className="frag voice-frag" aria-hidden><span className="play-dot"><svg viewBox="0 0 12 12" width="12" height="12"><path d="M3 1.5v9l7.5-4.5z" fill="currentColor" /></svg></span>Tamarind · 1 cup <q lang={lang}>{HOW.said[lang]}</q></div>
        <h3>Their voice stays on the card</h3>
        <p>Tap a line to hear how they said it.</p>
      </div>
      <div className="beat">
        <div className="frag say-frag" aria-hidden><span>"next"</span><span>"repeat"</span><span>"back"</span></div>
        <h3>Cook with messy hands</h3>
        <p>Each step plays in their voice. Say the word to move on.</p>
      </div>
      <p className="facts">No account · Stays on your phone · Sent on WhatsApp</p>
      <button className="demo-alt" onClick={() => onDemo(lang)}>Hear a demo first →</button>
    </section>
  )
}

// The same dish from the same cook twice (a second call to fix the first): both stay, because each holds a voice. The date tells them apart.
const twin = (c: Card, cs: Card[]) => cs.some(o => o.id !== c.id && o.to.trim().toLowerCase() === c.to.trim().toLowerCase() && o.dish.trim().toLowerCase() === c.dish.trim().toLowerCase())

function RecipeRow({ c, onOpen, all }: { c: Card; onOpen: (c: Card) => void; all: Card[] }) {
  // One cancelled stamp per cook, so the box shows the family's most-made dishes at a glance.
  const made = countOf(madeKey(c.id))
  return (
    <button className="saved-row" onClick={() => onOpen(c)}>
      <span className="saved-dish">{title(c.dish)}</span>
      {made > 0 && <span className="made-stamps" role="img" aria-label={`Made ${made} ${made === 1 ? 'time' : 'times'}`}>{Array.from({ length: Math.min(made, 3) }, (_, k) => <i key={k} />)}{made > 3 && <b>+{made - 3}</b>}</span>}
      <span className="saved-by">{c.to}'s recipe{c.sample && ' · sample'}{twin(c, all) && ` · ${new Date(c.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}</span>
    </button>
  )
}

// The post office's sorting rack: published recipes, one rack per course, each slot plated with its town. Until the archive exists, the slots hold samples.
function Recipes({ onOpen, onAsk }: { onOpen: (c: Card) => void; onAsk: () => void }) {
  const [cards, setCards] = useState<Card[] | null>(null)
  useEffect(() => { listCards().then(setCards, () => setCards([])) }, [])
  const [want, setWant] = useState<Diet | 'Jain' | ''>('')
  const [cuisine, setCuisine] = useState('')
  const [goal, setGoal] = useState<'' | 'protein' | 'light'>('')
  const [have, setHave] = useState<Set<string>>(new Set())
  const toggle = (k: string) => setHave(h => { const n = new Set(h); if (!n.delete(k)) n.add(k); return n })
  const shown = SHELF.filter(({ card, cuisine: c }) => {
    const n = nutrition(card)
    return (!want || (want === 'Jain' ? jain(card) : diet(card) === want)) && (!cuisine || c === cuisine)
      && (goal !== 'protein' || highProtein(n)) && (goal !== 'light' || n.kcal < 250)
  })
  // Most-used first, so onion and tomato lead the kitchen list.
  const tally = new Map<string, { en: string; n: number }>()
  for (const { card } of SHELF) for (const m of mains(card)) tally.set(m.key, { en: m.en, n: (tally.get(m.key)?.n ?? 0) + 1 })
  const pantry = [...tally].sort((a, b) => b[1].n - a[1].n)
  const slot = ({ town, card }: typeof SHELF[number]) => {
    const n = nutrition(card), d = diet(card), [got, of] = fit(card, have)
    return (
      <button key={card.id} className="hole" onClick={() => onOpen(card)}>
        <span className="hole-card">
          <span className="hole-dish"><i className={`diet diet-${d === 'Veg' ? 'veg' : 'nv'}`} title={d} role="img" aria-label={d} /> {title(card.dish)}</span>
          <span className="hole-by">{card.to}'s recipe</span>
          <span className="hole-by">≈ {n.kcal} kcal · {n.protein} g protein</span>
          {have.size > 0 && <span className="hole-fit">You have {got} of {of}</span>}
          <span className="tag">Sample</span>
        </span>
        <span className="plate">{town}</span>
      </button>
    )
  }
  // Real cards with ingredients only: a sample you opened, or a steps-only card, says nothing of your taste.
  const own = cards?.filter(c => !c.sample && c.ingredients.length > 0) ?? []
  const taste = own.length > 0 ? tasteOf(own) : null
  const picks = taste ? SHELF.filter(s => !own.some(c => c.dish.trim().toLowerCase() === s.card.dish)).sort((a, b) => likeness(b.card, taste) - likeness(a.card, taste)).slice(0, 4) : []
  const chip = (on: boolean, label: string, act: () => void) => <button key={label} className={`pill${on ? ' on' : ''}`} aria-pressed={on} onClick={act}>{label}</button>
  const group = (name: string, chips: ReactNode) => <div className="fgroup" role="group" aria-label={name}><span className="flabel" aria-hidden="true">{name}</span><div className="pills filters">{chips}</div></div>
  return (
    <section className="recipes">
      <h1>Recipes</h1>
      <section className="rsec kitchen" aria-label="Your recipes">
        <div className="saved">
          <h2>Your recipe box</h2>
          {cards?.map(c => <RecipeRow key={c.id} c={c} onOpen={onOpen} all={cards} />)}
          {cards?.length === 0 && <>
            <p className="lede">Cards your family sends you are kept here.</p>
            <button className="demo-alt browse" onClick={onAsk}>Ask someone in your family →</button>
          </>}
        </div>
        {cards && <Shopping cards={cards} have={have} />}
      </section>
      {taste && <section className="rsec">
        <h2 className="rack-head">For your taste</h2>
        <p className="lede">Your box leans {[taste.region, ...taste.traits.map(t => t.toLowerCase())].filter(Boolean).join(', ') || 'many ways'}. These samples share the most with it.</p>
        <div className="rack">{picks.map(slot)}</div>
      </section>}
      <section className="rsec">
      <h2 className="rack-head">From other kitchens</h2>
      <p className="lede">Grouped by course, each with its town. These are samples for now: family recipes appear here once their owners publish them.</p>
      {group('Diet', (['Jain', 'Veg', 'Egg', 'Non-veg'] as const).map(d => chip(want === d, d, () => setWant(want === d ? '' : d))))}
      {group('Cuisine', [...new Set(SHELF.map(s => s.cuisine))].sort().map(c => chip(cuisine === c, c, () => setCuisine(cuisine === c ? '' : c))))}
      {group('Goal', [chip(goal === 'protein', 'High protein', () => setGoal(goal === 'protein' ? '' : 'protein')),
        chip(goal === 'light', 'Under 250 kcal', () => setGoal(goal === 'light' ? '' : 'light'))])}
      <details className="pantry">
        <summary>What's in your kitchen?{have.size > 0 && ` (${have.size})`}</summary>
        <div className="pills filters wrap">{pantry.map(([k, { en }]) => chip(have.has(k), en, () => toggle(k)))}</div>
      </details>
      {shown.length === 0 && <p className="lede">No sample matches all of these. Tap a filter again to clear it.</p>}
      {have.size > 0
        ? <div className="rack">{[...shown].sort((a, b) => { const [ga, oa] = fit(a.card, have), [gb, ob] = fit(b.card, have); return (oa - ga) - (ob - gb) || gb - ga }).map(slot)}</div>
        : COURSES.filter(c => shown.some(s => s.course === c)).map(course => (
          <div key={course}>
            <h3 className="course-head">{course}</h3>
            <div className="rack">{shown.filter(s => s.course === course).map(slot)}</div>
          </div>
        ))}
      <p className="lede note">Calories and protein are rough, per serving for {SERVES}, from India's food table (IFCT 2017). High protein: 5.4 g or more per 100 kcal, the FSSAI rule.</p>
      </section>
    </section>
  )
}

// Several dishes, one list to take to the shop. Export only for now: the list goes out as text a shop's search or a family member can use.
function Shopping({ cards, have }: { cards: Card[]; have: Set<string> }) {
  const [picks, setPicks] = useState(getPlan)
  const [off, setOff] = useState(() => new Set(readJson<string[]>(PLAN.off, [])))
  const [extra, setExtra] = useState(() => readJson<string[]>(PLAN.extra, []))
  const [typed, setTyped] = useState('')
  const [note, setNote] = useState<string | null>(null)
  const all = [...cards, ...SHELF.map(s => s.card)]
  const chosen = picks.flatMap(p => { const card = all.find(c => c.id === p.id); return card ? [{ card, serves: p.serves }] : [] })
  if (!chosen.length) return null
  const savePicks = (p: Pick[]) => { setPlan(p); setPicks(p) }
  const saveOff = (s: Set<string>) => { local.set(PLAN.off, JSON.stringify([...s])); setOff(s) }
  const saveExtra = (e: string[]) => { local.set(PLAN.extra, JSON.stringify(e)); setExtra(e) }
  // What you said you have in the kitchen starts struck out; a tap brings it back.
  const struck = (k: string) => off.has(k) !== have.has(k)
  const rows = shoppingList(chosen)
  const buy = rows.filter(r => !r.staple), shelf = rows.filter(r => r.staple)
  const text = () => [`Shopping list: ${chosen.map(c => `${title(c.card.dish)} (${c.serves})`).join(', ')}`, '',
    ...buy.filter(r => !struck(r.key)).map(r => `- ${title(r.en)}: ${r.amount}`), ...extra.map(e => `- ${e}`),
    ...(shelf.some(r => !struck(r.key)) ? ['', `Check the shelf: ${shelf.filter(r => !struck(r.key)).map(r => r.en).join(', ')}`] : [])].join('\n')
  const send = async () => {
    try { if (navigator.share) return await navigator.share({ text: text(), title: 'Shopping list' }) } catch (e) { if ((e as Error).name === 'AbortError') return }
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text())}`, '_blank')
  }
  const row = (r: ReturnType<typeof shoppingList>[number]) => {
    const x = struck(r.key)
    return <li key={r.key}><button className={`list-row${x ? ' off' : ''}`} aria-pressed={!x} onClick={() => { const n = new Set(off); if (!n.delete(r.key)) n.add(r.key); saveOff(n) }}>
      <span className="list-name">{title(r.en)}</span><span className="list-amt">{r.amount}</span>
      {r.dishes.length > 1 && <span className="list-for">for {r.dishes.map(title).join(', ')}</span>}
    </button></li>
  }
  return (
    // Folded to one paper slip, so an 800px list never stands between the recipe box and the shelf.
    <details className="listfold">
      <summary className="list-slip">
        <h2>Shopping list</h2>
        {/* Names, not a count: the folded slip must say which dishes it plans. */}
        <span className="saved-by">For {chosen.slice(0, 2).map(c => title(c.card.dish)).join(', ')}{chosen.length > 2 && ` +${chosen.length - 2}`} · {buy.filter(r => !struck(r.key)).length + extra.length} to buy</span>
      </summary>
      <div className="saved shopping">
      {chosen.map(({ card, serves }) => <div key={card.id} className="list-dish">
        <span className="saved-dish">{title(card.dish)}</span>
        <label>for <select value={serves} onChange={e => savePicks(picks.map(p => p.id === card.id ? { ...p, serves: Number(e.target.value) } : p))}>{[1, 2, 4, 6, 8].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
        <button className="demo-alt" onClick={() => savePicks(picks.filter(p => p.id !== card.id))}>Remove</button>
      </div>)}
      <p className="lede note">Tap an item you already have to cross it out.</p>
      <ul className="list">{buy.map(row)}{extra.map(e => <li key={e}><button className="list-row" onClick={() => saveExtra(extra.filter(x => x !== e))}><span className="list-name">{e}</span><span className="list-amt">tap to remove</span></button></li>)}</ul>
      <form className="list-add" onSubmit={e => { e.preventDefault(); const t = typed.trim(); if (t && !extra.includes(t)) saveExtra([...extra, t]); setTyped('') }}>
        <input value={typed} onChange={e => setTyped(e.target.value)} placeholder="Add an item, like milk" aria-label="Add an item" />
        <button className="pill" type="submit">Add</button>
      </form>
      {shelf.length > 0 && <><h3 className="course-head">Check the shelf</h3><ul className="list">{shelf.map(row)}</ul></>}
      <button className="big green" onClick={send}>Share list on WhatsApp</button>
      <button className="big ghost" onClick={() => navigator.clipboard.writeText(text()).then(() => setNote('Copied'), () => setNote('Copy failed. Use Share.'))}>{note ?? 'Copy list'}</button>
      </div>
    </details>
  )
}

const KEY_HINT: Record<Keyed, string> = { sarvam: 'Free ₹100 credit at dashboard.sarvam.ai', gnani: 'Free credits at app.gnani.ai', wispr: 'Needs Wispr API access' }

// Every iPhone/iPad browser runs Safari's engine. iPadOS reports as a Mac, so touch tells it apart.
const ua = navigator.userAgent
const SAFARI_ENGINE = /iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)
  || (/Safari/.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua))

// Set before the first paint, so a saved choice never flashes the default look. The phone's "more contrast" setting is the default.
const DISPLAY = { text: 'pk.text', contrast: 'pk.contrast', wear: 'pk.wear' } as const
document.body.dataset.text = local.get(DISPLAY.text) ?? 'normal'
document.body.dataset.wear = local.get(DISPLAY.wear) ?? 'normal'
document.body.dataset.contrast = local.get(DISPLAY.contrast) ?? (matchMedia('(prefers-contrast: more)').matches ? 'high' : 'normal')

// The elder's screens name the toggles in her language too: they exist for her.
function Display({ lang, wear }: { lang: Lang | null; wear?: boolean }) {
  const [d, setD] = useState({ ...document.body.dataset })
  const flip = (k: keyof typeof DISPLAY, on: string) => {
    const v = d[k] === on ? 'normal' : on
    document.body.dataset[k] = v
    local.set(DISPLAY[k], v)
    setD({ ...document.body.dataset })
  }
  return (
    <div className="a11y">
      {/* The symbol sits once beside both lines; the words name the toggle for a screen reader. */}
      <button aria-pressed={d.text === 'big'} onClick={() => flip('text', 'big')}><span className="sym" aria-hidden>A+</span><span>{lang ? <Bi n={T.bigText[lang]} e={T.bigText.en} /> : T.bigText.en}</span></button>
      <button aria-pressed={d.contrast === 'high'} onClick={() => flip('contrast', 'high')}><span className="sym" aria-hidden>◐</span><span>{lang ? <Bi n={T.colour[lang]} e={T.colour.en} /> : T.colour.en}</span></button>
      {wear && d.contrast !== 'high' && <button aria-pressed={d.wear === 'off'} onClick={() => flip('wear', 'off')}><span className="sym" aria-hidden>▭</span><span>Plain card</span></button>}
    </div>
  )
}

function Settings({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(false)
  const [engine, setEng] = useState<EngineId>(getEngine())
  const [keys, setKeys] = useState(() => Object.fromEntries(KEYED.map(e => [e, getKey(e)])) as Record<Keyed, string>)
  // One key box at a time: the tapped engine's. A keyless engine turns on when its key is saved.
  const [shown, setShown] = useState<EngineId>(engine)
  // The server check may finish after the first paint.
  useEffect(() => { void serverReady.then(() => { setEng(getEngine()); setShown(getEngine()) }) }, [])
  const pick = (e: EngineId) => { setEngine(e); setEng(e) }
  const tap = (e: EngineId) => { setShown(e); if (e === 'browser' || keys[e] || (e === 'sarvam' && viaServer())) pick(e) }
  const save = (e: Keyed, v: string) => {
    setKey(e, v)
    setKeys(k => ({ ...k, [e]: v.trim() }))
    if (v.trim()) pick(e)
    else if (engine === e) pick(e === 'sarvam' && viaServer() ? 'sarvam' : 'browser')
  }
  const box = shown === 'browser' ? null : shown
  return (
    <>
      <button className="gear" onClick={() => setOpen(!open)} aria-expanded={open}>{open ? 'Close settings' : `Voice to text: ${ENGINE_NAME[engine]}`}</button>
      {/* The accuracy caveat waits for Settings, so a first visit does not open on a warning. */}
      {engine === 'browser' && (open || (lang === 'ta' && SAFARI_ENGINE)) && <p className="key-note">
        {open && 'Using the free option. It is less accurate than the demo.'}
        {lang === 'ta' && SAFARI_ENGINE && <b> This browser cannot hear Tamil. A key fixes it: tap Voice to text.</b>}</p>}
      {open && (
        <div className="settings">
          <p className="settings-note">Free: your browser turns speech into text. It can mishear Tamil and Hindi. Better: a key, a code from Sarvam AI or Gnani's website that comes with free credit. With a key, each line said is sent to that company to turn into text. The key stays in this browser.</p>
          <div className="pills" role="radiogroup" aria-label="Listening engine">
            {(['browser', ...KEYED] as EngineId[]).map(e => (
              <button key={e} role="radio" aria-checked={engine === e} className={engine === e ? 'pill on' : shown === e ? 'pill pending' : 'pill'} onClick={() => tap(e)}>{ENGINE_NAME[e]}</button>
            ))}
          </div>
          {box && (
            <label key={box}>
              <span>{ENGINE_NAME[box]} key{keys[box] && <span className="keystate">saved</span>}</span>
              {!keys[box] && <span className="key-hint">{box === 'sarvam' && viaServer() ? 'On now, with our key. Paste your own key to use your credit instead' : `${KEY_HINT[box]}. Paste the key to switch`}.</span>}
              <input type="password" autoComplete="off" defaultValue={keys[box]} onBlur={ev => save(box, ev.target.value)} placeholder="Paste key" />
            </label>
          )}
        </div>
      )}
    </>
  )
}

function Ring({ who, saved, onSee, onAnswer, onSample, onRestart }: { who: Who; saved: number; onSee: (() => void) | null; onAnswer: () => void; onSample: (() => void) | null; onRestart: () => void }) {
  const l = who.lang
  // The app's clips load while she reads this screen, so the call's first lines play at once.
  useEffect(() => warm(l), [l])
  // Asked on the page, not with confirm(): its OK and Cancel follow the phone's language, often English.
  const [sure, setSure] = useState(false)
  return (
    <section className="ring">
      {/* The caller's name is the headline, as on a phone: it is why the elder answers. */}
      {who.from ? <>
        <h1 className="caller">{who.from}</h1>
        <p className="caller-label"><Bi n={T.asking[l]} e={T.asking.en} /></p>
      </> : <p className="caller-label"><Bi n={T.family[l]} e={T.family.en} /></p>}
      {/* The ask arrives as the asker's postcard: the same paper and stamp they filled in on Home. */}
      <div className="ask-slip">
        <span className="post-stamp" aria-hidden lang={l}>{l === 'ta' ? 'த' : 'हि'}</span>
        {who.from
          ? <p className="caller-dish" lang={scriptLang(who.dish)}>{title(who.dish)}</p>
          : <h1 className="caller-dish" lang={scriptLang(who.dish)}>{title(who.dish)}</h1>}
      </div>
      <p className="caller-sub"><Bi n={T.tap[l]} e={`${T.tap.en}, ${who.to}.`} /></p>
      {/* What the call will do, before the one tap: no surprise when it asks "how much?". */}
      <ul className="expect">
        <li><svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="12" r="9.5" /><path d="M9.2 9.3a2.9 2.9 0 1 1 3.9 2.7c-.7.3-1.1.9-1.1 1.6v.6M12 17.2h.01" /></svg><span><Bi n={T.expectAsk[l]} e={T.expectAsk.en} /></span></li>
        {who.from && <li><svg viewBox="0 0 24 24" aria-hidden><rect x="4" y="3" width="16" height="18" rx="1.5" /><path d="M8 8h8M8 12h8M8 16h5" /></svg><span><Bi n={T.expectCard[l](who.from)} e={T.expectCard.en(who.from)} /></span></li>}
      </ul>
      {saved > 0 && <p className="draft-note" role="status"><Bi n={T.saved[l](saved)} e={T.saved.en(saved)} /></p>}
      {onSee && <p className="draft-note" role="status"><Bi n={T.given[l]} e={T.given.en} /> <button className="demo-alt" onClick={onSee}><Bi n={T.seeIt[l]} e={T.seeIt.en} /></button></p>}
      <button className="answer" onClick={onAnswer}>
        <span className="answer-dot"><svg viewBox="0 0 24 24" width="40" height="40" aria-hidden><path fill="currentColor" d="M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg></span>
        <span className="answer-word"><Bi n={T.answer[l]} e={T.answer.en} /></span>
      </button>
      {/* Under Answer, not above the name: Answer is the first thing to tap. */}
      <Display lang={l} />
      {saved > 0 && (sure
        // The question hides while paused, so Carry on asks it again.
        ? <div className="paused" role="group" aria-labelledby="restart-ask">
            <p id="restart-ask"><Bi n={T.restartAsk[l]} e={T.restartAsk.en} /></p>
            <button className="big ghost" autoFocus onClick={() => setSure(false)}><Bi n={T.restartNo[l]} e={T.restartNo.en} /></button>
            <button className="big red" onClick={() => { setSure(false); onRestart() }}><Bi n={T.restartYes[l]} e={T.restartYes.en} /></button>
          </div>
        : <button className="judge" onClick={() => setSure(true)}><Bi n={T.restart[l]} e={T.restart.en} /></button>)}
      {onSample && <button className="judge" onClick={onSample}>No mic? Hear a sample</button>}
    </section>
  )
}

// Five bars, as on the app mark, that move with the mic's level: "it hears me" without reading.
// Sets transforms directly at about 15 fps, so a cheap phone repaints 5 small boxes, not the React tree.
function VoiceBars({ stream, on }: { stream: MediaStream | null; on: boolean }) {
  const box = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const bars = [...(box.current?.children ?? [])] as HTMLElement[]
    if (!stream || !on || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let ctx: AudioContext
    try { ctx = new AudioContext() } catch { return }
    const an = ctx.createAnalyser()
    an.fftSize = 256
    ctx.createMediaStreamSource(stream).connect(an)
    void ctx.resume()
    const buf = new Float32Array(an.fftSize)
    const shape = [0.55, 0.85, 1, 0.75, 0.5]
    const t = setInterval(() => {
      an.getFloatTimeDomainData(buf)
      let sum = 0
      for (const v of buf) sum += v * v
      // Speech RMS sits around 0.02 to 0.1: x12 puts normal talk near full height.
      const level = Math.min(1, Math.sqrt(sum / buf.length) * 12)
      bars.forEach((b, k) => { b.style.transform = `scaleY(${0.25 + 0.75 * level * shape[k]})` })
    }, 66)
    return () => { clearInterval(t); bars.forEach(b => { b.style.transform = '' }); void ctx.close() }
  }, [stream, on])
  // No stream (the sample, a refused mic): CSS moves the bars while words arrive.
  return <span ref={box} className={stream ? 'bars' : 'bars auto'} aria-hidden><i /><i /><i /><i /><i /></span>
}

function Call({ who, sample, draft, onDone }: { who: Who; sample: boolean; draft: Card | null; onDone: (c: Card, saved: boolean) => void }) {
  const [session, setSession] = useState<Session>(() => draft ? { ...newSession(who.lang), steps: draft.steps, ingredients: draft.ingredients } : newSession(who.lang))
  const [interim, setInterim] = useState('')
  const [question, setQuestion] = useState<{ say: string; show: string; note?: string; noteEn?: string } | null>(null)
  const l = who.lang
  // The sample shows the whole talk, both sides, each with English: a judge sees the app ask and the elder answer.
  const [talk, setTalk] = useState<{ app: boolean; n: string; e: string }[]>([])
  // oxlint-disable-next-line react/set-state-in-effect -- every setQuestion in a sample is a turn; one hook beats a wrapper at each call
  useEffect(() => { if (sample && question) setTalk(t => [...t, { app: true, n: question.say, e: question.show }]) }, [sample, question])
  const [banner, setBanner] = useState<ReactNode>(null)
  const [typed, setTyped] = useState('')
  // Typed mode: the mic cannot hear, so steps are typed one by one, then picked to move or edit.
  const [typing, setTyping] = useState(false)
  const [picked, setPicked] = useState<number | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const [secs, setSecs] = useState(0)
  const [stream, setStream] = useState<MediaStream | null>(null)
  // Slips that were ever vague: when one gets its amount, it is stamped.
  const wasVague = useRef(new Set<string>())
  const s = useRef(session)
  const ear = useRef<Ear | null>(null)
  const [engine, setEngineNow] = useState<EngineId>(getEngine)
  const inflight = useRef<Promise<void>>(Promise.resolve())
  const rec = useRef<Awaited<ReturnType<typeof recorder>> | null>(null)
  const finished = useRef(false)
  const started = useRef(false)
  // Where each step sits in the recording, in seconds, for cook mode.
  const t0 = useRef(0)
  const turnAt = useRef<number | null>(null)
  const marks = useRef<([number, number] | null)[]>(draft ? draft.marks ?? draft.steps.map(() => null) : [])
  // A resumed call: the voice recorded before the stop, and its length, which new marks start after.
  const before = useRef<Blob | null>(draft?.audio ?? null)
  const offset = useRef(0)
  // Paused time is not in the recording, so the step clock skips it too.
  const pausedMs = useRef(0)
  const pausedAt = useRef(0)
  const at = () => offset.current + (performance.now() - t0.current - pausedMs.current) / 1000
  // Last time she was heard; 30 s of quiet after a step brings the end question to her.
  const quietAt = useRef(0)
  // Silent-mic check: when listening began (0 = not yet), and how far the nudges went.
  const silentAt = useRef(0)
  const voiced = useRef(false)
  const silentStage = useRef(0)
  const offlineSaid = useRef(false)
  // The mic was only slow or far: undo the "cannot hear" that silence alone brought.
  const unsilence = () => {
    voiced.current = true
    if (silentStage.current === 2) { silentStage.current = 3; setDeaf(false); setBanner(null) }
  }
  const heard = () => { quietAt.current = performance.now(); if (turnAt.current === null) turnAt.current = at() }
  // Recognition reports speech late, so the start is padded back 0.8 s.
  const mark = (): [number, number] | null => {
    const m: [number, number] | null = rec.current?.alive() && turnAt.current !== null ? [Math.max(0, turnAt.current - 0.8), at() + 0.2] : null
    turnAt.current = null
    return m
  }

  const [replaying, setReplaying] = useState(false)
  const skip = useRef(false)
  const clip = useRef<AudioBufferSourceNode | null>(null)
  // Set on unmount: Back from a sample or a just-answered call must stop the script and keep the mic shut.
  const gone = useRef(false)
  const sampleVoice = useRef<HTMLAudioElement | null>(null)
  // The sample's clips, joined at the end into the card's voice, so cook mode plays each step like a real call.
  const sampleTake = useRef<{ clips: Blob[]; at: number; ok: boolean }>({ clips: [], at: 0, ok: true })
  useEffect(() => { gone.current = false; return () => { gone.current = true; sampleVoice.current?.pause(); if (!finished.current) hush() } }, [])
  // When the end question was asked: a line spoken before it is recipe, not the answer.
  const endAt = useRef(Infinity)
  // Yes takes End's place on screen, so a shaky double tap on End must not also count as Yes.
  const askedAt = useRef(0)
  // Yes was tapped: up to 8 s pass while the last turn comes back, and a second tap said "thank you" twice.
  const [closing, setClosing] = useState(false)
  const tapped = useRef(false)

  const skipReplay = () => { skip.current = true; clip.current?.stop(); hush() }

  // A phone call, a visitor or the TV: while held, nothing is heard, recorded or written.
  const [paused, setPaused] = useState(false)
  // Nothing can listen (mic refused, no recognition): the live bar and timer must not say otherwise.
  const [deaf, setDeaf] = useState(false)
  const deafRef = useRef(false)
  useEffect(() => { deafRef.current = deaf }, [deaf])
  const held = useRef(false)
  const talking = useRef(false)
  const hold = () => {
    if (held.current || finished.current || sample) return
    held.current = true
    pausedAt.current = performance.now()
    ear.current?.pause()
    rec.current?.pause()
    turnAt.current = null
    setInterim('')
    setPaused(true)
    dbg('call paused')
  }
  const go = () => {
    if (!held.current) return
    held.current = false
    pausedMs.current += performance.now() - pausedAt.current
    rec.current?.resume()
    // start(), not resume(): it also revives listening that a mic error stopped.
    if (!talking.current) ear.current?.start()
    if (!silentAt.current) silentAt.current = performance.now()
    if (ear.current) { setBanner(null); setDeaf(false) }
    setPaused(false)
    dbg('call resumed')
  }

  // Saved after every line and when the page hides. Saves run one after another, so an older one never lands last.
  const saving = useRef<Promise<unknown>>(Promise.resolve())
  const withVoice = async (now: Blob | null) => {
    if (!before.current || !now) return before.current ?? now
    const j = await joinAudio(before.current, now)
    dbg(`voice: ${before.current.size} B before the stop + ${now.size} B after → ${j ? `${j.size} B ${j.type}` : 'not joined'}`)
    // Cannot join: keep the voice before the stop; steps after it get no clip.
    if (!j) marks.current = marks.current.map(m => (m && m[0] >= offset.current ? null : m))
    return j ?? before.current
  }
  const saveDraft = () => {
    if (sample || finished.current || !s.current.steps.length) return
    saving.current = saving.current.then(async () => {
      const audio = await withVoice(rec.current?.soFar() ?? null)
      await saveCard({
        id: draftId(who), dish: who.dish, to: who.to, from: who.from, lang: who.lang, date: draft?.date ?? new Date().toISOString(),
        ingredients: s.current.ingredients, steps: s.current.steps, audio, sample: false, marks: marks.current, draft: true,
      })
    }).catch((e: Error) => dbg(`draft save failed: ${e.name} ${e.message}`))
  }

  useEffect(() => { const t = setInterval(() => { if (!held.current && !deafRef.current) setSecs(x => x + 1) }, 1000); return () => clearInterval(t) }, [])
  // Captions follow the speaker: the newest words stay in view, never below the fold.
  const captions = useRef<HTMLDivElement>(null)
  // The slip being asked about can sit under the sticky tray in a long call.
  useEffect(() => { document.querySelector('.call .chips .asking')?.scrollIntoView({ block: 'nearest' }) }, [session.pending])
  useEffect(() => { const c = captions.current; if (c) c.scrollTop = c.scrollHeight }, [session.steps.length, interim, talk.length])
  // A new slip lands in the last row, which a long call puts under the sticky tray.
  useEffect(() => { document.querySelector('.call .chips li:last-child')?.scrollIntoView({ block: 'nearest' }) }, [session.ingredients.length])
  // A picked step's tools can sit under the paper's bottom edge.
  const isEditing = editing !== null
  useEffect(() => { document.querySelector('.call .step-tools, .call .typed-step form')?.scrollIntoView({ block: 'nearest' }) }, [picked, isEditing])
  // Hands are busy while cooking: a phone that locks mid-call stops the mic.
  // The browser drops the wake lock when the page hides, so it is asked for again on return.
  // Leaving the page (another app, an incoming call) holds the call; she taps Continue when ready.
  useEffect(() => {
    let lock: WakeLockSentinel | null = null
    const want = () => navigator.wakeLock?.request('screen').then(w => { lock = w }).catch(() => {})
    void want()
    const seen = () => { if (document.hidden) { hold(); saveDraft() } else void want() }
    document.addEventListener('visibilitychange', seen)
    return () => { document.removeEventListener('visibilitychange', seen); void lock?.release() }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const finish = async () => {
    if (finished.current) return
    finished.current = true
    // End during the replay: stop the clip; the mic was never opened.
    skip.current = true
    clip.current?.stop()
    sampleVoice.current?.pause()
    ear.current?.stop()
    const c: Card = {
      // randomUUID is missing on plain http, such as a phone that opens the Docker app by LAN address.
      id: crypto.randomUUID?.() ?? `c${Date.now()}${Math.random().toString(36).slice(2)}`,
      dish: who.dish, to: who.to, from: who.from, lang: who.lang,
      date: new Date().toISOString(), ingredients: s.current.ingredients, steps: s.current.steps, audio: null, sample,
    }
    // Stored readings let a judge with no key read the steps in English. A demo ended early has other steps, so the check drops them.
    if (sample) c.method = Object.fromEntries(READINGS.flatMap(r => { const m = checkMethod(METHOD[who.lang][r], c, r); return m ? [[r, m]] : [] }))
    // Whatever fails here, the card still shows, with the "not saved" banner.
    let ok = true
    // Some phones' storage never answers at all; then the elder would wait on the call screen for ever.
    const stuck = sleep(15000).then(() => { throw new Error('storage did not answer in 15 s') })
    try {
      await Promise.race([stuck, (async () => {
        await saving.current
        // MP3 frames join end to end, so the clips concatenate into one playable file.
        c.audio = sample ? (sampleTake.current.ok && sampleTake.current.clips.length ? new Blob(sampleTake.current.clips, { type: 'audio/mpeg' }) : null)
          : await withVoice(rec.current ? await rec.current.stop() : null)
        if (c.audio) c.marks = marks.current
        await saveCard(c)
        // The draft goes only once the card is safe.
        if (!sample) await deleteCard(draftId(who)).catch(() => {})
      })()])
    } catch (e) { ok = false; dbg(`save failed: ${(e as Error)?.name} ${(e as Error)?.message}`) }
    onDone(c, ok)
  }

  const spoken = useRef(0)
  const speak = async (text: string) => {
    const me = ++spoken.current
    talking.current = true
    ear.current?.pause()
    await say(text, who.lang)
    // A newer reply cut this one off and is still talking. It reopens the mic when it ends.
    if (me !== spoken.current) return
    talking.current = false
    // A pause tapped while the app was talking must not be undone by the reply ending.
    if (!held.current) ear.current?.resume()
  }

  // End button, Back and a spoken "done" all ask the same question; Yes, or a spoken "yes", ends.
  const askEnd = () => {
    // Back or End while paused: the question needs the mic, and a hidden bubble would ask unseen.
    go()
    endAt.current = at()
    askedAt.current = performance.now()
    s.current = { ...s.current, ending: true }
    setSession(s.current)
    const q = endAsk(l)!
    // Shown, not spoken: the spoken line stays the recorded clip. Open slips can sit under the tray.
    const open = s.current.ingredients.filter(i => i.vague && !i.std)
    setQuestion(open.length ? { ...q, note: `${T.open[l](open.length)}: ${open.map(i => i.native).join(', ')}`, noteEn: T.open.en(open.length) } : q)
    // The line she is saying as she taps End is often the last step: send it, not drop it with the mic pause.
    // Sent after ending is set, so it lands as a late line, a step, and the question stays.
    void ear.current?.flush()
    void speak(q.say)
  }
  // The question is spoken with the mic paused, so it never becomes a step; a line said after it closes it and is kept.
  // Not while held, deaf, talking, or an amount question waits: the clock restarts instead.
  useEffect(() => {
    quietAt.current = performance.now()
    const t = setInterval(() => {
      const c = s.current
      if (sample || !ear.current || held.current || deafRef.current || talking.current || finished.current || c.ending || c.pending || !c.steps.length) quietAt.current = performance.now()
      else if (performance.now() - quietAt.current > QUIET_MS) askEnd()
      // A mic that is allowed but hears nothing (broken, covered, a far Bluetooth headset) gets a nudge, then a way out.
      if (sample || !silentAt.current || voiced.current || c.steps.length || finished.current || silentStage.current >= 2) return
      if (held.current || talking.current || deafRef.current) { silentAt.current = performance.now(); return }
      if (performance.now() - silentAt.current < SILENT_MS) return
      silentAt.current = performance.now()
      if (++silentStage.current === 1) {
        setQuestion({ say: PROMPTS[l].silent, show: "Can't hear you. Hold the phone close and talk." })
        void speak(PROMPTS[l].silent)
      } else {
        setQuestion(null)
        setDeaf(true)
        if (fromUrl && who.from) { setBanner(<Bi n={T.stuck[l](who.from)} e={T.stuck.en(who.from)} />); void speak(T.stuck[l](who.from)) }
        else setBanner("Can't hear you. Check the microphone, or type below.")
      }
    }, 1000)
    return () => clearInterval(t)
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    const stay = (e: Event) => {
      if (finished.current || sample || !s.current.steps.length) return
      e.preventDefault()
      if (!s.current.ending) askEnd()
    }
    addEventListener('leave-call', stay)
    return () => removeEventListener('leave-call', stay)
  })

  const take = async (text: string, m: [number, number] | null = null, typed = false) => {
    if (finished.current) return
    quietAt.current = performance.now()
    // "Konjam irunga" to a visitor holds the call; it is not a recipe line.
    if (!sample && holds(text)) { setInterim(''); hold(); return }
    const before = s.current.steps.length
    // Recognition lags: a line said just before End lands after the question. It is a step, and the question stays.
    // Sample marks run on the clips' clock, not the call's, so the check is for real calls only.
    const late = !sample && s.current.ending && !!m && m[0] + 0.8 < endAt.current
    const r = handle(late ? { ...s.current, ending: false } : s.current, text, typed)
    if (late) r.session = { ...r.session, ending: true }
    // Typing, she waits for the app anyway: the next open amount is asked now, not left for End. Voice keeps one question per line.
    const after = typed && !r.done && !r.session.ending && !r.session.pending ? askNext(r.session) : null
    if (after) { r.session = after.session; r.reply = { say: after.reply.say, show: r.reply ? `${r.reply.show}. ${after.reply.show}` : after.reply.show } }
    // A long line split into steps shares its clip by text length. ponytail: an estimate; a pause finder in the clip would be exact.
    const added = r.session.steps.slice(before)
    const total = added.reduce((n, t) => n + t.length, 0) || 1
    let from = 0
    for (const t of added) {
      marks.current.push(m && [m[0] + (m[1] - m[0]) * from / total, m[0] + (m[1] - m[0]) * (from + t.length) / total])
      from += t.length
    }
    if (r.session.steps.length < before) marks.current.length = r.session.steps.length
    // "illa, rendu" rewrote the last step in place: its voice runs on through the correction, as said.
    const lastMark = marks.current[before - 1]
    if (m && lastMark && r.session.steps.length === before && r.session.steps[before - 1] !== s.current.steps[before - 1]) marks.current[before - 1] = [lastMark[0], m[1]]
    dbg(`heard: "${text}" → reply: ${r.reply?.show ?? 'none'}${r.done ? ' (done)' : ''}`)
    s.current = r.session
    setSession(r.session)
    if (!r.done) saveDraft()
    setInterim('')
    if (late) return
    setQuestion(r.reply && !r.done ? r.reply : null)
    if (r.reply) await speak(r.reply.say)
    if (r.done) await finish()
  }

  // Runs once per call; the ref guard stops StrictMode's double effect from opening the mic twice.
  useEffect(() => {
    if (started.current) return
    started.current = true
    warm(who.lang)
    ;(async () => {
      if (sample) {
        setQuestion({ say: greeting(who), show: `Hello ${who.to}! ${who.from} is asking for your ${who.dish} recipe. Go ahead.` })
        await say(greeting(who), who.lang, intro(who))
        // After a tapped End the script waits, so its next line cannot answer for the user. Its own "done" it answers itself.
        const wait = async () => { while (s.current.ending && tapped.current && !finished.current && !gone.current) await sleep(200) }
        for (const [k, line] of HEARD[who.lang].entries()) {
          await wait()
          if (finished.current || gone.current) return
          // Her line plays while its caption types out. A blocked or missing clip leaves the caption alone, and the card gets no voice.
          const take_ = sampleTake.current
          const clip = await fetch(`${import.meta.env.BASE_URL}sample/${who.lang}-${k + 1}.mp3`, { signal: AbortSignal.timeout(8000) }).then(r => (r.ok ? r.blob() : null), () => null)
          let m: [number, number] | null = null
          const voice = new Promise<void>(done => {
            if (!clip) return done()
            const url = URL.createObjectURL(clip)
            // Freed once played: a demo run many times kept every line's audio in memory.
            const fin = () => { URL.revokeObjectURL(url); done() }
            const a = sampleVoice.current = new Audio(url)
            a.onloadedmetadata = () => { if (Number.isFinite(a.duration)) m = [take_.at, take_.at + a.duration] }
            // onpause too: End or Back cuts her line, and the script must not hang on it.
            a.onended = a.onerror = a.onpause = fin
            a.play().catch(fin)
          })
          const cut = () => gone.current || (s.current.ending && tapped.current)
          for (let i = 1; i <= line.length && !cut(); i += 3) { setInterim(line.slice(0, i)); await sleep(30) }
          await voice
          // Cut by End: Yes leaves the line off the card and the screen; No takes it whole.
          await wait()
          if (finished.current || gone.current) return
          setInterim('')
          setTalk(t => [...t, { app: false, n: line, e: SAMPLES[who.lang].en[k] }])
          if (clip && m) { take_.clips.push(clip); take_.at = m[1] } else take_.ok = false
          await sleep(500)
          await wait()
          if (finished.current || gone.current) return
          await take(line, m)
          await sleep(700)
        }
        return
      }
      // Resumed: the last 3 steps play back first, in her voice when the clip decodes, else read aloud.
      // It runs before the mic opens, so the replay is not recorded a second time.
      if (draft) {
        const bytes = before.current ? new Uint8Array(await before.current.arrayBuffer()) : null
        const ctx = new AudioContext()
        const buf = bytes ? await ctx.decodeAudioData(bytes.slice().buffer).catch(() => null) : null
        offset.current = (bytes && webmSeconds(bytes)) ?? buf?.duration ?? 0
        // Voice after the last saved chunk was lost with the crash: those steps keep their words, not a clip.
        marks.current = marks.current.map(m => (!m || m[0] >= offset.current ? null : [m[0], Math.min(m[1], offset.current)]))
        setReplaying(true)
        setQuestion({ say: T.replay[l], show: T.replay.en })
        await say(T.replay[l], who.lang)
        for (let k = Math.max(0, draft.steps.length - 3); k < draft.steps.length && !skip.current; k++) {
          const m = marks.current[k]
          dbg(`replay step ${k + 1}: ${buf && m ? `voice ${m[0].toFixed(1)}-${m[1].toFixed(1)} s` : 'read aloud'}`)
          if (buf && m) await new Promise<void>(done => {
            const n = ctx.createBufferSource()
            n.buffer = buf
            n.connect(ctx.destination)
            n.onended = () => done()
            clip.current = n
            n.start(0, m[0], m[1] - m[0])
          })
          else await say(draft.steps[k], who.lang)
        }
        clip.current = null
        void ctx.close()
        setReplaying(false)
        setQuestion(null)
        if (finished.current) return
      }
      // Left during the greeting: the unmount cleanup ran before the mic and listener existed.
      const quit = () => { ear.current?.stop(); void rec.current?.stop() }
      const hello = draft ? PROMPTS[who.lang].more : greeting(who)
      // A fresh call also says how to end; the mic is not open yet, so it cannot hear its own "done" word.
      // Shown as well as spoken: a silent phone, a loud kitchen or a hard-of-hearing elder still reads how to end.
      const sayHello = async () => {
        setQuestion({ say: hello, show: draft ? 'OK, go on.' : 'Hello! Tell your recipe.' })
        await say(hello, who.lang, draft ? '' : intro(who))
        if (draft || gone.current) return
        setQuestion({ say: PROMPTS[who.lang].finish, show: `When you finish, say "${who.lang === 'ta' ? 'mudinjidhu' : 'ho gaya'}".` })
        await say(PROMPTS[who.lang].finish, who.lang)
      }
      let micOff = false
      // Ask links hide the sample, so only point to it when the ring screen shows it.
      const micBanner = <Bi n={T.micOff[l]} e={fromUrl ? `${T.micOff.en}.` : `${T.micOff.en}, or go back and hear the sample.`} />
      const stuck = fromUrl && who.from ? T.stuck[who.lang](who.from) : null
      // Shown and spoken: an elder on a link has no way out they can type, so name who can help.
      const dead = (english: string) => {
        setDeaf(true)
        if (!stuck) return setBanner(english)
        setBanner(<Bi n={stuck} e={T.stuck.en(who.from)} />)
        void say(stuck, who.lang)
      }
      // Warn before the browser's own prompt, which may be in English. Skipped once allowed.
      const asking = await navigator.permissions?.query({ name: 'microphone' as PermissionName }).then(p => p.state === 'prompt', () => false)
      if (asking) { setBanner(<Bi n={T.allow[l]} e={T.allow.en} />); void say(T.allow[l], who.lang) }
      try { rec.current = await recorder(); setStream(rec.current.stream); t0.current = performance.now(); if (asking) setBanner(null) } catch (e) { dbg(`mic: ${(e as Error).name}`); micOff = true; setDeaf(true); setBanner(stuck ? <Bi n={stuck} e={T.stuck.en(who.from)} /> : micBanner) }
      // An incoming phone call takes the mic: mute or end the track. Hold rather than hear nothing.
      rec.current?.stream.getAudioTracks().forEach(t => { t.onmute = hold; t.onended = hold })
      await serverReady
      const eng = getEngine()
      setEngineNow(eng)
      const browserEar = () => listener(who.lang, {
        interim: t => { if (t) { heard(); unsilence() } setInterim(t) },
        final: t => { if (!held.current) void take(t, mark()) },
        // While held, a mic error is the phone call itself; Continue restarts listening.
        error: code => {
          dbg(`speech error: ${code}`)
          if (held.current) return
          if (stuck) { if (!micOff) dead(''); return }
          setDeaf(true)
          setBanner(code === 'not-allowed' ? micBanner : `This browser cannot hear ${LANG_NAME[who.lang]} (${code}). Type or dictate below. Wispr Flow works here.`)
        },
      })
      let fellBack = false
      if (eng !== 'browser' && rec.current) {
        // Cloud listening: one clip per turn, transcribed in order.
        ear.current = turns(rec.current.stream, {
          speaking: v => { if (v) { heard(); unsilence(); setInterim('…') } },
          clip: (clip, ms, voiceMs) => {
            const m = mark()
            dbg(`clip: ${(ms / 1000).toFixed(1)} s sent, ${(voiceMs / 1000).toFixed(1)} s voice, ${Math.round(clip.size / 1024)} KB`)
            // Sent at once and applied in the order spoken: a slow turn no longer holds back the next one's
            // request, so "done" said right after the last step is not two waits in a row.
            // A failed turn loses her words, so a blip is retried. Jitter keeps retries apart.
            // Two retries, 1 s then 3 s apart: turns now go out side by side, so a burst can meet a 429.
            const sent = fellBack ? null : (async () => {
              for (let k = 0; ; k++) {
                try { return await transcribe(eng, clip, who.lang, who.dish) } catch (e) {
                  if (k === 2 || !retryable(e)) throw e
                  dbg(`${eng} retry ${k + 1}/2: ${(e as Error).message}`)
                  await sleep(1000 * 3 ** k + Math.random() * 500)
                }
              }
            })()
            sent?.catch(() => {}) // handled in order below; this stops an "unhandled rejection" while it waits
            inflight.current = inflight.current.then(async () => {
              // Turns queued before the switch had no key to go to. The recording keeps them.
              if (fellBack || !sent) return
              setInterim('…')
              try {
                const t = await sent
                setBanner(null) // an earlier failure is over
                offlineSaid.current = false
                dbg(`${eng} heard: "${t}"`)
                if (t.trim()) await take(t, m)
              } catch (e) {
                dbg(`${eng} failed: ${(e as Error).message}`)
                // Our server's free credits or this network's share ran out, or its key was refused: carry on with browser listening.
                if (eng === 'sarvam' && viaServer() && e instanceof EngineError && ([401, 402, 403, 503].includes(e.status) || e.full)) {
                  fellBack = true
                  serverOff()
                  ear.current?.stop()
                  setEngineNow('browser')
                  ear.current = browserEar()
                  if (!ear.current) dead('This browser has no speech recognition. Type or dictate below. Wispr Flow works here.')
                  else if (!held.current) ear.current.start()
                  return
                }
                if (e instanceof EngineError) setBanner(e.message)
                else {
                  // The words of this turn are lost (only the voice is kept), so it asks for them again; never "keep talking, it's saved".
                  setBanner(<Bi n={PROMPTS[l].offline} e="No internet. Say that line again in a moment, or type it below." />)
                  if (!offlineSaid.current) { offlineSaid.current = true; void speak(PROMPTS[l].offline) }
                }
              } finally { setInterim('') }
            })
          },
        })
        await sayHello()
        if (gone.current) return quit()
        if (!held.current) { ear.current.start(); silentAt.current = performance.now() }
        return
      }
      ear.current = browserEar()
      if (!ear.current && !micOff) dead(`This browser has no speech recognition. Type or dictate below. Wispr Flow works here.`)
      // Never invite talk when nothing listens: say why instead.
      if (micOff) await say(stuck ?? T.micOff[who.lang], who.lang)
      else if (ear.current || !stuck) await sayHello()
      if (gone.current) return quit()
      if (!held.current && ear.current) { ear.current.start(); silentAt.current = performance.now() }
    })().catch(e => {
      // A throw above would leave "Listening…" on screen with nothing listening.
      dbg(`call start failed: ${(e as Error)?.name} ${(e as Error)?.message}`)
      if (!gone.current) setDeaf(true)
      if (!gone.current) setBanner(fromUrl && who.from ? <Bi n={T.stuck[l](who.from)} e={T.stuck.en(who.from)} /> : 'Listening could not start. Type below.')
    })
    return () => { ear.current?.stop(); if (!finished.current) void rec.current?.stop() }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Marks move with their steps. An edited step keeps its mark: cook mode plays the words as first said.
  const move = (from: number, to: number) => {
    const next = moveStep(s.current, from, to)
    if (next === s.current) return
    const [m] = marks.current.splice(from, 1)
    marks.current.splice(to, 0, m)
    s.current = next
    setSession(next)
    setPicked(to)
    // An open amount question stays; an old "Got it" would read as a reply to the move.
    if (!next.pending) setQuestion(null)
    saveDraft()
  }
  const saveEdit = (n: number, text: string) => {
    setEditing(null)
    const next = editStep(s.current, n, text)
    if (next === s.current) return
    const gone = next.steps.length < s.current.steps.length
    if (gone) { marks.current.splice(n, 1); setPicked(null) }
    // A food the edit added with a vague amount is asked, as for a new line.
    const a = next.pending || gone ? null : askNext(next, n)
    s.current = a?.session ?? next
    setSession(s.current)
    saveDraft()
    if (a) { setQuestion(a.reply); void speak(a.reply.say) }
  }
  const typedMode = !sample && deaf && (!fromUrl || typing)

  const mm = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`

  return (
    <section className="call">
      <header className="call-top">
        <span className={paused || deaf ? 'timer held' : interim ? 'timer hearing' : 'timer'}>{mm}<VoiceBars stream={stream} on={!paused && !deaf} /></span>
        <h1 className="who" lang={scriptLang(who.dish)}>{title(who.dish)}</h1>
        {sample && <span className="tag">Sample</span>}
      </header>
      {sample && <p className="hint sample-credit">{who.to}'s voice here is AI (Sarvam Bulbul). Pakwaani talks and listens with Gnani.</p>}
      {banner && <p className="banner" role="status">{banner}</p>}
      {!sample && deaf && fromUrl && !typing && <button className="big ghost" onClick={() => setTyping(true)}><Bi n={T.typeInstead[l]} e={T.typeInstead.en} /></button>}
      {/* The live region stays mounted, so a new question is announced; display: contents keeps it out of the layout. */}
      <div className="question-live" aria-live="polite">{question && !paused && !sample && <button className="question" aria-description="Tap to hear again" onClick={() => void speak(question.say)}><Bi n={question.say} e={question.show} />{question.note && <span className="note"><Bi n={question.note} e={question.noteEn ?? ''} /></span>}<svg className="replay" viewBox="0 0 24 24" aria-hidden><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg></button>}</div>
      {!sample && !paused && !session.ending && session.pending && session.pending !== '?' && askIn(session.pending) !== 'much' && (() => {
        const a = AMOUNTS[askIn(session.pending) as keyof typeof AMOUNTS]
        return <div className="amounts">{a.picks.map(n => (
          <button key={n} className="big ghost" onClick={() => void take(n === '½' ? 'half' : n, null, typedMode)}>{n}{a.unit[l] && <small className="en-line" lang={l}>{a.unit[l]}</small>}</button>
        ))}</div>
      })()}
      {paused
        ? <div className="paused" role="status"><p><Bi n={T.held[l]} e={T.held.en} /></p><button className="big green" onClick={() => { go(); if (question) void speak(question.say) }}><Bi n={T.resume[l]} e={T.resume.en} /></button></div>
        : replaying ? <button className="big green" onClick={skipReplay}><Bi n={T.resume[l]} e={T.resume.en} /></button>
        : null}
      <div className="captions" ref={captions} role="log" aria-live="polite" aria-label="What was heard" tabIndex={0}>
        {sample && talk.map((t, i) => <p key={i} className={t.app ? 'turn app' : 'turn'}>{t.app ? null : <b className="who-said">{who.to}</b>}<Bi n={t.n} e={t.e} /></p>)}
        {!sample && session.steps.map((t, i) => !typedMode ? <p key={i} lang={scriptLang(t)}>{t}</p> : (
          // Tap a step to pick it; one row of tools shows under the picked step only.
          <div key={i} className="typed-step">
            {picked === i && editing !== null
              ? <form className="step-edit" onSubmit={e => { e.preventDefault(); saveEdit(i, editing) }}>
                  {/* Wraps, so a long Tamil step is seen whole while it is fixed. */}
                  <textarea autoFocus rows={3} lang={scriptLang(editing) ?? l} value={editing} onChange={e => setEditing(e.target.value)} aria-label={`${T.edit.en}: step ${i + 1}`} />
                  <button type="submit" className="big green"><Bi n={T.ok[l]} e={T.ok.en} /></button>
                </form>
              : <button className="step-pick" aria-pressed={picked === i} lang={scriptLang(t)} onClick={() => { setEditing(null); setPicked(picked === i ? null : i) }}><b>{i + 1}</b>{t}</button>}
            {picked === i && editing === null && <div className="step-tools">
              <button className="big ghost" disabled={i === 0} onClick={() => move(i, i - 1)}><Bi n={`↑ ${T.up[l]}`} e={T.up.en} /></button>
              <button className="big ghost" disabled={i === session.steps.length - 1} onClick={() => move(i, i + 1)}><Bi n={`↓ ${T.down[l]}`} e={T.down.en} /></button>
              <button className="big ghost" onClick={() => setEditing(t)}><Bi n={`✎ ${T.edit[l]}`} e={T.edit.en} /></button>
            </div>}
          </div>
        ))}
        {/* Half-heard words change every few ms: announced, they would talk over her and the app's voice. */}
        {interim && <p className="interim" aria-hidden>{interim}</p>}
        {!session.steps.length && !talk.length && !interim && !banner && <p className="hint">{engine !== 'browser' || canRecognise ? <Bi n={T.listening[l]} e={engine !== 'browser' ? `Listening with ${ENGINE_NAME[engine]}` : T.listening.en} /> : 'Type below'}</p>}
      </div>
      {!sample && !typedMode && !paused && !session.ending && session.steps.length > 0 && !session.pending &&
        <button className="big ghost change" onClick={() => void take(T.change[l])}><Bi n={T.change[l]} e={T.change.en} /></button>}
      {/* A running count: the call is getting somewhere, even between questions. */}
      {session.ingredients.length > 0 && <p className="tally"><Bi n={T.tally[l](session.ingredients.length, session.steps.length)} e={T.tally.en(session.ingredients.length, session.steps.length)} /></p>}
      {session.ingredients.length > 0 && (
        <ul className="chips">
          {session.ingredients.map(i => { if (i.vague) wasVague.current.add(i.key); return <li key={i.key} className={i.key === session.pending ? 'vague asking' : i.vague ? 'vague' : i.std && wasVague.current.has(i.key) ? 'stamped' : ''} lang={l}>{i.native} <b>{i.std ?? (i.vague ? '?' : '')}</b></li> })}
        </ul>
      )}
      {/* On an ask link that cannot hear, the banner names who to call; Type instead opens the box for one who can type. */}
      {!sample && (!(deaf && fromUrl) || typing) && (
        <form className="type" onSubmit={e => { e.preventDefault(); const t = typed.trim(); setTyped(''); if (t) void take(t, null, true); else ear.current?.flush() }}>
          <input value={typed} onChange={e => setTyped(e.target.value)} autoFocus={typing} placeholder={typedMode ? T.stepN[l](session.steps.length + 1) : T.type[l]} aria-label={typedMode ? T.stepN.en(session.steps.length + 1) : T.type.en} />
          <button type="submit">{T.add[l]}</button>
        </form>
      )}
      <div className="call-actions">
      {/* End asks first; Yes and No take the place of Wait and End, so nothing moves under a finger. */}
      {session.ending ? <>
        <button className="big green" disabled={closing} onClick={() => {
          tapped.current = false
          // An amount still open is asked now, with its tap answers; else just "carry on".
          const a = askOpen({ ...s.current, ending: false })
          s.current = a?.session ?? { ...s.current, ending: false }
          setSession(s.current)
          setQuestion(a?.reply ?? null)
          void speak(a?.reply.say ?? PROMPTS[who.lang].more)
        }}><Bi n={T.noMore[l]} e={T.noMore.en} /></button>
        {/* .arrive fades Yes in over the same 1 s it ignores taps, so the wait is seen, not silent. */}
        <button className="big red arrive" aria-busy={closing} disabled={closing} onClick={async () => {
          if (closing || performance.now() - askedAt.current < 1000) return
          setClosing(true)
          // Wait for the last turn to be transcribed, but never more than 8 s.
          await Promise.race([Promise.resolve(ear.current?.flush()).then(() => inflight.current), sleep(8000)])
          void say(thanks(s.current).say, who.lang)
          void finish()
        }}>{closing ? <Bi n={T.saving[l]} e={T.saving.en} /> : <Bi n={T.yesEnd[l]} e={T.yesEnd.en} />}</button>
      </> : <>
        {!sample && !paused && !(deaf && fromUrl) && <button className="big ghost" onClick={hold}><Bi n={T.hold[l]} e={T.hold.en} /></button>}
        <button className="big red" onClick={() => {
          // A double tap on Wait lands here as Wait vanishes: the first second of a pause ignores End.
          if (paused && performance.now() - pausedAt.current < 1000) return
          // Nothing heard yet: an empty card helps no one. A dead mic says again who to call (the banner shows it), never "start talking".
          // A demo ended before its first line has no card to show: leave it, as Back does.
          if (sample && !s.current.steps.length) { history.back(); return }
          if (!sample && !s.current.steps.length) {
            if (!deaf) { setQuestion({ say: T.empty[l], show: T.empty.en }); void speak(T.empty[l]) }
            else if (fromUrl && who.from) void speak(T.stuck[l](who.from))
            return
          }
          // A demo's End stops her voice at once, so the question is not said over her line.
          if (sample) { sampleVoice.current?.pause(); setInterim('') }
          tapped.current = true; askEnd()
        }}><Bi n={T.end[l]} e={T.end.en} /></button>
      </>}
      </div>
    </section>
  )
}

// The link carries the whole card and the PNG shows it, so a share is one line. Copy wants the recipe itself.
async function shareText(c: Card, reading?: Reading, full = false) {
  const home = `${location.origin}${location.pathname}`
  // Older phones cannot pack the card into a link. The recipe still goes as text.
  const link = await encodeCard(c).then(
    code => `${home}#card=${code}`,
    e => { dbg(`card link left out: ${(e as Error).message}`); return '' },
  )
  if (link && !full) return `${title(c.dish)}: ${c.to}'s recipe${c.from ? ` for ${c.from}` : ''}. Tap to open it:\n${link}`
  return `${plainText(c, reading)}${link && `\n\nOpen it in your recipe box: ${link}`}\n\nAsk your own family: ${home}`
}

function plainText(c: Card, reading?: Reading) {
  const ing = c.ingredients.map(i => `• ${i.native} (${i.en}): ${i.std ?? 'amount not said'}${i.spoken && i.std && i.spoken !== i.std ? ` [said: ${i.spoken}]` : ''}`).join('\n')
  const said = c.steps.map((t, n) => `${n + 1}. ${t}${timeNote(t)}`).join('\n')
  const tidied = reading && c.method?.[reading]
  const steps = tidied ? `${tidied.map((s, n) => `${n + 1}. ${s.t}`).join('\n')}\n\nIn ${c.to}'s words\n${said}` : said
  const date = new Date(c.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  const notes = c.notes ? `\n\n${T.notesOf.en(c.from)}\n${c.notes}` : ''
  return `${title(c.dish)}: ${c.to}'s recipe, ${date}\n\nIngredients\n${ing}\n\nMethod\n${steps}${notes}\n\nSaved with Pakwaani`
}

const READING_KEY = 'pk.reading'
// One try per card and reading per visit, so a failing key never loops or burns credit.
const TIDY = new Map<string, 'busy' | 'failed'>()

function CardView({ card, saved, elder, linked, cookFor, setCookFor, onCook, onAgain, onTry, onChange }: { card: Card; saved: boolean; elder: boolean; linked: boolean; cookFor: number; setCookFor: (n: number) => void; onCook: () => void; onAgain: () => void; onTry: () => void; onChange: (c: Card) => void }) {
  // Made and revoked in one effect: a memoised URL stays revoked after StrictMode's re-run. Layout, so no frame shows "no voice".
  const [url, setUrl] = useState<string | null>(null)
  useLayoutEffect(() => {
    if (!card.audio) { setUrl(null); return }
    const u = URL.createObjectURL(card.audio)
    setUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [card.audio])
  const food = nutrition(card)
  const [note, setNote] = useState<string | null>(null)
  const [planned, setPlanned] = useState(() => getPlan().some(x => x.id === card.id))
  const [voiceNote, setVoiceNote] = useState<string | null>(null)
  const pick = useRef<HTMLInputElement>(null)
  // A card from a link has no audio. The asker adds the WhatsApp voice file, and the step marks
  // already in the card make cook mode play each step in the elder's voice.
  const attach = async (f: File) => {
    const ac = new AudioContext()
    const secs = await f.arrayBuffer().then(b => ac.decodeAudioData(b)).then(b => b.duration, () => null)
    void ac.close()
    // A wrong file would play the wrong words at every step.
    const last = Math.max(0, ...(card.marks ?? []).map(m => m?.[1] ?? 0))
    if (secs === null) return setVoiceNote('This file does not play here. Pick the voice message from WhatsApp.')
    if (secs + 2 < last) return setVoiceNote(`This recording is shorter than the recipe. Pick the voice message ${card.to} sent.`)
    const c = { ...card, audio: f }
    await saveCard(c).then(() => setVoiceNote(null), () => setVoiceNote('Added for now, but this phone would not keep it. Keep the WhatsApp voice message, and add it again next time.'))
    onChange(c)
  }
  // Tidied steps: one Sarvam call for the reading picked, once per card; the result travels in the link.
  // Every failure leaves `steps` on screen, the same card as with no key.
  const key = getKey('sarvam')
  // With no pick yet, the asker gets a saved Tanglish or Hinglish reading: they may not read the script. The elder keeps hers.
  const [reading, setReading] = useState<Reading>(() => (READINGS as string[]).includes(local.get(READING_KEY) ?? '') ? local.get(READING_KEY) as Reading : !elder && card.method?.roman ? 'roman' : 'native')
  const [, rerender] = useState(0)
  const tk = card.id + reading
  const latest = useRef(card)
  useEffect(() => { latest.current = card })
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])
  const shown = card.method?.[reading]
  const canPick = !!key || READINGS.some(r => card.method?.[r])
  const failed = !shown && TIDY.get(tk) === 'failed'
  const busy = !shown && !failed && !!key && card.steps.length > 0
  useEffect(() => {
    if (shown || !key || !card.steps.length || TIDY.has(tk)) return
    TIDY.set(tk, 'busy')
    void tidy(card, reading, key).then(steps => {
      // The answer can land after the reader left or opened another card. It still belongs to this card.
      const same = latest.current.id === card.id
      const here = alive.current && same
      if (!steps) { TIDY.set(tk, 'failed'); if (here) rerender(n => n + 1); return }
      const base = same ? latest.current : card
      const c = { ...base, method: { ...base.method, [reading]: steps } }
      saveCard(c).catch(e => dbg(`tidied steps not saved: ${(e as Error).message}`))
      if (here) onChange(c)
    })
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [card.id, reading, !!shown])

  // The asker fixes a misheard amount or a family name before sharing. Steps keep their count, so voice marks stay aligned.
  const [edit, setEdit] = useState<Card | null>(null)
  // One step back after Save: a removed row cannot be added again, and an edited step replaces what was said.
  const [undo, setUndo] = useState<Card | null>(null)
  const put = (c: Card, fail: string) => {
    READINGS.forEach(r => TIDY.delete(c.id + r))
    saveCard(c).then(() => setVoiceNote(null), () => setVoiceNote(fail))
    onChange(c)
  }
  const setIng = (n: number, p: Partial<Card['ingredients'][number]>) => edit && setEdit({ ...edit, ingredients: edit.ingredients.map((i, k) => (k === n ? { ...i, ...p } : i)) })
  // One entry open at a time: tapping a line edits only that line, the rest of the card stays as it reads.
  const [open, setOpen] = useState<{ k: 'ing' | 'step' | 'notes'; n: number } | null>(null)
  const saveEdit = (e = edit): Card => {
    setOpen(null)
    if (!e) return card
    const steps = e.steps.map((t, n) => t.trim() || card.steps[n])
    const ingredients = e.ingredients.map(i => ({ ...i, native: i.native.trim() || i.spoken || i.en.trim(), en: i.en.trim(), std: typedQty(i.std?.trim() ?? '') || null })).filter(i => i.native)
    const notes = e.notes?.trim() || undefined
    setEdit(null)
    if (JSON.stringify([steps, ingredients, notes ?? null]) === JSON.stringify([card.steps, card.ingredients, card.notes ?? null])) return card
    const c: Card = {
      ...e,
      // An added row left empty is dropped; one typed only in English shows that name.
      ingredients,
      steps,
      // Tidied readings were made from the old words. A notes-only edit keeps them: each one cost a Sarvam call.
      method: JSON.stringify([steps, ingredients]) === JSON.stringify([card.steps, card.ingredients]) ? card.method : undefined,
      notes,
    }
    setUndo(card)
    put(c, 'Changed for now, but this phone would not keep it. Share or copy the card now, so the changes are not lost.')
    return c
  }
  const go = (o: NonNullable<typeof open>, from?: Card) => { setEdit(from ?? (edit ? saveEdit() : card)); setOpen(o) }
  const cancel = () => { setEdit(null); setOpen(null) }
  const can = !elder && !busy
  const list = edit ?? card
  const isOpen = (k: 'ing' | 'step' | 'notes', n = 0) => !!edit && open?.k === k && open.n === n
  const doneRow = (
    <span className="ing-acts">
      <button type="button" className="pill on" onClick={() => saveEdit()}>Done</button>
      <button type="button" className="demo-alt" onClick={cancel}>Cancel</button>
    </span>
  )
  const spoken = (steps: string[]) => (
    <ol className="steps">{steps.map((t, n) => isOpen('step', n) && edit
      ? <li key={n} className="editing" onKeyDown={e => e.key === 'Escape' && cancel()}>
          <textarea autoFocus lang={card.lang} aria-label={`Step ${n + 1}`} rows={3} value={edit.steps[n]} onChange={e => setEdit({ ...edit, steps: edit.steps.map((s, k) => (k === n ? e.target.value : s)) })} />
          {doneRow}
        </li>
      : <li key={n}>{can ? <button type="button" className="tap-edit" onClick={() => go({ k: 'step', n })}>{t}</button> : t}<Times said={[t]} /></li>)}
    </ol>
  )

  // The elder's task ends only when the card reaches the asker, so say what to tap.
  useEffect(() => { if (elder && card.from) void say(T.send[card.lang](card.from), card.lang) }, [elder, card])
  // A finish line for the elder: the share sheet closing says nothing on its own.
  const [sent, setSent] = useState(false)

  // Built ahead of the tap: Safari refuses to open the share sheet after an await.
  const shareReady = useRef<string | null>(null)
  const pngReady = useRef<File | null>(null)
  const art = useRef<HTMLElement>(null)
  const voice = useRef<HTMLAudioElement>(null)
  const [voicePlaying, setVoicePlaying] = useState(false)
  // Read on each show: the card remounts after cook mode, so a Done there is counted here.
  const made = countOf(madeKey(card.id))
  const [told, setTold] = useState(() => countOf(toldKey(card.id)))
  // An ingredient's ▶ plays the line it was said in, cut from the decoded recording, as cook mode does: recorded webm often cannot seek.
  const line = useRef<{ blob: Blob; ac: AudioContext; buf: Promise<AudioBuffer | null>; src?: AudioBufferSourceNode } | null>(null)
  useEffect(() => () => { void line.current?.ac.close() }, [])
  const hushLine = () => { try { line.current?.src?.stop() } catch { /* already ended */ } }
  const hearLine = async (k: number) => {
    const m = card.marks?.[k]
    if (!m || !card.audio) return
    voice.current?.pause()
    hushLine()
    let cur = line.current
    if (!cur || cur.blob !== card.audio) {
      void cur?.ac.close()
      // Made on the tap, so iPhone lets it play.
      const ac = new AudioContext()
      cur = line.current = { blob: card.audio, ac, buf: card.audio.arrayBuffer().then(b => ac.decodeAudioData(b)).catch(e => { dbg(`decode: ${(e as Error).message}`); return null }) }
    }
    await cur.ac.resume()
    const buf = await cur.buf
    if (!buf || line.current !== cur) return
    const src = cur.ac.createBufferSource()
    src.buffer = buf
    src.connect(cur.ac.destination)
    cur.src = src
    src.start(0, m[0], m[1] - m[0])
  }
  useEffect(() => {
    let on = true
    shareReady.current = null
    pngReady.current = null
    void shareText(card, shown ? reading : undefined).then(t => { if (on) shareReady.current = t })
    void cardImage({
      id: card.id,
      cooks: made,
      name: `${card.dish}-${card.to}.png`,
      title: title(card.dish),
      byline: `${card.to}'s recipe${card.from ? ` for ${card.from}` : ''}`,
      ingredients: card.ingredients.map(i => ({ native: i.native, en: i.en, amt: i.std, said: saidOf(i) })),
      method: shown ? 'Method' : `Method, in ${card.to}'s words`,
      steps: shown ? shown.map(s => ({ t: s.t, times: stepTimes(s.from.map(f => card.steps[f]), s.t).map(x => x.label) })) : card.steps.map(t => ({ t, times: timesIn(t).map(x => x.label) })),
      stamp: art.current?.querySelector('.card-head svg') ?? null,
      notes: card.notes ? { title: T.notesOf.en(card.from), text: card.notes } : null,
      mark: `${import.meta.env.BASE_URL}favicon.svg`,
      home: `${location.host}${location.pathname}`.replace(/\/$/, ''),
    }).then(f => { if (on) pngReady.current = f })
    return () => { on = false }
  }, [card, reading, shown, made])

  const ext = card.audio?.type.includes('mp4') ? 'm4a' : card.audio?.type.includes('mpeg') ? 'mp3' : 'webm'
  const voiceName = `${title(card.dish)} - ${card.to}'s voice.${ext}`
  const share = async () => {
    const text = shareReady.current ?? await shareText(card, shown ? reading : undefined)
    const voice = card.audio ? new File([card.audio], voiceName, { type: card.audio.type }) : null
    // Not awaited: Safari drops the share sheet after an await. A tap before the image is drawn shares without it.
    const png = pngReady.current
    // Some share targets refuse image and audio together, so the image alone is the next try.
    const tries = [[png, voice], [png], [voice]].map(f => f.filter((x): x is File => !!x)).filter(f => f.length)
    // Both paths end the elder's task, so both show "Sent ✓": without it, the WhatsApp fallback left Send unchanged after every tap.
    const done = () => { setSent(true); if (elder && card.from) void say(T.sent[card.lang](card.from).replace(/\s✓/, ''), card.lang) }
    try {
      const files = tries.find(f => navigator.canShare?.({ files: f }))
      if (files) {
        await navigator.share({ files, text, title: title(card.dish) })
        return done()
      }
    } catch (e) { if ((e as Error).name === 'AbortError') return }
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank')
    done()
  }

  return (
    <section className={elder ? 'card-wrap elder' : 'card-wrap'}>
      {!saved && <p className="banner" role="status">This browser would not save the card (Private window?). Share or copy it now.</p>}
      <article className="card" ref={art}>
        {marks(card.id, made).map((m, i) => <span key={i} className={`mark m${m.sprite}`} aria-hidden="true" style={{ left: `${m.x}%`, top: `${m.y}%`, opacity: m.opacity, transform: `translate(-50%, -50%) rotate(${m.rot}deg)` }} />)}
        <header className="card-head">
          <div>
            <h1 className="card-title">{title(card.dish)}</h1>
            <p className="byline"><Bi n={T.recipeOf[card.lang](card.to)} e={`${T.recipeOf.en(card.to)}${card.from ? ` for ${card.from}` : ''}`} /><span>{LANG_NAME[card.lang]}</span></p>
            {made > 0 && <p className="made" aria-label={`Made ${made} ${made === 1 ? 'time' : 'times'}`}>{card.from ? `Made by ${card.from}` : 'Made it'} {'✓'.repeat(Math.min(made, 5))}{made > 5 ? ` +${made - 5}` : ''}</p>}
            {/* Closes the loop: the cook hears the dish was made. Once per cook, in the header, so the sticky cook tray stays one button. */}
            {made > told && !elder && <button type="button" className="tell" onClick={() => {
              setCount(toldKey(card.id), made); setTold(made)
              window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(`${card.to}, I made your ${title(card.dish)} today, from your recipe on Pakwaani. Thank you!`)}`, '_blank')
            }}>Tell {card.to} you made it, in your words →</button>}
          </div>
          <Stamp top={`${card.to}'s kitchen`} date={card.date} />
        </header>
        {url
          // The native player's play icon is small for an elder; the big button plays it, the player still seeks.
          ? <div className="voice">
              <button type="button" className="big play" onClick={() => { const a = voice.current; if (a) void (a.paused ? a.play().catch(() => {}) : a.pause()) }}>
                <span aria-hidden="true">{voicePlaying ? '❚❚' : '▶'}</span><span><Bi n={T.voice[card.lang](card.to)} e={`${T.voice.en(card.to)}${card.sample ? ' (a sample voice made by AI)' : ''}`} /></span>
              </button>
              <audio ref={voice} controls src={url} aria-label={`${card.to}'s voice`} onPlay={() => { hushLine(); setVoicePlaying(true) }} onPause={() => setVoicePlaying(false)} />
            </div>
          // A forwarded link may arrive without the voice message, so a linked card does not promise it.
          : <p className="voice-label">{card.sample ? (linked ? 'Sample: the voice does not travel in the link.' : 'Sample: no voice was recorded.') : linked && !elder ? `If ${card.to}'s voice came as an audio message with this link in WhatsApp, tap the button below and choose that audio file. Then each step plays in ${card.to}'s voice.` : `${card.to}'s voice comes as a separate WhatsApp audio message.${elder ? '' : ` Add it below to hear each step in ${card.to}'s voice.`}`}</p>}
        <h2><Bi n={T.ingredients[card.lang]} e={T.ingredients.en} /></h2>
        {/* Speech can mishear a word into another real word; the reader should know who to check with. */}
        {!elder && !card.sample && <p className="heard-note">Written down by the phone as {card.to} spoke. If a word looks odd, ask {card.to}.</p>}
        {!elder && list.ingredients.length > 0 && <>
          <div className="pills filters wrap" role="group" aria-label="Cooking for">{[1, 2, 4, 6].map(n => <button key={n} type="button" className={`pill${cookFor === n ? ' on' : ''}`} aria-pressed={cookFor === n} onClick={() => setCookFor(n)}>{n === 1 ? 'Just me' : `${n} people`}</button>)}</div>
          {food.kcal > 0 && <p className="tidy-note">≈ {food.kcal} kcal · {food.protein} g protein a serving{food.missed > 0 && `, ${food.missed} not counted`}. Taken as serving {SERVES}{cookFor !== SERVES && `; amounts changed for ${cookFor}, the steps still say ${card.to}'s`}.</p>}
        </>}
        {can && <p className="tidy-note">Tap a line to fix it.</p>}
        {list.ingredients.length === 0 && <p className="muted">No ingredients were recognised.</p>}
        <ul className="ing">
          {list.ingredients.map((i, n) => isOpen('ing', n) && edit
            ? <li key={i.key} className="editing" onKeyDown={e => e.key === 'Escape' && cancel()}>
                <input autoFocus lang={card.lang} aria-label={`Name in ${LANG_NAME[card.lang]}`} value={i.native} onChange={e => setIng(n, { native: e.target.value })} placeholder={`Name in ${LANG_NAME[card.lang]}`} />
                <input aria-label="Name in English" placeholder="Name in English" value={i.en} onChange={e => setIng(n, { en: e.target.value })} />
                <input aria-label={`Amount of ${i.en}`} placeholder="amount not said" value={i.std ?? ''} onChange={e => setIng(n, { std: e.target.value })} />
                {/* Cook mode shows each ingredient on its step; the first words name the step, not a bare number. */}
                <label className="in-step">In step
                  <select value={i.step} onChange={e => setIng(n, { step: Number(e.target.value) })}>
                    {i.step < 0 && <option value={-1}>Not in a step</option>}
                    {edit.steps.map((t, k) => <option key={k} value={k}>{k + 1} · {t.length > 28 ? `${t.slice(0, 28)}…` : t}</option>)}
                  </select>
                </label>
                <span className="ing-acts">
                  {/* "Thenga paal" heard as one food: a blank copy under it, in the same step, opened to name the second. */}
                  <button type="button" className="demo-alt" onClick={() => go({ k: 'ing', n: n + 1 }, { ...edit, ingredients: [...edit.ingredients.slice(0, n + 1), { ...i, key: `added-${Date.now()}`, native: '', en: '', spoken: '', std: null, vague: false, asked: true }, ...edit.ingredients.slice(n + 1)] })}>Split in two</button>
                  <button type="button" className="demo-alt" onClick={() => saveEdit({ ...edit, ingredients: edit.ingredients.filter((_, k) => k !== n) })}>Remove {i.en || i.native || 'this row'}</button>
                </span>
                {doneRow}
              </li>
            : <li key={i.key}>
                {can
                  ? <button type="button" className="name tap-edit" onClick={() => go({ k: 'ing', n })}><span className="native" lang={card.lang}>{i.native}</span><span className="en">{i.en}</span></button>
                  : <span className="name"><span className="native" lang={card.lang}>{i.native}</span><span className="en">{i.en}</span></span>}
                <span className="amt">{(i.std && scale(i.std, cookFor / SERVES)) ?? <span className="unsaid">amount not said</span>}{url && card.marks?.[i.step]
                  ? <button type="button" className="hear" aria-label={`Hear ${card.to} say: ${saidOf(i) ?? i.en}`} onClick={() => void hearLine(i.step)}><span aria-hidden="true">▶</span>{saidOf(i) && <em>“{saidOf(i)}”</em>}</button>
                  : saidOf(i) && <em>“{saidOf(i)}”</em>}</span>
              </li>)}
        </ul>
        {/* Starts on the last step; its "In step" picker moves it. */}
        {can && <button type="button" className="demo-alt add-line" onClick={() => { const base = edit ? saveEdit() : card; go({ k: 'ing', n: base.ingredients.length }, { ...base, ingredients: [...base.ingredients, { key: `added-${Date.now()}`, en: '', native: '', spoken: '', std: null, vague: false, asked: true, step: base.steps.length - 1 }] }) }}>+ Add an ingredient</button>}
        <h2>{shown ? <Bi n={T.method[card.lang]} e={T.method.en} /> : <Bi n={T.methodSaid[card.lang](card.to)} e={T.methodSaid.en(card.to)} />}</h2>
        {/* Unlabelled pills read as filters or tags; the label says what they do. */}
        {canPick && card.steps.length > 0 && <>
          <p className="tidy-note" id="read-in">Read the steps in:</p>
          {/* The script pill always works: with no tidied version it shows the spoken steps, which are in that script. */}
          <div className="pills" role="radiogroup" aria-labelledby="read-in">
            {READINGS.map(r => (
              <button key={r} role="radio" aria-checked={reading === r} disabled={r !== 'native' && !key && !card.method?.[r]} className={reading === r ? 'pill on' : 'pill'}
                onClick={() => { setReading(r); local.set(READING_KEY, r) }}>{READING_NAME[r][card.lang]}</button>
            ))}
          </div>
        </>}
        {canPick && !key && card.steps.length > 0 && READINGS.some(r => r !== 'native' && !card.method?.[r]) && <p className="tidy-note">Greyed options need a key: on the home screen, tap “Voice to text” and add one.</p>}
        {busy && <p className="tidy-note" role="status">Tidying the steps…</p>}
        {failed && <p className="tidy-note" role="status">Could not tidy the steps, so here are {card.to}'s own words.</p>}
        {shown ? <>
          <ol className="steps" lang={reading === 'native' ? card.lang : 'en'}>{shown.map((s, i) => <li key={i}>{s.t}<Times said={s.from.map(f => card.steps[f])} step={s.t} /></li>)}</ol>
          <p className="tidy-note">Tidied by Sarvam AI from {card.to}'s words. Amounts are in the list above.</p>
          <details className="said">
            <summary>In {card.to}'s words</summary>
            {spoken(list.steps)}
          </details>
        </> : spoken(list.steps)}
        {(card.notes || isOpen('notes')) && <h2 id="notes-h"><Bi n={T.notesOf[card.lang](card.from)} e={T.notesOf.en(card.from)} /></h2>}
        {isOpen('notes') && edit
          ? <div className="editing" onKeyDown={e => e.key === 'Escape' && cancel()}>
              <textarea autoFocus id="notes-edit" aria-labelledby="notes-h" className="notes-edit" rows={3} maxLength={2000} lang={scriptLang(edit.notes ?? '')} placeholder="How you make it now. Example: I use 2 chillies, not 3." value={edit.notes ?? ''} onChange={e => setEdit({ ...edit, notes: e.target.value })} />
              {doneRow}
            </div>
          : card.notes
            ? (can ? <button type="button" className="notes tap-edit" lang={scriptLang(card.notes)} onClick={() => go({ k: 'notes', n: 0 })}>{card.notes}</button> : <p className="notes" lang={scriptLang(card.notes)}>{card.notes}</p>)
            : can && <button type="button" className="demo-alt add-line" onClick={() => go({ k: 'notes', n: 0 })}>+ Write how you make it</button>}
      </article>
      {!edit && !elder && card.steps.length > 0 && <div className="cook-tray">
        {/* A linked card has step marks but no audio: without the file, cook mode reads in the phone's robot voice. */}
        {!url && !card.sample && card.marks?.some(Boolean) && <p className="hint">Cooking now reads the steps in the phone's voice. <button className="demo-alt" onClick={() => pick.current?.click()}>Add {card.to}'s voice first</button></p>}
        <button className="big saffron" onClick={onCook}><Bi n={T.cook[card.lang]} e={T.cook.en} /></button></div>}
      <div className="actions">
        {voiceNote && <p className="banner" role="alert">{voiceNote}</p>}
        {undo?.id === card.id && <p className="lede" role="status">Changes saved. <button className="demo-alt" onClick={() => { put(undo, 'Undone for now, but this phone would not keep it. Share or copy the card now, so it is not lost.'); setUndo(null) }}>Undo</button></p>}
        {!elder && !url && !card.sample && <>
          <button className="big ghost" onClick={() => pick.current?.click()}>Add {card.to}'s voice from WhatsApp</button>
          <input ref={pick} type="file" accept="audio/*" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void attach(f) }} />
        </>}
        {/* One fill per view: the asker's job here is to cook; the elder's is to send. */}
        <button className={elder || !card.steps.length ? 'big green' : 'big ghost'} onClick={share}>{elder && card.from
          // A send arrow: recognised without reading, like the phone icon on Answer.
          ? <span className="with-icon"><svg viewBox="0 0 24 24" width="28" height="28" aria-hidden><path fill="currentColor" d="M3 20.5 21 12 3 3.5 3 10l12 2-12 2z" /></svg><span>{sent ? <Bi n={T.sent[card.lang](card.from)} e={T.sent.en(card.from)} /> : <Bi n={T.send[card.lang](card.from)} e={T.send.en(card.from)} />}</span></span>
          : 'Share on WhatsApp'}</button>
        {/* Side by side: stacked full width, the asker's buttons read as one wall. */}
        {!elder && <div className="pair">
          <button className="big ghost" onClick={() => shareText(card, shown ? reading : undefined, true).then(t => navigator.clipboard.writeText(t)).then(() => setNote('Copied'), () => setNote('Copy failed. Use Share.'))}>{note ?? 'Copy text'}</button>
          {card.ingredients.length > 0 && <button className="big ghost" onClick={() => {
            const p = getPlan().filter(x => x.id !== card.id)
            setPlan(planned ? p : [...p, { id: card.id, serves: cookFor }]); setPlanned(!planned)
          }}>{planned ? <Bi n="On shopping list ✓" e="tap to remove" /> : <Bi n="Shopping list" e={`add, for ${cookFor}`} />}</button>}
        </div>}
        {/* The browser can clear this phone's copy; a file in Downloads or Files outlives it. */}
        {!elder && url && !card.sample && <a className="big ghost" href={url} download={voiceName}>Save {card.to}'s voice as a file</a>}
        {/* After a demo, the next step is the visitor's own voice, not "another" recording they never made. */}
        {!elder && (card.sample
          ? <button className="big ghost" onClick={onTry}>Now try it in your own voice</button>
          // A card from a link was recorded elsewhere, often forwarded to someone new: the next step is their own ask, and the label says what the app does.
          : <button className="big ghost" onClick={onAgain}>{linked ? 'Ask your family for a recipe' : 'Record another'}</button>)}
        {/* Opening the link saved it; without this line the asker keeps the WhatsApp message as the only copy. */}
        {linked && saved && !elder && <p className="lede" role="status">Saved on this phone. Find it again on the home screen, under Your recipe box.</p>}
        {/* A hard delete with no undo, so it asks first. */}
        {!elder && saved && <button className="demo-alt" onClick={() => {
          if (confirm(`Remove ${title(card.dish)} and its voice recording from this phone? This cannot be undone.`)) deleteCard(card.id).then(onAgain, () => alert('Could not remove it. Try again.'))
        }}>Remove from this device</button>}
      </div>
    </section>
  )
}

// One step at a time. Plays that step in the elder's own voice when the card has the
// recording and marks (the phone that recorded it); otherwise reads the step aloud.
// Cook mode reopens at the step the reader left, so a 3-hour bake does not send them back to step 1.
// 12 hours covers soaking overnight; after that, or on the last step, it is a new cook.
const cookKey = (id: string) => `vv.cook.${id}`
// The shopping plan lives on this phone only, like the cards: dish ids with servings, struck items, typed extras.
const PLAN = { picks: 'pk.plan', off: 'pk.plan.off', extra: 'pk.plan.extra' } as const
const readJson = <T,>(k: string, empty: T): T => { try { return JSON.parse(local.get(k) ?? '') as T } catch { return empty } }
const getPlan = () => readJson<Pick[]>(PLAN.picks, [])
const setPlan = (p: Pick[]) => local.set(PLAN.picks, JSON.stringify(p))
// Each Done in cook mode is one "made it": the asker's tally, the card's wear, and a thank-you not yet sent.
const madeKey = (id: string) => `pk.made.${id}`
// The "Plain card" toggle shows only once some card on this phone has been cooked.
const anyMade = () => { try { return Object.keys(localStorage).some(k => k.startsWith('pk.made.') && Number(localStorage.getItem(k)) > 0) } catch { return false } }
const toldKey = (id: string) => `pk.told.${id}`
const countOf = (k: string) => Number(local.get(k)) || 0
const setCount = (k: string, n: number) => { local.set(k, String(n)) }
const cookStart = (id: string, n: number) => {
  const [k, at] = (local.get(cookKey(id)) ?? '').split(':').map(Number)
  return Number.isInteger(k) && k > 0 && k < n - 1 && Date.now() - at < 12 * 3600_000 ? k : 0
}

function Cook({ card, cookFor, onExit }: { card: Card; cookFor: number; onExit: (done?: boolean) => void }) {
  const l = card.lang
  const n = card.steps.length
  const [from] = useState(() => cookStart(card.id, n))
  const [i, setI] = useState(from)
  const [playing, setPlaying] = useState<'voice' | 'read' | null>(null)
  // The error code that ended listening ('' while it works): the hints must stop offering voice commands.
  const [deaf, setDeaf] = useState('')
  const iRef = useRef(i)
  const run = useRef(0)
  const ear = useRef<Ear | null>(null)
  const ctx = useRef<AudioContext | null>(null)
  const node = useRef<AudioBufferSourceNode | null>(null)
  const voice = useRef<Promise<AudioBuffer | null>>(Promise.resolve(null))

  const stop = () => { try { node.current?.stop() } catch { /* already stopped */ } node.current = null; hush() }

  const playingRef = useRef<'voice' | 'read' | null>(null)
  // Where a stopped clip was cut, in seconds into the step, so "chalo" carries on instead of looping the step.
  const [stoppedAt, setStoppedAt] = useState<number | null>(null)
  const stoppedRef = useRef<number | null>(null)
  const clipFrom = useRef({ ctxAt: 0, offset: 0 })
  const setStopped = (v: number | null) => { stoppedRef.current = v; setStoppedAt(v) }
  const clipPos = () => { const c = ctx.current; return playingRef.current === 'voice' && c ? clipFrom.current.offset + c.currentTime - clipFrom.current.ctxAt : 0 }
  // A voice stop undone within 4 s was her echo that the step text missed. Where it fired is kept per
  // step, so "repeat" does not stop at the same word every time.
  const echoAt = useRef(new Map<number, number[]>())
  const lastVoiceStop = useRef<{ k: number; pos: number; t: number } | null>(null)
  const pause = (byVoice = false) => {
    const at = clipPos()
    if (byVoice && playingRef.current === 'voice') lastVoiceStop.current = { k: iRef.current, pos: at, t: performance.now() }
    run.current++; stop(); playingRef.current = null; setPlaying(null); setStopped(at)
  }

  const heardStops = useRef(0)
  // The mic stays on during a clip so "ruko" can cut in; other commands wait, because her clip can say "aduthu".
  const play = async (k: number, offset = 0) => {
    const me = ++run.current
    stop()
    setStopped(null)
    heardStops.current = 0
    const s = lastVoiceStop.current
    if (s && s.k === k && performance.now() - s.t < 4000) echoAt.current.set(k, [...(echoAt.current.get(k) ?? []), s.pos])
    lastVoiceStop.current = null
    const buf = await voice.current
    // A Pause or a newer step during the decode must not start this clip under it.
    if (me !== run.current) return
    const m = card.marks?.[k]
    if (buf && m && ctx.current) {
      playingRef.current = 'voice'
      setPlaying('voice')
      await ctx.current.resume()
      if (me !== run.current) return
      const src = ctx.current.createBufferSource()
      src.buffer = buf
      src.connect(ctx.current.destination)
      node.current = src
      const from = Math.min(offset, m[1] - m[0])
      clipFrom.current = { ctxAt: ctx.current.currentTime, offset: from }
      await new Promise<void>(res => { src.onended = () => res(); src.start(0, m[0] + from, m[1] - m[0] - from) })
    } else {
      // ponytail: reading aloud restarts the step on "chalo"; speechSynthesis.pause() is unreliable on Android.
      playingRef.current = 'read'
      setPlaying('read')
      await say(card.steps[k], l)
    }
    if (me !== run.current) return // a newer tap took over
    playingRef.current = null
    setPlaying(null)
  }
  const carryOn = () => { if (stoppedRef.current !== null) void play(iRef.current, stoppedRef.current) }

  const finish = () => { setCount(madeKey(card.id), countOf(madeKey(card.id)) + 1); onExit(true) }

  // Words are arriving, then the command that was heard: with a cooker on, the reader must see it landed.
  const [hearing, setHearing] = useState(false)
  const [heard, setHeard] = useState('')
  const hearT = useRef(0), heardT = useRef(0)
  const flash = (w: string) => { setHeard(w); clearTimeout(heardT.current); heardT.current = window.setTimeout(() => setHeard(''), 1500) }
  // "uppu evvalavu?": the card answers on screen and aloud, so the reader never scrolls back with wet hands.
  const [answer, setAnswer] = useState<{ x: Card['ingredients'][number]; amount: string | null } | null>(null)
  const answerT = useRef(0)
  const keys = card.ingredients.map(x => x.key)
  const tell = (key: string) => {
    const x = card.ingredients.find(y => y.key === key)!
    const amount = x.std ? scale(x.std, cookFor / SERVES) : null
    setAnswer({ x, amount })
    clearTimeout(answerT.current)
    answerT.current = window.setTimeout(() => setAnswer(null), 8000)
    void say('', l, `${x.en || x.native}, ${amount ?? 'amount not said'}`)
  }

  const go = (k: number) => {
    const c = Math.max(0, Math.min(n - 1, k))
    iRef.current = c
    setI(c)
    local.set(cookKey(card.id), `${c}:${Date.now()}`)
    void play(c)
  }

  useEffect(() => {
    if (card.audio && card.marks?.some(Boolean)) {
      const ac = new AudioContext()
      ctx.current = ac
      // Decoding the whole clip sidesteps MediaRecorder webm files that cannot seek.
      voice.current = card.audio.arrayBuffer().then(b => ac.decodeAudioData(b)).catch(e => { dbg(`decode: ${(e as Error).message}`); return null })
    }
    ear.current = listener(l, {
      interim: () => { setHearing(true); clearTimeout(hearT.current); hearT.current = window.setTimeout(() => setHearing(false), 1500) },
      final: t => {
        setHearing(false)
        const c = command(t)
        const step = card.steps[iRef.current]
        // On the last step, "done" (or "next", as its button reads Done) ends the cook, unless her clip says it too.
        if (iRef.current === n - 1 && (finished(t) || c === 'next') && !(playingRef.current && (mentions(step, 'done') || mentions(step, 'next')))) {
          finish()
          return
        }
        // While her clip plays, a question her own step holds is its echo.
        const asked = c ? null : amountAsked(t, l, keys)
        if (asked && !(playingRef.current && amountAsked(step, l, keys))) { if (playingRef.current) pause(); tell(asked); return }
        if (playingRef.current) {
          // Next, back and repeat act mid-step too, unless this step's own words hold that command and could be its echo.
          if ((c === 'next' || c === 'back' || c === 'repeat') && !mentions(step, c)) {
            flash(T[c][l])
            go(c === 'next' ? iRef.current + 1 : c === 'back' ? iRef.current - 1 : iRef.current)
            return
          }
          // Her clip can say "ruko" itself ("ruko, brown hone do"), and the mic hears it. Stop once this clip
          // has heard more stop words than her own words for the step hold.
          const pos = clipPos()
          if (echoAt.current.get(iRef.current)?.some(p => Math.abs(p - pos) < 2)) return
          heardStops.current += pauses(t)
          if (heardStops.current > pauses(step)) { flash(T.pause[l]); pause(true) }
          return
        }
        if (c === 'resume') { if (stoppedRef.current !== null) flash(T.resume[l]); carryOn() }
        else if (c && c !== 'pause') { flash(T[c][l]); go(c === 'next' ? iRef.current + 1 : c === 'back' ? iRef.current - 1 : iRef.current) }
      },
      error: code => { dbg(`cook speech: ${code}`); setDeaf(code) },
    }, { repeats: true })
    ear.current?.start()
    let lock: WakeLockSentinel | null = null
    const want = () => navigator.wakeLock?.request('screen').then(w => { lock = w }).catch(() => {})
    void want()
    // The browser drops the screen lock when the page hides (a visit to the timer app): ask again on return,
    // and give listening that an error stopped one more try.
    const seen = () => { if (!document.hidden) { void want(); setDeaf(''); ear.current?.start() } }
    document.addEventListener('visibilitychange', seen)
    void play(iRef.current)
    const ac = ctx.current
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    return () => { clearTimeout(answerT.current); document.removeEventListener('visibilitychange', seen); run.current++; ear.current?.stop(); stop(); void ac?.close(); void lock?.release(); clearTimeout(hearT.current); clearTimeout(heardT.current) }
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const here = card.ingredients.filter(x => x.step === i)
  const wake = 'wakeLock' in navigator
  const eg = card.ingredients.find(x => x.std)
  const hears = canRecognise && !deaf
  // Tanglish or English from the card's picker, for a reader who speaks the language but cannot read its script.
  // A tidied step can cover several spoken steps, so the same line can show on two steps in a row.
  const picked = (local.get(READING_KEY) as Reading | null) ?? (card.method?.roman ? 'roman' : null)
  const tidied = picked && picked !== 'native' ? card.method?.[picked]?.filter(s => s.from.includes(i)).map(s => s.t).join(' ') : ''
  // The English line names the word this card's language listens for.
  const en = (t: { en: string; enHi?: string }) => (l === 'hi' && t.enHi) || t.en
  // A step too long for its paper drops one size; one still too long scrolls under a fade.
  const stepRef = useRef<HTMLParagraphElement>(null)
  useLayoutEffect(() => {
    const e = stepRef.current
    if (!e) return
    e.classList.remove('fit', 'more')
    if (e.scrollHeight > e.clientHeight) e.classList.add('fit')
    if (e.scrollHeight > e.clientHeight) e.classList.add('more')
  }, [i, tidied, answer])
  // Cook is the asker's screen: English leads, her word under it (elder screens lead with hers).
  const tip = playing ? <EnFirst n={`${playing === 'voice' ? T.voiceOf[l](card.to) : T.reading[l]}${hears ? ` · ${T.sayStop[l]}` : ''}`}
      e={`${playing === 'voice' ? T.voiceOf.en(card.to) : T.reading.en}${hears ? `. ${en(T.sayStop)}` : ''}`} />
    : stoppedAt !== null ? <EnFirst n={`${T.stopped[l]} ${hears ? T.sayGo[l] : T.tapGo[l]}`} e={`${T.stopped.en} ${hears ? en(T.sayGo) : T.tapGo.en}`} />
    : hears ? (i === n - 1 ? <EnFirst n={T.sayDone[l]} e={en(T.sayDone)} /> : <EnFirst n={T.sayNav[l]} e={T.sayNav.en} />)
    : deaf ? (deaf === 'service-not-allowed' ? <EnFirst n={T.blockedNote[l]} e={T.blockedNote.en} /> : <EnFirst n={T.deafNote[l]} e={T.deafNote.en} />) : null
  return (
    <section className="cook">
      <header className="call-top">
        <h1 className="who"><span lang={scriptLang(card.dish)}>{title(card.dish)}</span> · {i + 1} / {n}</h1>
        <span className="heard" role="status" lang={l}>{heard && `${heard} ✓`}</span>
        <button className="cook-close" onClick={() => onExit()}>Close</button>
      </header>
      {/* Where you are in the recipe at a glance; the title says it in words. */}
      <ol className="step-strip" aria-hidden>{card.steps.map((_, k) => <li key={k} className={k < i ? 'done' : k === i ? 'now' : ''} />)}</ol>
      {answer
        ? <p className="cook-answer" role="status"><span lang={l}>{answer.x.native}</span>{answer.x.en && answer.x.en !== answer.x.native && <span className="en"> {answer.x.en}</span>} <b>{answer.amount ?? 'amount not said'}</b></p>
        // Until the reader moves: what they can do without touching the phone.
        : i === from && (wake || (hears && eg)) && <p className="hint cook-note"><EnFirst
            n={`${wake ? T.wakeOn[l] : ''}${hears && eg ? ` ${T.askHow[l](eg.native)}` : ''}`.trim()}
            e={`${wake ? T.wakeOn.en : ''}${hears && eg ? ` ${T.askHow.en(eg.en || eg.native)}` : ''}`.trim()} /></p>}
      {/* A reopened cook starts mid-recipe; say so, and offer step 1, until the reader moves. */}
      {from > 0 && i === from && <div className="resumed">
        <p className="hint"><EnFirst n={T.resumed[l](from + 1)} e={T.resumed.en(from + 1)} /></p>
        <button className="demo-alt" onClick={() => go(0)}><EnFirst n={T.restart[l]} e={T.restart.en} /></button>
      </div>}
      {/* English under her word, as on the card: the reader may not read the script. An unsaid amount says so. */}
      {here.length > 0 && <ul className="chips">{here.map(x => <li key={x.key}><span lang={l}>{x.native}</span>
        {x.en && x.en !== x.native && <span className="en"> {x.en}</span>} {x.std ? <b>{scale(x.std, cookFor / SERVES)}</b> : <span className="unsaid">amount not said</span>}</li>)}</ul>}
      {/* A notebook page: the step number left of the red margin, as on the card. The reading they picked leads; her words sit under it. */}
      <p className="cook-step" ref={stepRef} lang={tidied ? (picked === 'en' ? 'en' : `${l}-Latn`) : l} tabIndex={0} role="region" aria-label={`Step ${i + 1} of ${n}`}>
        <span className="step-n" aria-hidden>{i + 1}</span>
        {tidied ? <>{tidied}<small className="en-line" lang={l}>{card.steps[i]}</small></> : card.steps[i]}<Times said={[card.steps[i]]} /></p>
      <div className="cook-nav">
      {(canRecognise || tip) && <p className="hint">
        {/* No mic stream here: browser speech holds the mic, so the bars move while its words arrive, as in a keyless call. */}
        {canRecognise && <span className={deaf ? 'listen held' : hearing ? 'listen hearing' : 'listen'}><VoiceBars stream={null} on={!deaf} /></span>}
        <span>{tip}</span></p>}
        <button className="big ghost" disabled={i === 0} onClick={() => go(i - 1)}><EnFirst n={T.back[l]} e={T.back.en} /></button>
        {playing
          ? <button className="big ghost" onClick={() => pause()}><EnFirst n={T.pause[l]} e={T.pause.en} /></button>
          : stoppedAt !== null
            ? <button className="big ghost" onClick={carryOn}><EnFirst n={T.resume[l]} e={T.resume.en} /></button>
            : <button className="big ghost" onClick={() => go(i)}><EnFirst n={T.repeat[l]} e={T.repeat.en} /></button>}
        {/* A faded Next on the last step says nothing; Done says the recipe is over and closes. */}
        {i === n - 1
          ? <button className="big green" onClick={finish}><EnFirst n={T.done[l]} e={T.done.en} /></button>
          : <button className="big green" onClick={() => go(i + 1)}><EnFirst n={T.next[l]} e={T.next.en} /></button>}
      </div>
    </section>
  )
}
