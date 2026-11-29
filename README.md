# VaaniVirasat

**Recipes in Amma's voice.** A young person away from home asks for a dish. Amma gets a link that looks like an incoming call, taps once, and talks in Tamil or Hindi. She can mix in English. The app asks about vague amounts ("konjam vellam?"), then makes a recipe card with her real voice on it. The card goes back on WhatsApp.

Built for Scaler × Wispr Flow *Build for Bharat* (India Runs on Voice), Round 2. Theme: Everyday access for all.

## Judge quickstart (no keys needed)

```bash
git clone <this repo> && cd buildforbharat
docker compose up --build
```

Open http://localhost:8080 in Chrome. Without Docker, run `npm install && npm run dev` and open http://localhost:5173.

- **With a mic:** fill in the three fields, tap **Record on this phone**, tap the green button and speak.
- **No mic:** on the call screen, tap **No mic? Try a sample call**. It plays a scripted Tamil or Hindi session. The screen labels it as a sample.
- **Ask flow:** **Ask on WhatsApp** sends a link such as `?from=Priya&to=Amma&dish=rasam&lang=ta`. Opening it starts the call screen.

## What happens in a call

1. The app greets the speaker in their language and listens.
2. It picks out ingredients and amounts from a word list. The list has Tamil script, Devanagari and romanised forms.
3. Vague amount (konjam, thoda, oru pidi, pinch): it asks one question, "roughly how many spoons?". It never guesses.
4. "Change that" / "maathu" / "badlo" removes the last line.
5. "Done" / "mudinjidhu" / "bas ho gaya" saves the card.
6. The card keeps the spoken words beside each standard amount, and the full recording.

Cards and audio stay on the device in IndexedDB. There is no server and no account.

## Tech stack and why

| Part | Choice | Why |
|---|---|---|
| App | Vite, React, TypeScript | One static page. Hosts anywhere and starts in one command. |
| Listening (default) | Browser Web Speech API (`ta-IN`, `hi-IN`) | Free and needs no key. The fallback. |
| Listening (optional key) | Sarvam AI Saaras v4, `codemix` mode | Built for Indian languages and mixed speech. ₹100 free credit. |
| Listening (bonus key) | Wispr Flow API | For anyone with Wispr API access. Untested: needs an approved key. |
| Turn cutting (with a key) | Mic volume via Web Audio `AnalyserNode` (`src/lib/speech.ts`, `turns`) | Works where browser recognition does not, such as Tamil on Safari. |
| Recording | `MediaRecorder` | Keeps the elder's real voice on the card. |
| Understanding | Our rule-based parser (`src/lib/parse.ts`) | Deterministic, needs no key, and asks instead of guessing. |
| Speaking | `speechSynthesis` with Tamil and Hindi voices | Built into the browser. |
| Storage | IndexedDB | Stores audio files on the device. |
| Sharing | Web Share API, `wa.me` link as fallback | Sends the voice clip itself to WhatsApp on phones. |
| Serving | nginx in Docker | Static files only. |

## Optional keys

Tap **Listening: Browser (free)** on the home screen. Paste a Sarvam AI key (free ₹100 credit at dashboard.sarvam.ai) or a Wispr Flow API key, then choose it. With no key, each field says "key not set" and the browser listens.

- With a key, the app cuts the call into one clip per spoken turn and sends each clip to that service. Without a key, nothing goes to Sarvam or Wispr.
- Keys stay in that browser's `localStorage`. They are never in the repo, the build or a link. No `.env` variable is needed.
- Limit: an elder who opens an ask link on their own phone has no key, so their phone uses browser listening. A small server holding the key is the upgrade.

## Where speech fails, and what happens

- Safari cannot recognise Tamil (`service-not-allowed`). The app says so, and the **type or dictate** box still works. Wispr Flow types into that box.
- Browser speech mishears mixed speech. In our test, "thoda jeera, do aloo" came back as "थोड़ा जरा अल्लू 2 में एंड बिट". The app shows each line as it hears it, and "change that" removes it.
- With no key, the method stays in the speaker's own words. The app does not pretend to translate.

## Checks

```bash
npm test         # parser cases, plus Safari speech that never sends a final result
npm run build    # type-check and build
```

CI runs these checks, then runs `docker compose up` on a fresh clone with no `.env`.

## How Wispr Flow was used

SAMYU: fill this in before submitting, with what you really dictated in Wispr Flow.

## Credits

The card styling (paper colour, grain, postmark, stain) comes from the author's earlier project, Postmarked Kitchen.
