// Tiny static server for app/. Usage: npm run serve  ->  http://localhost:8080/?demo
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve('app'), port = +process.env.PORT || 8080;
const types = {'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.webmanifest':'application/manifest+json','.css':'text/css','.svg':'image/svg+xml'};
export function start(p = port) {
  const s = http.createServer((req, res) => {
    let f = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!f.startsWith(root)) { res.writeHead(403); return res.end(); }
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, {'content-type': types[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store'});
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => s.listen(p, () => r(s)));
}
if (import.meta.url === `file://${process.argv[1]}`) start().then(() => console.log(`http://localhost:${port}/?demo`));
