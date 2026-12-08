# Screenshot runner

Captures the Parrot First scripted demo flow (`/?demo=1&clean=1`) at 390×844 (`deviceScaleFactor: 2`) with reduced motion, failing on any console/page error or failed assertion.

```sh
npm run shots
node scripts/shots.mjs --base=http://localhost:5183 --out=shots --desktop
```

Auto-starts Vite on port 5183 if nothing is listening and shuts it down on exit. Use `--desktop` to also capture `d01-pick.png` and `d07-echo.png` at 1440×900.
