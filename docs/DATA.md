# Data: the Google Sheet

Sheet ID: kept in `docs/sheet.local.json` (git-ignored; it is also in the Sheet's URL). The Sheet is in Brady's personal Google account. Prices come from `GOOGLEFINANCE` formulas, so they lag by about 15 to 20 minutes, and some exchanges (for example Korea) update less often. Values come in as display strings (`$1,234.56`, `12.3%`); the app parses them with `num()`.

The Apps Script (`apps-script/Code.gs`) returns these ranges as arrays of rows (row 0 is the header). Column numbers below are 0-based, as the app reads them.

## Stock Portfolio (`portfolio`, A1:AJ80)
One row per ticker ever held. Held now = Shares > 0 and Mkt Value > 0.
`1` ticker · `3` current price · `9` shares · `10` cost · `11` cost per share · `12` unrealized $ · `13` realized $ · `16` market value · `17` % of portfolio · `19` today $ · `20` today % · `21` 7D % · `22` 30D % · `24` 90D % · `26` 365D %. Column `0` is a category (Value, Growth and so on). Shares in J come from the last Cumulative Units in Stock Transactions.

## Market / Sector Watch (`market`, A1:P25)
Benchmarks and sector ETFs. `1` ticker · `2` sector · `3` price · `9` today % · `10` 7D · `11` 30D · `12` 90D · `13` 180D · `14` 365D. SPY's row drives every "vs SPY" number.

## Stock Watch List (`watch`, A1:AH600)
About 380 tickers, used by the Rocket screen. `0` category or `Radar: <theme>` · `1` ticker · `2` price · `19` 7D · `20` 30D · `21` 90D · `22` 365D · `30` Own? · `31` 52W high · `32` market cap ($B) · `33` average volume. Some rows are hidden by a filter in the Sheet. Formulas must reach them too (copyPaste skips hidden rows).

## Stock Transactions (`tx`, A1:P500)
The trade log. `0` date (yyyy-mm-dd) · `1` type (Buy, Sell, Split, Dividend) · `2` ticker · `3` units · `4` price per unit · `5` fees · `6` split ratio · `8` cumulative units · `9` transacted value · `13` cumulative cost · `14` gain or loss from a sale · `15` realized %. Row 279 holds a 2019-12-31 VUG opening balance with an estimated price. There's no deposits log yet (see the roadmap).

## Rocket_Picks (`picks`, A1:Q40)
Big bets from the monthly analyst panel. `0` as of · `1` rank · `2` ticker · `3` name · `4` theme · `5` thesis · `6`–`9` technical, flows, macro and fundamentals votes · `10` votes (0–4) · `11` entry plan · `12` wrong if · `13` source · `14` status (OK, Watch: …, Broken: …). `15` exclude ticker and `16` reason form a separate list of names the screen skips (pending acquisitions).

## Market_Pulse (`pulse`, A1:F200)
Calendar. `0` date · `1` type (Market, Macro, Company, Earnings) · `2` event · `3` why it matters · `4` tickers (space or comma separated) · `5` updated. Earnings rows are marked "(est.)" until confirmed. The scheduled market-pulse task appends rows.

## Universe (`universe`, A1:E400)
The cross-asset list. `0` ticker · `1` name · `2` group (Benchmarks, Sectors, Themes, International, Bonds, Commodities and so on) · `3` added · `4` price.

## Weekly_Log (`weekly`, A1:H120)
`0` week of · `1` headline · `2` regime · `3` portfolio vs SPY · `4` actions · `5` ideas · `6` risks · `7` full memo. The For You recap shows the latest row's headline.

## Hist_D (`histParts`)
Daily closes for every ticker ever held, plus SPY. Row 0 has the tickers in 3-column blocks starting at column C (ticker, blank, blank), row 1 has Date and Close, and data starts on row 2. The date is a Sheets serial number (days since 1899-12-30; fractions are time of day). About 300 trading days. It feeds the TWR engine.

## Universe_W (`universeW`)
Weekly closes for the cross-asset list in the same 3-column layout, starting at column A, about 73 weeks. It feeds the trend, style and macro reads.
