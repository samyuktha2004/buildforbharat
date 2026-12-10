# Pakwaani: design system

Product rules live in [PRD.md](PRD.md). This file holds the look. Tokens live in `src/index.css` `:root`, plus the two display blocks under it (bigger text, strong colours). A value anywhere else is a defect.

## Product, in one view

- **Job:** turn an elder's spoken recipe into a card the family keeps.
- **Two users, two jobs.** The asker types three fields once. The elder only taps and talks.
- **Five screens:** Home (asker), Ring (elder), Call (elder), Card (both), Cook (asker, one step at a time).
- **The elder rule:** one dominant action per elder screen. Body 22px or larger. Targets 64px or larger. Native line first, English under it.
- **The asker rule:** the fewest fields to a sent link. The demo is one tap from the first screen.

## Concept

**A phone call that becomes a letter.**

- **Live things are light on a dark kitchen counter:** the ring, the status bar by the call timer, the question bubble, the buttons.
- **Kept things are paper:** the ask postcard, each heard ingredient as a paper slip, the recipe card, saved recipes.
- **Cohesion rule:** paper lifts off the counter with a drop shadow. Asker paper (postcard, cook step) also tilts slightly. Slips lie straight: the elder reads them while talking, often without glasses. Light never has a shadow. A thing that is neither paper nor light does not belong.

Each piece and the mark it borrows:

| Piece | Borrowed from |
|---|---|
| Ask form | Postcard, with a postage stamp that shows the language |
| Ring screen | Phone incoming-call screen |
| Heard ingredient | Paper slip dropped on the counter |
| Vague ingredient | Slip circled in red pen (dashed), "?" for its amount. While the question about it is open, the slip turns saffron like the bubble. An answer makes it a plain slip with the amount; "go on" or no answer leaves the red pen |
| Sample tag | Red rubber stamp reading "Sample". Under it, a `.hint` line credits the voice: "Appa's voice here is AI (Sarvam Bulbul). Pakwaani talks and listens with Gnani." Plain words first: a newbie does not know the vendor names. Sample calls only: a real call has the real voice and the browser or keyed engine. |
| Recipe card | Kitchen recipe card: grain, turmeric stain, postmark. The postmark's centre line is PAKWAANI, the post office, so any screenshot of a card names the app |
| Shared card image | The same card on paper, 1080px wide, drawn on a canvas in `src/cardImage.ts`: title, byline, postmark, ingredients, method, stain, and a footer with the app mark, "Pakwaani" and the home link. Colours and fonts come from the tokens. The postmark is drawn as an SVG image, which cannot load web fonts, so its letters fall back to Georgia |
| Top bar | The app mark and "Pakwaani" in `--hand` saffron, on every screen but Home (Home has the big brand). Not a link: a tap mid-call must never leave the call |
| Saved recipe | Card edge in a recipe box: the top of a ruled index card, with the dish in `--hand`, "Appa's recipe" in italic serif on the right (it wraps under a long dish), and the `--postal` header rule across the bottom. "Your recipe box" sits under the lede, above the postcard: a returning asker opens the app to cook. It shows the latest 3; the rest fold into "▸ N more recipes", the same fold-out as "In her words" |
| Demo, returning asker | Once a non-sample card exists, the big saffron demo button becomes one `--saffron`-edged banner: "▶ Demo" and two language pills. Still one tap, no longer the loudest thing on Home |
| Question | Speech bubble from the caller, with a speaker icon in its own ink: tap to hear it again |
| Elder's card | Send comes first, above the card: the elder's job ends when the card is sent |
| Cook screen | The card propped up on the counter: that step's ingredient slips first, then the step on paper at `--t-5`, the elder's voice for that step |
| Reading pills | Paper pills on the card, like the postcard's language pills: the reader picks the script they read |
| Timing note | Red pen in the margin beside a step: "3 whistles", "10 mins", read from her words, so the timing shows even when a step reads wrong |
| In her words | A fold-out under tidied steps, ▸ when closed and ▾ when open: her own lines stay one tap away |
| Spoken amount | Her phrase in quotes under the amount ("ஒரு கப் துவரம் பருப்பு"), on the card and the shared image. Hidden when it only repeats the name or the amount: a one-word quote beside a long Tamil name ran off the card's edge at 390px |
| App mark | A paper plate from above on the counter, with five `--postmark` voice bars on it: her voice served as food. Files: `public/favicon.svg`, `public/apple-touch-icon.png` (no corner radius: iOS adds it). Bars stay blue: saffron on paper is about 1.9:1 and vanishes at 16px. A steaming bowl read clearest but said only "food" |

