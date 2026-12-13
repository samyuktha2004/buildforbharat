# Pakwaani: rules for coding agents

Pakwaani turns a recipe said aloud by a family cook (Tamil or Hindi, mixed with English) into a recipe card with the cook's own voice. Read PRODUCT.md first. It holds the users, the story and the brand rules.

## Where facts live

Each fact is in one doc. Change that doc in the same commit as the code.

| Doc | Holds |
|---|---|
| PRODUCT.md | Users, purpose, positioning, brand voice |
| PRD.md | Feature rules, engines, storage, business model, open items, insights |
| DESIGN.md | Colours, type, buttons, states, elder accessibility |
| README.md | Judge quickstart, tech stack and why, checks |
| HACKATHON.md | Event rules, criteria, jury, prepared answers |

Local only (in `.git/info/exclude`): SUBMIT.md, research_notes/, reports/.

## Architecture

A static Vite, React and TypeScript page. No accounts and no database. Cards and audio stay on the device.

| File | Job |
|---|---|
| `src/App.tsx` | All screens: ask, ring, call, card, edit, cook, demo |
| `src/lib/parse.ts` | Rule-based parser: ingredients, amounts, vague words, commands, signs (`CUES`), recorded prompts (`PROMPTS`) |
| `src/lib/method.ts` | Sarvam tidied readings, and `checkMethod`, which refuses any reading that changes what was said |
| `src/lib/speech.ts` | Listening, turn cutting (`VAD`), `say()` for recorded and phone-voice lines |
| `src/lib/engines.ts` | Optional Sarvam, Gnani and Wispr keys in the browser, and the server probe |
| `api/stt.ts` | Vercel function: holds the Sarvam key for phones with none |
| `src/lib/store.ts` | IndexedDB cards and audio; checks a card that arrives in a link |
| `src/lib/webm.ts` | Joins two recordings without re-encoding |
| `src/cardImage.ts` | The card as a PNG for sharing |
| `src/lib/samples.ts`, `seeds.ts` | Scripted demo calls; sample cards for the "Other kitchens" shelf |
| `src/lib/food.ts` | Diet (Jain, Veg, Egg, Non-veg), kcal and protein from a food table, servings scaling, kitchen match, taste profile |
| `scripts/sample-voice.mjs` | Makes generated files. Never edit them by hand: `promptClips.ts` and `public/prompt/*.mp3` (`--prompts`), `sampleHeard.ts`, `sampleMethod.ts` (`--method`) |

## Checks

```bash
npm test          # node --test over src/lib/*.test.ts
npm run build     # type-check and build
npx oxlint src    # lint, as CI runs it
```

CI (`.github/workflows/ci.yml`) runs these, then `docker compose up` on a fresh clone with no `.env`.

## Rules that bite

- The parser never guesses an amount. It asks once, or the card shows "amount not said".
- With no key, steps stay in the cook's own words. Nothing pretends to translate.
- A tidied reading that fails `checkMethod` falls back to the spoken steps. Make a check stricter only after a live Sarvam run on both samples still passes.
- A new parser word is checked by `aliases.test.ts`: every alias must catch its own ingredient, and no alias may belong to two. A word with a known look-alike adds one line to `src/lib/fixtures/everyday-<lang>.txt`, which must name no ingredient. A word that depends on context ("palak keerai", "thengai, paal") still gets its own test.
- A new ingredient needs its name clips: `node --env-file=.env scripts/sample-voice.mjs --prompts` (Gnani, the app's voice). It makes only clips that are missing or whose words changed; `promptClips.test.ts` fails CI until it is run.
- Elder screens: no technical words, native line first and English under it, buttons at least 64 px (DESIGN.md).
- The deck never names a competitor.

## Status

- Built: everything in PRD.md "Core flow", "Engines", "Judge support" and "Storage".
- Planned, not built: paid packs, public archive, voice consent, server sync, Story mode (PRD.md "Business model", "Out of scope").
- Next milestone: the finale demo, 13 Dec. Its numbered list is PRD.md "Open items → Finale".
- After that: PRD.md "Open items → After the hackathon", which includes the native-speaker word checks.
