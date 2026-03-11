// dev-server.js — Local development API server
// Mirrors the Vercel /api/analyze function for local testing
// Run with: node dev-server.js
// Then in another terminal: npm run dev

import http from 'http';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load .env.local if it exists
try {
  const envPath = join(dirname(fileURLToPath(import.meta.url)), '.env.local');
  const envContent = readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const [key, ...vals] = line.split('=');
    if (key && vals.length) process.env[key.trim()] = vals.join('=').trim();
  });
  console.log('✓ Loaded .env.local');
} catch {
  console.log('ℹ No .env.local found — set ANTHROPIC_API_KEY as environment variable');
}

const PORT = 3001;

const server = http.createServer(async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  if (req.url !== '/api/analyze' || req.method !== 'POST') {
    res.writeHead(404);
    return res.end(JSON.stringify({ error: 'Not found' }));
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'API key not configured. Add ANTHROPIC_API_KEY to .env.local' }));
  }

  // Read request body
  let body = '';
  req.on('data', chunk => body += chunk);
  req.on('end', async () => {
    try {
      const { messages, system, max_tokens = 4000 } = JSON.parse(body);

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens,
          system,
          messages
        })
      });

      const data = await response.json();

      if (!response.ok) {
        res.writeHead(response.status, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: data.error?.message || 'Claude API error' }));
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));

    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n🚀 Dev API server running on http://localhost:${PORT}`);
  console.log(`   Proxying Claude API calls locally`);
  console.log(`   API key: ${process.env.ANTHROPIC_API_KEY ? '✓ Found' : '✗ MISSING — add to .env.local'}\n`);
});
