# Pakwaani

**Family recipes in their own voice.** A young person away from home asks for a dish. Whoever cooks for the family (a parent, a grandparent, the family cook or a helper) gets a link that looks like an incoming call, taps once, and talks in Tamil or Hindi. They can mix in English. The app asks about vague amounts ("konjam vellam?"), then makes a recipe card with their real voice on it. The card goes back on WhatsApp.

Built for Scaler × Wispr Flow *Build for Bharat* (India Runs on Voice), Round 2. Theme: Everyday access for all.

Round 1 entry name: VaaniVirasat. We renamed it to Pakwaani (*pakwan*, home dish + *vaani*, voice) so the name says recipe.

## Judge quickstart (no keys needed)

Live: https://buildforbharat-pakwaani.vercel.app (tap **Hear a demo**, then Hindi or Tamil, no mic needed).

```bash
git clone https://github.com/samyuktha2004/buildforbharat && cd buildforbharat
docker compose up --build
```

Open http://localhost:8080 in Chrome. If port 8080 is taken, run `PORT=3000 docker compose up --build` and open http://localhost:3000. Without Docker, run `npm install && npm run dev` and open http://localhost:5173.

- **With a mic:** fill in the three fields, tap **Record on this phone**, tap the green button and speak.
- **Fastest:** tap **Hear a demo** (Hindi or Tamil) on the first screen. It plays a scripted Hindi (or Tamil) call with no mic and no form, labelled as a sample.
- **Ask flow:** **Ask on WhatsApp** sends a link such as `?from=Arjun&to=Appa&dish=rasam&lang=ta`. Opening it starts the call screen.

## What happens in a call

1. The app greets the speaker in their language and listens.
2. It picks out ingredients and amounts from a word list. The list has Tamil script, Devanagari and romanised forms. An amount beside a word the list does not know still becomes a row, marked "not in our list: check".
3. Vague amount (konjam, thoda, pidi, pinch): it asks one question, "roughly how many spoons?". It never guesses.
4. "Illa, rendu" or "maathu, rendu" changes the last amount in place. The card says it once, and the voice keeps both. "Change that" / "maathu" / "badlo" / "galat" with a new full line replaces the last line.
5. "Done" / "mudinjidhu" / "bas ho gaya" makes the app ask aloud "Is the recipe finished?". "Aama" or "haan" saves the card; anything else carries on. "Ho gaya" inside a sentence ("pyaaz ho gaya, ab tamatar daalo") stays part of the recipe.
6. The card keeps the spoken words beside each standard amount, and the full recording. Tap ▶ beside an ingredient to hear the line it was said in.
7. **Send to Arjun** shares the recipe with a link. The link carries the whole card (compressed, after `#card=`), so opening it saves the card in the asker's own recipe box with no server. The voice goes as a separate WhatsApp audio file.

8. **Add Appa's voice from WhatsApp** on the asker's card takes the voice file that came with the link. The card already knows where each step sits in the recording.
9. **Cook step by step** shows one step at a time. Each step plays in the elder's own voice when the card has the recording; otherwise the phone reads it aloud. Say "next", "back" or "repeat" (or aduthu, munnadi, thirumba / aage, peeche, phir se), or tap the buttons. Say "ruko", "nillunga" or "stop" to cut off a step mid-play, and "chalo", "sollunga" or "continue" to carry on from there. Only stop words work during a clip, because the clip itself can say "aduthu". When the elder says "ruko" in that step, the app counts it as theirs, so your first "ruko" after it still stops the clip. Cook mode opens again at the step you left, for 12 hours (an overnight soak, a long bake).

**Real kitchens interrupt.** A phone call, a visitor or the TV: **Wait** pauses the call, and nothing is heard or recorded until the elder taps **Carry on**. The call also pauses when the phone takes the mic. A crash, a dead battery or a reload loses nothing: the call saves after every line, and the same link offers to carry on, replaying the last 3 steps in the elder's voice.

The elder's screens show Tamil or Hindi first, English underneath. Every spoken question also shows on screen, so an elder who hears poorly can read it and tap an answer. Ending is always confirmed: the End button and the phone's Back button both ask "is the recipe finished?" out loud first, so a slip does not cut a recipe short. The screen stays on during the call, for a phone propped on the kitchen counter.

Cards and audio stay on the device in IndexedDB. No account, and no server keeps anything: on the live site, each spoken line passes through `api/stt.ts` to Sarvam and is not stored. **Remove from this device** on a card deletes the card and its recording. **Save voice as a file** downloads the recording, because a browser can clear its storage.

## Tech stack and why

