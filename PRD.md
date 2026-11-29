# Pakwaani: PRD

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
3. The app greets the speaker, then listens. Live captions show at 26px.
4. Vague amount ("konjam", "thoda", "oru pidi", "andaza", "pinch") → the app asks one follow-up: "Roughly how many spoons of jaggery?" The answer replaces the vague amount.
5. "Change that" / "maathu" / "badlo" / "galat" drops the last line and asks again.
6. "Done" / "mudinjidhu" / "bas ho gaya", the End button, or phone Back mid-call → the app asks aloud "Is the recipe finished?". "Aama" / "haan" / "sari" / "ok" or a second End tap builds the card. "Illa" / "nahi" or more recipe carries on. Tapping the question says it again. The screen stays on during the call.
6a. The elder's card screen shows only "Send to Priya", above the card, and says it aloud.
7. Card: title, ingredients (spoken words beside the standard amount), steps, and the speaker's real voice clip.
8. Share: card PNG plus audio through the Web Share API (Android). Desktop fallback: a `wa.me` text link.
9. Cook: "Cook step by step" shows one step per screen with that step's ingredients. It plays the step in the speaker's own voice when the card holds the recording. Otherwise it reads the step aloud. "Next / aduthu / aage", "back / munnadi / peeche" and "repeat / thirumba / phir se", or the three buttons, move between steps. The screen stays on.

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

