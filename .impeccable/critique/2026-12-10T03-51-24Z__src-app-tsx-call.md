---
target: Call
total_score: 26
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
target_identity: "file:/Users/samyu/VSCode/buildforbharat/src/App.tsx#Call"
timestamp: 2026-12-10T03-51-24Z
slug: src-app-tsx-call
---
# Critique: Call screen (src/App.tsx Call, src/index.css)
Method: dual-agent. Score 26/40 (Acceptable).

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of status | 3 | Status bar stays green and timer runs while the mic is dead |
| 2 | Match real world | 3 | Wait label "கொஞ்சம் இருங்க" triggers the parser's konjam question |
| 3 | User control | 3 | Wait/Change/No exist; no voice command for pause |
| 4 | Consistency | 3 | Ring leads with asker's name; Call drops it |
| 5 | Error prevention | 2 | Everyday speech adds fake ingredients; End with 0 steps offers Yes |
| 6 | Recognition | 3 | Open "?" slips scroll under the tray |
| 7 | Flexibility | 3 | Voice, tap and type all work |
| 8 | Minimalist | 2 | Toggles ~190px; type box always on; h1 smallest text |
| 9 | Error recovery | 2 | "Call Arjun" good, but at 18px inside a screen that still looks live |
| 10 | Help | 2 | Nothing shows a first-timer what to say |

## Priority issues
1. [P1] "konjam irunga" (the Wait label, App.tsx T.hold.ta) makes an "irunga ?" slip and a "how much?" question. PAUSE in parse.ts lacks irunga. Fix: konjam/thoda + irunga/rukiye as a pause command.
2. [P1] Mic-error state looks live: green bar, running timer, type box invite; .banner is --t-2 18px. Fix: held bar style on micOff/stuck, hide .type and Wait on fromUrl, banner at --t-3.
3. [P1] End hides open items: end question replaces pending amount question; "?" slips clipped under tray; 0 steps still offers Yes (finish, App.tsx:493). Fix: count in end bubble; 0 steps -> "nothing heard yet".
4. [P2] Paused state not single focus: question + amount buttons stay above Carry on, and amount taps still answer while paused (no paused guard on .amounts or take). Fix: hide .question-live/.amounts while paused, or guard take.
5. [P2] Header hierarchy: .call-top .who is font: inherit 18px cream-2, smaller than brand and toggles; asker's name absent. Fix: --t-4 cream, "Arjun · Rasam".

## Detector
CLI 0 findings. Browser: low-contrast placeholder "இங்கே எழுதலாம்" 3.5:1 (true; .type input has no ::placeholder rule, index.css:211). dark-glow on .timer::after (false positive: deliberate live signal). All buttons >= 64px.

## Minor
Slips 18px (.chips li --t-2) below elder 22px rule; English units in Tamil slips; amount unit <small> lacks lang; "?" slips need aria-label; Sample tag 15px at 4.92:1; toggles 44px.
