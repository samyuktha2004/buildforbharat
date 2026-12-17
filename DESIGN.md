# Pakwaani: design system

Product rules live in [PRD.md](PRD.md). This file holds the look. Tokens live in `src/index.css` `:root`, plus the two display blocks under it (bigger text, strong colours). A value anywhere else is a defect.

## Product, in one view

- **Job:** turn an elder's spoken recipe into a card the family keeps.
- **Two users, two jobs.** The asker types three fields once. The elder only taps and talks.
- **Six screens:** Home (asker), Recipes (asker), Ring (elder), Call (elder), Card (both), Cook (asker, one step at a time).
- **The elder rule:** one dominant action per elder screen. Body 22px or larger. Targets 64px or larger. Native line first, English under it.
- **The asker rule:** the fewest fields to a sent link. The demo is one tap from the first screen.

## Concept

**A phone call that becomes a letter.**

- **Live things are light on a dark kitchen counter:** the ring, the status bar by the call timer, the question bubble, the buttons.
- **Kept things are paper:** the ask postcard, the heard lines (captions), each heard ingredient as a paper slip, the recipe card, saved recipes.
- **Cohesion rule:** paper lifts off the counter with a drop shadow. Asker paper (postcard, cook step) also tilts slightly. Slips and captions lie straight: the elder reads them while talking, often without glasses. Light never has a shadow. A thing that is neither paper nor light does not belong.

Each piece and the mark it borrows:

