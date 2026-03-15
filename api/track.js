// api/track.js — Fire-and-forget event logging to Vercel KV
// Requires Vercel KV storage connected in dashboard (Storage → Create KV)

export const config = { maxDuration: 10 };

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).end();

  const { action, orgName, state, orgType } = req.body || {};
  if (!action || !orgName) return res.status(400).json({ error: "Missing fields" });

  const event = {
    action,
    orgName,
    state: state || "",
    orgType: orgType || "",
    timestamp: new Date().toISOString(),
    ip: (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown",
  };

  try {
    // Dynamically import so the function still deploys even if KV isn't configured
    const { kv } = await import("@vercel/kv");
    await kv.lpush("rh_events", JSON.stringify(event));
    await kv.ltrim("rh_events", 0, 4999); // keep last 5000 events
  } catch {
    // KV not configured — silently skip, tracking is non-critical
  }

  res.status(200).json({ ok: true });
}
