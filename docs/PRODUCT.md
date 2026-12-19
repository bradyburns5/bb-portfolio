# Product: BB Portfolio

## Who it's for and the job it does

Brady runs a concentrated growth portfolio: a VUG/QQQ core plus 10 to 20 individual picks. He benchmarks against SPY, with a goal of beating it by 5 points a year. He used to open TradingView several times a day. This app replaces that with one answer per glance: **am I beating the market, why, and what do I need to do this week?** The tone takes after Strava: a score, streaks, a weekly recap, and process trophies. It should not feel like a trading terminal.

Principles:
- Answer first, details on tap. Every card leads with a sentence or number, and charts back it up.
- Compare everything with SPY. A green day that trails SPY counts as behind.
- Reward process, not luck: journals, weekly reviews, patience.
- Honest numbers: say when data is stale, adjust for beta, keep percent and dollar changes separate.
- No portfolio value on the hero. Net worth is tracked elsewhere; this app is about relative performance.

## Screens (current V2)

**Header:** BB avatar (opens settings: theme, goal, data link), an "as of" line (market open, or closed with the date of the last close), an SPY day pill, and refresh.

**For You**
1. Hero: "Today" score ring, labeled Behind SPY, Ahead of SPY and so on, with change vs yesterday (tap opens Progress); Today and This Week tiles with SPY alongside; a beta-aware headline ("You move about 1.7x SPY. Expected +1.9%, got +2.2%"); an EDGE sticker only when beta-adjusted excess is positive; distance from peak and YTD vs SPY.
2. "Your week" recap card (Friday 2pm CT through Sunday): week vs SPY, score change, best and worst names, number of trades, Friday memo from Weekly_Log, and a "Mark weekly review done" button that builds a streak.
3. "Since your last check" strip, after 6+ hours away.
4. You vs SPY chart: 1W, 1M, 3M, YTD and 1Y; y-axis; green or red fill between the lines; drag to read any day; VUG shown as a second number.
5. This week: Decisions (red or green "!") and Heads-ups (gold "i"), with a peek-and-fade preview, See all, and Show less. Decision rows get Review and "Keep (write why)" buttons.
6. Leader carousel: dollar leader of the day, week winner, month winner, rocket lift-off.
7. Movers: Today, Week and Month toggle. Treemap sized by weight, colored by excess vs SPY. "Ahead of SPY" list ranked by dollars added; "Behind SPY" list ranked by gap.
8. Coming up: the next 3 events from Market_Pulse, expandable to 10.

**Holdings:** value and 4 KPIs (90D vs SPY, picks beating SPY, core %, biggest pick); a quadrant bubble chart (x = 90D vs SPY, y = 30D vs SPY, area = weight, outliers pinned at the edge with their real number); a concentration check; sorting by biggest dollar movers, weight, or 90-day winners; an E badge for earnings within 21 days.

**Ticker sheet:** price, your return since buying, days held, next earnings, start line and dollars at risk, 1M/3M/6M/1Y chart vs SPY with cost line and trade dots, returns vs SPY bars, journal ("Why I own it", "I sell if"), Rocket stage, cost basis, big-bet thesis, recent trades.

**Market:** (1) SPY trend vs its 40-week line, with a one-line call; macro tape (bonds, dollar, gold, credit, copper vs gold) with tailwind and headwind labels; (2) what's winning: style tug-of-war bars (value/growth, small/large, equal/mega, international/US) and the leading themes over 3 months; (3) Rockets: 3 to 5 big bets as a carousel (votes meter, stage, plan, "wrong if"); launch pipeline by stage, with ★ marking a big bet.

**Progress:** score card (history, parts, sum line); "Your trading" (same cash in SPY, sells within 60 days, average hold on losing sells, realized, sell win rate); goal chart; months beating SPY; best and worst day, max drawdown, weeks ahead; trophy case (earned and locked).

## Key logic

- **Holdings-based TWR** (`perf`): replays the trade log over daily closes in Hist_D. It auto-detects splits by comparing trade prices with history. It produces a daily index, a dollar value series and drawdown. Returns exclude cash flows.
- **score** = 50 + Today vs SPY ×1.5 (cap ±3) + 30D vs SPY ×1.2 (±12) + 90D vs SPY ×1 (±20) + goal pace YTD ×0.75 (±15), clamped 0 to 100. Goal pace = YTD excess minus goal × fraction of the year. Bands: 70+ Crushing it, 55+ Ahead, 45+ Even with SPY, 30+ Behind, below 30 Way behind.
- **Beta:** 60-day regression of daily portfolio returns on SPY.
- **Start line** (default rule): 12% under cost; breakeven once up 15%; trailing 15% under price once up 30%.
- **Rocket stages** (`rockets`): score = 30% nearness to 52W high, 25% 90D vs SPY, 20% 1Y vs SPY, 15% 30D vs SPY, 10% positive week. Stages: lift-off, ignition, orbit, extended, fading. Liquidity gate: $300M market cap and $5M traded a day. Exclusions (pending deals) come from Rocket_Picks P:Q.
- **Big bets:** written monthly by a 4-lens analyst panel (technical, flows, macro, fundamentals) into Rocket_Picks.

## Behind the scenes (outside this repo)

Brady's Claude account runs scheduled tasks that keep the Sheet fresh:
- Weekly memo, Fridays at 3:37pm CT: writes the week's read. It should land in Weekly_Log.
- Monthly radar sweep, 1st of the month: adds names to the watch list and refreshes Rocket_Picks.
- Market pulse, Tuesday and Friday at 2:13pm CT: adds events, including earnings dates, to Market_Pulse.
