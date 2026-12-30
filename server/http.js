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
