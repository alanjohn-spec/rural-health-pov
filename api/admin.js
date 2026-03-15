// api/admin.js — Admin endpoint: returns event log (password protected)
// Set ADMIN_PASSWORD in Vercel environment variables

export const config = { maxDuration: 10 };

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-admin-password");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") return res.status(405).end();

  const password = req.query.password || req.headers["x-admin-password"];
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) return res.status(503).json({ error: "ADMIN_PASSWORD not configured on server" });
  if (password !== adminPassword) return res.status(401).json({ error: "Unauthorized" });

  try {
    const { kv } = await import("@vercel/kv");
    const raw = await kv.lrange("rh_events", 0, 4999);
    const events = raw.map(e => (typeof e === "string" ? JSON.parse(e) : e));
    res.status(200).json({ events });
  } catch (err) {
    // KV not configured
    res.status(200).json({ events: [], warning: "Vercel KV not configured — no events stored yet" });
  }
}
