// Smoke test: loads the app on demo data at iPhone size, clicks through every tab,
// opens the score sheet and a ticker sheet, fails on any JS error, saves screenshots
// to tools/out/. Run: npm test   (needs app/demo-data.json locally)
import fs from 'node:fs'; import { chromium } from 'playwright'; import { start } from './serve.mjs';
if (!fs.existsSync('app/demo-data.json')) {
  if (process.env.BB_DEMO_OPTIONAL) { console.log('No demo-data.json (kept out of git). Syntax check only.');
    const s = fs.readFileSync('app/index.html', 'utf8'); new Function(s.slice(s.lastIndexOf('<script>') + 8, s.lastIndexOf('</script>'))); console.log('syntax ok'); process.exit(0); }
  console.error('Missing app/demo-data.json'); process.exit(1);
}
fs.mkdirSync('tools/out', { recursive: true });
const srv = await start(8099), b = await chromium.launch();
const pg = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })).newPage();
const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => m.type() === 'error' && !/Failed to load resource/.test(m.text()) && errs.push(m.text()));
// Catches broken HTML from string building: nested buttons, or sections that escaped their tab.
const structure = async t => { const bad = await pg.evaluate(() => [document.querySelectorAll('#app button button, #app button div.sec').length, [...document.querySelectorAll('#app .sec')].filter(e => !e.parentElement.classList.contains('fade')).length]); if (bad[0] || bad[1]) errs.push(`Broken markup on ${t}: ${bad}`); };
const shot = n => pg.screenshot({ path: `tools/out/${n}.png`, fullPage: true });
try {
  for (const theme of ['combo', 'light', 'dark']) {
    await pg.goto('http://localhost:8099/?demo'); await pg.evaluate(t => localStorage.setItem('bb.app.v1', JSON.stringify({ theme: t, tab: 'home' })), theme);
    await pg.reload(); await pg.waitForSelector('#ringBtn', { timeout: 15000 });
    await structure('home-' + theme); if (theme !== 'combo') { for (const t of ['mkt', 'prog']) { await pg.click(`#tabs button[data-t=${t}]`); await pg.waitForTimeout(200); await structure(t + '-' + theme); } await pg.click('#tabs button[data-t=home]'); await shot('home-' + theme); continue; }
    await shot('home');
    await pg.click('#togT').catch(() => {}); await pg.waitForTimeout(200); await pg.click('[data-col=todoAll]').catch(() => {});
    await pg.click('#ringBtn'); await pg.waitForSelector('#score'); await pg.click('#svseg button[data-v=w]'); await pg.screenshot({ path: 'tools/out/score.png' });
    for (const t of ['hold', 'mkt', 'prog']) { await pg.click(`#tabs button[data-t=${t}]`); await pg.waitForTimeout(300); await structure(t); await shot(t); }
    await pg.click('#tabs button[data-t=mkt]'); await pg.click('#hmG button[data-g=Themes]'); await pg.click('#hmN button[data-n="4"]'); await pg.click('.bet >> nth=0'); await pg.waitForSelector('#sheet.on'); await pg.screenshot({ path: 'tools/out/rocket.png' }); await pg.click('#doneS');
    await pg.click('#tabs button[data-t=hold]'); await pg.click('.rw2 >> nth=0'); await pg.waitForSelector('#jsave'); await pg.screenshot({ path: 'tools/out/ticker.png' });
  }
} catch (e) { errs.push('Step failed: ' + e.message); }
await b.close(); srv.close();
if (errs.length) { console.error('FAIL\n' + errs.join('\n')); process.exit(1); }
console.log('PASS · screenshots in tools/out/');
