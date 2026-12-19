# Roadmap

Work top to bottom. Each item gets its own commit, a passing `npm test`, and a cache bump in `sw.js`.

## Now: get it on the phone
1. Run the CLAUDE.md first-session runbook. The app should be live on Pages, connected to the Sheet, on Brady's home screen.
2. Install the Scriptable widget (Home Screen medium, plus Lock Screen inline).
3. Optional cleanup: split `app/index.html` into `app/js/*.js` and `app/css/app.css` with no bundler. Keep behavior identical.

## Next: from the expert panel (Dec 2026, 8 reviewers; numbers are votes)
Already shipped in V2: earnings dates (8/8), $ at risk and start line (8/8), position journal (8/8), as-of stamp (8/8), merged movers and heatmap (8/8), concentration check (8/8), Friday recap (8/8), since your last check (7/8), score change (6/8), process trophies, beta-aware headline, macro tape, iOS sheet gestures.

Still open:
- **Money-weighted return (8/8).** It needs a deposits log. Add a `Cash_Flows` tab (date, amount, note), have the script return it, and show a dollar-weighted return next to the TWR on Progress. Also count deposits in the "same cash in SPY" comparison.
- **News in the ticker sheet (4/8, sheet only).** It would need a source the Apps Script can fetch (for example an RSS feed per ticker through `UrlFetchApp`). Show 3 headlines, tap to open.
- **Rockets on weekly trend.** Stage the watch list on weekly closes (10 and 40 week lines) instead of point returns. It needs weekly closes for watch-list names (a `Watch_W` tab filled by a GOOGLEFINANCE weekly formula block, or a scheduled Apps Script job).
- **Journal sync.** Journals live in localStorage on the phone today. Add a `Journal` tab and a `doPost` in Apps Script (with the key) so notes are backed up and visible on the laptop.
- **Trophies that last.** Store earned trophies and review streaks in the Sheet (same `doPost`) so a phone reset doesn't wipe them.

## Later: notifications
- Low lift: Brady's Claude scheduled tasks already push to his phone. Have them include the app link.
- Price alerts at start lines: an Apps Script time trigger every 15 minutes during market hours checks each position against its start line and sends a push through ntfy.sh (free app, no server) or an email. Store the alert rules in a tab.
- True web push from the installed app works on iOS 16.4+, but it needs VAPID keys and a sender (a small Cloudflare Worker, for example). Only build this if ntfy isn't good enough.

## Maybe: a real App Store app
Only if the home-screen app hits a hard limit (for example native widgets with live charts, Face ID lock, Apple Watch).
- Wrap `app/` with Capacitor (`npx cap add ios`). Needs a Mac with Xcode. Free signing lasts 7 days; the Apple Developer Program ($99 a year) gives TestFlight and lasting installs.
- A native WidgetKit widget would replace Scriptable.
- Expect 1 to 2 sessions of setup, and Brady's hands on the Mac for signing. Not worth it until the web app has been in daily use for a while.

## Leave out (panel voted against)
Letter grades, animations and confetti, benchmark switching (show VUG as a second number instead), dark-only default, moving the chart below the fold.
