# BB Portfolio: instructions for Claude Code

You are taking over a working personal stock-tracking web app and turning it into something Brady can use every day from his iPhone home screen. Brady is not an engineer. He wants you to do as much as possible yourself and stop only for steps that need his own sign-ins or taps on his phone. When you need him, give exact clicks, one step at a time.

Read these first: `docs/PRODUCT.md` (what the app is and why), `docs/DATA.md` (the Google Sheet it reads), `docs/ROADMAP.md` (what to build next).

## What exists

- `app/index.html`: the whole app in one file, vanilla JS and CSS, no build step. It already works: 4 tabs (For You, Holdings, Market, Progress), bottom sheets, dark/light/combo themes, the score, charts in hand-written SVG.
- `app/manifest.webmanifest`, `app/sw.js`, icons: make it installable with "Add to Home Screen" and usable offline.
- `app/demo-data.json`: demo data for local work and tests only. Brady's real tickers and percent moves, with dollar amounts scaled. **Git-ignored, never commit it.** It ships in Brady's zip; if it is missing, ask him for it.
- `apps-script/Code.gs`: a Google Apps Script web app that lives inside Brady's Sheet and returns its data as JSON when given his private key. `?view=widget` returns a small summary for the widget.
- `widget/BB-Widget.js`: an iPhone home-screen and Lock Screen widget for the free Scriptable app.
- `tools/serve.mjs`, `tools/smoke.mjs`: local server and a Playwright smoke test (390x844, all tabs, all themes, fails on any JS error).
- `.github/workflows/pages.yml`: on every push to main, runs the test and publishes `app/` to GitHub Pages.

## How data reaches the phone

```
Google Sheet (GOOGLEFINANCE formulas, trade log)
   -> Apps Script web app  (/exec?key=...)      private key, never in git
   -> app on GitHub Pages  (https://<user>.github.io/bb-portfolio/)
   -> iPhone: Safari > Share > Add to Home Screen
```

The app picks its data source in this order: Claude artifact runtime (only inside claude.ai), the Apps Script URL and key saved on the phone (Settings > Data link, stored in localStorage), `data.json`, then `demo-data.json`. Add `?demo` to the URL to force demo data.

## Hard rules

1. **No private data in git, ever.** Not `data.json`, `demo-data.json`, the key, the `/exec` URL, share counts, or screenshots of real data. The repo is public because free GitHub Pages needs a public repo. Run `git status` and check staged files before every commit.
2. **Read-only toward money.** The app and anything you build never place trades, move money, log in to a brokerage, or contact anyone.
3. Keep it **no build step** unless Brady asks. Plain files that GitHub Pages serves as-is are the reason this stays low-maintenance.
4. Copy rules: no em dashes anywhere, short direct wording, US dollars, plain-English labels (say "vs SPY", not "alpha").
5. Run `npm test` before every push. Bump the cache name `C` in `app/sw.js` on every release so phones pick up the new version.
6. Brady has asked you to create the repo, push to it, and turn on Pages for this project. Anything outside this repo still needs his say-so.

## Runbook: first session

Do these in order. Steps marked **Brady** need him.

1. **Check tools.** `node -v` (need 18+), `git --version`, `gh auth status`. If `gh` is not signed in: **Brady** runs `gh auth login` (GitHub.com, HTTPS, log in with a web browser). In Claude Code on the web with GitHub connected, use that connection instead.
2. **Test locally.** `npm install`, `npx playwright install chromium`, `npm test`. Open `tools/out/*.png` and look at them. Fix anything broken before going on.
3. **Create the repo and push.**
   ```
   git init -b main && git add -A && git status   # confirm no data.json or demo-data.json
   git commit -m "BB Portfolio app"
   gh repo create bb-portfolio --public --source=. --push
   ```
