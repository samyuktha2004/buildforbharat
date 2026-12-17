# Product

<!-- impeccable:product-schema 1 -->

Feature rules and open items live in [PRD.md](PRD.md). The look lives in [DESIGN.md](DESIGN.md). This file holds the product truth that design work must keep.

## Platform

web

Mobile web first. Android Chrome is the target. iPhone Safari works, but Tamil listening needs a key there.

## Users

- **Asker:** a young person away from home for study or work. They miss home food and cannot cook it. They live in a different time zone from the family, so they cannot wait for a call to cook. They type three fields once and send a link.
- **Speaker (the elder):** whoever cooks for the family: a parent, a grandparent, the family cook or a helper. Speaks Tamil or Hindi, mixed with English. Cannot or will not type: no Tamil or Hindi keyboard, weak eyesight, shaky hands or an injured hand. Only taps and talks.

Copy and plan names never assume the speaker is a mother.

## Product Purpose

Pakwaani turns a recipe that lives only in an elder's voice into a card the family keeps. The card holds the amounts, the steps and the elder's own voice for each step.

Success: the asker cooks the dish from the card, hands free, without calling home.

## Positioning

Pakwaani is explained as one story. Design work follows this story, in this order:

1. Arjun lives away from home and misses Appa's food. They are in different time zones, so he cannot wait for a call each time he cooks.
2. Arjun sends Appa a link for his favourite dish.
3. Appa opens it like a phone call and talks. He does not type.
4. Appa says "konjam" (a little). Pakwaani asks at once: "a little means how much?". Arjun would not know.
5. A documented recipe card, with Appa's voice, goes back to Arjun.
6. Arjun cooks hands free. He says "next", "repeat" or "back". He does not scroll a card or scrub a WhatsApp voice note with messy hands.

The claim a neighbouring product cannot copy: the call asks about a vague amount instead of guessing, and cook mode plays each step in the cook's own voice by spoken command.

Against creator recipe-video apps with a hands-free step mode: they teach a stranger's recipe from a catalogue. Pakwaani keeps the one recipe no catalogue has, in the voice of the person who cooks it. Video still wins on showing technique (colour, texture, the size of a "pinch"); Pakwaani has no picture of a step today.

## Operating Context

- The ask link and the card travel on WhatsApp. The bar is a free WhatsApp voice note: the product must beat it on vague amounts, finding a step with busy hands, and keeping the voice.
- The elder's phone sits on a kitchen counter during the call. Interruptions are normal: a phone call, a visitor, the TV.
- The asker cooks with wet or messy hands, so cook mode works by voice.
- Time frame: the hackathon is over. Work follows PRD.md "Open items → After the hackathon" and serves real families, not a stage demo. The paid packs, public archive and voice consent flow are planned, not built.

## Capabilities and Constraints

- Today: no account, no database, no payments. One small server function (`api/stt.ts`) holds a speech key for phones with none. Cards and audio stay on the device in IndexedDB.
- Listening: browser speech by default. Sarvam, Gnani or Wispr keys are optional and live in the browser.
- The parser is rule based. It never guesses an amount: it asks once, or shows "amount not said".
- With no key, the steps stay in the speaker's own words. The app does not pretend to translate.
- Languages: Tamil and Hindi only, for now.
- Out of scope: Story mode for non-recipe family stories, and server sync.
- Open, owner's call: pricing, the voice provider, and a paid speech key once the free Sarvam credits run out (PRD.md, "Open items").

## Brand Commitments

- Name: Pakwaani (*pakwan*, home dish, + *vaani*, voice).
- Copy voice: family, plain and warm. Short lines, the way a grandchild talks to a grandparent. No technical words on elder screens. Native line first, English under it.
- Asker and judge labels say "demo" or "sample", never "call". The elder keeps the call look, because it is the one tap every elder knows.
- The deck names no competitor. It positions Pakwaani by what it does.

## Evidence on Hand

- Scripted samples: a Hindi and a Tamil demo call (`src/lib/samples.ts`, `public/sample/`). The sample voice is AI (Sarvam Bulbul) and is labelled as a sample.
- Accuracy: 13 scripted recipe calls, 144 of 144 ingredient checks (`src/lib/recipes.test.ts`). These are typed lines, not recordings.
- One real 70 s Tamil voice note: all 13 ingredients found (`src/lib/parse.test.ts`).
- Users: Samyu's own family, and three people at the finale venue who filled in an ask for Amma (photos on the stage deck's `tried` slide). There are no user quotes, testimonials or usage numbers. Do not invent any.
- Market figures in the deck are targets, not measurements.

## Product Principles

1. **Ask, never guess.** A vague amount gets one question. An unanswered one says so on the card.
2. **The elder only taps and talks.** One main action per elder screen. Never a dead end that asks the elder to type.
3. **Her words stay one tap away.** Tidied steps never replace what was said.
4. **Nothing said is lost.** Drafts survive a crash, a pause or a reload.
5. **Hands free beats a better screen.** Cook mode works by voice first, buttons second.

## Accessibility & Inclusion

- Elder screens: body text 22px or larger, tap targets 64px or larger, native script first.
- Many elders read without glasses and cannot read English. Spoken prompts back every key line.
- Many phones have no Tamil browser voice, so fixed lines play as recorded clips.
- Voice first, not voice only. Every spoken question also shows on screen, and amount questions have tap answers, for an elder who hears poorly. Not yet tested with a hearing-impaired elder or with real tremor.
- WCAG AA contrast at minimum. DESIGN.md records the measured ratios.