Concept, tokens, type scale and state matrix: [DESIGN.md](DESIGN.md). Card design comes from Postmarked Kitchen: `WritingFace`, `ProvenanceStamp`, `WearLayer`, `exportCard`. Add Noto Serif Tamil and Noto Serif Devanagari, because Caveat and Lora have no Indic glyphs. Senior UI: body text 22px or larger, buttons 64px or larger.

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
- Native-speaker check of the elder strings `T` in `src/App.tsx`.
- Persona walk, deferred: a preview of what the elder will see, for the asker; an English method on the card (key-only); test the ask link inside WhatsApp's in-app browser on a real Android phone; a spoken "got it" after each line (risk: talks over the elder); the asker's phone number in the ask link so Send opens their chat (Samyu's call: a number in a URL); a "how many people?" question.
- Native-speaker check of the new words: `YES`, `NO`, "galat", "mutthi" and the `over` / `more` prompts in `src/lib/parse.ts`.
- Samyu: record one real Tamil sample voice clip so the demo card has a voice.
- Deck (4 required headings) and video of 3:00 max.
- Voice quality (Vani, Lekha): later.
- Native-speaker check of the no-name ask message in `src/App.tsx` (`ask`) and `T.micOff`.
- Parser: "aloo do gobhi ek" is ambiguous without commas. The number-before-noun reading wins.
- Parser: "elumichai alavu" (lemon-sized) has no lemon entry, because adding lemon would list it as an ingredient. The app asks about the tamarind amount instead. The card quote keeps "elumichai alavu puli". The Hindi form ("nimbu jitni imli") is not handled.
- Parser: a change word drops the whole last line. "maathu, sambar podi rendu spoon" also drops the oil and mustard said in that line. Fix: when the change names an ingredient from the last line, replace only that amount. Cost: the method text keeps the old amount.
- Parser: "do chutki" (2 pinches) is asked about like "chutki", and the answer "ek chutki" gives 1 pinch while the quote says "do chutki". Samyu's call: a number plus a size word becomes the amount with no question. Cost: "oru pidi" no longer gets a spoons number, against the test "a handful is asked about".
- Parser: only one vague amount is asked per line. A second one ("namak swad anusar") is asked after the elder's next line, which can be an unrelated step.
- Card, deferred: a "When it's made" line (festival, season, who made it). The app would ask one question after the elder confirms the end. Every Indian Community Cookbook Project recipe carries such a line. Cost: one more turn for the elder, and new prompts that need a native-speaker check.
- Cook mode on the asker's phone reads steps aloud: a card from a link has no audio. Fix: let the asker attach the WhatsApp voice file to the card (the step marks already travel in the link).
- Cook mode, later: a timer button when a step says "N minutes" (`TIME` in `src/lib/parse.ts` already spots minutes and whistles); voice commands while a clip plays (today the mic pauses during playback, so only the buttons interrupt).
- Unlisted ingredients: a filler word next to a number can still become a "check" row. Add the word to `NOT_NAMES` in `src/lib/parse.ts`.

- Accessibility: the Ring copy says "tap the green button". That is a cue by colour only, and red-green colour blindness is common in older men. Add a visible label under Answer once the native-speaker check covers it.
- Accessibility: the card's voice player is the browser's `<audio>`, with a small play icon. An elder may want to replay it. One large "Play their voice" button would fix that.
- Name: check "Pakwaani" on the Play Store, `.in`/`.app` domains and the hackathon entry list. A web search found no app with that name; that is not a trademark search.
- Demo phones: the IndexedDB name is now `pakwaani`, so recipes saved under the old name no longer show. Re-save demo recipes before recording.
- Home form: "Who knows the recipe" starts as "Amma", so Chrome hides the other suggestions until the field is cleared. Samyu's call: start it empty with the "e.g. Amma" placeholder, at the cost of one more tap in the demo.
- Home form: on a phone, check that a tap on Ask with an empty dish focuses the field and shows the "required" bubble.
- Guardrails, deferred: a browser speech `network` error stops listening for the rest of the call, with an English-only banner (`rec.onerror` in `src/lib/speech.ts`). Fix: restart up to 3 times. Not done: it touches the Safari restart logic and needs a device to reproduce.
- Phone test: after "Send", check that WhatsApp delivers the text and link together with the audio file. If the text is dropped, the asker gets a voice note and no card.
- Samyu's call: no way exists to delete a saved recipe or its voice recording from the phone.

- Method format, Samyu's call: today each spoken turn is one step, word for word. Option: with a key, show cleaned bullet steps, and keep the word-for-word lines under "In her words" on the card and in the link.

## Insights

- Safari speech never marks a result final, and can resend a line after `abort()` with a word in front. `src/lib/speech.ts` commits a draft after 1.5 s of silence and drops repeats inside 20 s.
- Headless Chromium cannot run speech recognition. In browser walks, type lines into the call screen's type box instead.
- Playwright for walks: install it in a scratch folder with `PLAYWRIGHT_BROWSERS_PATH` set there, never globally.
- Vite allows one dev server per project. Reuse the running one on port 5173.
- `HACKATHON.md` (competitor notes, inferred scoring) stays out of the public repo through `.git/info/exclude`.
- An ingredient with no spoken amount shows "amount not said" on the card. The app does not ask about it, so the elder is not questioned about every pinch of mustard or splash of water. An unanswered vague amount shows the same label, not "to taste", because "to taste" is a guess.
- A line of only listening noises ("aama", "haan ji", "umm", "accha") is ignored unless the app just asked "is the recipe finished?". Elders say them often, and they used to become method steps. A line identical to the last step is also ignored.
- Done, change, yes and no words count only as a short line of their own: the phrase, fillers, and at most 2 other words. Cooks say "pyaaz ho gaya, ab tamatar daalo" and "kothichathum mudinjathu nu irakkidunga" mid-recipe; a looser match ended the call and lost the line. A line that starts with a change word, after fillers ("illa illa, maathu"), is always a change.
- A comma, semicolon or "।" ends an amount, so "vengayam rendu, thakkali moonu" is 2 onions and 3 tomatoes. Typed and Wispr Flow text has commas. Browser speech has none, so there the number-first reading still wins.
- In the unlisted pass, a Hindi "do" right after a word is the verb "give" ("bhigo do", "dhak do"), not 2.
- A change line with an amount in it ("galat, tel do chammach") removes the last line and keeps the new amount. Before, the new amount was lost with the old line.
- A spoken self-correction ("moonu spoon illa illa naalu spoon") keeps the later amount. "innum" (more) is not a correction word.
- An answer with a size word keeps the size: "oru pidi" is 1 handful, "ek chutki" is 1 pinch. Only a bare number defaults to spoons.
- Playwright actions have no default timeout. Set `page.setDefaultTimeout`, or a missing element hangs the walk and looks like an app bug.
- `say()` settles after a capped time even with no end event. A walk once hung after "aama" when a reply was spoken right after `cancel()`; the cap never fired in 4 later passes, so the cause is unproven.
- A card link is outside input. `decodeCard` in `src/lib/store.ts` refuses a card the screens cannot draw, and `listCards` skips one. Before, one bad link blanked the app on every later visit, because the card was saved first.
- When the mic track ends mid-call (headset pulled, phone call), the browser stops `MediaRecorder` itself and `onstop` never fires again. `recorder().stop()` checks `state` first, or End hangs and the recipe is lost.
- Cloud turns are transcribed in order. Each request has a 20 s timeout (`TIMEOUT_MS` in `src/lib/engines.ts`), or one hung request blocks every later turn.
- Forced-failure checks run against `npx vite preview --port 4173`, not the shared dev server: no hot reload, and no clash with another chat.
- Another chat may edit `src/lib/parse.ts` in the same working tree. Check `git status` before touching it.
- Cookbooks write "salt (to taste)" for readers who already cook. Our reader cannot cook yet, so "thevaikku" and "swad anusar" still get the spoons question. No source gives a standard size for mutthi, katori or pidi, so the card shows the size as spoken and never converts it to grams.
- The Indian Community Cookbook Project has no licence (only "©2025 by" its founders). Do not copy its recipes into samples. Credit it as related work only.
- The oral-recipe dataset paper (arXiv 2509.16286) names missing audio narration as the gap in recipe datasets. Per-step voice in cook mode answers that gap. Lead the pitch with it.