4. **Turn on Pages from Actions.** `gh api -X POST repos/{owner}/bb-portfolio/pages -f build_type=workflow` (if it says it already exists, use `-X PUT`). Wait for the "Test and deploy" run: `gh run watch`. The site is `https://{owner}.github.io/bb-portfolio/`. Check that `?demo` shows "No data yet" or the connect card; that is expected because demo data is not deployed.
5. **Apps Script (Brady, about 3 minutes).** Walk him through it:
   1. Open the Sheet (ID in `docs/sheet.local.json`, git-ignored) on a computer > Extensions > Apps Script.
   2. Replace everything in `Code.gs` with `apps-script/Code.gs`. Click the gear (Project Settings), check "Show appsscript.json", then paste `apps-script/appsscript.json` into that file.
   3. Project Settings > Script properties > Add: `BB_KEY` = a long random string. Generate one for him with `openssl rand -hex 24` and say to keep it like a password.
   4. Deploy > New deployment > gear > Web app. Execute as: Me. Who has access: Anyone. Deploy, approve the Google permission prompt (Advanced > Go to project if it warns), copy the URL ending in `/exec`.
   5. Test it for him: `curl -sL "<exec URL>?view=widget&key=<KEY>"` should return JSON with `dU`. Without the key it must say unauthorized. If your network can't reach script.google.com, have Brady open the URL in his browser and paste what he sees.
   - If "Anyone" is not offered, the Sheet is in a work or school Google account that blocks it. Then the Sheet needs to live in a personal Google account; tell him that plainly.
   - Optional for later code changes: `npm i -g @google/clasp`, **Brady** runs `clasp login`, turns on the Apps Script API at https://script.google.com/home/usersettings, puts the script ID in `apps-script/.clasp.json`, then you can `clasp push` and `clasp deploy -i <deploymentId>` yourself. Redeploying the same deployment ID keeps the URL the same.
6. **Install on the phone (Brady, 1 minute).** On the iPhone in Safari, open the Pages URL > Share > Add to Home Screen. Open it from the home screen, tap BB > Data link, paste the `/exec` URL and key, Save. It should say "Live from your Google Sheet".
7. **Widget (Brady, 2 minutes, optional).** Install Scriptable, new script, paste `widget/BB-Widget.js` with URL, KEY and APP filled in, then add a Scriptable widget to the home screen or Lock Screen and pick the script.
8. Tell Brady what is live, the URL, and what you would build next from `docs/ROADMAP.md`. Then work through the roadmap.

## Working on the code

- `index.html` is long. Sections are marked `/* ---------- name ---------- */`: data (loaders), model (`build`, `perf` TWR engine, `rockets`, `styleFn`, `badgesFn`, `todosFn`), score, time and freshness, small charts, derived, visits and weekly, views (`vHome`, `vHold`, `vMkt`, `vProg`, `holdSheet`, `rocketSheet`, `profile`), render and bind.
- If you split it into files, use plain `<script src>` files in `app/js/` loaded in order (no modules bundler), keep the same globals, and keep `npm test` passing after each move. Do the split as its own commit before feature work.
- State: `cfg` (settings, `bb.app.v1`), `ls` helpers over localStorage, keys `bb.journal`, `bb.reviews`, `bb.badges`, `bb.visit`, `bb.last`, `bb.cache` (last live payload, shown instantly on open and when offline). Do not rename keys; that would wipe Brady's journal on his phone. If you must, migrate.
- Times: market hours and "today" use America/Chicago (`ctNow`, `mktOpen`, holiday list `HOL`). Update `HOL` each year.
- Design: deep green `#0E2B20` / `#14402F`, gold `#C9A85C`, up `#12955A`, down `#D63A2F`, Poppins with system fallback, 16px card radius, tap targets at least 44px, text at least 12px. Test at 390x844 in all three themes.
- iOS notes: home-screen web apps get their own storage separate from Safari, so the Data link must be entered inside the installed app. Web push works on iOS 16.4+ only for installed home-screen apps and needs a push server; see the roadmap before building it.
