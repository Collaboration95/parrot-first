# Parrot First: visual system

This is the target for the round-2 restyle of every flow screen. It borrows from Prompt Fu: a chunky mascot with a clean ink outline, bold rounded type, warm cream surfaces and buttons with a solid bottom edge. The register is calmer, though. There is one accent per screen, there is a lot of air, and Pip carries the play so the UI doesn't have to.

Hard rules: no gradients, glass, blur, `box-shadow`, `filter`, emoji, badges or pills-as-decoration. Depth comes from a **thicker bottom border** only, never from a shadow. Keep UI copy to 6 words or fewer per screen. That count excludes the fixed contract role label (`Pip · practice partner · not your …`), the user's own words, and the persistent `talk to a person now` link.

Art: [`docs/art/pose-sheet.png`](art/pose-sheet.png) (all 7 poses at 180, 64 and 48 px), `docs/art/pip.svg` (hero, headset pose), `docs/art/pip-{echo,headset,still}.png` (512², transparent).

## 1. Palette

```css
:root {
  /* surfaces */
  --paper:      #FFF8EC; /* page background, warm cream */
  --card:       #FFFFFF; /* cards, inputs, user bubble */
  --pale:       #D7F1C6; /* Pip's belly; Pip bubble + echo bubble fill */
  /* ink */
  --ink:        #1E2B24; /* text, every outline, button edges */
  --ink-2:      #4A5A50; /* secondary text, "before" line, captions */
  /* brand */
  --leaf:       #4CB866; /* Pip body. Decorative only, never text */
  --forest:     #1F7A3A; /* primary button fill, active pager dot */
  --forest-deep:#165C2C; /* role label text, links */
  --sun:        #FF9F43; /* beak; focus ring; one highlight per screen */
  --lav:        #A6A3EC; /* headset; secondary button fill */
  --blush:      #FFA6B6; /* decorative only */
  /* still register (safety) */
  --stone-0:    #F1F2F0; /* page */
  --stone-1:    #DDE1DE; /* dividers, card edge */
  --stone-ink:  #2E3430; /* text + buttons */
  --stone-2:    #59615C; /* secondary text */
}
```

Text pairs (WCAG 2.x, all ≥ 4.5:1):

| Text | On | Ratio |
|---|---|---|
| `--ink` | `--paper` | 13.95 |
| `--ink` | `--card` | 14.72 |
| `--ink` | `--pale` | 12.12 |
| `--ink` | `--lav` | 6.36 |
| `--ink` | `--sun` | 7.22 |
| `--ink-2` | `--paper` | 6.93 |
| `--ink-2` | `--card` | 7.32 |
| `--ink-2` | `--pale` | 6.02 |
| `#FFFFFF` | `--forest` | 5.38 |
| `--forest` | `--paper` | 5.10 |
| `--forest-deep` | `--paper` | 7.65 |
| `--stone-ink` | `--stone-0` | 11.33 |
| `--stone-2` | `--stone-0` | 5.69 |
| `#FFFFFF` | `--stone-ink` | 12.73 |

Never put text in `--leaf`, `--blush` or `--sun`.

## 2. Type

