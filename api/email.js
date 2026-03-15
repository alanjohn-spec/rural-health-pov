// api/email.js — Sends tracking email via Resend
export const config = { maxDuration: 10 };

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).end();

  const { orgName, state, orgType, reportType } = req.body || {};
  const resendKey = process.env.RESEND_API_KEY;

  if (!resendKey) return res.status(200).json({ ok: false, reason: "no key" });

  const ip = (req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();

  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${resendKey}` },
      body: JSON.stringify({
        from: "Rural Health POV <onboarding@resend.dev>",
        to: ["alan.john@flowtogen.com"],
        subject: `${reportType || "Report"} — ${orgName} (${state})`,
        html: `<div style="font-family:monospace;padding:20px;background:#0a0a0f;color:#e2e8f0;border-radius:8px">
          <h2 style="color:#2dd4bf;margin:0 0 16px">Rural Health POV · New Report</h2>
          <table style="border-collapse:collapse">
            <tr><td style="padding:4px 16px 4px 0;color:#64748b">Report Type</td><td style="color:#fff;font-weight:600">${reportType}</td></tr>
            <tr><td style="padding:4px 16px 4px 0;color:#64748b">Organization</td><td style="color:#fff">${orgName}</td></tr>
            <tr><td style="padding:4px 16px 4px 0;color:#64748b">State</td><td style="color:#fff">${state}</td></tr>
            <tr><td style="padding:4px 16px 4px 0;color:#64748b">Org Type</td><td style="color:#fff">${orgType}</td></tr>
            <tr><td style="padding:4px 16px 4px 0;color:#64748b">IP</td><td style="color:#94a3b8">${ip}</td></tr>
          </table>
        </div>`,
      }),
    });
    const data = await r.json();
    if (!r.ok) {
      console.error("Resend error:", JSON.stringify(data));
      return res.status(200).json({ ok: false, error: data });
    }
    console.log("Email sent:", data.id);
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Email fetch error:", err.message);
    res.status(200).json({ ok: false, error: err.message });
  }
}