| Part | Choice | Why |
|---|---|---|
| App | Vite, React, TypeScript | One static page. Hosts anywhere and starts in one command. |
| Listening (default) | Browser Web Speech API (`ta-IN`, `hi-IN`) | Free and needs no key. The fallback. |
| Listening (optional key) | Sarvam AI Saaras v4, `codemix` mode | Built for Indian languages and mixed speech. ₹100 free credit. |
| Listening (optional key) | Gnani Prisma v3, `codemix` mode | Indian-built, instant key with free credits. Each spoken turn is one request, so free credits last about one or two recipe calls. |
| Listening (bonus key) | Wispr Flow API | For anyone with Wispr API access. Untested: needs an approved key. |
| Server key (off until `SARVAM_API_KEY` is set; `SARVAM_API_KEY_2` is a fallback) | Vercel function `api/stt.ts` | Keeps the Sarvam key off the elder's phone. Checks language, clip size and the calling site, and limits each address to 120 turns in 10 minutes. |
| Turn cutting (with a key) | Mic volume via Web Audio `AnalyserNode` (`src/lib/speech.ts`, `turns`) | Works where browser recognition does not, such as Tamil on Safari. |
| Recording | `MediaRecorder` | Keeps the elder's real voice on the card. |
| Understanding | Our rule-based parser (`src/lib/parse.ts`) | Deterministic, needs no key, and asks instead of guessing. |
| Speaking | Recorded Gnani Vachana TTS clips for fixed lines; `speechSynthesis` for the rest | Many phones have no Tamil voice. |
| Storage | IndexedDB | Stores audio files on the device. |
| Sharing | Web Share API, `api.whatsapp.com/send` link as fallback | Sends the voice clip itself to WhatsApp on phones. |
| Serving | nginx in Docker | Static files only. |

## Optional keys

Tap **Voice to text: Browser (free)** on the home screen. Paste a Sarvam AI key (free ₹100 credit at dashboard.sarvam.ai), a Gnani key (free credits at app.gnani.ai) or a Wispr Flow API key, then choose it. With no key, each field says "key not set" and the browser listens.

- With a key, the app cuts the call into one clip per spoken turn and sends each clip to that service. With a Sarvam key, the transcript text also goes to Sarvam when a reader picks a tidied reading. Without a key, nothing goes to Sarvam, Gnani or Wispr.
- Keys stay in that browser's `localStorage`. They are never in the repo, the build or a link. No `.env` variable is needed.
- Vercel only, and only when `SARVAM_API_KEY` is set (it is not set on the live site now): `api/stt.ts` holds the Sarvam key. A phone with no key, such as an elder's on an ask link, gets Sarvam through it, with no settings. A key typed in Settings wins. `SARVAM_API_KEY_2` is an optional fallback: the server tries it when the first key is refused, out of credit or rate limited. If both run out, the call carries on with browser listening. Docker and `npm run dev` have no `/api`, so they listen in the browser, as before. Tidied readings still need a key in the browser.

## Where speech fails, and what happens

- Safari cannot recognise Tamil (`service-not-allowed`). Every iPhone and iPad browser uses Safari's engine. With no key, the home screen warns when Tamil is chosen there, the call says so too, and the **type or dictate** box still works. Wispr Flow types into that box.
- Browser speech mishears mixed speech. In our test, "thoda jeera, do aloo" came back as "थोड़ा जरा अल्लू 2 में एंड बिट". The app shows each line as it hears it, and "change that" removes it.
- With no key, the method stays in the speaker's own words. The app does not pretend to translate.
- With a Sarvam key, the card can also show the steps tidied, in the recipe's script, Tanglish or Hinglish, or English. The spoken steps stay one tap away. If Sarvam fails or its answer does not check out (for example, an amount that was never said), the card shows the spoken steps.

## Checks

```bash
npm test         # parser cases, plus Safari speech that never sends a final result
npm run build    # type-check and build
```

Parser accuracy: 13 scripted recipe calls (Tamil and Hindi, romanised and native script) give 144 of 144 ingredient checks right (`src/lib/recipes.test.ts`). These are typed lines, not recordings. One real 70 s Tamil voice note, transcribed by Gnani, gives all 13 of its ingredients (`src/lib/parse.test.ts`, "a real voice note").

CI runs these checks, then runs `docker compose up` on a fresh clone with no `.env`.

## How Wispr Flow was used

**Building.** I spoke my prompts to Claude Code in VS Code through Wispr Flow, instead of typing them. I also tried Flow's Prompt Engineer transform. It turns a spoken ramble into a structured prompt with a title, role, task, inputs, output requirements, constraints and a checklist.

**In the product.** The call screen's **type or dictate** box accepts Flow dictation on any device. It is the path when browser speech fails, such as Tamil on Safari. A Wispr Flow API key plugs into the same listening path as the other keys. That path is untested, because it needs approved API access.

**Ideas from Flow in the recipe parser.** The parser has no model; it is a word list. Three of its rules copy how Flow cleans dictation:

- **Backtrack.** Flow drops what a speaker takes back. Elders correct themselves too: "rendu spoon sorry moonu spoon" is 3 spoons, not 2 and 3. "Actually", "wait", "matlab", "I mean" and "illa illa" between two amounts make the later one win. "Rendu rendu" stays as said, because it means "two each".
- **Punctuation ends an amount.** Flow writes commas. In typed or Flow text, "vengayam rendu, thakkali moonu" is 2 onions and 3 tomatoes. Browser speech has no commas, so there the number before a name wins.
- **A dictionary of the words that matter.** Flow takes a list of words to spell right. Each Wispr request sends the ingredient names in the recipe's script as `dictionary_context`. Gnani gets the same list as `keyterms`, and Sarvam its first 50 names, Sarvam's limit.

## Credits

The card styling (paper colour, grain, postmark, stain) comes from the author's earlier project, Postmarked Kitchen.
