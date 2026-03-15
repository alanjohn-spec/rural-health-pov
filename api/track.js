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

  // Store to Blob
  try {
    const { put } = await import("@vercel/blob");
    const filename = `events/${event.timestamp.replace(/[:.]/g, "-")}-${Math.random().toString(36).slice(2, 7)}.json`;
    await put(filename, JSON.stringify(event), { access: "public", addRandomSuffix: false });
  } catch {
    // Blob not configured — silently skip
  }

  // Send email via Resend
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const actionLabel = {
      report_generated: "Summary Report Generated",
      report_detail_viewed: "Full Report Viewed",
    }[event.action] || event.action;

    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${resendKey}` },
      body: JSON.stringify({
        from: "Rural Health POV <onboarding@resend.dev>",
        to: ["alan.john@flowtogen.com"],
        subject: `${actionLabel} — ${event.orgName} (${event.state})`,
        html: `
          <div style="font-family:monospace;padding:24px;background:#0a0a0f;color:#e2e8f0;border-radius:8px">
            <h2 style="color:#2dd4bf;margin:0 0 16px">Rural Health POV · Engagement Alert</h2>
            <table style="border-collapse:collapse;width:100%">
              <tr><td style="padding:6px 12px 6px 0;color:#64748b">Action</td><td style="color:#fff;font-weight:600">${actionLabel}</td></tr>
              <tr><td style="padding:6px 12px 6px 0;color:#64748b">Organization</td><td style="color:#fff">${event.orgName}</td></tr>
              <tr><td style="padding:6px 12px 6px 0;color:#64748b">State</td><td style="color:#fff">${event.state}</td></tr>
              <tr><td style="padding:6px 12px 6px 0;color:#64748b">Type</td><td style="color:#fff">${event.orgType}</td></tr>
              <tr><td style="padding:6px 12px 6px 0;color:#64748b">IP Address</td><td style="color:#94a3b8">${event.ip}</td></tr>
              <tr><td style="padding:6px 12px 6px 0;color:#64748b">Timestamp</td><td style="color:#94a3b8">${new Date(event.timestamp).toLocaleString("en-US", { timeZone: "America/New_York" })} ET</td></tr>
            </table>
          </div>`,
      }),
    }).catch(() => {}); // silent fail if Resend errors
  }

  res.status(200).json({ ok: true });
}
