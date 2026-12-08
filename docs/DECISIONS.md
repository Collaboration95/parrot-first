# Decisions

## D1 · Platform: phone web app (PWA), Vite + React + TS · 2026-12-08 20:10 SGT

**Pick:** a phone-first PWA. On desktop and the projector it renders as a centred phone on a warm page.

**Why:**
- The moment is 10:15 pm on a phone, typing into WhatsApp or an email app. The wow is leaving the app with your own sentence copied, then pasting it into the real channel. That only feels true on a phone.
- `tel:` and `https://wa.me/` links open the real call and WhatsApp apps on a phone. No install, no account, works from a QR code on a counselling booking page.
- A Mac desktop pet is off-moment: students don't draft a counsellor email on a laptop at 10 pm, and the pet would need to explain a phone handoff anyway.
- A Telegram bot can't show Pip's poses, the side-by-side echo or the still safety state, and it puts student text through a third-party bot platform.
- For the video, a phone frame shown whole at readable size suits both a 16:9 projector cut and a 9:16 vertical cut. No zoom needed.

**Honesty line:** in scripted demo mode, "copy & open" goes to a labelled demo composer (nothing is sent). In live mode it opens the real channel, with no message text in the link.
