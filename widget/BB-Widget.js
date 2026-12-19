// BB Portfolio home-screen widget for iPhone, using the free Scriptable app.
// 1) Install Scriptable from the App Store. 2) New script, paste this file.
// 3) Fill in URL and KEY below (same as the app's Data link).
// 4) Long-press the home screen > + > Scriptable > small or medium widget >
//    Edit widget > Script: BB-Widget. Tapping it opens the web app.
// Also works on the Lock Screen (accessory widgets) with a shorter layout.

const URL = 'https://script.google.com/macros/s/PASTE/exec';
const KEY = 'PASTE-YOUR-KEY';
const APP = 'https://PASTE-YOUR-GITHUB-USER.github.io/bb-portfolio/';

const G = {bg: new Color('#0E2B20'), gold: new Color('#C9A85C'), up: new Color('#7FE0AC'), dn: new Color('#F7A093'), tx: new Color('#F4EFE3'), mut: new Color('#A9BAB0')};
const fp = v => v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2) + '%';
const fm = v => v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + '$' + Math.abs(v).toLocaleString('en-US');

async function data() {
  try {
    const r = new Request(URL + '?view=widget&key=' + encodeURIComponent(KEY));
    r.timeoutInterval = 20;
    const d = await r.loadJSON();
    if (d.error) throw new Error(d.error);
    Keychain.set('bb.widget', JSON.stringify(d));
    return d;
  } catch (e) {
    return Keychain.contains('bb.widget') ? JSON.parse(Keychain.get('bb.widget')) : null;
  }
}

function build(d) {
  const w = new ListWidget();
  w.backgroundColor = G.bg; w.url = APP; w.setPadding(12, 14, 12, 14);
  w.refreshAfterDate = new Date(Date.now() + 15 * 60e3);
  const fam = config.widgetFamily || 'medium';
  if (!d) { const t = w.addText('BB · connect data'); t.textColor = G.tx; return w; }
  const ahead = (d.dP || 0) >= (d.spyD || 0);
  if (fam.startsWith('accessory')) {
    const t = w.addText(fm(d.dU) + ' ' + fp(d.dP)); t.font = Font.boldSystemFont(13);
    const s = w.addText((ahead ? 'Ahead' : 'Behind') + ' SPY ' + fp(d.spyD)); s.font = Font.systemFont(11);
    return w;
  }
  const h = w.addText('BB · TODAY'); h.font = Font.boldSystemFont(10); h.textColor = G.gold;
  w.addSpacer(4);
  const a = w.addText(fm(d.dU)); a.font = Font.boldSystemFont(24); a.textColor = (d.dU || 0) >= 0 ? G.up : G.dn;
  const b = w.addText(fp(d.dP) + '  vs SPY ' + fp(d.spyD)); b.font = Font.semiboldSystemFont(12); b.textColor = G.tx;
  w.addSpacer(4);
  const c = w.addText(ahead ? 'Ahead of the market' : 'Behind the market'); c.font = Font.boldSystemFont(11); c.textColor = ahead ? G.up : G.dn;
  if (fam !== 'small') {
    w.addSpacer(6);
    const wk = w.addText('Week ' + fm(d.wU) + ' (' + fp(d.wP) + ') · SPY ' + fp(d.spy7)); wk.font = Font.systemFont(11); wk.textColor = G.mut;
    if (d.top && d.top.length) { const m = w.addText('Top: ' + d.top.map(x => x.t + ' ' + fp(x.d)).join('  ')); m.font = Font.systemFont(11); m.textColor = G.mut; }
  }
  w.addSpacer();
  const ts = w.addDate(new Date(d.asOf)); ts.applyTimeStyle(); ts.font = Font.systemFont(9); ts.textColor = G.mut;
  return w;
}

const w = build(await data());
if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();
