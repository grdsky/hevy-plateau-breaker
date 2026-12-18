// Zero-dependency local / free Node host server for Plateau Breaker.
// Usage: HEVY_CLIENT_ID=... HEVY_CLIENT_SECRET=... node server.mjs
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const port = process.env.PORT || 8787;
const send = (res, status, body, type = 'application/json') => {
  res.writeHead(status, { 'Content-Type': type });
  res.end(typeof body === 'string' ? body : JSON.stringify(body));
};
const readBody = (req) => new Promise((resolve) => {
  let data = '';
  req.on('data', (c) => (data += c));
  req.on('end', () => resolve(data));
});

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    if (url.pathname === '/' || url.pathname === '/index.html') {
      return send(res, 200, await readFile(new URL('./index.html', import.meta.url), 'utf8'), 'text/html; charset=utf-8');
    }
    if (url.pathname === '/api/token' && req.method === 'POST') {
      const { code, redirect_uri } = JSON.parse((await readBody(req)) || '{}');
      if (!code || !redirect_uri) return send(res, 400, { error: 'code and redirect_uri are required' });
      const r = await fetch('https://api.hevyapp.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'authorization_code', code, redirect_uri,
          client_id: process.env.HEVY_CLIENT_ID,
          client_secret: process.env.HEVY_CLIENT_SECRET,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) return send(res, r.status, { error: data.error_description || data.error || 'Hevy token exchange failed' });
      return send(res, 200, { access_token: data.access_token, expires_in: data.expires_in, scope: data.scope });
    }
    if (url.pathname === '/api/workouts') {
      const r = await fetch('https://api.hevyapp.com/v1/workouts' + url.search, {
        headers: { Authorization: req.headers.authorization || '' },
      });
      return send(res, r.status, await r.text());
    }
    return send(res, 404, { error: 'Not found' });
  } catch (e) {
    return send(res, 500, { error: String(e.message || e) });
  }
}).listen(port, () => console.log('Plateau Breaker at http://localhost:' + port));