## Colour roles

Ground is 80% of a screen, paper 15%, accents 5%. Green and red appear only on buttons.

| Token | Value | Job | Never | Contrast |
|---|---|---|---|---|
| `--counter` | #1C1308 | Page ground | Text | |
| `--counter-2` | #2A1E10 | Raised surface on the ground: fields, settings | Paper | |
| `--cream` | #F3E7CF | Main text on the ground | On paper | 14.6:1 |
| `--cream-2` | cream 75% | Secondary text on the ground | Body over 3 lines | 7.75:1 at 70% |
| `--cream-3` | cream 60% | Tertiary text: hints, interim captions, section labels | Anything to act on | 5.99:1 |
| `--line` | cream 45% | Field and chrome-button borders on the ground | Text, secondary-button borders | 3.90:1 |
| `--raised` | cream 20% | Secondary-button fill (`.ghost`, `.type` button), with a `--cream-2` border | Fields (they use `--counter-2`) | fill 1.73:1 on the ground, border 8.74:1, cream text 8.67:1 |
| `--paper` | hsl(43 52% 91%) | Postcard, slips, card | Ground | |
| `--ink` | #2A1E0E | Text on paper | Ground | 14:1 |
| `--ink-soft` | #6A5A3A | Secondary text and placeholders on paper | | 5.63:1 |
| `--ink-line` | ink-brown 60% | Field underlines and rules on paper | Text | 3.10:1 |
| `--saffron` | #E8A33D | Voice: brand, ring, question bubble and the slip it asks about, hearing bar, demo button, Cook (it plays her voice) | Error | 8.5:1 both ways with counter |
| `--green` | #1E7E48 | Go: Answer, Ask, the elder's Send. On the asker's card, Share is a ghost button: Cook is the one fill | Text on the ground | 5.08:1 with white |
| `--red` | #B3261E | End the call | Errors in forms | 6.54:1 with white |
| `--postal` | #8B3A2A | Red pen on paper: stamp, vague slip, form hint, timing note | On the ground | 6.45:1 on paper |
| `--postal-lit` | #D2634F | Rubber stamp on the ground (sample tag) | On paper | 4.92:1 |
| `--postmark` | #2A4A78 | Card postmark | Anywhere else | 7.52:1 on paper |
| `--warn` | #4A2A12 | Banner fill | | cream on it passes |
| `--focus` | saffron on the ground, `--ink` inside `.postcard` and `.card` | 3px focus ring | Saffron on paper | saffron on paper 1.85:1 fails; ink 13.96:1 |
| `--on-fill` | #FFFFFF | Text on green and red buttons | On the ground | see green, red |
| `--ground` | counter + two brown radial gradients | Body background | | |
| `--shadow-1`, `--shadow-2` | black 35%, 45% | Lift for slips and rows; postcard and card | On light | |

Status signals and their second channel:

- Vague amount: red dashed outline and a "?" in place of the amount.
- Call status: one thick bar after the timer. Green glow while recording, saffron pulsing glow while it hears speech, grey on hold. The captions show the words, or "…" while a keyed engine works. Before the first step, a "Listening" line.
- End asked: the question bubble shows, and Wait and End become "No, continue" (green) and "Yes, finish" (red), each with its label.

## Type

Three roles, each with one job:

- `--sans`: UI and live speech. System font. Indic text uses the phone's own Noto Sans Tamil or Devanagari. It is not loaded from the web: Android, the target, ships these fonts, so loading them would add weight on slow networks for no change.
- `--serif`: paper body. Lora, then Noto Serif Tamil and Devanagari.
- `--hand`: handwriting: brand, titles, names and dishes a person wrote. Not the Ring headline: the elder reads it first, so it is `--sans` 700. The headline is the asker's name, as on a phone's call screen, because the name is why the elder answers; the dish sits under it at the same size. Answer sits 40px below the text. With no asker name, the dish is the headline. Caveat, then Noto Serif Tamil and Devanagari. Caveat has no Indic glyphs. Without the Noto fallback, a dish typed as "ரசம்" fell to a system font.

Loaded weights: Caveat 600; Lora 400, 600, italic 400; Noto Serif Tamil and Devanagari 400, 600. Set no other weight on a serif or hand face; 700 would be faked.

Scale: minor third (1.2) from 22px.

