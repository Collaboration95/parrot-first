# Eval

## Round 0 · scaffold only · score n/a
Top weaknesses: no flow, no mascot, no safety. Plan R1: logic, flow, Pip, tooling in parallel.

## Round 1 · functional flow · Sol FAIL · score 4.5/10 (orchestrator estimate; judge panel deferred to R2 visuals)
Flow 1–7 works end to end in scripted mode, 20 shots green, no secrets, verbatim echo holds.
Top 3 weaknesses:
1. Safety recall: 24/49 clear-risk phrases pass as none; abuse recall 9/21.
2. No craft: Pip is a placeholder circle, plain styles. The wow doesn't land visually.
3. Handoff + a11y: counsellor route is a bare `mailto:`; support dialog doesn't take focus; echo drops the role qualifier.
Plan R2: (a) Astra hardens safety to pass the full corpus + held-out set; (b) merge Opus Pip + DESIGN.md, then Opus restyles all screens and fixes dialog focus, counsellor route (optional counsellor email, address only), echo label; (c) Sol re-check; Neon judge panel on the restyled build.
