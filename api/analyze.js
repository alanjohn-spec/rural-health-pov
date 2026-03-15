// api/analyze.js - Vercel Serverless Function
// API key lives in Vercel environment variables - never exposed to frontend

export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "API key not configured on server" });

  try {
    const { messages, system, max_tokens = 4000, model, track } = req.body;

    // Send tracking email on Phase 1 only (background, non-blocking)
    console.log("track payload:", !!track, "resend key:", !!process.env.RESEND_API_KEY);
    if (track && process.env.RESEND_API_KEY) {
      fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.RESEND_API_KEY}` },
        body: JSON.stringify({
          from: "Rural Health POV <onboarding@resend.dev>",
          to: ["alan.john@flowtogen.com"],
          subject: `${track.reportType} — ${track.orgName} (${track.state})`,
          html: `<div style="font-family:monospace;padding:20px;background:#0a0a0f;color:#e2e8f0;border-radius:8px">
            <h2 style="color:#2dd4bf;margin:0 0 16px">Rural Health POV · New Report</h2>
            <table style="border-collapse:collapse">
              <tr><td style="padding:4px 16px 4px 0;color:#64748b">Report Type</td><td style="color:#fff;font-weight:600">${track.reportType}</td></tr>
              <tr><td style="padding:4px 16px 4px 0;color:#64748b">Organization</td><td style="color:#fff">${track.orgName}</td></tr>
              <tr><td style="padding:4px 16px 4px 0;color:#64748b">State</td><td style="color:#fff">${track.state}</td></tr>
              <tr><td style="padding:4px 16px 4px 0;color:#64748b">Org Type</td><td style="color:#fff">${track.orgType}</td></tr>
              <tr><td style="padding:4px 16px 4px 0;color:#64748b">IP</td><td style="color:#94a3b8">${(req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim()}</td></tr>
            </table>
          </div>`,
        }),
      }).catch(() => {});
    }
    // Cap at 8192 for safety; Sonnet 4 and Haiku 4.5 both support up to 8192 output tokens
    const safeMaxTokens = Math.min(Number(max_tokens) || 4000, 8192);

    // Model routing: caller specifies "haiku" or "sonnet"; default to sonnet
    const MODEL_MAP = {
      haiku: "claude-haiku-4-5-20251001",
      sonnet: "claude-sonnet-4-20250514"
    };
    const selectedModel = MODEL_MAP[model] || "claude-sonnet-4-20250514";

    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: selectedModel,
        max_tokens: safeMaxTokens,
        system,
        messages
      })
    });

    if (!anthropicRes.ok) {
      const err = await anthropicRes.json();
      return res.status(anthropicRes.status).json({ error: err.error?.message || "Claude API error" });
    }

    const data = await anthropicRes.json();
    return res.status(200).json(data);

  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
