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
    const { messages, system, max_tokens = 4000, model } = req.body;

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
