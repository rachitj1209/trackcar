/**
 * Cloudflare Worker proxy for Super Dispatch BOL tracking.
 *
 * Why this exists:
 * - The browser can't call carrier.superdispatch.com directly from a
 *   GitHub Pages page (CORS will block it).
 * - This worker runs server-side, fetches both Super Dispatch endpoints,
 *   merges them into one small JSON payload, and returns it with the
 *   right CORS headers so your GitHub Pages site can read it.
 * - Your tracking ID lives here, not in the public page source.
 *
 * DEPLOY:
 * 1. Go to https://dash.cloudflare.com -> Workers & Pages -> Create -> Worker
 * 2. Replace the default code with this file's contents.
 * 3. Set TRACKING_ID below to your BOL tracking ID.
 * 4. Set ALLOWED_ORIGIN below to your GitHub Pages URL once you know it
 *    (e.g. "https://yourusername.github.io"). "*" works too, it's just
 *    slightly less locked down.
 * 5. Click Deploy. Copy the worker URL (looks like
 *    https://truck-tracker.YOURNAME.workers.dev) into index.html's
 *    WORKER_URL constant.
 */

const TRACKING_ID = "mG7ODymPm3Yg8aemxKJzJX6Z6";
const ALLOWED_ORIGIN = "*"; // tighten to your github.io origin once deployed

const SUPER_DISPATCH_HEADERS = {
  "Origin": "https://bol.superdispatch.com",
  "Referer": "https://bol.superdispatch.com/",
};

export default {
  async fetch(request) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      const base = `https://carrier.superdispatch.com/internal/web/bol/online/${TRACKING_ID}`;

      const [shipmentRes, locationRes] = await Promise.all([
        fetch(`${base}/`, { headers: SUPER_DISPATCH_HEADERS }),
        fetch(`${base}/driver-location/`, { headers: SUPER_DISPATCH_HEADERS }),
      ]);

      if (!shipmentRes.ok || !locationRes.ok) {
        throw new Error(
          `Upstream error: shipment=${shipmentRes.status} location=${locationRes.status}`
        );
      }

      const shipment = await shipmentRes.json();
      const location = await locationRes.json();

      const payload = {
        shipment: shipment.data,
        location: location.data?.driver?.location ?? null,
        fetched_at: new Date().toISOString(),
      };

      return new Response(JSON.stringify(payload), {
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
          "Cache-Control": "no-store",
        },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: true, message: String(err) }),
        {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }
  },
};
