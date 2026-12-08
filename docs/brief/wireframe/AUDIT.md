# Parrot First — Wireframe Audit

Audited `index.html` at 390×780 in headless Chrome (`0` console/runtime errors, `477` lines).

## Copy (before → after)

| Screen | Before | After | Why |
| --- | --- | --- | --- |
| 1. Pick who | `who do you want to text?` | `Pip · practice partner` + `who to text?` | Strips filler, stays ≤6 UI words, labels Pip from screen 1 |
| 2. What happens next | `it's just a text` | `just a text` | Tighter, matches 3-word rhythm of sibling cards |
| 3. Practice (chip + prompt + CTA) | `• practice partner` pill / `"pretend I'm mindline. say it any way."` / `if you get stuck` | `Pip · practice partner` plain text / `"practice for mindline. try any words."` / `need a starter` | Removes badge chrome; Pip never implies being mindline; tighter CTA |
| 4. Stuck | `• practice partner` pill + `stuck? tap Pip's wing` | `Pip · practice partner` + `tap Pip's wing` | Keeps total UI text ≤6 words |
| 5. The wow | `Pip repeats your line` + `FIRST TRY` / `YOUR BEST LINE` | `Pip · practice partner` + `your line` / `before` | Lower-case, warm, ≤6 UI words; pose + speech bubble explain the echo |
| 6. Send for real | `send for real` (no role label); `Today` pill; `Message` after send | `Pip · practice partner` + `send for real`; removed `Today`; muted `sent` after send; path-aware CTA (`copy & open message` for counsellor) | Consistent role label, removes badge/fake input slop |
| Footer + Safety | `need help now?` / `talk to someone right now.` / `CareText` | `talk to a person now` / `talk to a person now` / `SOS CareText` | Matches spec verbatim, verifies all four crisis numbers (`SOS 1767`, `SOS CareText WhatsApp 9151 1767`, `mindline 1771`, `995`) |

## Character, Visual & Layout Fixes
- **Fixed Pip's floating crest & upgraded poses:** Connected the two-feather tuft directly to Pip's head, added tail feather and subtle blush, and differentiated all 7 poses (`perched` tilted, `headset` listening, `wing` beckoning with wingtip motion arcs, `echo` bouncing with both wings up + open beak + persistent sound waves, `ready` headset-off cheer, `wave` corner send-off, `still` muted resting eyes).
- **Clarified the Screen 5 wow moment:** Replaced cramped equal-width columns with Pip speaking directly into a green speech bubble (`your line`) with a pointer to Pip's beak, stacked cleanly over the muted `before` draft.
- **Fixed Screen 2 & 3 layout bugs:** Replaced the frowning-face `anonymous is ok` icon with a clean hat-and-glasses icon, fixed deck centering on Screen 2, and fixed right-alignment of the user chat bubble on Screen 3.

## Slop Removal & Accessibility
- **Removed HTML slop:** Dropped phone `box-shadow`, fake `.notch` chrome, `.chip`/`.chip-dot` pill badges, `.wa-day` badge, overlapping dashed `.wing-cue` circle, and inline spacer div.
- **Accessibility:** Added `role="img"` and pose-specific `aria-label`s to all 7 Pip SVGs (0 unlabelled SVGs); marked inactive screens `inert` + `aria-hidden="true"` so keyboard Tab stays on the active screen; respected `prefers-reduced-motion` in JS `scrollIntoView`; expanded pager dot hit areas; kept all text contrast ≥5.4:1; marked safety screen `data-screen="safety"` as a calm, still branch reachable from every screen (never the last screen).
