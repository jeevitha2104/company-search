// Shared HTTP behaviour for the API routes.

import { readRequest } from './service.js';

/** Wrap a function of the request into a Node (req, res) handler. */
export function route(respond) {
  return (req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    try {
      const { headers, body } = respond(readRequest(new URL(req.url, 'http://localhost').searchParams));
      // Answers only change when the site is redeployed, which clears the shared cache.
      res.writeHead(200, { 'Cache-Control': 'public, max-age=0, s-maxage=86400', ...headers });
      res.end(req.method === 'HEAD' ? undefined : body);
    } catch (error) {
      console.error(error);
      res.writeHead(500, { 'Content-Type': 'application/json' }).end('{"error":"Search failed"}');
    }
  };
}

const MAX_BODY = 100_000;

/** Wrap a function of a JSON body into a handler. It returns null to refuse the input. */
export function postRoute(respond) {
  return async (req, res) => {
    const send = (code, value) => {
      res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(value));
    };
    if (req.method !== 'POST') {
      res.writeHead(405, { Allow: 'POST' }).end();
      return;
    }
    let body;
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > MAX_BODY) { send(413, { error: 'List is too large' }); return; }
        chunks.push(chunk);
      }
      body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      send(400, { error: 'Expected JSON' });
      return;
    }
    try {
      const answer = body && typeof body === 'object' ? respond(body) : null;
      send(answer ? 200 : 400, answer ?? { error: 'Expected a list of names or numbers' });
    } catch (error) {
      console.error(error);
      send(500, { error: 'Check failed' });
    }
  };
}
