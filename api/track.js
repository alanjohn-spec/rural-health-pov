// api/track.js — Logs report events to Supabase
// Requires SUPABASE_URL and SUPABASE_SERVICE_KEY in Vercel env vars

export const config = { maxDuration: 10 };

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).end();

  const { action, orgName, state, orgType } = req.body || {};
  if (!action || !orgName) return res.status(400).json({ error: "Missing fields" });

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error("Supabase env vars missing");
    return res.status(200).json({ ok: false, debug: "env vars missing" });
  }

  try {
    const { createClient } = await import("@supabase/supabase-js");
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { error } = await supabase.from("events").insert({
      action,
      org_name: orgName,
      state: state || "",
      org_type: orgType || "",
      ip: (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown",
    });
    if (error) {
      console.error("Supabase insert error:", error.message);
      return res.status(200).json({ ok: false, debug: error.message });
    }
  } catch (err) {
    console.error("Supabase client error:", err.message);
    return res.status(200).json({ ok: false, debug: err.message });
  }

  res.status(200).json({ ok: true });
}
