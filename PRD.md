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
4. Vague amount ("konjam", "thoda", "pidi", "andaza", "pinch") → the app asks one follow-up: "Roughly how many spoons of jaggery?" The answer replaces the vague amount. A number with a size word is already an amount, so it gets no question: "do chutki" is 2 pinches, "oru pidi" is 1 handful. Pushback ("konjo", "unaku porthu", "uppu ruchikku", "andaaz se") gets "OK, go on" and the app moves on. It never asks twice. A line with no number and more than 3 words is the next step, not a reply. An amount on its own line ("ore oru spoon", "konjam") goes to the one ingredient with no amount in the line before, read back aloud ("Got it: salt, 1 spoon"). With two or more, the app asks "of what?". If no answer comes, the amount stays on the card as a row marked "check the voice clip".
5. "Change that" / "maathu" / "badlo" / "galat" drops the last line and asks again. A line that starts with "illa" / "nahi" and gives an amount ("illa illa, anju cup thanni") replaces that amount from the line before and keeps the rest.
6. "Done" / "mudinjidhu" / "bas ho gaya", or "bas" / "avlo dhaan" as the whole line, the End button, or phone Back mid-call → the app asks aloud "Is the recipe finished?". "Aama" / "haan" / "sari" / "ok" or a second End tap builds the card. "Illa" / "nahi" or more recipe carries on. Tapping the question says it again. The screen stays on during the call.
6a. The elder's card screen shows only "Send to Priya", above the card, and says it aloud. When the share sheet reports success, the button reads "Sent to Priya ✓" and says so (`T.sent`). It stays tappable to send again. The `wa.me` fallback reports nothing, so it shows no "sent".
6b. Interruptions (a phone call, a visitor, the TV): the Wait button pauses the call. Nothing is heard, recorded or written, and the timer stops. The call also pauses when the page hides or the mic is taken by a phone call. It stays paused on return until the elder taps Carry on, because the visitor may still be talking. Carry on restarts listening, even after a mic error.
6c. A crash, a dead battery or a reload mid-call loses nothing said up to the last line. The call saves a draft after every line and when the page hides. The same link's Ring screen shows "3 steps saved". Answer plays back the last 3 steps (in the speaker's voice, else read aloud), then listens. Carry on skips the replay. "Start again" deletes the draft after a confirm.
7. Card: title, ingredients (spoken words beside the standard amount), steps, and the speaker's real voice clip.
7a. Edit card (asker only; the elder corrects by voice during the call): each ingredient's name, English name and amount, and each step's text, become text boxes. A row can be removed; steps cannot be added or removed, so voice marks stay aligned. A cleared amount shows "amount not said"; a cleared name or step goes back to what was said. Save clears the card's tidied readings, because they were made from the old words. Edit waits while a reading is being tidied. No confirm step: Cancel drops a batch before Save, and "Undo" after Save puts back the card as it was, until the asker leaves the card. The same screen becomes the review before publishing.
8. Share: card PNG plus audio plus the card text through the Web Share API (Android, iPhone). The PNG is drawn before the tap, because Safari drops the share sheet after an await. A target that refuses image and audio together gets the image alone. Desktop fallback: a `wa.me` text link, with no image.
9. Cook: "Cook step by step" shows one step per screen with that step's ingredients. It plays the step in the speaker's own voice when the card holds the recording. Otherwise it reads the step aloud. "Next / aduthu / aage", "back / munnadi / peeche" and "repeat / thirumba / phir se", or the three buttons, move between steps. "Ruko / nillunga / stop" or the Stop button cuts off a playing step. "Chalo / sollunga / continue" or the Carry on button plays on from that point; a read-aloud step starts again. The screen stays on. Cook mode opens again at the step the reader left, for 12 hours (a long bake, a soak overnight). After 12 hours, or from the last step, it starts at step 1. When the card has a Tanglish or English reading and the reader picked it, each step shows that line under the spoken one, for a reader who cannot read the script. When listening ends on an error, the hints name the buttons, not the voice commands. On return from another app, cook mode asks for the screen lock again and tries listening again.
10. Asker's voice: a card from a link has no audio. "Add Amma's voice from WhatsApp" takes the voice file, so cook mode plays each step in the speaker's voice on the asker's phone too. A file shorter than the last step mark is refused.

No link params → the app opens on the Ask screen. A "Record a recipe" button skips straight to step 2.

## Engines

