// Vercel serverless function: exchanges the Hevy OAuth code for a token.
// Env: HEVY_CLIENT_SECRET (required), HEVY_CLIENT_ID (optional, defaults to the public Plateau Breaker client ID).
const CLIENT_ID = process.env.HEVY_CLIENT_ID || '5b6baf7afe6d6f1bf01d58941c8e013c';
const cors = (res) => {
  res.setHeader('Access-Control-Allow-Origin', 'https://grdsky.github.io');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
};
export default async function handler(req, res) {
  cors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method === 'GET') return res.status(200).json({ name: 'hevy-plateau-breaker', scope: 'read-workout', secretConfigured: Boolean(process.env.HEVY_CLIENT_SECRET) });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const { code, redirect_uri } = req.body || {};
  if (!code || !redirect_uri) return res.status(400).json({ error: 'code and redirect_uri are required' });
  if (!process.env.HEVY_CLIENT_SECRET) return res.status(500).json({ error: 'HEVY_CLIENT_SECRET is not configured on the backend' });
  const r = await fetch('https://hevy.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'authorization_code', code, redirect_uri,
      client_id: CLIENT_ID,
      client_secret: process.env.HEVY_CLIENT_SECRET,
    }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) return res.status(r.status).json({ error: data.error_description || data.error || 'Hevy token exchange failed' });
  return res.status(200).json({ access_token: data.access_token, expires_in: data.expires_in, scope: data.scope });
}