| Piece | Borrowed from |
|---|---|
| Ask form | Postcard, with a postage stamp that shows the language |
| Ring screen | Phone incoming-call screen. The dish sits on the asker's postcard: paper with grain, the Home postcard's language stamp, tilted 1deg. Under it, two lines with drawn icons say what the call does: it asks when an amount is unclear, and the asker gets a card. Tried: a caller avatar circle (Motion, below) |
| Heard ingredient | Paper slip dropped on the counter, with grain (`--grain`) and a cut edge under it (`--slip-edge`), so it lifts off the counter. Above the slips, a running count ("3 things · 2 steps"): the call gets somewhere between questions |
| Vague ingredient | Slip circled in red pen (dashed), "?" for its amount. While the question about it is open, the slip turns saffron like the bubble. An answer makes it a plain slip with the amount; "go on" or no answer leaves the red pen |
| Sample tag | Red rubber stamp reading "Sample". Under it, a `.hint` line credits the voice: "Appa's voice here is AI (Sarvam Bulbul). Pakwaani talks and listens with Gnani." Plain words first: a newbie does not know the vendor names. Sample calls only: a real call has the real voice and the browser or keyed engine. |
| Sample talk | A sample's captions show both sides in order, each with an English line: the app's lines as small saffron bubbles, the elder's as paper text under a small name label. The top question bubble is hidden, so a question stays in the history after its answer. A judge who reads neither script follows the ask and the answer. The English is `SAMPLES[lang].en`, written by hand. A real call keeps the steps-only captions. |
| Recipe card | Kitchen recipe card: grain, a turmeric stain in the bottom-left margin (behind the last step it muddied the text), a filter-coffee tumbler ring (`src/assets/ring.svg`) mostly off the top-right edge behind the postmark, and the postmark. Ring and stain are one CSS background layer on `.card::before`, under 20%, hidden with Clearer colours. Not an `<img>`: a background loads after the text, and one that fails draws nothing, never a broken-image box. The ring (under 4 KB) is inlined into the CSS, so it needs no request. The postmark's centre line is PAKWAANI, the post office, so any screenshot of a card names the app. The method has the red margin rule of an Indian ruled notebook: step numbers left of it, steps right, `--postal` at 55%, on the shared image too. It costs 12px of text width, 4px below 340px. Rejected as ornament or clutter: kolam borders, tape, dog-ears. Wear: each Done in cook mode adds one mark (drip, thumbprint, grease, smear; `src/lib/wear.ts`), up to 8, at 0.20 to 0.28 opacity. Each sits on an edge zone chosen to clear the text and the last link, and the same card id always gets the same marks. The card image draws them too. "Plain card" in the display buttons hides all wear: it shows only on a card the asker reads, once any card on the phone has been cooked, and not under Clearer colours, which hides wear already. The image ignores it |
| Made it | The asker's tally under the byline, in `--hand` and `--pen` blue like their notes: "Made by Arjun ✓✓", one tick per Done in cook mode, five at most, then "+N". Under it, after each new cook, a pen-blue underlined link "Tell Appa you made it, in your words →" opens WhatsApp with a thank-you the asker can change before sending. It lives in the header, not the sticky cook tray: a second big button there covered more of the card. Kept on this phone only (`pk.made.<id>`, `pk.told.<id>`) |
| Shared card image | The same card on paper, 1080px wide, drawn on a canvas in `src/cardImage.ts`: title, byline, postmark, ingredients, method, stain, and a footer with the app mark, "Pakwaani" and the home link. Colours and fonts come from the tokens. It is laid out at 720px and drawn at 1.5x: WhatsApp shows it about 390px wide, so 40px body text reads near 22px. Laid out at 1080, body read at 14px and labels at 9px. The cost is a taller image. The postmark is drawn as an SVG image, which cannot load web fonts, so its letters fall back to Georgia |
| Top bar | The app mark and "Pakwaani" in `--hand` saffron, on every screen but Home (Home has the big brand). Not a link: a tap mid-call must never leave the call |
| Saved recipe | Card edge in a recipe box: the top of a ruled index card, with the dish in `--hand`, "Appa's recipe" in italic serif on the right (it wraps under a long dish), and the `--postal` header rule across the bottom. "Your recipe box" sits under the lede, above the postcard: a returning asker opens the app to cook. Each Done in cook mode adds a small cancelled postage stamp beside the dish (three at most, then "+N"), so the most-made dishes show at a glance. It shows the latest 3; the rest fold into "▸ N more recipes", the same fold-out as "In her words" |
| Waiting ask | The same card edge with no rule, edged in red pen (dashed), like a vague slip: a recipe not yet known. Above the recipe box, with no heading: "Asked Amma today" says it. A "No reply yet" rubber stamp in `--postal` sits beside the dish. "Remind Amma" (ink-filled pill, the slip's one action) reopens the same WhatsApp message; "Stop waiting" drops it. Kept in `localStorage` (`pk.asks`); it goes when a non-sample card for the same ask (`draftId`) is saved |
| Recipes screen | The post office's sorting rack, under the recipe box. One rack per course, under a row sign in spaced `--sans` capitals (`.course-head`, `--cream-2`). Each rack is a dark frame holding a 2-column grid of slots; each slot is a deep shadowed hole (`--shadow-in`) holding a paper card pulled half out, with the dish in `--hand` (`--t-3` below 960px: at `--t-4`, "Kondakadalai" broke mid-word at 360 and 390), "Paati's recipe" in italic serif and the red "Sample" stamp in `--postal`. A `--postal` enamel plate with the town in spaced capitals covers the slot's front edge. Hover or tap pulls the card up 10px. Reached from Home by the underlined "Recipes from other kitchens →". Rejected: a card grid with photos, because the archive has no photos; one rack sorted by town, because an asker looks for a dish to cook, not for a place |
| How it works | Home, under everything else: four beats in story order (they answer like a call, it asks, their voice stays, cook hands free), each with the real app piece it names (the Answer dot, a red-pen slip and the question bubble, a voice row, the spoken words), then "No account · Stays on your phone · Sent on WhatsApp" in `--hand` and "Hear a demo first →". One column on a phone; two columns from 960px. A visitor who wants the story scrolls; the asker who came to ask never has to |
| Demo | One `--saffron`-edged banner on Home: "▶ Hear a demo" on its own row, then two equal language pills. One tap, but quieter than the green Ask: a saffron `.big` fill there outranked the asker's real task |
| Question | Speech bubble from the caller, with a speaker icon in its own ink: tap to hear it again |
| Elder's card | Send comes first, above the card: the elder's job ends when the card is sent |
| Cook screen | The card propped up on the counter, read by the asker. Under the title, a step strip: one bar per step, done steps cream, this step saffron. Then that step's ingredient slips, then the step on a notebook page: the number in `--hand` left of the card's red margin rule, the text at `--t-5`. A saved Tanglish or English reading leads, with her words under it; she still speaks every step. The screen is one phone height. A step too tall for its page drops to `--t-4`; one still too tall scrolls (keyboard too: the page is a focusable region) under a fade at its foot. The tray holds the listening bars at `--t-5` beside the voice words, then Back, Stop and Next. Tray words and buttons lead with English, her word under: native-first is the elder's rule, and this reader may not read the script. Slips are `--t-2` here, with the English name and "amount not said" inline. The heard command shows for 1.5 s beside the title ("அடுத்து ✓"). An amount asked by voice answers in a saffron bubble under the step strip, the app's voice like the call's question, for 8 s. Before the reader moves, a hint line takes that place: "Screen stays on. Ask 'how much rice?'". Both take height from the step, which then fits one size down. The display toggles are not shown in cook mode; the card keeps them. After Done the card opens at its top, on "Made by" and the thank-you link |
| Heard note | Under the Ingredients heading on the asker's card, in italic `--ink-soft`: "Written down by the phone as Paati spoke. If a word looks odd, ask Paati." Speech can mishear a word into another real word ("vara milagai" became "one week chilli"); the reader should know who to check with. Not on samples or the elder's card |
| Reading pills | Paper pills on the card, like the postcard's language pills: the reader picks the script they read |
| Timing note | Red pen in the margin beside a step: "3 whistles", "10 mins", read from her words, so the timing shows even when a step reads wrong |
| Asker's notes | "Arjun's notes" under the method, in `--hand` and `--pen` blue: a second hand on a handed-down card, the way a student writes in ballpoint. The asker writes them in Edit card. Her steps never change for them. Shown on the card, the shared image, Copy text and the `#card=` link. With no asker name: "My notes" |
| In her words | A fold-out under tidied steps, ▸ when closed and ▾ when open: her own lines stay one tap away |
| Spoken amount | Her phrase in quotes under the amount ("ஒரு கப் துவரம் பருப்பு"), on the card and the shared image. Hidden when it only repeats the name or the amount: a one-word quote beside a long Tamil name ran off the card's edge at 390px |
| App mark | A paper plate from above on the counter, with five `--postmark` voice bars on it: her voice served as food. Files: `public/favicon.svg`, `public/apple-touch-icon.png` (no corner radius: iOS adds it). Bars stay blue: saffron on paper is about 1.9:1 and vanishes at 16px. A steaming bowl read clearest but said only "food" |

## Colour roles

Ground is 80% of a screen, paper 15%, accents 5%. Green and red appear only on buttons; green also lights the voice bars and the Answer ring, the call is live.

| Token | Value | Job | Never | Contrast |
|---|---|---|---|---|
| `--counter` | #1C1308 | Page ground | Text | |
| `--counter-2` | #2A1E10 | Raised surface on the ground: fields, settings | Paper | |
| `--cream` | #F3E7CF | Main text on the ground; status notes on Ring (lines saved, recipe already given), weight 600 | On paper | 14.6:1 |
| `--cream-2` | cream 75% | Secondary text on the ground; "✓ saved" by a key; on the Call screen, also the timer, hints and half-heard captions | Body over 3 lines | 8.75:1, 8.02:1 on `--counter-2` |
| `--cream-3` | cream 60% | Tertiary text on asker screens: hints, section labels | Anything to act on; text on the Call screen | 5.99:1 |
| `--line` | cream 45% | Field and chrome-button borders on the ground; dashed, the hold and "start again?" boxes | Text, secondary-button borders | 3.90:1 |
| `--raised` | cream 20% | Secondary-button fill (`.ghost`, `.type` button), with a `--cream-2` border | Fields (they use `--counter-2`) | fill 1.73:1 on the ground, border 8.74:1, cream text 8.67:1 |
| `--raised-quiet` | cream 12% | Fill of chrome buttons and off pills on the ground | Secondary buttons | fill 1.35:1 on the ground, cream text 11.1:1 |
| `--ink-raised` | ink 22% | Secondary-button fill on paper (`.card .ghost`, step tools), picked step | Off pills | fill 1.56:1 on paper, ink text 8.95:1 |
| `--ink-raised-quiet` | ink 12% | Fill of off pills, the play bar and unpicked steps on paper | Secondary buttons | fill 1.26:1 on paper, ink text 11.05:1 |
| `--paper` | hsl(43 52% 91%) | Postcard, slips, card | Ground | |
| `--ink` | #2A1E0E | Text on paper | Ground | 14:1 |
| `--ink-soft` | #5A4B30 | Secondary text on paper | | 7.25:1: the elder reads her card's "amount not said" lines |
| `--placeholder` | #8A7F6A (#6B6455 in Clearer colours) | Example text in an empty postcard field | Typed values, any text under 24px | 3.38:1 at 26px, large text |
| `--ink-line` | ink-brown 60% | Field underlines and rules on paper | Text | 3.10:1 |
| `--saffron` | #E8A33D | Voice: brand, ring, question bubble and the slip it asks about, hearing bar, demo banner edge, Cook (it plays her voice) | Error, status notes | 8.5:1 both ways with counter |
| `--green` | #1E7E48 | Go: Answer, Ask, the elder's Send. On the asker's card, Share is a ghost button: Cook is the one fill | Text on the ground | 5.08:1 with white |
| `--red` | #B3261E | End the call | Errors in forms | 6.54:1 with white |
| `--postal` | #8B3A2A | Red pen on paper: stamp, vague slip, form hint, timing note | On the ground | 6.58:1 on paper |
| `--postal-lit` | #D2634F | Rubber stamp on the ground (sample tag) | On paper | 4.92:1. Under the Call screen's 7:1 on purpose: it shows only in a sample, which no elder reads, and a 7:1 red reads pink |
| `--postmark` | #2A4A78 | Card postmark | Anywhere else | 7.66:1 on paper |
| `--pen` | #1F3F9A | The asker's notes on the card | Her words, UI | 8.05:1 on paper |
| `--warn` | #4A2A12 | Banner fill | | cream on it 10.5:1 |
| `--focus` | saffron on the ground, `--ink` inside `.postcard` and `.card` | 3px focus ring | Saffron on paper | saffron on paper 1.85:1 fails; ink 13.96:1 |
| `--on-fill` | #FFFFFF | Text on green and red buttons | On the ground | see green, red |
| `--ground` | counter + two brown radial gradients | Body background | | |
| `--shadow-1`, `--shadow-2` | black 35%, 45% | Lift for slips and rows; postcard and card | On light | |
| `--grain`, `--slip-edge` | noise at 12%; ink 14% on paper | Grain layer under the paper colour (slips, ask slip, cook step; the card keeps its stronger layer); a slip's cut edge | Ground; Clearer colours drops the grain | ink on grained paper above 12:1 |

Allowed values outside the tokens, each because the file cannot read `src/index.css`: `public/404.html` (the host serves it without the app), `public/favicon.svg` and `public/og.png` (the plate is #F4EDDC with a #C9B994 rim), and the Clearer colours block.

Status signals and their second channel:

- Vague amount: red dashed outline and a "?" in place of the amount.
- Call status: one thick bar after the timer. Green glow while recording, saffron pulsing glow while it hears speech, grey on hold. The captions show the words, or "…" while a keyed engine works. Before the first step, a "Listening" line.
- End asked: the question bubble shows, and Wait and End become "No, continue" (green) and "Yes, finish" (red), each with its label.

## Type

Three roles, each with one job:

- `--sans`: UI and live speech. System font. Indic text uses the phone's own Noto Sans Tamil or Devanagari. It is not loaded from the web: Android, the target, ships these fonts, so loading them would add weight on slow networks for no change.
- `--serif`: paper body. Lora, then Noto Serif Tamil and Devanagari.
- `--hand`: handwriting: brand, titles, names and dishes a person wrote. Not the Ring headline: the elder reads it first, so it is `--sans` 700. The headline is the asker's name, as on a phone's call screen, because the name is why the elder answers; the dish sits under it at the same size. Answer sits 40px below the text. With no asker name, the dish is the headline. Caveat, then Noto Serif Tamil and Devanagari. Caveat has no Indic glyphs. Without the Noto fallback, a dish typed as "ரசம்" fell to a system font.

Loaded weights: Caveat 600; Lora 400, 600, italic 400; Noto Serif Tamil and Devanagari 400, 600. Set no other weight on a serif or hand face; 700 would be faked. The font stylesheet does not block the first paint: on a slow network the page shows in system fonts, then swaps.

Scale: minor third (1.2) from 22px. `--t-6` skips two steps (38, 46) so display type stands well clear of reading text.

Leading: `--lh-body` 1.45 for text that wraps, `--lh-display` 1.1 for display type and short wrapping lines (saved rows), `--lh-tight` 1 for one-line labels and buttons.

| Token | px | Use |
|---|---|---|
| `--t-1` | 15 | Stamp tag, small caps labels on the card, key status |
| `--t-2` | 18 | Asker labels, secondary lines, banners, timing note (she reads it while she cooks) |
| `--t-3` | 22 | Body, buttons |
| `--t-4` | 26 | Live captions, cook step, handwritten field values, saved rows |
| `--t-5` | 32 | Postcard heading, stamp glyph |
| `--t-6` | 55 | Brand, card title, Ring caller name and dish (sans 700: the elder reads them without glasses) |
| `--t-7` | 66 | Brand on wide Home |

The English line under a native line is `max(0.7em, --t-1)`, at 75% opacity, or full opacity on green and red, on paper, and in a `.hint` (already `--cream-3`; faded again it fell to 3.9:1).

## Space and shape

- Spacing steps: 4, 8, 12, 16, 20, 24, 32. 20 is the phone side gutter.
- Radii: `--r-paper` 4px for anything paper; `--r-field` 12px for fields, panels and a button joined to a field (`.type`); `--r-button` 32px for `.big`, half its 64px height, so a one-line button is a full pill and a two-line one keeps the same corners; `--r-pill` 999px for one-line chips and pills; bubble 20px with one 4px corner (speech tail). `--r-pill` on `.big` turned two-line buttons (92 to 120px tall) into ovals.

## Button roles

Each button has one role. The role sets its look; the colour inside a role says what it does.

| Role | Look | Where | Rule |
|---|---|---|---|
| Primary | `.big` filled: green go, red end, saffron her voice | Ask, Answer, Send, Cook, End, Next, Yes, No | One per view, except a choice pair (Yes and No), which shows both fills |
| Secondary | `.big.ghost`: `--raised` fill, `--cream-2` border. On the card (paper): ink text, `--ink-soft` border, `--ink-raised` fill; the ground's cream was 1.04:1 there, and ink 8% (1.17:1) read as bare paper | Wait, Change that line, amounts, Edit, Share, Copy, cook Back and Repeat | Always filled. An outline alone read as a box round text, not a button, to an eye of 70 |
| Choice | `.pill`: quiet fill when off (`--raised-quiet`, on paper `--ink-raised-quiet`), cream or ink fill when on | language, engine, reading | Off has a fill too: a bare outline on its own ground read as a box round text |
| Chrome | 44px pill, `--raised-quiet` fill, `--line` border, cream 600 `--t-2` | A+ Bigger text, Clearer colours, Voice to text, Close | Quieter than every action. One rule in the CSS for all four |
| Link | underlined `--cream-2` text, 44px tall | other demo language, Remove from this device, Start again | Rare or costly actions only. With the ▶ quote on an ingredient row and the ▸ folds, the only controls with no fill: the underline or the glyph is the cue, and a fill on every row would clutter the card |
- Column: 430px on phones and for Ring and Call; 640px for the card.
- Call: Wait and End sit in a full-width `--counter-2` tray, stuck to the bottom of the screen, with a `--line` top border. Without it, 12 ingredient slips pushed them below a 640px screen. Below 340px they stack: two side by side made End 324px wide at 195px. The two halves stay equal (`minmax(0, 1fr)`, 12px sides): "ஆமா, முடிச்சாச்சு" is one long word that pushed Yes past the gutter at 360px.
- Asker's card: Cook sits in the same tray, stuck to the bottom, so it stays one tap away while the asker reads. Under the card, Share is full width, and Copy and Shopping list sit side by side (`.pair`). Below 340px they stack, and the tray stays under the card: pinned at 195px, it covered 40% of the screen. Five stacked full-width buttons read as one undivided wall. Read-only ingredient rows sit 8px apart; edit rows keep 12px, because they hold fields and Remove links.
- Home from 960px wide: two columns in 1040px. Pitch, demo and settings on the left; the postcard and both CTAs on the right, so they sit above the fold at 1280 x 720.
- Recipes from 960px wide: the same 1040px container. Racks fill it with as many 190px slots as fit (4 at 1024). Prose, the recipe box and the shopping list stop at 60ch. The recipe box and the shopping list sit side by side, so the open list grows beside the box, not above the shelf. The other screens keep the 430px phone column: they show one card or one call.
- Recipes sections: three, in task order: yours (recipe box and shopping list), "For your taste", "From other kitchens". Each starts after a `--line` hairline and 24px, under a `--t-5` hand heading, so a section heading outranks the rack signs. The page title is `--t-6`. The shopping list folds to one plain paper slip ("▸ Shopping list · For Lemon Rice, Rajma · 8 to buy"; past 2 dishes, "+N"): open, it was 800px between the box and the shelf. It names its dishes so the folded slip says what it plans. It has no index-card rule, so it does not read as a fourth recipe. Rack slots carry no "on your list" mark: the card's own button says it. The calorie note closes the shelf as a footnote. An empty recipe box offers "Ask someone in your family →", back to the Home postcard.
- Shelf filters: each group carries a `--t-1` label (Diet, Cuisine, Goal); from 960px the labels sit in one 72px column, so the three chip rows start on one edge. "What's in your kitchen?" carries the ▸ fold mark, so it reads as a control, not a heading. On a phone each group is one swiped row, so the chips do not push the cards down. On a screen with a mouse they wrap: a mouse cannot swipe a row with a hidden scrollbar.

## State matrix

| Component | Default | Hover (pointer only) | Pressed | Focus | Disabled | Other |
|---|---|---|---|---|---|---|
| `.big` button | fill token, white or counter text | brightness 1.08 | scale 0.98 | 3px `--focus` outline, 2px offset | 40% opacity, hint text says why | Form submit buttons never disable. A tap on an incomplete form focuses the empty field and shows the browser's "required" bubble, and only then the red-pen hint that names the field: shown on arrival, it read as an error |
| `.red` End | `--red` | as `.big` | as `.big` | as `.big` | | Tap asks "Is the recipe finished?". Wait and End then become two `.big` buttons in the same row: No (`.green`, carries on) and Yes (`.red`, ends). Yes sits where End was, so it ignores taps for 1 s and shows it (`.arrive`, 40% to full): a double tap on End does not finish the call. A spoken yes or no works the same. A sample call's script waits while they show |
| `.answer` | `--green` circle, 96px, the word under it (பேசுங்க, बोलिए, Answer under that) | brightness 1.08 | scale 0.96 | as `.big` | | Ring pulse comes from the circle. The word means the copy's "green button" is not a cue by colour alone. Pinned to the bottom (sticky) with a backdrop blur, no fill: a long name, a short phone or big text never pushes it off screen. |
| `.pill` | `--raised-quiet` fill, `--line` border | border `--cream-2` | scale 0.98 | as `.big` | 40% | On: cream fill, counter text (on paper: ink fill). Pending (engine tapped, no key yet): dashed `--cream-2` border, its one key box shows below |
| field on ground | `--counter-2`, `--line` border | | | as `.big` | | |
| field on paper | `--ink-line` dashed underline | | | as `.big` | | Placeholder `--placeholder`, italic, weight 400 |
| `.saved-row` | paper, shadow, tilt ±0.4deg alternating | lifts 2px | scale 0.98 | as `.big` | | |
| `.question` (button) | `--saffron` bubble, `--counter` text, speaker icon | | scale 0.98 | as `.big` | | Tap replays the question aloud |
| Reading pill (`.card .pill`) | `--ink-raised-quiet` fill, `--ink-line` border, `--ink` text | border `--ink-soft` | scale 0.98 | as `.big` | 40%: no key and no saved version. A line under the pills says a key unlocks them. The script pill never disables: with no tidied version it shows the spoken steps | On: `--ink` fill, `--cream` text |
| `.type` button | `--raised` fill, `--cream-2` border, 64px, `--r-field` | brightness 1.08 | scale 0.98 | as `.big` | | |
| link button (`.demo-alt`, `.judge`) | `--cream-2`, underline | `--cream` | | as `.big` | | |
| Amount buttons (`.amounts .big.ghost`) | four in a row under the "how many?" bubble: number, native unit under it | as `.big` | as `.big` | as `.big` | | Shown while an amount question waits, not in a sample, not for "how much?". A tap sends the same answer as speech (½ sends "half") |
| Change (`.change`, `.big.ghost`) | under the captions, native word first (மாத்து, बदलो) | as `.big` | as `.big` | as `.big` | | Shown once a line exists, hidden while an amount question, the end question or a pause shows. A tap sends the spoken change word: the last line and its slips go |
| Play voice (`.voice .play`) | on the card, above the browser's player: `--ink` border 2px, `--ink` text, `--ink-raised-quiet` fill, full width; ▶ (❚❚ while playing), the voice label native first | as `.big` | as `.big` | as `.big` | | Plays and pauses the card's audio; the player under it still seeks. Quiet fill, so on the elder's card the green Send stays the one dominant action |
| Chrome (`.a11y button`, `.gear`, `.cook-close`) | `--raised-quiet` fill, `--line` border 2px, `--cream` text, 44px, sans 600 `--t-2` | border `--cream-2` | | as `.big` | | Display toggle on (`aria-pressed`): cream fill, counter text |

## Accessibility for elders

Checked per screen with a script: computed contrast with opacity, rendered text size, target size, and 200% zoom (a 195px viewport).

- **Display toggles:** "A+ Bigger text" and "◐ Clearer colours" sit in the top bar on Call and the card, top right on Home, and under Answer on Ring, so Answer is the first thing she can tap. On the elder's screens (Ring, Call, the elder's card) each has the native line first, because the toggles exist for her. The symbol (A+, ◐) shows once, left of both lines, and is hidden from screen readers. The bar then takes two rows at 390px; Answer still ends at 633px on a 360 x 640 screen. Each choice is saved in `localStorage` (`pk.text`, `pk.contrast`) and set on `<body>` before the first paint.
  - *Bigger text* moves each reading size one step up the scale: `--t-1` to `--t-5` become 18, 22, 26, 32, 38. Display sizes stay.
  - *Strong colours* sets a black ground (trays and fields too, edged by their cream border), full cream for every text and border on the ground, whiter paper, full ink for every text and rule on paper, no grain, stain or wear marks, and Lora in place of Caveat. It is on by default when the phone asks for more contrast (`prefers-contrast: more`). Cream on black is 19.6:1. Green stays: a darker green fails 3:1 on black.
  - Both live on `<body>`, not `:root`, because `cardImage.ts` reads tokens from `:root`. A shared card image keeps the house look.
  - The top bar wraps, so the toggles drop to a second line with bigger text or a narrow phone.

- **Targets:** 64px or larger on Ring, Call and the elder's card, except the 44px display toggles (Chrome, above). Asker screens keep 44px or larger. Shared classes (`.judge`, `.demo-alt`, `.hear`) are sized for the asker; one elder block in `index.css` lifts them to 64px, and lifts the elder card's byline, section names, English names and quotes, and the Call header, to `--t-3`.
- **Call screen text is 7:1 or more.** Contrast sensitivity falls with age, and she reads mid-sentence, often without glasses. Half-heard captions are italic, not faint. Captions are ink on paper: dark text on a light ground reads better at every age (Piepenbrock et al., 2013). The paper grows with the words up to 40dvh, so it shows no blank sheet. Scrolled lines fade under its top and bottom edges instead of being cut.
- **English line:** never under 15px. Faded white on green and red failed (3.6:1, 4.27:1).
- **Zoom:** below 340px, side padding drops to 12px, display type (brand, caller, card title) drops to `--t-5`, the postcard stamp hides, the card header wraps, and amounts stack under ingredient names. Cook buttons and the display toggles (elsewhere) wrap to new rows at any width where their labels do not fit, so large text never clips Next. Cook mode's buttons sit in the card's pinned tray (`.cook-nav` shares the `.cook-tray` rule): wrapped to two rows, Next fell below a 390 x 844 screen. Below 340px the toggles' own labels wrap too: the native "◐ தெளிவான நிறம்" ran 3px past a 195px screen. Nothing scrolls sideways at 195px, with either or both display toggles on. There, buttons, hints, pills and saved dish names may break mid-word: with bigger text, one Tamil word ("படிப்படியா") is wider than the screen.
- **Ingredient rows:** the name never shrinks below its longest word, so a long Tamil name never runs under its amount. When the name leaves the amount less than 5em, that row's amount drops under the name, right-aligned; the other rows keep it beside. Tried a two-column grid; failed because "கறிவேப்பிலை" plus "“karuveppilai”" clipped 45px at 360px. A hairline (ink 18%, the same as the section rules) parts each row from the next. Without it, the said words and "amount not said" lines blurred one ingredient into the next. The shared card image draws no hairline.
- **Speech:** `say()` speaks at rate 0.9. Older listeners follow synthetic speech better when it is a little slower.
- **Captions follow the speaker:** the captions box scrolls to the newest line on each turn. Without this, the newest words fell below the fold after about 5 lines.
- **Quiet brings the end question:** 30 s with no words after a step asks "Is the recipe finished?", as End does. Not on hold, on a sample, before the first step, or while an amount question waits. The mic is paused while the app speaks, so the question never becomes a step. A recipe line said after it closes the question and is kept. `?quiet=5` shortens the wait for testing.
- **Silence before the first word:** a mic that is allowed but hears nothing (broken, covered, a far Bluetooth headset) would show "Listening…" for ever. After 20 s with no voice at all, the bubble shows and says "Can't hear you. Hold the phone close" (`PROMPTS.silent`). After 20 s more, the call shows "Call Priya" with Type instead, as a refused mic does. Any voice heard later clears both. Hold, the app talking and a dead mic pause the count. `?silent=4` shortens the wait for testing.
- **No timeouts:** the end question stays until Yes or No, by tap or by voice. A line said before End but heard after it is added as a step, and the question stays. Without this, a late line answered the question and the buttons vanished under the finger.
- **Motion:** every animation stops under `prefers-reduced-motion`. Each motion has a static cue: the voice bars turn saffron, and the end question stays as Yes and No buttons. Yes's arrival keeps its cue without the fade: 40% for 1 s, then full.
- **Screen readers:**
  - Each screen has one `h1`. On a screen change, focus moves to it and the tab title becomes "dish · Pakwaani". Before this, focus fell to `<body>` and TalkBack went silent.
  - The page is `lang="en"`. Tamil and Hindi text carries its own `lang` (`scriptLang()` reads the script), so it is read in the right voice.
  - Live regions announce finished lines and new questions only. Half-heard words are `aria-hidden`: they changed 18 times in 6 s and talked over the app's voice. The captions box is a focusable `log`, so a keyboard can scroll it.
  - Symbols (◐ ▶ ✓, the ▸ ▾ fold arrows) are hidden from screen readers. Read aloud, ◐ is "circle with left half black".
- **Limited reading, any language:**
  - Each elder-facing word is native first, English under it, card headings and byline included. On the card, native heading lines drop the small caps: they shout a name and space out Indic letters.
  - No browser dialogs on elder screens. "Start again" asks on the page with No and Yes buttons; `confirm()` shows OK and Cancel in the phone's language, often English.
  - No button is disabled without a reason. On the last cook step, Next becomes Done and closes Cook.
  - The elder's Send carries a send arrow (`.with-icon`), as Answer carries a phone. Recognised without reading. Send turns to "Sent ✓" on the share sheet and on the WhatsApp-link fallback alike.
  - Amounts stay as the parser writes them ("1 cup"). Digits read in any script, the unit words are loans she says herself, and the card quotes her own native words beside each amount. A native unit map would copy about 15 parser units per language.

## Motion

Each motion says "live" or "landed". All stop under `prefers-reduced-motion`.

- Ring: two green rings leave the Answer button, 2.4 s. It is the only thing on the screen that moves. Tried: a caller avatar circle. It pushed Answer below a 640px screen and looked bigger than the button.
- Voice bars: five bars beside the call timer, the app mark's bars, move with the mic level about 15 times a second. Green while recording, saffron while words are heard, grey on hold. They show an elder who cannot read that the phone hears her. The sample has no mic, so the bars move by CSS while its words arrive. Only `transform` changes: a cheap phone repaints five small boxes. Tried: a glow on `box-shadow`. It repainted on every frame for the whole call.
- Stamp: a vague amount, once answered, lands on its slip, 0.35 s from 1.8x and tilted. It shows "ask, never guess" at the moment it happens. The amount stays in `--ink`, like every amount on the card: tried `--postal`, but brown read as a correction mark, and it is 6.45:1, under the Call screen's 7:1.
- Slip lands: 0.35 s drop from 10px.
- Yes arrives: 1 s fade from 40%, the time it ignores taps.
