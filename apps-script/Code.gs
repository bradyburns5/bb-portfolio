// BB Portfolio data link. Lives inside the Google Sheet (Extensions > Apps Script).
// It turns the Sheet into a private JSON feed for the phone app and the widget.
//
// Setup (about 3 minutes, see README step 2):
// 1) Project Settings > Script properties > add BB_KEY = a long random string.
// 2) Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
// 3) Copy the /exec URL. Paste it and the key into the app (tap BB > Data link).
//
// "Anyone" means anyone holding the URL AND the key. Without the key it returns
// {"error":"unauthorized"}. Never commit the key or the /exec URL to GitHub.

const RANGES = {
  portfolio: "'Stock Portfolio'!A1:AJ80",
  market: "'Market / Sector Watch'!A1:P25",
  watch: "'Stock Watch List'!A1:AH600",
  tx: "'Stock Transactions'!A1:P500",
  picks: "'Rocket_Picks'!A1:Q40",
  pulse: "'Market_Pulse'!A1:F200",
  universe: "'Universe'!A1:E400",
  weekly: "'Weekly_Log'!A1:H120"
};

function key_() {
  return PropertiesService.getScriptProperties().getProperty('BB_KEY') || '';
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function num_(s) {
  const t = String(s == null ? '' : s).replace(/[$,%\s]/g, '');
  const v = parseFloat(t);
  return isFinite(v) ? v : null;
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const k = key_();
  if (!k || p.key !== k) return json_({error: 'unauthorized'});
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Small payload for the iOS home-screen widget: ?view=widget
  if (p.view === 'widget') return json_(widget_(ss));

  // Cache the full payload for 5 minutes so repeated opens are fast.
  const cache = CacheService.getScriptCache();
  if (!p.fresh) {
    const hit = cache.get('full');
    if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  }
  const out = {asOf: new Date().toISOString()};
  Object.keys(RANGES).forEach(function (name) {
    try { out[name] = ss.getRange(RANGES[name]).getDisplayValues(); } catch (err) { out[name] = []; }
  });
  const hist = ss.getSheetByName('Hist_D');
  if (hist) out.histParts = [hist.getRange(1, 3, 300, Math.min(179, hist.getLastColumn() - 2)).getDisplayValues()];
  const uw = ss.getSheetByName('Universe_W');
  if (uw) out.universeW = uw.getRange(1, 1, 75, Math.min(450, uw.getLastColumn())).getDisplayValues();
  const body = JSON.stringify(out);
  try { if (body.length < 95000) cache.put('full', body, 300); } catch (err) {}
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

// Today in dollars and percent, SPY's day, and the 7-day move. Column positions
// match 'Stock Portfolio' (Shares J=9, Mkt Value Q=16, Today $ T=19, T7 V=21)
// and 'Market / Sector Watch' (ticker B=1, day J=9, 7D K=10).
function widget_(ss) {
  const P = ss.getRange(RANGES.portfolio).getDisplayValues().slice(1);
  let tot = 0, dU = 0, wU = 0;
  const movers = [];
  P.forEach(function (r) {
    const sh = num_(r[9]), mv = num_(r[16]);
    if (!r[1] || !sh || !mv) return;
    const d = num_(r[19]) || 0, w7 = num_(r[21]);
    tot += mv; dU += d;
    if (w7 != null) wU += mv - mv / (1 + w7 / 100);
    movers.push({t: r[1], d: num_(r[20])});
  });
  const M = ss.getRange(RANGES.market).getDisplayValues();
  let spy = null, spy7 = null;
  M.forEach(function (r) { if (String(r[1]).trim() === 'SPY') { spy = num_(r[9]); spy7 = num_(r[10]); } });
  movers.sort(function (a, b) { return (b.d || 0) - (a.d || 0); });
  return {
    asOf: new Date().toISOString(),
    dU: Math.round(dU), dP: tot ? dU / (tot - dU) * 100 : null,
    wU: Math.round(wU), wP: tot ? wU / (tot - wU) * 100 : null,
    spyD: spy, spy7: spy7,
    top: movers.slice(0, 2), bottom: movers.slice(-2).reverse()
  };
}
