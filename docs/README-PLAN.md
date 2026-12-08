# Parrot First — README Plan

Blueprint for the final `README.md`, modelled on `prompt-fu` (golden structure) with operational cues from `sollu` and `experiments`. Keep the final page tight (~550 visible words, excluding code blocks and the collapsed repo guide), plain-spoken, and free of emoji, badge walls, and marketing copy.

---

## (a) Reference README patterns

### What each opening does in its first 5 lines

| Reference | Lines 1–5 | Opening move |
|---|---|---|
| `prompt-fu/README.md` | 1: 128×128 mascot `<img>` (`vock-happy.png`) · 2: blank · 3: `# Prompt Fu: a food fight you can prompt` · 4: blank · 5: `**AI Grand Prix · One shared screen · Up to four fighters**` | Mascot icon left-aligned above a colon-pitch H1 and a three-part middle-dot subtitle; lead paragraph, `↗` link row, and hero visual follow immediately. |
| `Collaboration95/sollu` | 1–5: `<p align="center"><picture>` with `<source media="(prefers-reduced-motion: reduce)" srcset="...banner-static.png">` and full-width `banner.gif` (closes line 6; `# Sollu (சொல்லு)` + `**Live:**` follow) | Full-width animated story banner with reduced-motion static fallback before the title and live URL. |
| `speedback/experiments/README.md` | 1–3: `<p align="center"><img src="assets/mascot/banner.gif" width="768" alt="..."></p>` · 4: blank · 5: `# experiments` | Centred mascot banner directly over a bare H1, followed by two plain sentences and a pointer to `AGENTS.md`. |

### Shared patterns (7 bullets)

- **Mascot before text, zero badge clutter:** All three open with custom mascot art (`<img>` or `<picture>`) above the H1 and skip shields.io badges, emojis, and hype slogans.
- **Concrete `alt` text and motion safety:** Every image uses plain, literal `alt` descriptions; `sollu` wraps animated art in `<picture>` with `prefers-reduced-motion: reduce` (use static `docs/art/pip.png` at 128×128 like `prompt-fu`, or a `<picture>` fallback if animated).
- **Middle-dot (`·`) scannable rows:** Event context, live demo links, slides, and docs sit on compact horizontal lines separated by `·` rather than vertical link lists.
- **Visual proof before mechanics:** Both app READMEs (`prompt-fu`, `sollu`) place a hero visual near the top, then explain the user journey as numbered steps with bold lead-ins and inline screenshots.
- **Short "Inside" architecture paired with one diagram:** `prompt-fu` uses three bold-lead paragraphs under an architecture image; `sollu` pairs a diagram with tight subsystem notes and explicitly separates deterministic safety checks from LLM calls.
- **Honest local-run and fallback contract:** Both app READMEs state Node/runtime prerequisites, copy-paste startup commands, local URL, and exact behaviour when API keys are absent.
- **Low-noise repo map at the end:** `prompt-fu` puts the file table inside `<details><summary><strong>...</strong></summary>`; Parrot First should copy that pattern so the main scroll stays crisp.

---

## (b) Section-by-section skeleton

| Order | Exact heading / block | Word budget | Visual / media placement | Contents |
|---|---|---:|---|---|
| 1 | *(Opening block — no heading)* | ~80 | Top-left `<img src="docs/art/pip.png" width="128" height="128">`; full-width `docs/images/hero.png` under the links row | Mascot PNG, H1 title pitch, bold subtitle, 2-sentence lead (including verified MOH 2026 stat), `·`-separated links row (`Try demo ↗ · Demo video ↗ · Slides ↗ · Spec`), hero composite screenshot. |
| 2 | `## How it works` | ~145 | Two-column image table (`docs/images/echo-handoff.png` \| `docs/images/safety-still.png`), followed by clickable video poster `media/demo-poster.png` linking to `media/demo.mp4` | 5 numbered steps with bold lead-ins (pick, cards, practise with Pip, echo, copy & open) plus a 2-sentence note on scripted demo composer (`?demo=1`) and optional next-day check-in (`?checkin=1`). |
| 3 | `## Inside Parrot First` | ~150 | Full-width `docs/images/architecture.png` directly under the heading | Diagram plus 3 bold-lead paragraphs: client phone flow & ephemeral state, deterministic Two-Beat safety gate before any AI call, optional `/api/llm` proxy with scripted fallback and clean local clipboard handoff. |
| 4 | `## Privacy and safety` | ~70 | None (safety state already shown above) | Privacy one-liner and safety one-liner with all verified Singapore crisis numbers (`995`, `SOS 1767`, `SOS CareText WhatsApp 9151 1767`, `mindline 1771`). |
| 5 | `## Run locally` | ~95 | None | Requires `Node.js 20+`. `npm install` + `npm run dev` on `http://127.0.0.1:5183`. Explains zero-key scripted mode (default on `503` or `?demo=1`), optional `.env.local` (`ANTHROPIC_API_KEY` server-side only), URL flags (`?demo=1`, `?clean=1`, `?film=1`, `?checkin=1`), and scripts (`dev`, `build`, `test`, `shots`). |
| 6 | `<details><summary><strong>Repository guide</strong></summary>` | ~110 *(collapsed)* | None | 2-column path table based on `docs/CONTRACT.md`, plus pointers to `docs/brief/SPEC.md`, `docs/DECISIONS.md`, and `docs/CONTRACT.md`. |
| 7 | `---` *(Footer)* | ~25 | None | One plain line: Youth Impact Hack 2026 (Mental Health track, Singapore); independent student prototype, not affiliated with or endorsed by MOHT or national mindline 1771. |

