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
    const { list, fetch: blobFetch } = await import("@vercel/blob");
    const { blobs } = await list({ prefix: "events/", limit: 5000 });
    // Sort newest first
    blobs.sort((a, b) => b.uploadedAt - a.uploadedAt);
    const events = await Promise.all(
      blobs.map(b => fetch(b.url).then(r => r.json()).catch(() => null))
    );
    res.status(200).json({ events: events.filter(Boolean) });
  } catch {
    res.status(200).json({ events: [], warning: "Vercel Blob not configured — no events stored yet" });
  }
}