- **No key (default):** browser speech recognition (`ta-IN`, `hi-IN`), `MediaRecorder`, and a rule-based parser. The word list has Tamil script, Devanagari and romanised forms, because speech recognition returns native script.
- **Type-or-dictate box:** always on screen. Wispr Flow, or any keyboard, types into it. This is the path when browser speech fails.
- **Sarvam AI key (optional):** Saaras v4 `codemix`, with the first 50 ingredient names as `keyterms`. The app cuts turns by mic volume and sends one clip per turn as 32 kbps Opus. ₹100 free credit at signup; ₹0.49 per minute after, billed per second of audio, silence included.
- **Wispr Flow API key (bonus):** same path, 16 kHz WAV. Each request sends the ingredient names in the recipe's script as `context.dictionary_context`. Needs approved access from Wispr; untested.
- **Gnani key (optional):** Prisma v3 `codemix` at `api.vachana.ai/stt/v3`, same turn path, sent as 16 kHz WAV because Gnani takes no WebM. The WAV path (Gnani and Wispr) cuts silence before upload: it keeps 0.3 s before the voice and 0.5 s after it (`trimSilence` in `src/lib/engines.ts`). Limits: 30 s a clip (turns cap at 25 s), one request at a time (turns go in order). Signup credits: one 5 s request cost about 100 of 5,000, so free credits cover one or two recipe calls. One Tamil test line came back word-perfect except one dropped ், in 0.65 s.
- Keys live in `localStorage`, set in the Settings drawer. All three APIs allow browser calls (CORS checked), so there is no server.
- No key → steps stay as the cleaned spoken text. The app does not pretend to translate.
- **Tidied steps (Sarvam key, optional):** the card offers three readings: the recipe's own script, Tanglish or Hinglish, and English. A reading costs one `sarvam-105b` call (`/v1/chat/completions`, reasoning off, JSON schema), made only when someone picks it, once per card. The result is saved on the card and travels in the link. Code in `src/lib/method.ts` checks every answer, and checks again when a card arrives in a link. It refuses a cut-off answer, a line number that does not exist, a dropped turn that named an ingredient, a number that was not said, and the wrong script. Any failure shows the spoken steps, the same card as with no key. The spoken steps stay under "In her words". Cook mode keeps the spoken steps, because the voice marks follow spoken turns.
- Not chosen: Bhashini (approval with no fixed turnaround), AI4Bharat IndicConformer (self-hosted, too heavy for now), Gemini (keeps the stack Indian).
- **App voice:** the app's fixed lines are Gnani Vachana TTS clips (`timbre-v2.5`; `Asmita` for Tamil, `Deepak` for Hindi), in `public/prompt/`. `say()` in `src/lib/speech.ts` plays a clip when the text matches one in `src/lib/promptClips.ts`. Lines with typed words (ingredient questions, cook-mode steps) and any blocked clip use the browser voice. Many phones have no Tamil browser voice. The greeting is recorded once per suggested name, so it leaves out the asker and dish; a typed name gets the full greeting in the browser voice. `node --env-file=.env scripts/sample-voice.mjs --prompts` remakes the clips; a test fails when a fixed line has no clip. A different voice from the sample elder's keeps the demo from sounding like one speaker.

Device test, Safari 27 on macOS: `ta-IN` recognition fails (`service-not-allowed`). `hi-IN` works, but "thoda jeera, do aloo" came back as "थोड़ा जरा अल्लू 2 में एंड बिट". Recording and recognition run together. Voices: `ta-IN` Vani, `hi-IN` Lekha. File share: supported.

## Judge support

- A "Try sample" pill plays a scripted Tamil or Hindi session. It is labelled as a sample. Each line plays in a Sarvam Bulbul v3 voice (`anand` for Tamil, `roopa` for Hindi) while its caption types out; the parser gets what Gnani heard from that clip (`src/lib/sampleHeard.ts`), so the demo runs the real speech-to-card path with no mic and no key. `node --env-file=.env scripts/sample-voice.mjs` remakes the clips and transcripts; a test checks the transcripts still make the scripted card. Bulbul reads native script, so each line also has a native-script `say` form in `src/lib/samples.ts`: romanised text came back from Gnani as "ரெண்டு, ஆந்தா" for "two mangoes". After the user taps End, the script waits for Yes or No; its own "done" line it answers aloud. The card keeps the clips, joined, as its voice, with one mark per step, so cook mode plays each step in that voice. A clip that fails to load or play drops the card's voice, because the marks would no longer line up.
- No mic, denied permission or unsupported browser → a banner, and the sample still works. Before the browser's microphone prompt, the elder hears "the phone will ask, tap Allow" (`T.allow`). On an ask link, a call that cannot hear says and shows "Can't hear you. Call Priya" (`T.stuck`), not the greeting: the elder cannot type, so "type below" was a dead end.
- `docker compose up` and `npm install && npm run dev` both start the app with no `.env`.

## Storage

Cards and audio go in IndexedDB on the device. No server and no account.

## Business model (planned, not built)

The bar: a free WhatsApp voice note. The product earns money only where a voice note fails: finding step 4 with busy hands, vague amounts, and keeping the voice after a phone is lost.

The demo has no payments and no logins. This section is the pitch's plan only.