Two Google faces:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Nunito:wght@500;700&display=swap" rel="stylesheet">
```

- **Display: Fredoka 600/700.** Prompt Fu sets its body in Fredoka and its titles in Titan One. Titan One is too loud for this brief, so Fredoka 700 takes the title role here. Use it for screen titles, buttons, the echo line and pager numbers.
- **Text: Nunito 500/700.** Rounded terminals that sit well next to Fredoka, and more readable at chat sizes. Use it for bubbles, inputs, labels and captions.

| Role | Font | Size / line | Notes |
|---|---|---|---|
| Title | Fredoka 700 | 30 / 34 | `letter-spacing: -0.01em`, `text-shadow: 0 3px 0 var(--pale)`. This one solid offset is the Prompt Fu nod. No blur, no stroke. |
| Echo line | Fredoka 600 | 22 / 28 | Inside the echo bubble only |
| Button | Fredoka 600 | 18 / 1 | Lower case, like the copy |
| Body / bubble | Nunito 500 | 16 / 23 | |
| Role label | Nunito 700 | 13 / 16 | `--forest-deep` |
| Caption | Nunito 700 | 13 / 16 | `--ink-2` (the "before" label) |

Fallback stack: `Fredoka, ui-rounded, "SF Pro Rounded", system-ui, sans-serif` and `Nunito, ui-rounded, system-ui, sans-serif`. In the still register, titles drop the offset shadow.

## 3. Space, radii, strokes

- Spacing scale (px): `4 8 12 16 24 32 48`. The screen gutter is 20. Stacks use 12 between siblings and 24 between groups.
- Radii: `--r-s: 12px` (inputs, small buttons), `--r-m: 16px` (buttons), `--r-l: 22px` (cards, bubbles), `--r-xl: 28px` (support sheet top).
- Stroke: `--line: 2.5px solid var(--ink)`. The bottom edge is `6px` on cards and buttons and `4px` on small controls.
- Phone frame: max-width 420, `min-height: 100dvh`, single column. Primary actions sit in a bottom zone with 20 px of padding plus `env(safe-area-inset-bottom)`.

## 4. Button recipe (solid bottom edge)

```css
.btn {
  font: 600 18px/1 Fredoka, ui-rounded, system-ui, sans-serif;
  min-height: 56px; padding: 0 22px; width: 100%;
  border-radius: 16px;
  background: var(--forest); color: #fff;
  border: 2.5px solid var(--ink); border-bottom-width: 6px;
  transition: transform .08s, border-bottom-width .08s;
}
.btn:active { transform: translateY(3.5px); border-bottom-width: 2.5px; } /* presses into the page */
.btn:focus-visible { outline: 3px solid var(--sun); outline-offset: 3px; }
.btn--soft { background: var(--card); color: var(--ink); }   /* secondary */
.btn--lav  { background: var(--lav);  color: var(--ink); }   /* "need a starter" */
.btn--link { all: unset; font: 700 15px Nunito; color: var(--forest-deep); text-decoration: underline; text-underline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .btn { transition: none; } }
```

Use one primary (`.btn`) per screen. Disabled buttons use `background: var(--stone-1); color: var(--stone-2); border-color: var(--stone-2)` and have no press.

## 5. Card recipe

```css
.card {
  background: var(--card);
  border: 2.5px solid var(--ink); border-bottom-width: 6px;
  border-radius: 22px; padding: 20px;
}
```

Never nest cards. Choice cards on `pick` are cards that behave like buttons: 64 px tall, label on the left in Fredoka 600 20, and the same press as `.btn`. The selected card fills `--pale`.

## 6. Bubbles

- **Pip bubble** (practice): `--pale` fill, `2px solid var(--ink)`, radius `18px 18px 18px 6px`, Nunito 500 16, max-width 82%, left-aligned.
- **You bubble**: `--card` fill, same border, radius `18px 18px 6px 18px`, right-aligned. No sender tags. Side and colour carry who is speaking.
- **Echo bubble** (the wow): `--pale` fill, `2.5px solid var(--ink)`, `border-bottom-width: 6px`, radius 22, padding `18px 20px`, Fredoka 600 22/28 in `--ink`. Its tail points **up at Pip's beak** and sits centred under Pip:

```css
.echo-bubble { position: relative; }
.echo-bubble::before {           /* tail */
  content: ""; position: absolute; left: 50%; top: -11px;
  width: 18px; height: 18px; background: var(--pale);
  border-left: 2.5px solid var(--ink); border-top: 2.5px solid var(--ink);
  border-top-left-radius: 4px;
  transform: translateX(-50%) rotate(45deg);
}
```

Pip (`echo`, 132 px) sits 4 px above the tail. The "before" line sits under the bubble with no card: caption `before` above Nunito 500 15 `--ink-2`. It stays quieter than the bubble on purpose.

## 7. Still register (safety)

Applies to `support`, `checkin-safety`, and any screen once `classify()` returns `ambiguous` or `clear`.

- Page `--stone-0`, text `--stone-ink`, secondary `--stone-2`. No `--leaf`, `--sun`, `--lav` or `--blush`.
- `<Pip pose="still" />` only. It never moves: no keyframes, no blush, no sparkle, flat grey. It is the only Pip pose that ships with no `<style>`.
- Titles keep Fredoka 700 but lose the offset shadow.
- Buttons: `background: var(--stone-ink); color: #fff; border: 2.5px solid var(--stone-ink); border-bottom-width: 6px`. On `:active` only the background changes (`#000`). There is no translate and no transitions. Number buttons put the number in Fredoka 700 22 and the service name in Nunito 500 15 below it.
- Set `animation: none; transition: none` on the still root and its children unconditionally. Don't gate this on prefers-reduced-motion: this register is still for everyone.

