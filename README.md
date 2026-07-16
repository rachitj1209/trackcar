# Truck Tracker

A tiny personal dashboard that shows the live location, status, and trip
details for a vehicle shipment tracked via a Super Dispatch BOL link.

It's two pieces:

- **`worker.js`** — a Cloudflare Worker that fetches Super Dispatch's API
  server-side (so there's no CORS problem and your tracking ID isn't sitting
  in public page source).
- **`index.html`** — the dashboard page you'll host on GitHub Pages.

## 1. Deploy the proxy (Cloudflare Workers, free)

1. Go to <https://dash.cloudflare.com>, sign up/log in (free tier is plenty).
2. **Workers & Pages → Create → Create Worker.**
3. Give it any name, e.g. `truck-tracker`. Click **Deploy** to scaffold it.
4. Click **Edit code**, delete the placeholder, paste in the contents of
   `worker.js` from this folder.
5. Double-check the `TRACKING_ID` constant at the top matches your BOL
   tracking link.
6. Click **Deploy**.
7. Copy the URL Cloudflare gives you — it looks like
   `https://truck-tracker.yourname.workers.dev`.

Test it: open that URL directly in your browser. You should see JSON with
`shipment` and `location` keys. If you see an error, the shipment/tracking
ID or Super Dispatch's response format may have changed — check the
`message` field.

## 2. Host the dashboard (GitHub Pages, free)

1. Create a new **public** GitHub repo, e.g. `truck-tracker`.
2. Upload `index.html` from this folder (drag-and-drop on the GitHub web UI
   works fine, or `git push`).
3. Before uploading, open `index.html` and set:
   ```js
   const WORKER_URL = "https://truck-tracker.yourname.workers.dev";
   ```
   to the URL you copied in step 1.7 above.
4. In the repo: **Settings → Pages → Build and deployment → Source:
   Deploy from a branch → Branch: `main` / root → Save.**
5. GitHub gives you a URL after a minute or two:
   ```
   https://YOUR_USERNAME.github.io/truck-tracker/
   ```
   Open it, bookmark it, or send it to your phone. It auto-refreshes every
   2 minutes.

## 3. (Optional, more secure) Lock the proxy to your site only

In `worker.js`, change:
```js
const ALLOWED_ORIGIN = "*";
```
to:
```js
const ALLOWED_ORIGIN = "https://YOUR_USERNAME.github.io";
```
and redeploy the worker. This stops other sites from calling your worker
and burning your Cloudflare free-tier request quota.

## Notes

- Super Dispatch's tracking data is only as fresh as the driver's GPS ping —
  if `location` comes back `null`, the driver's app hasn't reported a
  position yet.
- This uses Super Dispatch's public BOL tracking endpoints (the same ones
  the tracking link you were sent already exposes) — nothing here bypasses
  authentication.
- If Super Dispatch ever changes their API response shape, the fields
  referenced in `index.html` (`s.year`, `s.make`, `l.latitude`, etc.) are
  the first place to check.
