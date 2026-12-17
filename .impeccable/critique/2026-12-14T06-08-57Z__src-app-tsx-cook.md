---
target: Cook
total_score: 27
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
target_identity: "file:/Users/samyu/VSCode/buildforbharat/src/App.tsx#Cook"
timestamp: 2026-12-14T06-08-57Z
slug: src-app-tsx-cook
---
# Critique: Cook screen + asker card (src/App.tsx Cook, CardView; src/index.css)
Method: dual-agent. Score 27/40 (Good). First run for this target.

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of status | 2 | No listening sign or "heard: next" in Cook; Call has VoiceBars (App.tsx:659) |
| 2 | Match real world | 4 | Her voice per step, her words, red-pen timing, native command words |
| 3 | User control | 3 | Repeat cannot be tapped mid-clip |
| 4 | Consistency | 3 | Back faded on step 1 with no reason |
| 5 | Error prevention | 2 | Voiceless sample card enters Cook unwarned (hint at App.tsx:1630 skips card.sample) |
| 6 | Recognition | 2 | Chips native-only; unsaid amount shows blank (App.tsx:1836) |
| 7 | Flexibility | 2 | No voice exit; "next" on last step replays; no timer for "5 whistles" |
| 8 | Minimalist | 3 | Display toggles take ~30% of a 360px screen |
| 9 | Error recovery | 3 | Misheard command gives no signal |
| 10 | Help | 3 | Hint below the fold at 360px |

Detector: CLI 0 findings. Browser: card clean; cook 2 low-contrast hits, hover-only on green Next (4.47:1; rest 5.08:1). No overflow at 390/360, no target under 44px.

## Priority issues
1. [P1] 360x740: step clipped by tray, command hint below fold. Fix: hide display toggles in Cook, cap .cook-step ~50dvh, move hint into tray. /impeccable adapt
2. [P1] No mic-on or heard-command feedback. Fix: VoiceBars in Cook header, 1s flash of heard word in final handler. /impeccable harden
3. [P1] Chips drop English name and "amount not said" (App.tsx:1836). Fix: show x.en, "amount not said" when std empty. /impeccable clarify
4. [P2] Weak end: no voice Done (go() clamps, App.tsx:1765); after Done the card returns mid-scroll, "Tell Paati" cut off. Fix: DONE words with mentions guard; scroll card top on exit. /impeccable polish
5. [P2] Voiceless sample card enters Cook silently. Fix: extend App.tsx:1630 hint to samples. /impeccable clarify

## Persona red flags
- Asker, wet hands: 18px step counter; no heard feedback; no whistle timer.
- Casey: scroll position carries across steps (go() no scroll reset).
- Sam: Bigger text worsens #1; disabled Back no reason.

## Minor
- Cook hint drops "AI sample voice" credit. No reading switch in Cook. Hover brightness on .green.

## Questions
- One photo per step to close the technique gap vs video?
- Count cooker whistles from parsed TIME?
- End Done on a voice reply to the elder?