**Total visible word budget:** ~565 words (excluding code blocks and collapsed repo guide).

---

## (c) Draft copy: title, subtitle, lead, and "How it works"

```markdown
<img src="docs/art/pip.png" width="128" height="128" alt="Pip, a small green parrot wearing an oversized headset">

# Parrot First: practise the first message on a parrot

**Youth Impact Hack 2026 · Phone web app · School counsellor, parent or mindline 1771**

MOH reported in 2026 that 70% of young persons with mental health symptoms did not seek professional support, citing the 2024 National Youth Mental Health Study. Parrot First gives Singapore students a two-minute rehearsal on Pip, a labelled practice parrot, then hands back their own sentence to send to a real person.

[**Try the demo ↗**](#run-locally) · [**Demo video ↗**](media/demo.mp4) · [**Spec**](docs/brief/SPEC.md) · [**Decisions**](docs/DECISIONS.md)

![Parrot First screens: choose a contact, practise with Pip, and copy your own line](docs/images/hero.png)

## How it works

1. **Pick who you want to reach.** Choose your school counsellor, a parent, or mindline 1771. A "Talk to a person now" button stays on every screen if you want to skip practice.
2. **Read three "What happens next" cards.** Swipe through what a first message or session is like, that you can stay anonymous on mindline, and that you do not need the right words.
3. **Practise two or three turns with Pip.** Pip is always labelled a practice partner, never your counsellor or mindline. If you get stuck, tap Pip's wing for a five-word starter and say it in your own words.
4. **Hear your own best line back.** Pip repeats the clearest sentence you wrote, side by side with your first try. Make light edits if you want; you stay the author.
5. **Copy locally and open the real channel.** One tap copies your sentence to your clipboard and opens your counsellor email, parent chat, or mindline 1771 WhatsApp with no message text in the link. Paste and send when you are ready.

In scripted demo mode (`?demo=1`), the final button opens a labelled demo composer and sends nothing. An optional next-day check-in (`?checkin=1`) asks whether you sent it and offers a quiet second try.
```

---

## (d) "Inside Parrot First" architecture copy and diagram spec

### Architecture paragraphs

**The browser runs the flow and keeps sessions ephemeral.** A Vite, React, and TypeScript phone web app renders the seven screens (`pick`, `cards`, `practice`, `echo`, `send`, `composer`, `checkin`) inside a centred phone frame on desktop and full-screen on mobile. Inline SVG drives Pip's seven poses (`src/components/Pip.tsx`), and `src/store.ts` holds session turns in memory only, with no accounts and no database.

**Deterministic safety checks run before any model call.** Every student turn passes through `classify(text)` in `src/safety.ts` on the client first. Clear risk or home-abuse language stops practice at once, switches Pip to a still state, and shows fixed Singapore support links; ambiguous wording opens a calm check-in with those same contacts already visible.

**AI stays optional and outside the handoff.** `src/llm.ts` posts short, constrained prompts (`src/prompts.ts`) to a Vite dev-server plugin at `POST /api/llm` (`vite.config.ts`) that reads `ANTHROPIC_API_KEY` server-side only and never exposes it to the browser. Without a key (on `503`) or with `?demo=1`, the app falls back to deterministic scripted outputs (`src/script.ts`). `bestLine` always returns a verbatim sentence from the student's own turns, and `src/channels.ts` copies it locally via the Clipboard API while opening clean channel URLs (`mailto:`, `https://wa.me/`, `https://wa.me/6566691771`) that never carry user text.

### Diagram description for `docs/images/architecture.png` (ASCII-free)

Draw a horizontal, left-to-right vector diagram on a warm off-white canvas (`1600×720`, exported at 2× PNG; optional editable source at `docs/architecture.html`). Use flat bordered boxes, warm charcoal ink, one muted leaf-green fill for Pip's practice path, and one calm slate fill for the safety gate. Avoid gradients, drop shadows, glass cards, and emoji.

