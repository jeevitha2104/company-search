// The whole site on one Node server: npm run build && npm start
// (Vercel does not use this file. It runs api/ and serves dist/ itself.)

import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import exportHandler from '../api/export.js';
import searchHandler from '../api/search.js';

const routes = { '/api/search': searchHandler, '/api/export': exportHandler };
const root = fileURLToPath(new URL('../dist', import.meta.url));
const { headers } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.csv': 'text/csv; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
};
const port = Number(process.env.PORT) || 3000;

createServer(async (req, res) => {
  for (const { key, value } of headers[0].headers) res.setHeader(key, value);
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (Object.hasOwn(routes, path)) { routes[path](req, res); return; }
    const file = normalize(join(root, path === '/' ? 'index.html' : path));
    if (!file.startsWith(root + sep)) throw new Error('Outside dist');
    const body = await readFile(file);
    const type = types[extname(file)] ?? 'application/octet-stream';
    const squeeze = !type.startsWith('font') && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
    res.writeHead(200, {
      'Content-Type': type,
      // Files under /assets carry a fingerprint in their name, so they never change.
      'Cache-Control': path.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
      Vary: 'Accept-Encoding',
      ...(squeeze && { 'Content-Encoding': 'gzip' }),
    }).end(squeeze ? gzipSync(body) : body);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found');
  }
}).listen(port, () => console.log(`Company search is running at http://localhost:${port}`));
