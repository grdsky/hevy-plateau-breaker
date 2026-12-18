// Vercel serverless function: proxies read-only Hevy workouts (read-workout scope).
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', 'https://grdsky.github.io');
  res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing Authorization header' });
  const page = req.query.page || '1';
  const pageSize = req.query.pageSize || '10';
  const r = await fetch('https://api.hevyapp.com/v1/workouts?page=' + page + '&pageSize=' + pageSize, {
    headers: { Authorization: auth },
  });
  const body = await r.text();
  res.setHeader('Content-Type', 'application/json');
  return res.status(r.status).send(body);
}
