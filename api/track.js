// api/track.js — Fire-and-forget event logging to Vercel Blob
// Requires Vercel Blob connected in dashboard (Storage → Blob)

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
    const { put } = await import("@vercel/blob");
    const filename = `events/${event.timestamp.replace(/[:.]/g, "-")}-${Math.random().toString(36).slice(2, 7)}.json`;
    await put(filename, JSON.stringify(event), { access: "public", addRandomSuffix: false });
  } catch {
    // Blob not configured — silently skip
  }

  res.status(200).json({ ok: true });
}