| Token | px | Use |
|---|---|---|
| `--t-1` | 15 | Stamp tag, small caps labels on the card |
| `--t-2` | 18 | Asker labels, secondary lines, banners |
| `--t-3` | 22 | Body, buttons |
| `--t-4` | 26 | Live captions, cook step, handwritten field values, saved rows |
| `--t-5` | 32 | Postcard heading, stamp glyph |
| `--t-6` | 55 | Brand, card title, Ring caller name and dish (sans 700: the elder reads them without glasses) |
| `--t-7` | 66 | Brand on wide Home |

The English line under a native line is `max(0.7em, --t-1)`, at 75% opacity, or full opacity on green and red.

## Space and shape

- Spacing steps: 4, 8, 12, 16, 20, 24, 32. 20 is the phone side gutter.
- Radii: `--r-paper` 4px for anything paper; `--r-field` 12px for fields, panels and a button joined to a field (`.type`); `--r-button` 32px for `.big`, half its 64px height, so a one-line button is a full pill and a two-line one keeps the same corners; `--r-pill` 999px for one-line chips and pills; bubble 20px with one 4px corner (speech tail). `--r-pill` on `.big` turned two-line buttons (92 to 120px tall) into ovals.

## Button roles

Each button has one role. The role sets its look; the colour inside a role says what it does.

| Role | Look | Where | Rule |
|---|---|---|---|
| Primary | `.big` filled: green go, red end, saffron her voice | Ask, Answer, Send, Cook, End, Next, Yes, No | One per view, except a choice pair (Yes and No), which shows both fills |
| Secondary | `.big.ghost`: `--raised` fill, `--cream-2` border | Wait, Change that line, amounts, Edit, Share, Copy, cook Back and Repeat | Always filled. An outline alone read as a box round text, not a button, to an eye of 70 |
| Choice | `.pill`: outline when off, cream or ink fill when on | language, engine, reading | Off may stay an outline: the filled one beside it shows they are a set |
| Chrome | 44px pill, `--line` border, cream 600 `--t-2` | A+ Text, Colour, Settings, Close | Quieter than every action. One rule in the CSS for all four |
| Link | underlined `--cream-2` text, 44px tall | other demo language, Remove from this phone, Start again | Rare or costly actions only |
- Column: 430px on phones and for Ring and Call; 640px for the card.
- Call: Wait and End sit in a full-width `--counter-2` tray, stuck to the bottom of the screen, with a `--line` top border. Without it, 12 ingredient slips pushed them below a 640px screen. Below 340px they stack: two side by side made End 324px wide at 195px.
- Home from 960px wide: two columns in 1040px. Pitch, demo and settings on the left; the postcard and both CTAs on the right, so they sit above the fold at 1280 x 720.

## State matrix

| Component | Default | Hover (pointer only) | Pressed | Focus | Disabled | Other |
|---|---|---|---|---|---|---|
| `.big` button | fill token, white or counter text | brightness 1.08 | scale 0.98 | 3px `--focus` outline, 2px offset | 40% opacity, hint text says why | Form submit buttons never disable. A tap on an incomplete form focuses the empty field and shows the browser's "required" bubble |
| `.red` End | `--red` | as `.big` | as `.big` | as `.big` | | Tap asks "Is the recipe finished?". Wait and End then become two `.big` buttons in the same row: No (`.green`, carries on) and Yes (`.red`, ends). Yes sits where End was, so it ignores taps for 1 s and shows it (`.arrive`, 40% to full): a double tap on End does not finish the call. A spoken yes or no works the same. A sample call's script waits while they show |
| `.answer` | `--green` circle, 96px, the word under it (பேசுங்க, बोलिए, Answer under that) | brightness 1.08 | scale 0.96 | as `.big` | | Ring pulse comes from the circle. The word means the copy's "green button" is not a cue by colour alone. Pinned to the bottom (sticky) with a backdrop blur, no fill: a long name, a short phone or big text never pushes it off screen. |
| `.pill` | `--line` border | border `--cream-2` | scale 0.98 | as `.big` | 40% | On: cream fill, counter text (on paper: ink fill). Pending (engine tapped, no key yet): dashed `--cream-2` border, its one key box shows below |
| field on ground | `--counter-2`, `--line` border | | | as `.big` | | |
| field on paper | `--ink-line` dashed underline | | | as `.big` | | Placeholder `--ink-soft`, weight 400 |
| `.saved-row` | paper, shadow, tilt ±0.4deg alternating | lifts 2px | scale 0.98 | as `.big` | | |
| `.question` (button) | `--saffron` bubble, `--counter` text, speaker icon | | scale 0.98 | as `.big` | | Tap replays the question aloud |
| Reading pill (`.card .pill`) | `--ink-line` border, `--ink` text | border `--ink-soft` | scale 0.98 | as `.big` | 40%: no key and no saved version. A line under the pills says a key unlocks them. The script pill never disables: with no tidied version it shows the spoken steps | On: `--ink` fill, `--cream` text |
| `.type` button | `--raised` fill, `--cream-2` border, 64px, `--r-field` | brightness 1.08 | scale 0.98 | as `.big` | | |
| link button (`.demo-alt`, `.judge`) | `--cream-2`, underline | `--cream` | | as `.big` | | |
| Amount buttons (`.amounts .big.ghost`) | four in a row under the "how many?" bubble: number, native unit under it | as `.big` | as `.big` | as `.big` | | Shown while an amount question waits, not in a sample, not for "how much?". A tap sends the same answer as speech (½ sends "half") |
| Change (`.change`, `.big.ghost`) | under the captions, native word first (மாத்து, बदलो) | as `.big` | as `.big` | as `.big` | | Shown once a line exists, hidden while an amount question, the end question or a pause shows. A tap sends the spoken change word: the last line and its slips go |
| Chrome (`.a11y button`, `.gear`, `.cook-close`) | `--line` border 2px, `--cream` text, 44px, sans 600 `--t-2` | border `--cream-2` | | as `.big` | | Display toggle on (`aria-pressed`): cream fill, counter text |

