# VaaniVirasat: PRD

Rules and deadlines: see [HACKATHON.md](HACKATHON.md). Theme: Everyday access for all.

## Problem

Home recipes live only in an elder's voice. They were never written down.
- The elder cannot type them: no keyboard skill, or no keyboard in their language.
- The young person who moved away for study or work cannot cook them. They miss ghar ka khana and fall back on delivery or the same few dishes.
- Each year, recipes die with the people who cooked them.

Deck claims need a cited source. Do not claim health effects.

## Users

- **Asker:** a young person away from home. Starts the request. Receives the card.
- **Speaker:** a parent or grandparent. Speaks Tamil or Hindi, mixed with English. Only taps one button.

## Core flow

1. Asker opens the app, enters their name and a dish, taps "Ask on WhatsApp". The app sends a link: `?from=Priya&dish=rasam&lang=ta`.
2. Speaker opens the link and sees an incoming-call screen: "Priya is asking for your rasam recipe". One big Answer button.
3. The app greets the speaker, then listens. Live captions show at 24px.
4. Vague amount ("konjam", "thoda", "oru pidi", "andaza", "pinch") → the app asks one follow-up: "Roughly how many spoons of jaggery?" The answer replaces the vague amount.
5. "Change that" / "maathu" / "badlo" drops the last line and asks again.
6. "Done" / "mudinjidhu" / "bas ho gaya" or the End button → the app builds the card.
7. Card: title, ingredients (spoken words beside the standard amount), steps, and the speaker's real voice clip.
8. Share: card PNG plus audio through the Web Share API (Android). Desktop fallback: a `wa.me` text link.

No link params → the app opens on the Ask screen. A "Record a recipe" button skips straight to step 2.

## Engines

- **No key (default):** browser speech recognition (`ta-IN`, `hi-IN`), `MediaRecorder`, and a rule-based parser. The word list has Tamil script, Devanagari and romanised forms, because speech recognition returns native script.
- **Type-or-dictate box:** always on screen. Wispr Flow, or any keyboard, types into it. This is the path when browser speech fails.
- **Sarvam AI key (optional):** Saaras v4 `codemix`. The app cuts turns by mic volume and sends one clip per turn. ₹100 free credit at signup; ₹0.49 per minute after.
- **Wispr Flow API key (bonus):** same path, 16 kHz WAV. Needs approved access from Wispr; untested.
- Keys live in `localStorage`, set in the Settings drawer. Both APIs allow browser calls (CORS checked), so there is no server.
- No key → steps stay as the cleaned spoken text. The app does not pretend to translate.
- Not chosen: Bhashini (approval with no fixed turnaround), AI4Bharat IndicConformer (self-hosted, too heavy for now), Gemini (keeps the stack Indian).
- Later: Sarvam Bulbul v3 voices to replace the browser voices.

Device test, Safari 27 on macOS: `ta-IN` recognition fails (`service-not-allowed`). `hi-IN` works, but "thoda jeera, do aloo" came back as "थोड़ा जरा अल्लू 2 में एंड बिट". Recording and recognition run together. Voices: `ta-IN` Vani, `hi-IN` Lekha. File share: supported.

## Judge support

- A "Try sample" pill plays a scripted Tamil or Hindi session. It is labelled as a sample.
- No mic, denied permission or unsupported browser → a banner, and the sample still works.
- `docker compose up` and `npm install && npm run dev` both start the app with no `.env`.

## Storage

Cards and audio go in IndexedDB on the device. No server and no account.

## Out of scope

Story mode (deck "next" slide). Languages other than Tamil and Hindi. Server sync.

## Look

Card design comes from Postmarked Kitchen: `WritingFace`, `ProvenanceStamp`, `WearLayer`, `exportCard`. Add Noto Serif Tamil and Noto Serif Devanagari, because Caveat and Lora have no Indic glyphs. Senior UI: body text 22px or larger, buttons 64px or larger.

## Deliverables

App, README with a judge quickstart, parser tests and CI, `.env.example`, deck PDF with the 4 required headings, YouTube video of 3:00 max, live link.

## Open items

- Safari `hi-IN` is verified to ask, answer and save. Its words are often wrong ("do aloo kaat" → "2 अलका", "jeera" → "देर"). The parser cannot fix that; the Sarvam key path is the fix.
- Test in Chrome (not installed) and on a phone (via `npx localtunnel --port 5173`).
- Native-speaker check of `PROMPTS` in `src/lib/parse.ts`.
- README "How Wispr Flow was used": Samyu fills it in with real use.
- Public GitHub repo and push (needs Samyu's OK), so CI proves `docker compose up`.
- Live link: Vercel or Netlify on Samyu's account.
- Sarvam path: test with Samyu's key on Safari Tamil and Hindi. Tune `VAD` in `src/lib/speech.ts` if turns cut too early or late.
- Card PNG for sharing (adapt `exportCard.ts` from Postmarked Kitchen).
- Deck (4 required headings) and video of 3:00 max.
- Voice quality (Vani, Lekha): later.