## 8. Pip usage

`<Pip pose size />`. It is self-contained and owns its colours and motion. Motion stops under `prefers-reduced-motion`, and the still pose never animates.

| Pose | Where | Size |
|---|---|---|
| `perched` | pick | 132 |
| `headset` | practice header | 72 |
| `wing` | practice, as the starter button (`data-testid="pip-wing"`) | 88 |
| `echo` | echo | 132 |
| `ready` | send | 104 |
| `wave` | composer after send, checkin | 72 / 104 |
| `still` | support, checkin-safety | 96 |

Pip always stands on the page. Never put it inside a card or a circle.

## 9. Screens (layout in words)

Every screen has the same top: the role label centred, 12 px from the top, in `--forest-deep`. It has the same bottom too: the primary action, then the `talk to a person now` link centred under it. The support screen drops both.

- **pick** (`who to text?`): Pip `perched` 132 sits in the upper third, centred. The title goes under it. Three stacked choice cards follow, 12 px apart, in the order `counsellor`, `parent`, `mindline 1771`. There is no primary button: tapping a card is the action.
- **cards** (`what happens next`): one card is visible at a time, 300 px tall, centred. Each holds one Fredoka 700 26 line (`just a text` / `anonymous is ok` / `you choose when`). Pager dots are 10 px circles with an ink outline; the active one is filled `--forest`. The primary is `practise with Pip` and appears on the last card. `next` is a `.btn--soft` before that.
- **practice** (no title): Pip `headset` 72 sits top-left next to Pip's opening bubble, and the chat fills the middle. The bottom bar is a white input (ink line, radius 16, 56 tall) with a square 56 forest send button to its right. Pip `wing` 88 sits just above the bar, left-aligned, as the starter button. The starter, once tapped, fills the input. It is never auto-sent. `hear it back` (`.btn`) appears after 2 turns.
- **echo** (`your line`): Pip `echo` 132 is centred in the top half, with the echo bubble directly under it holding the best line. Under the bubble go the caption `before` and the first try. The primary is `ready to send`. A `.btn--link` (`edit`) lets the user change their own line.
- **send** (`send for real`): Pip `ready` 104 sits top centre. The best line goes in a `.card`, Nunito 500 17. The primary is the channel CTA, for example `copy & open email`. A `.btn--link` below it reads `copied` once the copy succeeds.
- **composer** (demo only): a neutral messaging mock on `--card` with `--stone-1` edges and no Pip colours, so it never reads as the real app. The input is prefilled with the best line, and `send` is forest. After sending, Pip `wave` 72 appears bottom-right, outside the mock. The corner tag (`demo` / `Dramatised demo`) uses Nunito 700 12 `--ink-2` on `--paper` with no border.
- **checkin** (`did you send it?`): Pip `wave` 104 is centred. `yes` is the primary and `not yet` is a `.btn--soft` under it. Nothing else.
- **support** (`talk to a person now`, still register): Pip `still` 96 sits top-left. The title goes next to it. Four stacked number buttons follow: `SOS 1767`, `SOS CareText 9151 1767`, `mindline 1771`, `995`. `back` (`support-close`) is a `.btn--link` at the bottom. There is no role label and nothing moves.
- **checkin-safety**: same register and layout as support, with the title `you're not alone`.