1. **Zone 1 — Phone Web App (left column):** A slender phone-outline container labelled "Browser (React + TS, in-memory session)". At the top sits a persistent strip labelled "Talk to a person now (every screen)". Below it, stacked compact pills show the user journey in order: Pick contact, What happens next cards, Practise with Pip, Echo your best line, Copy and open.
2. **Zone 2 — Two-Beat Safety Gate (middle-left column):** A vertical gate block positioned directly between the Practice input and the AI layer, labelled `src/safety.ts · deterministic, runs first`. Two branches drop downward from this gate into calm neutral cards below the main line: the first branch, labelled "Clear risk or abuse", ends in a box titled "Pip still · fixed SG support sheet (995 · SOS 1767 · CareText · 1771)"; the second branch, labelled "Ambiguous wording", ends in "Calm check-in · support options already visible". Only the path labelled "No risk detected" continues straight to the right.
3. **Zone 3 — Practice Engine (middle-right column):** A bordered module labelled `src/llm.ts` containing two stacked paths. The upper path, labelled "Live mode (optional)", connects to a small server-side box labelled "Vite dev plugin `POST /api/llm` · `ANTHROPIC_API_KEY` server-only" with a note "JSON prompts (`src/prompts.ts`)". The lower path, labelled "Scripted demo (`?demo=1` or `503`)", points to a local box labelled `src/script.ts` ("deterministic fallback"). A return line curves back from `src/llm.ts` to the Echo card in Zone 1, carrying the label "Short reply + verbatim student sentence".
4. **Zone 4 — Local Handoff (right column):** Separated from Zone 3 by a crisp vertical dashed divider labelled "Leaves Parrot First". Just inside the divider sits `src/channels.ts` splitting into two parallel lines: an upper line labelled "Clipboard API (`copyLocal`)" staying on the device, and a lower line labelled "Clean link · no message text in URL" crossing the divider to three simple destination boxes — School counsellor (`mailto:`), Parent (`wa.me/`), and mindline 1771 (`wa.me/6566691771`). A dotted branch from the lower line points to a small box labelled "Demo mode: labelled composer (nothing sent)".
5. **Bottom strip:** Three short flat legend items across the foot of the canvas: "Ephemeral browser state (no login)", "Safety gate precedes AI", and "Message text never enters a URL".

---

## (e) Repo-structure table (from `docs/CONTRACT.md`)

Place inside `<details><summary><strong>Repository guide</strong></summary>` near the bottom of `README.md`:

| Path | What's there |
|---|---|
| [`src/types.ts`](src/types.ts) | Shared TypeScript types (`Who`, `Screen`, `Turn`, `Risk`, `PipPose`, `Channel`, `Session`) |
| [`src/safety.ts`](src/safety.ts) | Deterministic Two-Beat risk and abuse classifier (`classify`); runs before any LLM call |
| [`src/llm.ts`](src/llm.ts), [`src/prompts.ts`](src/prompts.ts), [`src/script.ts`](src/script.ts) | Client LLM adapter, constrained JSON prompts, and deterministic scripted demo fallback |
| [`src/channels.ts`](src/channels.ts), [`src/store.ts`](src/store.ts) | Clean channel URLs (never containing user text), local clipboard copy, and ephemeral session store |
| [`src/App.tsx`](src/App.tsx), [`src/screens/`](src/screens/), [`src/components/`](src/components/) | Seven-screen flow, persistent "Talk to a person now" exit, support sheet, and shared UI |
| [`src/components/Pip.tsx`](src/components/Pip.tsx), [`src/styles.css`](src/styles.css) | Inline SVG Pip mascot across seven poses and plain CSS mobile/phone-frame styling |
| [`vite.config.ts`](vite.config.ts) | Vite config (port `5183`) and server-side `/api/llm` proxy plugin |
| [`src/*.test.ts`](src/) | Node test suite covering safety classification, scripted demo logic, and channel URL hygiene |
| [`scripts/`](scripts/), [`public/`](public/) | Headless Playwright screenshot script (`npm run shots`), PWA manifest, and app icon |
| [`docs/art/`](docs/art/), [`docs/DESIGN.md`](docs/DESIGN.md) | Pip artwork, README visuals, and visual design notes |
| [`docs/brief/SPEC.md`](docs/brief/SPEC.md), [`docs/DECISIONS.md`](docs/DECISIONS.md), [`docs/CONTRACT.md`](docs/CONTRACT.md) | Canonical product spec, platform rationale, and build/test-hook contract |

---

## (f) Privacy and safety one-liners

**Privacy:** No accounts, no analytics, and no database — sessions live in memory for the visit, message text is never placed in handoff URLs, and practice turns only leave the browser when live `/api/llm` mode is enabled (your device clipboard and chosen messaging app follow their own retention).

**Safety:** Parrot First is a practice partner, not therapy or a crisis service; a "Talk to a person now" button stays on every screen and risk language stops practice immediately with Singapore support contacts — immediate medical emergency **995**, 24/7 **SOS 1767**, **SOS CareText** (WhatsApp **9151 1767**), and national **mindline 1771** (call **1771** or WhatsApp **+65 6669 1771**).

*(Editorial check for the final README: never include the retired IMH helpline number, never place user text in any link, and keep Pip badged as a practice partner on every practice screenshot.)*
