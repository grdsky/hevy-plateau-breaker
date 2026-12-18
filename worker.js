// Plateau Breaker backend for Cloudflare Workers (free tier).
// Secrets: HEVY_CLIENT_ID, HEVY_CLIENT_SECRET. Optional: ALLOWED_ORIGIN.
// The client secret stays here; the browser only receives the user's access token.
const cors = (env) => ({
  'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || 'https://grdsky.github.io',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
});
const json = (env, body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors(env) } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors(env) });

    if (url.pathname === '/api/token' && request.method === 'POST') {
      const { code, redirect_uri } = await request.json().catch(() => ({}));
      if (!code || !redirect_uri) return json(env, { error: 'code and redirect_uri are required' }, 400);
      const r = await fetch('https://api.hevyapp.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri,
          client_id: env.HEVY_CLIENT_ID,
          client_secret: env.HEVY_CLIENT_SECRET,
        }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) return json(env, { error: data.error_description || data.error || 'Hevy token exchange failed' }, r.status);
      return json(env, { access_token: data.access_token, expires_in: data.expires_in, scope: data.scope });
    }

    if (url.pathname === '/api/workouts' && request.method === 'GET') {
      const auth = request.headers.get('Authorization');
      if (!auth) return json(env, { error: 'Missing Authorization header' }, 401);
      const page = url.searchParams.get('page') || '1';
      const pageSize = url.searchParams.get('pageSize') || '10';
      const r = await fetch(`https://api.hevyapp.com/v1/workouts?page=${page}&pageSize=${pageSize}`, {
        headers: { Authorization: auth },
      });
      return new Response(await r.text(), {
        status: r.status,
        headers: { 'Content-Type': 'application/json', ...cors(env) },
      });
    }

    return json(env, { name: 'hevy-plateau-breaker', scope: 'read-workout', endpoints: ['POST /api/token', 'GET /api/workouts'] });
  },
};
