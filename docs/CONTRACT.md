# Build contract (for every delegate)

Read `docs/brief/SPEC.md`, `docs/brief/BUILD_BRIEF.md` (paths `apps/<slug>/` = repo root) and `src/types.ts` first.

## Files and owners
| Path | Owner slice |
|---|---|
| `src/types.ts` | orchestrator only |
| `src/safety.ts`, `src/llm.ts`, `src/prompts.ts`, `src/script.ts`, `src/channels.ts`, `src/store.ts`, `vite.config.ts`, `src/*.test.ts` | logic |
| `src/App.tsx`, `src/screens/*`, `src/components/*` except `Pip.tsx` | flow |
| `src/components/Pip.tsx`, `src/styles.css`, `docs/art/*`, `docs/DESIGN.md` | design |
| `scripts/*`, `public/*` | tooling |

Stay in your files. If you need a change in someone else's file, write it under "Requests" in your final report.

## Exported APIs (logic slice; keep these signatures)
- `safety.ts`: `classify(text) → { risk: 'none'|'ambiguous'|'clear', abuse: boolean }`
- `llm.ts`: `isDemoMode()`, `pipOpener(who)`, `pipReply(who, turns) → Promise<string>`, `starter(who)`, `bestLine(turns) → Promise<string>` (verbatim from the user's own turns)
- `channels.ts`: `CHANNELS: Record<Who, Channel>`, `copyLocal(text) → Promise<boolean>`
- `components/Pip.tsx`: `<Pip pose={PipPose} size?={number} />`

## URL params
`?demo=1` force scripted mode · `?clean=1` hide the "demo" corner tag · `?film=1` show the "Dramatised demo" corner label · `?checkin=1` open the next-day check-in.

## Test hooks (shots + video rely on these; never rename)
- Each screen root: `data-screen="pick|cards|practice|echo|send|composer|checkin"`; support sheet root: `data-screen="support"`; ambiguous check-in: `data-screen="checkin-safety"`.
- Buttons/inputs: `data-testid` = `who-counsellor`, `who-parent`, `who-mindline`, `cards-next`, `cards-done`, `practice-input`, `practice-send`, `pip-wing`, `hear-it-back`, `best-line`, `ready-to-send`, `copy-open`, `composer-paste`, `composer-send`, `talk-now`, `support-close`, `checkin-yes`, `checkin-not-yet`.

## Scripted demo (storyboard inputs; must be deterministic)
Hero = school counsellor. Turn 1 (you): `idk just super stressed lah cant sleep`. Turn 2 (you): `Hi, I haven't been sleeping well before exams and I'd like to talk to someone.` → best line = turn 2 verbatim. Wing starter: `Lately I haven't been sleeping…`. Parent opener: `Eat already?`. Pip's role label on every practice screen: `Pip · practice partner · not your counsellor` (or `not mindline` / `not your parent`).

## Rules
Safety numbers: 995 · SOS 1767 · SOS CareText WhatsApp 9151 1767 · mindline 1771 (WhatsApp +65 6669 1771). Never the retired IMH helpline number. No user text in any URL. No keys in git. Copy ≤6 UI words per screen. No gradients, glass, shadow stacks, emoji, badges, marketing copy. Commit on your own worktree branch only; never push or touch main. The orchestrator merges.
