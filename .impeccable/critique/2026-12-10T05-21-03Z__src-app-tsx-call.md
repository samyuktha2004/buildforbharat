---
target: Call
total_score: 27
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 2
target_identity: "file:/Users/samyu/VSCode/buildforbharat/src/App.tsx#Call"
timestamp: 2026-12-10T05-21-03Z
slug: src-app-tsx-call
closed: true
---
# Critique: Call screen (src/App.tsx Call, src/index.css)
Method: dual-agent. Score 27/40 (Good). Previous run 26/40.

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of status | 3 | Newest "?" slip hides under the tray in a long call |
| 2 | Match real world | 3 | "Got it: jaggery" while the jaggery slip still shows "?" |
| 3 | User control | 3 | No tap to skip an amount; picks stop at 3 |
| 4 | Consistency | 3 | End says "End and save card" in dead-mic state with nothing to save |
| 5 | Error prevention | 3 | Double tap on Wait lands on End (End widens under the finger) |
| 6 | Recognition | 3 | End open-amount note is shown, not spoken, and cannot be acted on |
| 7 | Flexibility | 3 | Tap or talk everywhere; picks do not cover every answer |
| 8 | Minimalist | 2 | ~10 targets at the amount question; toggles ~190px |
| 9 | Error recovery | 2 | Dead mic + End says "Start talking"; engine errors English, mention Wispr Flow (App.tsx:841, 860) |
| 10 | Help | 2 | Only invitation is the type box placeholder |

## Priority issues
1. [P1] Dead mic + End with 0 steps shows T.empty "Nothing heard yet. Start talking." under the "can't hear you" banner (App.tsx:944, no deaf check). Fix: when deaf, End repeats T.stuck and closes; relabel End.
2. [P1] Double tap on Wait: first tap pauses, Wait hides (App.tsx:941), End spans full width, second tap runs askEnd. Bubble hidden by `question && !paused` (App.tsx:891); Carry on, No and Yes show at once; No leaves call paused. Fix: guard askEnd while paused, or keep End in its column while paused; No also calls go().
3. [P2] "Got it" over an open "?" slip when "konjam X" answers the which/how-much question; her answer line not in captions. Fix: confirm only when std set, else ask the follow-up.
4. [P2] Newest slip under the sticky tray in long calls. Fix: scroll asking slip into view.
5. [P2] Open amounts at End silent and not actionable. Fix: "No, continue" asks the first open amount.

## Detector
CLI 0 findings (App.tsx, index.html). Overlay in 3 states: no anti-patterns. Measured: no target under 64px; all text pairs pass AA. Under 22px: h1.who 18px, .timer 18px, slips 18px, en-lines 15.4px, unit small 18.2px.

## Minor
Caller name missing from header; amount buttons share .big.ghost with controls; bubble tappability shown only by icon; type box placeholder invites typing in the thumb zone.
