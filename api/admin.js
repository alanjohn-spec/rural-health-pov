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

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return res.status(503).json({ error: "Supabase env vars not configured" });
  }

  try {
    const r = await fetch(
      `${supabaseUrl}/rest/v1/events?order=created_at.desc&limit=5000`,
      { headers: { "apikey": supabaseKey, "Authorization": `Bearer ${supabaseKey}` } }
    );
    const rows = await r.json();
    // Normalise column names for the dashboard
    const events = rows.map(row => ({
      action: row.action,
      orgName: row.org_name,
      state: row.state,
      orgType: row.org_type,
      ip: row.ip,
      timestamp: row.created_at,
    }));
    res.status(200).json({ events });
  } catch {
    res.status(200).json({ events: [], warning: "Could not reach Supabase" });
  }
}
