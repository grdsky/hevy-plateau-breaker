# Plateau Breaker for Hevy

Live demo (free GitHub Pages): https://grdsky.github.io/hevy-plateau-breaker/

Built for **Hevy Labs**. Plateau Breaker connects to Hevy with the read-only `read-workout` OAuth scope, finds lifts whose estimated 1RM (Epley) has flat-lined across recent sessions, and turns each stall into a concrete four-week plan: deload, double-progression rebuild, retest, and a close variation for the sticking point.

## What it does

- OAuth 2.0 authorization-code flow against `https://hevy.com/oauth/authorize` with `scope=read-workout` and a `state` check.
- Reads up to 100 recent workouts from `GET https://api.hevyapp.com/v1/workouts`.
- Groups weighted sets by exercise, tracks best e1RM per session, and classifies each lift as **Plateau**, **Watch**, or **Progressing** (plateau = 4+ sessions over 3+ weeks improving under 0.75% e1RM/week).
- Shows an e1RM sparkline and a load-specific plan per lift. A demo mode works without an account.
- Read-only: it never writes to Hevy.

## Run locally (free, no dependencies)

1. Create an OAuth app at <https://developers.hevy.com/apps> with scope `read-workout` and redirect URI `http://localhost:8787/`.
2. Start the server:

   ```sh
   HEVY_CLIENT_ID=your_client_id HEVY_CLIENT_SECRET=your_client_secret node server.mjs
   ```

3. Open <http://localhost:8787>, paste the client ID, and connect.

## Deploy for free

- **Frontend:** GitHub Pages serves `index.html` from this repo. Register the Pages URL (e.g. `https://grdsky.github.io/hevy-plateau-breaker/`) as a redirect URI.
- **Backend:** Hevy's token exchange needs the client secret, so it cannot run in a static page. Deploy `worker.js` on the Cloudflare Workers free tier and set the `HEVY_CLIENT_ID` and `HEVY_CLIENT_SECRET` secrets (optionally `ALLOWED_ORIGIN`). Then paste the Worker URL into the app's "Backend base URL" field. `server.mjs` does the same job on any free Node host.

## Privacy

The client secret lives only in the backend environment. Access tokens stay in the browser tab (`sessionStorage`) and workout data is analysed client-side; nothing is stored server-side.