| Plan | Price (proposed, Samyu's call) | Adds |
|---|---|---|
| Free | ₹0, no cap | Browser speech, share by WhatsApp, cook mode in the speaker's voice, cards on the device. Every free recipe is published to the public archive. |
| Pack of 3 | ₹99 once | Pack of 10, for 3 recipes. For an asker on a student budget who wants two or three favourite dishes. |
| Pack of 10 | ₹249 once | Private: not published. Sarvam on our server (the speaker's phone needs no key), cleaned steps plus English, private cloud vault shared with the family. |
| Pack of 30 | ₹699 once | Pack of 10, plus "Ask the cook" and a digital cookbook of all the family's cards with step clips. |
| NRI | $7 / $19 / $39 once | The three packs, priced for families abroad. The same plan cards show dollars when the payer is outside India; no separate tab. |
| Cuisine cookbook | ₹99 once | For readers who do not contribute: a curated public collection of one cuisine, with cook mode and offline use. Single public recipes stay free to read. |
| Printed cookbook | Later | Printed book with a QR code per recipe that plays the voice. Needs a print quote. |
| Cooking 101 | Later | Paid beginner courses for the asker. Needs course content; no source for it yet. |

- Packs, not a yearly plan: a family records a cook's dishes in a burst, then stops. A yearly plan would charge again after the recording is done.
- Margin per pack, at about ₹5 a recipe (₹4.90 listening for 10 minutes, three tidied readings at ₹0.04) plus an assumed 2% payment fee: Pack of 3 keeps about ₹82, Pack of 10 ₹194, Pack of 30 ₹534. Calls twice as long still leave each pack in profit.
- Pack of 3 and Pack of 10 have the same features; only the count differs. A Pack of 3 that stays public would sell only the backup, which people value only after a lost phone. Mixed rules also make "is my recipe public?" depend on the pack.
- Every tier keeps the speaker's own voice in cook mode, because it is the cheaper voice. A 10-minute call at 24 kbps is about 1.8 MB, about ₹0.002 a month on Cloudflare R2 ($0.015/GB-month, no egress fee). An AI voice costs ₹30 per 10k characters.
- Generated AI audio is made on the first public play, then stored and never generated again. A recipe nobody plays costs nothing, which matters because free recipes have no cap. One full AI read of a recipe costs about ₹4 to ₹5 once; its stored audio costs about the same as the speaker's clip, under ₹0.01 a month. "Ask the cook" answers are stored per recipe and question, so a repeated question costs nothing.
- Cost: about ₹5 of Sarvam speech-to-text per 10-minute call (₹30 an hour). StoryWorth and Remento sell elders' stories with one printed book for $99.
- No cap on free recipes: a cap cannot be enforced without accounts, saves no cost, and shrinks the archive.
- Public archive: free, the discovery and SEO engine. Free recipes can appear in paid cuisine cookbooks; the Ring screen notice says so. A public recipe shows one static sponsor card from a cooking brand before cook mode starts, so cooking is never interrupted. It covers the free tier's one cost, the AI voice (about ₹5 per played recipe). Sponsors are matched to the dish, not the person: no ad network, because ad networks track readers and need a cookie consent notice. Never on the family's own card or a paid pack, and never in the cook's voice. Sponsor rates are unknown, so "net free" is a target.
- Consent: the speaker owns the voice. Its voice goes public only after the speaker says yes, asked in their language on the call screen; without a yes, the public copy is the transcript read by an AI voice. A public voice can be cloned from a few seconds of speech, and a family call also holds other people's voices. The Ring screen must say that free recipes are public, before the speaker answers. The speaker can later switch a recipe back to the AI voice or take it off the archive. Removal stops new copies; it cannot recall cookbooks already sold, and the Ring screen notice says so.
- Free voices stay on the phone. The server gets a free recipe's audio only after the speaker's yes; the AI voice is made from the text. On payment, the app uploads the recording from the phone to the vault. Cost: a free user who loses the phone loses the voice. That gap is the paid backup.
- Public copy scrub, run before review: drop `from` and `to`. Replace a person's name in the steps with "kanna" (ta) or "beta" (hi). Drop phone numbers, emails and street addresses. Names are not on the card as ingredients, but the spoken steps keep them ("Arjun ku pudikkum, konjam uppu"). Name detection is open: the scrub misses some names and can hit an ingredient word, so the review below decides.
- Places: the publish screen asks for the town or city ("Thanjavur"). A place phrase in the steps ("our Thanjavur house") becomes that town. The town also tags the recipe for cuisine cookbooks.
- Review before publish: the publisher sees the public card under "This is what gets published" and can edit any line. Nothing goes public without their OK. Text they typed and approved goes out as approved, for example a dish title with a name ("Ammu Pachiya's rasam").
- Browser listening in Chrome sends audio to Google. The privacy notice says so, and never claims the voice stays on the phone.
- Speakers are anyone who cooks for the family: a parent, a grandparent, the family cook or a helper. Pitch and plan names do not assume a mother.
- "Ask the cook" never puts new words in the speaker's mouth: it plays the clip where they said it, or a plain AI voice says the recipe does not say. No voice clone in v1, because it breaks "it never guesses".
- Video or YouTube link with voice control: not now. The IFrame API gives play, pause and seek, but no step text, so only "ruko / play / back 10 s" would work. It is a different product from the speaker's voice.
- Language: Tamil and Hindi now. Tamil fails on Safari only; Hindi works there but mishears. The fix for that is the engine (Sarvam on a server), not more languages. More Indian languages come later, one at a time, after the server engine: Marathi first, because it reuses the Devanagari handling. The deck says this on the proof slide.

## Out of scope

Story mode (deck "next" slide). Languages other than Tamil and Hindi, for now (see "Language" above). Server sync.

## Look

Concept, tokens, type scale and state matrix: [DESIGN.md](DESIGN.md). Card design comes from Postmarked Kitchen: `WritingFace`, `ProvenanceStamp`, `WearLayer`, `exportCard`. Add Noto Serif Tamil and Noto Serif Devanagari, because Caveat and Lora have no Indic glyphs. Senior UI: body text 22px or larger, buttons 64px or larger.

## Deliverables

App, README with a judge quickstart, parser tests and CI, `.env.example`, deck PDF with the 4 required headings, YouTube video of 3:00 max, live link.

## Open items

### Before submission (30 Nov, 11:59 PM IST)

Submit by afternoon: a failed automatic check returns the form to draft by email (HACKATHON.md rule 10). Do these in order.

1. Live link: https://buildforbharat-pakwaani.vercel.app (Vercel, Samyu's account). The live build serves the link preview (`/og.png` returns 200). Commit and push, so the public repo matches the live site (a submission rule). Set the GitHub repo "About" website to this link and the description to the Pakwaani tagline: it still shows the old `buildforbharat-gamma` URL (404) and the VaaniVirasat description.
2. Link preview: `public/og.png` (1200 × 630) and its tags are in `index.html`. After deploy, check that `/og.png` returns 200 and paste the link in a WhatsApp chat to see the preview. WhatsApp caches previews per URL, so an old preview can persist.
3. Demo phones: the IndexedDB name is now `pakwaani`, so recipes saved under the old name no longer show. Re-save demo recipes before recording.
4. Gnani, before the video: on the live site, do one rehearsal turn with Gnani and check the caption. A headless call through the built app reached Gnani (HTTP 200) and, with Gnani mocked, sent 5.7 s of the spoken clip as WAV. A real transcript through the app is not yet seen. Each request now sends all ingredient names as `keyterms` (JSON array, Gnani allows 200). Gnani warns context can also hurt: compare one clip with and without it.
5. Video: record and upload to YouTube per the script in SUBMIT.md (local only). The live voice segment must be a real phone recording.
6. Deck draft: https://claude.ai/artifact/4tpFuEKfWK2hkCJkZiY4iE (15 slides, 4 required headings, cited numbers, Gnani included, one slide of app screenshots). Fill the [brackets] (links, revenue sizing and pricing: Samyu's call), then export PDF. The proof slide's accuracy line counts `src/lib/recipes.test.ts` (13 scripted calls, 144 ingredient checks, typed text, not recordings); update it if the test changes. The deck uses DESIGN.md's tokens and type roles, dark ground only. Check that Caveat, Lora and Noto Sans load in the exported PDF. Unused deck uploads: the early mark draft and the first ring and card screenshots (asset ids 9e8ca68dfa20978c3548869802e39231, a395d1d2bd0bae9f8838d0bd1e369007), plus a017e8ba7cc4aee0303bcc0b619f77fa and two copies of the stuck slide's photo (732ecb887e1149b46c22ce9c13b3da24, 9614846c5575d84e344e54be3c8b634e). The first shared-card render (5035c11642e9b62ec49678f77a9e8deb, byline with a comma) and the old cook screenshot (a24e2c120a9b304d5d314e642996bbee) are unused too. Delete them only after Samyu says yes. The stuck slide's photo has alt "image.png": describe it. Two plans cost ₹99 (Pack of 3, cuisine cookbook): Samyu's call whether to move one. The close slide's [YouTube link] waits for step 5; then export the PDF (15 pages, 10 MB max). Deck copy: the story, screens, moment and cook slides use Arjun and Appa (the Tamil demo's Manga Pachadi) as one example; the moment slide shows the shared card PNG, cropped at the ingredients rule and rendered with the live host in its footer; every other slide says "the elder" or "they", because the speaker can be any elder or the family cook. Slides format: one plain gradient per background only (two radials turned every slide white), and a moving keyframe replaces a card's tilt. The screens slide's three shots are 430 x 932 (a 390px call wrapped one caption line under the question bubble): Ring link with to=Appa, Call at the Tamil sample's jaggery question, Card from the top. Their old uploads are unused: 47e8f6f5c8e8a0008ad90d0157a198a8, d1fb912499cb6665eebb381264e11fea, 701a660eaa6195cbf7a0cd8e0768d266, and the first 430px call shot 2aabd09468d8acc73e658ac22433cb91 (before the lit slip).
7. Wispr Flow use is written in README and the deck's Wispr slide: prompts dictated through Flow, the Prompt Engineer transform, and three parser rules taken from Flow (backtrack, commas end an amount, the word dictionary). Add any other real use before submitting.
8. On a real phone before the video: tap End mid-call, then No, then End and Yes. Say the last step and tap End at once: the step must be added and the Yes and No buttons must stay. A native speaker checks the new Yes, No and Change labels (`T.yesEnd`, `T.noMore`, `T.change`) and the amount units (`AMOUNTS`) in `src/App.tsx`, the sample lines' native script (`say` in `src/lib/samples.ts`), and the display toggles "A+ Text" and "◐ Colour", which are English only on elder screens (Samyu's call). The native speaker also hears the recorded app lines in `public/prompt/` (Gnani heard "Allow-ஐ" as "allow ஆகி"). On an iPhone, check that the clips play and do not fall back to the browser voice after the first line.

### After the hackathon

- Tamil demo realism, Samyu's call: Appa says "3 spoons" of jaggery for 2 mangoes; public manga pachadi recipes use ½ to ¾ cup per mango. A change means new clips (`scripts/sample-voice.mjs`), the sample tests and the deck's card screenshot.

- Edit card, follow-ups: step numbers sit at the bottom of each step's text box (looks off, works). Optional for the elder: read the ingredient list aloud before Send, so an elder who cannot read hears what goes out (cost: about 20 s before Send).

Shortlist is 2 Dec; the finale is 13 Dec (HACKATHON.md). Keep the repo public and the live link up until results.

- Real sample voice (approved by Samyu): a real person records the sample lines as one take, Tamil first. The clips replace `public/sample/<lang>-<n>.mp3` at the same names; run the Gnani half of `scripts/sample-voice.mjs` on them. Label: "Pre-recorded voice, transcribed by Gnani".
- Native-speaker check of the newer measure words in `UNITS` and `VAGUE` (`src/lib/parse.ts`): Tamil kopai, thamlar, suthu, kuzhi karandi, nuni; Hindi karchi, chamcha, nok, dhaar.
- Tested by Samyu's own family; the deck's proof slide says so. Next: a family outside it, ideally before the 2 Dec shortlist, with a real quote for the proof slide.
- Phone test, home note: on a real iPhone, iPad and Android, check that "No Tamil without a key on this browser" shows only on the Apple devices with Tamil chosen. Headless checks used faked user agents.

- Safari `hi-IN` is verified to ask, answer and save. Its words are often wrong ("do aloo kaat" → "2 अलका", "jeera" → "देर"). The parser cannot fix that; the Sarvam key path is the fix.
- Test in Chrome (not installed) and on a phone (via `npx localtunnel --port 5173`).
- Native-speaker check of `PROMPTS` in `src/lib/parse.ts`.
- Sarvam path: test with Samyu's key on Safari Tamil and Hindi. Tune `VAD` in `src/lib/speech.ts` if turns cut too early or late. Open the call with `?debug`: each "clip:" log line shows seconds sent against seconds of voice. If silence is still a large share, trim clips before upload (cost: WAV is about 8 times the upload size of Opus). Also check that `idleMs: 2000` never cuts her first syllable.
- Card PNG on a real phone: share to WhatsApp on Android and iPhone, and check that the image, voice and text all arrive. Headless checks stubbed `navigator.share`. Option, not built: on desktop, where files cannot be shared, also download the PNG so the asker can attach it. Cost: an unasked download. In `src/cardImage.ts`, the footer link nearly touches "Pakwaani" (about 37px gap); a domain longer than the Vercel one would overlap it.
- Native-speaker check of the elder strings `T` in `src/App.tsx`. Newest and unchecked: `T.answer` (the word under Answer), `T.allow`, `T.stuck`, `T.sent`.
- iPhone Larger Text does not scale the app: every size token is px. Fix: rem tokens from `-apple-system-body` on iOS. Deferred: `cardImage.ts` reads the px tokens from `:root`, and it needs a real iPhone to check. The A+ Text toggle covers it for now.
- Persona walk, deferred: a preview of what the elder will see, for the asker; test the ask link inside WhatsApp's in-app browser on a real Android phone; a spoken "got it" after each line (risk: talks over the elder); the asker's phone number in the ask link so Send opens their chat (Samyu's call: a number in a URL); a "how many people?" question.
- Native-speaker check of the new words: `DONE_ALONE` ("avlo dhaan", "bas itna hi"), `ONLY` ("ore", "mattum"), `YES`, `NO`, "galat", "mutthi" and the `over` / `more` prompts in `src/lib/parse.ts`.
- Samyu: record one real Tamil sample voice clip so the demo card has a voice.
- Voice quality (Vani, Lekha): later. Voice provider, Samyu's call: Sarvam Bulbul v3 fits best (Tamil and Hindi, same key, ₹30 per 10k characters after signup credit). Navana Bodhi is cheaper (₹12 per 10k, ₹1,000 signup credit) but is a new account and its browser CORS is unchecked. ElevenLabs and Cartesia free tiers forbid commercial use; Kalpa has no Tamil; Soniox has no free tier; Maya 2 Native is free only self-hosted.
- Native-speaker check of the no-name ask message in `src/App.tsx` (`ask`) and `T.micOff`.
- Parser: "aloo do gobhi ek" is ambiguous without commas. The number-before-noun reading wins.
- Native-speaker check: the "how much?" questions by unit in `PROMPTS` (`src/lib/parse.ts`): எத்தனை?, எத்தனை கப்?, எத்தனை பிடி?, எவ்வளவு?, कितने?, लगभग कितने कप?, कितनी मुट्ठी?, लगभग कितना?. Which unit each ingredient is asked in lives in `ASK_IN`. A bare "chutki" is still asked about in spoons, which Samyu is fine with.
- Parser: with no commas, a number between two known ingredients goes to the later one ("pattai rendu kirambu moonu" gives cloves 2, cinnamon no amount). Tamil says it both ways, so this stays until real recordings show which order elders use.
- Parser: a change word drops the whole last line. "maathu, sambar podi rendu spoon" also drops the oil and mustard said in that line. Fix: when the change names an ingredient from the last line, replace only that amount. Cost: the method text keeps the old amount.
- Parser: "thappu" (தப்பு, wrong) is the natural Tamil change word, and `CHANGE` lacks it. Tamil has only "maathu"; "galat" is Hindi. Do not add it as a plain list entry: a line that starts with a change word drops the last line, and "thappu illa" means "that's fine". Add it with "thappu illa" excluded, a test, and a native-speaker check. Bare "change" and "wrong" (and சேஞ்ச், चेंज) have the same problem: "colour change aagum" deleted the last line in a test. These need a line-start-only match.
- Command words: English words are also listed in Tamil and Devanagari script (ஓகே, ओके, வெயிட், डन), because speech engines write them that way. Those spellings are guesses; check them against real Gnani and Chrome transcripts. "டன்" (done) can also mean "a ton"; the end question catches a false end.
- Parser: only one vague amount is asked per line. A second one ("namak swad anusar") is asked after the elder's next line, which can be an unrelated step.
- Card, deferred: a "When it's made" line (festival, season, who made it). The app would ask one question after the elder confirms the end. Every Indian Community Cookbook Project recipe carries such a line. Cost: one more turn for the elder, and new prompts that need a native-speaker check.
- Phone test, asker's voice: on Android, check that the file picker reaches the WhatsApp audio file, and that a WhatsApp-sent file still lines up with the step marks.
- Phone test, cook mode: on Chrome Android, check that recognition hears "ruko" while a clip plays from the speaker.
- Native-speaker check of `PAUSE` and `RESUME` in `src/lib/parse.ts`, and `T.pause`, `T.resume`, `T.hold` and `T.held` in `src/App.tsx`.
- Cook mode, later: a timer button when a step says "N minutes" (`TIME` in `src/lib/parse.ts` already spots minutes and whistles).
- Unlisted ingredients: a filler word next to a number can still become a "check" row. Add the word to `NOT_NAMES` in `src/lib/parse.ts`.
- Kitchen noise, deferred until real recordings exist: a pressure-cooker whistle or TV opens a `turns()` clip, and cloud speech can invent words from it. Tune `VAD` first; a whistle filter guessed without recordings could cut a soft elder voice.
- Wispr path: if accuracy drops with the full `vocab()` list as `dictionary_context`, send only the names said so far in the call (needs a change in `src/App.tsx`).

- Accessibility: the card's voice player is the browser's `<audio>`, with a small play icon. An elder may want to replay it. One large "Play their voice" button would fix that.
- Name: check "Pakwaani" on the Play Store, `.in`/`.app` domains and the hackathon entry list. A web search found no app with that name; that is not a trademark search.
- Home form: on a phone, check that a tap on Ask with an empty dish focuses the field and shows the "required" bubble.
- Phone test: after "Send", check that WhatsApp delivers the text and link together with the audio file. If the text is dropped, the asker gets a voice note and no card.
- Phone test, interruptions: on Chrome Android and iPhone Safari, take a real phone call mid-call. Check that the call shows paused on return, that Carry on brings listening back, and that the voice clip skips the paused time. Headless walks only fake the hide and mic-mute events.
- Phone test, drafts: on Chrome Android, kill the browser mid-call, open the WhatsApp link again, Answer, and check the replay plays her voice and the card's clip runs through the join. iPhone Safari: check which format `MediaRecorder` gives; a non-WebM resumed call is joined as WAV (about 1.9 MB a minute).
- Drafts, deferred: deleting old drafts. One draft per recipe request is small, and End deletes it.
- Call pause, deferred: pause and continue by voice ("oru nimisham" is also a cooking time, and continuing by voice needs the mic open while paused); tap a caption line to remove stray chatter ("galat" removes only the last line).
- Phone test: the speech `network` restart is tested with a fake recogniser only. On Chrome Android, switch to flight mode for 2 s mid-call and check that listening comes back.
- Gnani credits: unknown whether they are charged per second or per request. Send a 2 s and a 10 s clip and compare the dashboard. Per second: silence trimming saves credits directly. Per request: fewer, longer turns save more.
- Gnani, later experiments: `topic` (one line: "a home cook dictating a recipe") and `previous_text` (the last turn) are context hints. `substitution_map` (10 rules) can fix a word it always mishears. Safari's MP4 clips could go to Gnani as `.m4a` with no WAV step (8 times smaller); untested.
- Spelling hints from edits, deferred (a Wispr Flow idea): an ingredient name the asker corrects on the card could join `vocab()` for the next call's `keyterms`. Cost: names saved in localStorage, and a wrong edit then biases every later call.
- Ring screen copy, Samyu's call: "hold the phone close, no earphones". Wispr found Bluetooth earbuds cut the first word. Needs a native-speaker check.
- Engine fallback, deferred: free Gnani credits end after one or two recipes, and the call then shows a "credits used up" banner. Falling back to another saved key, or to browser listening, would keep the call going. Cost: a change in the `turns()` clip handler in `src/App.tsx`.
- Long turns: a turn longer than 25 s is cut at 25 s and goes on in the next clip. Nothing is lost, and the card's voice is complete, but a word can split in two and a sentence becomes two lines. Fix: cut at the next pause after about 20 s. Cost: changes the tuned `VAD` timing in `src/lib/speech.ts`.
- Phone test, highest risk: on Chrome Android with no key, check that the card's voice clip is not silent. Android may give the mic to speech recognition only. Also check for a beep at each recognition restart, and for repeated or growing lines.
- Phone test: check how the `.webm` voice file arrives in WhatsApp on Android and on an iPhone (audio or document), and that "Add voice from WhatsApp" can pick it.
- Phone test: on an iPhone, check that Send opens the share sheet. The share text is now built before the tap, because Safari can refuse `navigator.share` after an await; not yet seen on a device.
- Phone test: check that the app's own speech does not fire the mic track's `onmute`, which holds the call.
- English-only text, not translated: the error banners (card not saved, broken link, engine errors, no speech recognition) and the error screen. Translate them in one pass with a native-speaker check, as the cook hints were.
- Cook mode gaps, not fixed: the mic listens for the whole wait, so a TV can say "next"; no timer for a timed step; a linked card with no Tamil or Hindi voice on the phone shows the step and says nothing.
- Break audit, limits: cook mode and resume decode the whole recording (about 11 MB of memory per minute at 48 kHz); abandoned drafts are never removed; no line tells the elder that the voice is recorded.

- Pricing: the deck's pricing slide shows the plan table under "Business model", marked proposed. The market slide's year-1 target (10,000 paying families × about ₹400 ≈ ₹40 L) assumes a 40/30/20/10 mix of Pack of 3, Pack of 10, Pack of 30 and abroad (at $19, about ₹1,600) and a 2% paid share; neither is measured. Only Samyu's own family has tested the app.
- Tidied steps: not yet run against the real Sarvam API (no key in this session). On the first real run, check that `reasoning_effort: null` turns reasoning off (Sarvam's docs give both `null` and `none`), and read the steps against the spoken lines.

## Insights

- Keyed listening sent the wrong audio until the first live Gnani call: every clip held the segment before it (often 2 s of silence), and her speech was dropped. A stopped `MediaRecorder` hands over its data after `stop()`, when `turns()` had already given the shared `chunks` list to the next clip. Each recorder now keeps its own list. Sarvam used the same clips, so it was hit too. Check: a headless call with a fake mic file and the engine mocked; the sent WAV went from 1.98 s at −91 dB to 5.7 s of speech.
- Keyless language support: Hindi is the only Indian language with reliable dictation on iPhone and Mac Safari. Chrome's speech demo lists `ta-IN`, `bn-IN`, `te-IN`, `mr-IN`, `gu-IN`, `kn-IN`, `ml-IN` and `hi-IN`, so Tamil should work on Chrome Android (untested). With a Sarvam key, Tamil works in every browser. If a third language is added, Marathi reuses Devanagari handling.

- `src/lib/recipes.test.ts` runs 13 recipe calls (sambar, rasam, ven pongal, thayir sadam, lemon rice, dal tadka, rajma, aloo paratha, masala chai, sooji halwa), in romanised and native script, against the ingredients each must give. It found 34 of 144 wrong. The worst: a pending "how much?" took the next step ("teen seeti aane do") as the answer, so turmeric showed 3 spoons and the step vanished. A number with a time word is never an answer now.
- "Lemon-sized" is handled: lemon is an ingredient, except right before "alavu" or "jitna". As an answer, "oru elumichai alavu" is "1 lemon-sized", not a spoon.
- After a question, a long line with no number used to be read as a non-answer and dropped. That lost rasam's key tip ("nurai vandhathum adupa off pannidunga"). An extra step is visible and editable; a lost one is not, so long lines are always kept.
- Romanised Tamil words take "in" endings: "neyyila" (in ghee), "ennaila" (in oil). Only these endings match, after an alias of 3 letters or more.
- Two rising numbers in a row are a range: "rendu moonu thakkali" is "2-3", not 3. The second number is at most double the first, so "do sau gram" is not a range. After a word that is no ingredient, Hindi "do" is the verb ("bhigo do teen ghanta" is 3 hours). Limits: a silent self-correction ("rendu, moonu") also shows 2-3, and "tamatar do teen pyaaz" reads as 2-3 onions.
- Cook mode hints are in Tamil and Hindi (native-speaker checked for Tamil). A hint that quotes a spoken command must name a word in the command lists in `src/lib/parse.ts`. "திரும்பச் சொல்லுங்க" read as carry on until திரும்பச் joined the repeat words, because its சொல்லுங்க is a resume word.
- Answers in her own unit win over the unit the question named: "konjam vellam" asks for spoons, and "arai cup" gives ½ cup. ml was missing, so "200 ml" of water became 200 cups. Jaggery lumps ("katti", "achu", "dali") are pieces and "urundai" is a ball. Other everyday units: old rice measures (padi, aazhakku, ulakku, kept as said, never converted), bunch (kattu, gaddi), sprig (kothu), drops (sottu, boond), packet, lota, and typed short forms (gm, kgs, ltr). A karandi, karchi or kalchi is a ladle; a chinna karandi a small ladle (for ghee, oil, rasam), a kuzhi karandi a big one. A chamcha is a big spoon, not tbsp. Also: suthu (a round of oil on a dosa), kopai (cup), thamlar (glass), tin, dabba (box), and "kai pidi" as a handful. A size word before any unit but a spoon stays on the card ("2 big glasses"); before a spoon it gives tsp or tbsp. All count as units only right after a number, so "aachu" (done) or "kattu" (tie) elsewhere is safe. Pav is a fixed 250 g, so it converts ("aadha pav paneer" is 125 g), but only before an ingredient or at the end of an answer; "chaar pav" is 4 bread rolls, a "check" row. "pav kilo" is ¼ kg. Size comparisons (matar jitna, paaku alavu) and a spoon's tip (nok, nuni) or a drizzle (dhaar) are vague and get asked about. Limits: "do pav butter mein seko" still reads 500 g butter; "moonu padi" read as 3 steps would show as 3 padi.
- "der" is feminine, so "थोड़ी देर" is a while and is not asked about. Masculine "थोड़ा देर" is Safari mishearing "thoda jeera" and is asked about.

- "Who knows the recipe" starts empty, with "e.g. Appa, Paati, Amma" as the placeholder. A default of "Amma" assumed the cook is a mother and hid Chrome's other suggestions. The Tamil demo is Appa's recipe for Arjun, the deck's story.
- The main demo button plays the Hindi sample; Tamil is the smaller "or in Tamil" link. Hindi browser listening works on Chrome and Safari; Tamil fails on Safari.
- The home screen opens on the brand, not a warning. The keyless accuracy note shows only with Settings open; the Safari "no Tamil" warning always shows. The demo button names no duration, because the scripted call runs about 40 s.

- Safari speech never marks a result final, and can resend a line after `abort()` with a word in front. `src/lib/speech.ts` commits a draft after 1.5 s of silence and drops repeats inside 20 s.
- Headless Chromium cannot run speech recognition. In browser walks, type lines into the call screen's type box instead.
- Playwright for walks: install it in a scratch folder with `PLAYWRIGHT_BROWSERS_PATH` set there, never globally.
- Vite allows one dev server per project. Reuse the running one on port 5173.
- `HACKATHON.md` (competitor notes, inferred scoring) stays out of the public repo through `.git/info/exclude`.
- An ingredient with no spoken amount shows "amount not said" on the card. The app does not ask about it, so the elder is not questioned about every pinch of mustard or splash of water. An unanswered vague amount shows the same label, not "to taste", because "to taste" is a guess.
- A line of only listening noises ("aama", "haan ji", "umm", "accha") is ignored unless the app just asked "is the recipe finished?". Elders say them often, and they used to become method steps. A line identical to the last step is also ignored.
- Done, change, yes and no words count only as a short line of their own: the phrase, fillers, and at most 2 other words. Cooks say "pyaaz ho gaya, ab tamatar daalo" and "kothichathum mudinjathu nu irakkidunga" mid-recipe; a looser match ended the call and lost the line. A line that starts with a change word, after fillers ("illa illa, maathu"), is always a change.
- Cloud speech is billed by seconds of audio (Sarvam: per second, 1 s minimum), not by bytes or format. So silence is the cost lever, and WAV only adds upload size. Opus is the least harmful lossy codec for speech recognition; MP3 is the worst. Converting Opus to WAV does not restore quality. A tidied reading costs about ₹0.04 in Sarvam 105B tokens, against ₹4.90 for 10 minutes of listening.
- Wispr Flow's "backtrack" idea, without a model: between two amounts, "actually", "sorry", "wait", "matlab", "I mean" or "illa illa" means the later amount wins ("rendu spoon sorry moonu spoon" is 3). A "wait" after a time ("paanch minute wait") is not a correction. We do not collapse repeated words, because "rendu rendu" means "two each".
- A comma, semicolon or "।" ends an amount, so "vengayam rendu, thakkali moonu" is 2 onions and 3 tomatoes. Typed and Wispr Flow text has commas. Browser speech has none, so there the number-first reading still wins.
- In the unlisted pass, a Hindi "do" right after a word is the verb "give" ("bhigo do", "dhak do"), not 2.
- A change line with an amount in it ("galat, tel do chammach") removes the last line and keeps the new amount. Before, the new amount was lost with the old line.
- A spoken self-correction ("moonu spoon illa illa naalu spoon") keeps the later amount. "innum" (more) is not a correction word.
- A number with a size word keeps the size, in a recipe line or an answer: "oru pidi" is 1 handful, "do chutki" is 2 pinches. Only a bare number in an answer defaults to spoons. A bare size word ("chutki hing") is still asked about.
- The card voice is 24 kbps Opus: about 4 MB for 30 minutes, against 27.5 MB at the browser's 128 kbps default (measured). WhatsApp's documented document limit is 2 GB; no consumer audio limit is published, so a long call stays far under any likely one.
- A resumed call's two recordings join byte for byte (`src/lib/webm.ts`): Chrome writes the Segment and Clusters with unknown size, so the second file's clusters go after the first with their timecodes moved. The result is about 100 bytes smaller than the two parts. Each recording has a random TrackUID; the join ignores it, because blocks name the track by number.
- The recorder hands over a chunk every second, so a crash loses at most about a second of voice.
- Playwright actions have no default timeout. Set `page.setDefaultTimeout`, or a missing element hangs the walk and looks like an app bug.
- `say()` settles after a capped time even with no end event. A walk once hung after "aama" when a reply was spoken right after `cancel()`; the cap never fired in 4 later passes, so the cause is unproven.
- A card link is outside input. `decodeCard` in `src/lib/store.ts` refuses a card the screens cannot draw, and `listCards` skips one. Before, one bad link blanked the app on every later visit, because the card was saved first.
- When the mic track ends mid-call (headset pulled, phone call), the browser stops `MediaRecorder` itself and `onstop` never fires again. `recorder().stop()` checks `state` first, or End hangs and the recipe is lost.
- Cloud turns are transcribed in order. Each request has a 20 s timeout (`TIMEOUT_MS` in `src/lib/engines.ts`), or one hung request blocks every later turn.
- A browser speech `network` error restarts listening after 1, 2 and 3 s. The 4th error in a row shows the banner. Any heard speech resets the count (`netFails` in `src/lib/speech.ts`).
- In cook mode the mic hears the speaker's own clip. Only stop words act during a clip. The clip stops when it has heard more stop words than the step's own text holds (`pauses` in `src/lib/parse.ts`), so the speaker's "thoda ruko, brown hone do" is spent on the echo and the asker's next "ruko" stops it. When the step text missed her "ruko", her echo stops the clip. "Chalo" carries on past it, but "repeat" would stop at the same word every time. So a voice stop undone within 4 s is kept as an echo spot for that step (`echoAt` in `src/App.tsx`), and later stop words within 2 s of it are ignored. A real wait lasts longer than 4 s, so it is never learned. The Stop button always works.
- The listener drops a short line that repeats the last one within 20 s, because Safari resends lines after `abort()`. That also dropped "aduthu, aduthu" and "ruko, ruko" in cook mode, so cook mode turns it off (`repeats` in `src/lib/speech.ts`). Cost: on Safari a resend can move a step twice.
- Opening a card link saves the card again with no audio. The link handler in `src/App.tsx` keeps the stored audio, or a second tap on the WhatsApp link would wipe the voice the asker added.
- "Remove from this phone" on the card is a hard delete with no undo, so it asks first. The elder's card screen does not show it.
- `tx` in `src/lib/store.ts` resolves on the transaction's `complete`, not the request's `success`. A full disk fails at commit, after the request succeeded.
- `crypto.randomUUID` does not exist on plain `http://` (a phone that opens the Docker app by LAN address). `finish` in `src/App.tsx` has a fallback id, and any failure in it still shows the card with the "not saved" banner.
- Only the latest `speak` reopens the mic. `say()` cancels the reply before it, and that reply's end used to reopen the mic while the app still talked.
- A tidy answer can land after the reader left the card. It is saved to its own card and reaches the screen only if that card is still open.
- A number before a vessel word ("oru paathiram la", "oru kadai la") counts the vessel, not the ingredient after it (`vessel` in `src/lib/parse.ts`).
- Forced-failure checks run against `npx vite preview --port 4173`, not the shared dev server: no hot reload, and no clash with another chat.
- Cook mode chaos walk: about 300 seeded random voice lines, echoes and button taps, with checks for a stop with no stop word, a clip start with no action (a loop), clips outside their step, and the button not matching the state. Seeds 7, 42 and 1234 were clean. Limit: it cannot tell a correct echo-ignore from a wrong stop on a step whose text holds "ruko"; fixed walks cover that.
- Another chat may edit `src/lib/parse.ts` in the same working tree. Check `git status` before touching it.
- Cookbooks write "salt (to taste)" for readers who already cook. Our reader cannot cook yet, so "thevaikku" and "swad anusar" still get the spoons question, once. A reply with no number moves on aloud. If the reply names the asked ingredient again, it counts as the answer only when it is 3 words or fewer; a longer line is the next step. No source gives a standard size for mutthi, katori or pidi, so the card shows the size as spoken and never converts it to grams.
- The Indian Community Cookbook Project has no licence (only "©2025 by" its founders). Do not copy its recipes into samples. Credit it as related work only.
- The oral-recipe dataset paper (arXiv 2509.16286) names missing audio narration as the gap in recipe datasets. Per-step voice in cook mode answers that gap. Lead the pitch with it.
