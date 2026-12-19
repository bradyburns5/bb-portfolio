# BB Portfolio

A personal app for your phone: Clubhouse Score, today and this week vs SPY, holdings, Rockets and market read, all live from your Google Sheet.

## What you're getting

It's a web app that you install from Safari. On your home screen it looks and works like a normal app: full screen, its own icon, works offline with the last data. You don't need the App Store, a Mac, Xcode or the $99 Apple developer account. A free iPhone widget comes from the Scriptable app.

| Piece | Where it lives | Cost |
|---|---|---|
| The app | GitHub Pages (free) | $0 |
| Your data feed | A small script inside your Google Sheet | $0 |
| Home and Lock Screen widget | Scriptable app (free on the App Store) | $0 |

## How to hand this to Claude Code

1. Unzip this folder.
2. Leave `app/demo-data.json` where it is. It holds your real tickers and percent moves (dollar amounts are scaled) so Claude Code can test with realistic data. Git is set to ignore it, so it never goes to GitHub.
3. Open Claude Code in this folder, or start a Claude Code session on the web with GitHub connected, and upload the folder.
4. Tell it: **"Read CLAUDE.md and run the first-session runbook. Stop and walk me through anything that needs me."**

Claude Code does the rest: it tests the app, creates the GitHub repo, and turns on hosting. Then it walks you through the four parts only you can do:

| You do | Time | Why it has to be you |
|---|---|---|
| Sign in to GitHub once (`gh auth login`) | 1 min | It's your account |
| Paste the data script into your Sheet and deploy it | 3 min | Google makes the Sheet's owner approve it |
| Safari > Share > Add to Home Screen, then paste the data link | 1 min | It happens on your phone |
| Optional: Scriptable widget | 2 min | It happens on your phone |

## Good to know

- **Privacy.** The code is public on GitHub, because free hosting needs that. Your numbers are not: they come from your Sheet through a private key that is saved only on your phone. Anyone without the key gets "unauthorized".
- **Your Google account.** If the Sheet is in a work Google account, the "Anyone" deploy option may be blocked. Keep this Sheet in your personal Google account.
- **Why not Alveus.** Alveus is built for company apps on company data and sign-in. Putting personal brokerage data there, and reaching it from your phone off the company network, is the wrong fit. This setup is separate and costs nothing.
- **A real App Store app later.** You can do that, but it adds a Mac with Xcode, an Apple developer account ($99 a year), and review. See `docs/ROADMAP.md`. Start with this.
- The app never trades or moves money. It only reads.