## Accessibility for elders

Checked per screen with a script: computed contrast with opacity, rendered text size, target size, and 200% zoom (a 195px viewport).

- **Display toggles:** "A+ Text" and "◐ Colour" sit in the top bar on every screen, and top right on Home. On the elder's screens (Ring, Call, the elder's card) each has the native line first, because the toggles exist for her. The bar then takes two rows at 390px; Answer still ends at 633px on a 360 x 640 screen. Each choice is saved in `localStorage` (`pk.text`, `pk.contrast`) and set on `<body>` before the first paint.
  - *Bigger text* moves each reading size one step up the scale: `--t-1` to `--t-5` become 18, 22, 26, 32, 38. Display sizes stay.
  - *Strong colours* sets a black ground, full cream for every text and border on the ground, whiter paper, full ink for every text and rule on paper, no grain or stain, and Lora in place of Caveat. It is on by default when the phone asks for more contrast (`prefers-contrast: more`). Cream on black is 19.6:1. Green stays: a darker green fails 3:1 on black.
  - Both live on `<body>`, not `:root`, because `cardImage.ts` reads tokens from `:root`. A shared card image keeps the house look.
  - The top bar wraps, so the toggles drop to a second line with bigger text or a narrow phone.

- **Targets:** 64px or larger on Ring, Call and the elder's card. Asker screens keep 44px or larger.
- **English line:** never under 15px. Faded white on green and red failed (3.6:1, 4.27:1).
- **Zoom:** below 340px, side padding drops to 12px, display type (brand, caller, card title) drops to `--t-5`, the postcard stamp hides, the card header wraps, and amounts stack under ingredient names. Cook buttons and the display toggles wrap to new rows at any width where their labels do not fit, so large text never clips Next. Below 340px the toggles' own labels wrap too: the native "◐ தெளிவான நிறம்" ran 3px past a 195px screen. Nothing scrolls sideways at 195px, with either display toggle on.
- **Ingredient rows:** the name column never shrinks below its longest word, so a long Tamil name never runs under its amount. A hairline (ink 18%, the same as the section rules) parts each row from the next. Without it, the said words and "amount not said" lines blurred one ingredient into the next. The shared card image draws no hairline.
- **Speech:** `say()` speaks at rate 0.9. Older listeners follow synthetic speech better when it is a little slower.
- **Captions follow the speaker:** the captions box scrolls to the newest line on each turn. Without this, the newest words fell below the fold after about 5 lines.
- **No timeouts:** the end question stays until Yes or No, by tap or by voice. A line said before End but heard after it is added as a step, and the question stays. Without this, a late line answered the question and the buttons vanished under the finger.
- **Motion:** every animation stops under `prefers-reduced-motion`. Each motion has a static cue: the hearing bar turns saffron, and the end question stays as Yes and No buttons. Yes's arrival keeps its cue without the fade: 40% for 1 s, then full.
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
- Hearing: saffron glow on the status bar, 0.9 s each way.
- Slip lands: 0.35 s drop from 10px.
- Yes arrives: 1 s fade from 40%, the time it ignores taps.
