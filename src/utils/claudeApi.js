// All Claude API calls go through /api/analyze (Vercel serverless function)
// API key is stored securely in Vercel environment variables - never in frontend

const API_PROXY = "/api/analyze";

async function callClaude(system, userMessage, max_tokens = 4000) {
  const response = await fetch(API_PROXY, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system,
      messages: [{ role: "user", content: userMessage }],
      max_tokens
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Server error ${response.status}`);
  }

  const data = await response.json();
  const text = data.content?.[0]?.text || "";
  try {
    return extractJSON(text);
  } catch {
    throw new Error("Failed to parse AI response. Please try again.");
  }
}

// ── ENRICH ORG ────────────────────────────────────────────────────────────────
// Called after org name is recognized — dynamically enriches
// service areas, challenges, priorities via Claude

export async function enrichOrgData(orgName, state, orgType, counties) {
  const system = `You are a rural health data analyst with deep knowledge of US FQHCs, rural hospitals, and community health centers.
Provide factual, publicly verifiable information about US rural health organizations.
CRITICAL RULES:
1. Only include information you are at least 75% confident about. Return null for anything below that.
2. NEVER guess, infer, or fabricate state, county, or any location data. Those fields are not part of your output.
3. Only enrich: service areas, challenges, priorities.
Respond ONLY with valid JSON. No markdown, no preamble.`;

  const prompt = `Enrich this organization with service areas, challenges, and priorities only:

Name: ${orgName}
Type: ${orgType || "unknown"}
State (already known — do NOT return this): ${state}
Counties (already known — do NOT return this): ${counties || "unknown"}

IMPORTANT: Do NOT return state, counties, population, or any location data.
Only return serviceAreas, challenges, and priorities.

Return ONLY this JSON. Use null for any field below 75% confidence:
{
  "serviceAreas": "comma-separated clinical services this org offers, or null",
  "challenges": "2-3 specific challenges this org faces, or null",
  "priorities": "2-3 known strategic focus areas, or null",
  "confidence": {
    "serviceAreas": "green or yellow or null",
    "challenges": "green or yellow or null",
    "priorities": "green or yellow or null"
  },
  "sources": ["source name"]
}

- green = 85%+ confidence (HRSA, org website, annual reports)
- yellow = 75-84% confidence (reasonable inference)
- null = below 75% — set both value AND confidence to null`;

  return await callClaude(system, prompt, 800);
}
// ── FULL DASHBOARD ANALYSIS ───────────────────────────────────────────────────
// Two-phase approach:
//   Phase 1 (Haiku)  — fast data pull: landscape, health indicators, gap identification
//   Phase 2 (Sonnet) — strategy layer: initiatives, RHTP alignment, metrics, opportunity score
//
// If Phase 1 finds INSUFFICIENT DATA gaps, Phase 2 uses those signals for deeper research.

function buildDocContent(uploadedDocs) {
  const blocks = [];
  if (!uploadedDocs?.length) return blocks;
  for (const doc of uploadedDocs) {
    if (doc.type === "pdf" && doc.base64) {
      blocks.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: doc.base64 } });
    } else if (doc.content) {
      blocks.push({ type: "text", text: "--- DOCUMENT: " + doc.name + " ---\n" + doc.content + "\n---" });
    }
  }
  return blocks;
}

function extractJSON(text) {
  // Strip markdown fences first
  let s = text.replace(/```json[\r\n]?|[\r\n]?```/g, "").trim();
  // Find outermost JSON object boundaries (handles preamble/postamble from model)
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("No JSON object found in response");
  }
  return JSON.parse(s.slice(start, end + 1));
}

async function callAnalyze(system, userContent, max_tokens, model) {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system,
      messages: [{ role: "user", content: userContent }],
      max_tokens,
      model
    })
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Server error " + response.status);
  }
  const data = await response.json();
  // Surface stop_reason so we know if response was truncated
  const stopReason = data.stop_reason;
  const text = data.content?.find(b => b.type === "text")?.text || data.content?.[0]?.text || "";
  if (!text) throw new Error("Empty response from AI. Please try again.");
  if (stopReason === "max_tokens") throw new Error("Response truncated — please try again (the model hit the token limit).");
  try {
    return extractJSON(text);
  } catch (e) {
    // Surface a snippet of the raw response to help diagnose format issues
    const preview = text.slice(0, 120).replace(/\n/g, " ");
    throw new Error(`Parse error: ${e.message}. Response preview: "${preview}"`);
  }
}

export async function analyzeOrg(orgData, uploadedDocs, onProgress) {
  const progress = (pct, label) => onProgress?.({ pct, label });
  const counties = orgData.counties || "unknown counties";
  const state = orgData.state || "unknown state";
  const orgContext = `Name: ${orgData.name}
Type: ${orgData.type}
State: ${state}
Counties Served: ${counties}
Population Served: ${orgData.population}
Number of Facilities: ${orgData.facilities || "unknown"}
Clinical Service Areas: ${orgData.serviceAreas || "unknown"}
Known Challenges: ${orgData.challenges || "not specified"}
Strategic Priorities: ${orgData.priorities || "not specified"}`;

  const docBlocks = buildDocContent(uploadedDocs);
  const docNote = uploadedDocs?.length > 0
    ? "UPLOADED DOCUMENTS (" + uploadedDocs.length + " files — PDFs attached above, text docs summarized inline):\n" +
      uploadedDocs.map(d => "- " + d.name + " [" + d.type + (d.type === "pdf" ? ", attached natively" : d.content ? ", " + d.content.substring(0, 80) + "..." : ", no content") + "]").join("\n")
    : "";

  // ── PHASE 1: Haiku — data gathering (landscape + gap identification) ──────────
  const phase1System = `You are a rural health data analyst. Pull county-specific public health data for the organization below.
RULES:
1. Be specific to the exact counties — never generic.
2. Every indicator must name the specific county.
3. NEVER fabricate. If data exists in public datasets, cite it. If not: label INSUFFICIENT DATA, then provide best inference labeled INFERRED.
4. Draw from: County Health Rankings, HRSA HPSA, US Census ACS, CDC BRFSS, AHRQ PQI, CMS Rural Health, FCC Broadband, NACHC UDS, USDA RUCC.
Respond ONLY with valid JSON. No markdown, no preamble.`;

  const phase1Prompt = `${orgContext}
${docNote}

Return ONLY this JSON:
{
  "landscape": {
    "summary": "3-sentence county-specific overview naming ${counties} explicitly, with data citations",
    "keyFindings": [
      "County-specific finding — Source: dataset + year",
      "County-specific finding — Source: dataset + year",
      "County-specific finding — Source: dataset + year",
      "County-specific finding — Source: dataset + year"
    ],
    "healthIndicators": [
      {"metric": "metric name", "value": 0, "state_avg": 0, "national_avg": 0, "unit": "unit", "source": "Dataset Year", "direction": "worse", "county": "${counties}"}
    ]
  },
  "gaps": [
    {"domain": "gap domain", "severity": 0, "currentState": "conditions in ${counties}", "evidence": "county-level source", "source": "dataset", "dataStatus": "VERIFIED or INFERRED or INSUFFICIENT DATA"}
  ]
}`;

  progress(5, "Retrieving county health indicators...");
  const phase1Content = [...docBlocks, { type: "text", text: phase1Prompt }];
  const phase1 = await callAnalyze(phase1System, phase1Content, 2500, "haiku");
  progress(45, "Health data complete — analyzing funding strategy...");

  // ── PHASE 2: Sonnet — strategy layer (initiatives, RHTP, metrics, score) ──────
  const insufficientGaps = (phase1.gaps || []).filter(g => g.dataStatus === "INSUFFICIENT DATA").map(g => g.domain);

  const phase2System = `You are a Senior Healthcare Policy Analyst. You have county-level health data for an organization (provided below). Your job is to generate the strategic analysis layer: initiatives, funding strategy, impact metrics, and opportunity score.

CRITICAL RULES:
1. All analysis must be specific to the exact counties provided.
2. NEVER fabricate. Where Phase 1 data is INSUFFICIENT, apply your best INFERRED analysis and label it.
3. Federal funding: The $50B Rural Health Transformation Program (RHTP), P.L. 119-21, is the DOMINANT 2026 funding context. CMS awarded all 50 states on Dec 29, 2025 ($10B/year 2026-2030). Identify the state RHTP subrecipient pathway as the PRIMARY strategy where applicable. Distinguish from direct federal grants (HRSA/SAMHSA/CDC — ongoing, smaller scale).
4. RHTP STATE CONTEXT: Use your knowledge of each state's award amount, priority areas, lead agency, and FQHC subrecipient pathway (typically via state primary care association).
5. For FQHC and Rural Hospital org types: flag Medicaid revenue sustainability risk — P.L. 119-21 cuts federal Medicaid by $911B over 10 years (backloaded after 2030).
6. Tone: authoritative policy brief for executives.
Respond ONLY with valid JSON. No markdown, no preamble.`;

  const phase2Prompt = `ORGANIZATION:
${orgContext}

PHASE 1 DATA (landscape + gaps already identified):
${JSON.stringify(phase1, null, 2)}

${insufficientGaps.length > 0 ? `GAPS WITH INSUFFICIENT DATA — apply deeper inference for: ${insufficientGaps.join(", ")}` : ""}

Return ONLY this JSON (do NOT repeat landscape or the basic gap fields — only add the new fields below):
{
  "gapEnhancements": [
    {
      "domain": "must match a domain from Phase 1 gaps",
      "impact": "specific community impact in ${counties}",
      "federalMandateLink": "which federal priority this gap connects to",
      "medicaidRiskFlag": false,
      "medicaidContext": "Medicaid risk description if flag is true, else null"
    }
  ],
  "initiatives": [
    {
      "id": 1,
      "name": "initiative name",
      "category": "Behavioral Health Access | Workforce Development | Telehealth Expansion | Chronic Disease Prevention | Health IT Modernization | Innovative Care Models",
      "countyContext": "why this fits ${counties}",
      "problem": "specific problem in ${counties}",
      "approach": "concrete approach for this org type",
      "outcome": "measurable expected outcome",
      "federal_alignment": ["federal program 1", "federal program 2"],
      "federalMandateContext": "federal mandate alignment",
      "fundingStrategy": "STATE_RHTP_PRIMARY or FEDERAL_GRANT or BOTH",
      "stateRHTPAlignment": "how this maps to state RHTP priority areas and subrecipient pathway, or null",
      "priority": "HIGH or MEDIUM or LOW",
      "timeline": "timeline string",
      "estimatedFundingRange": "e.g. $500K - $2M"
    }
  ],
  "metrics": [
    {"name": "metric name", "baseline": 0, "target": 0, "unit": "unit", "method": "measurement method", "source": "data source", "domain": "domain category", "timeframe": "e.g. 24 months"}
  ],
  "opportunityScore": {
    "total": 0,
    "interpretation": "HIGH OPPORTUNITY or MODERATE OPPORTUNITY or EMERGING OPPORTUNITY",
    "components": [
      {"name": "component name", "score": 0, "description": "county-specific rationale"}
    ],
    "stateRHTPReadiness": {
      "score": 0,
      "allocation": "state RHTP dollar allocation and year if known, or null",
      "priorityAreaAlignment": ["state RHTP priority area this org maps to"],
      "subrecipientPathway": "how this org accesses RHTP funds, or null",
      "urgentAction": "single most important action to take NOW for RHTP subrecipient positioning"
    },
    "summary": "2-sentence summary referencing ${counties} and the state RHTP opportunity"
  }
}`;

  progress(50, "Mapping RHTP funding pathways...");
  const phase2Content = [...docBlocks, { type: "text", text: phase2Prompt }];
  const phase2 = await callAnalyze(phase2System, phase2Content, 4000, "sonnet");
  progress(90, "Calculating opportunity score...");

  // ── MERGE: combine Phase 1 data with Phase 2 strategy ─────────────────────────
  const gapMap = {};
  (phase2.gapEnhancements || []).forEach(e => { gapMap[e.domain] = e; });

  const mergedGaps = (phase1.gaps || []).map(gap => ({
    ...gap,
    ...(gapMap[gap.domain] || {}),
    domain: gap.domain // ensure domain isn't overwritten
  }));

  return {
    landscape: phase1.landscape,
    gaps: mergedGaps,
    initiatives: phase2.initiatives || [],
    metrics: phase2.metrics || [],
    opportunityScore: phase2.opportunityScore || {}
  };
}
// ── DOCUMENT EXTRACTION ──────────────────────────────────────────────────────
// Handles PDF (sent as base64 to Claude natively), txt/md (raw text),
// docx (text extraction via mammoth-style parsing), xlsx (CSV conversion)

export async function extractDocumentText(file) {
  const ext = file.name.split(".").pop().toLowerCase();

  // Plain text — read directly
  if (ext === "txt" || ext === "md") {
    return new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = e => resolve({
        name: file.name,
        type: "text",
        content: e.target.result?.substring(0, 4000) || "",
        size: file.size
      });
      reader.onerror = () => resolve({ name: file.name, type: "text", content: null, size: file.size });
      reader.readAsText(file);
    });
  }

  // PDF — read as base64, Claude API can natively read PDFs
  if (ext === "pdf") {
    return new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = e => {
        const base64 = e.target.result.split(",")[1];
        resolve({
          name: file.name,
          type: "pdf",
          base64,
          mediaType: "application/pdf",
          size: file.size
        });
      };
      reader.onerror = () => resolve({ name: file.name, type: "pdf", content: null, size: file.size });
      reader.readAsDataURL(file);
    });
  }

  // DOCX — extract raw XML text (no library needed, docx is a zip with XML inside)
  if (ext === "docx") {
    return new Promise(resolve => {
      const reader = new FileReader();
      reader.onload = async e => {
        try {
          // Try to extract text from docx XML using JSZip-style approach via ArrayBuffer
          const arrayBuffer = e.target.result;
          // Convert to text by looking for readable strings in the binary
          const uint8 = new Uint8Array(arrayBuffer);
          const decoder = new TextDecoder("utf-8", { fatal: false });
          const raw = decoder.decode(uint8);
          // Extract text between XML tags (w:t tags contain Word text)
          const matches = raw.match(/<w:t[^>]*>([^<]+)<\/w:t>/g) || [];
          const text = matches
            .map(m => m.replace(/<[^>]+>/g, ""))
            .join(" ")
            .replace(/\s+/g, " ")
            .trim()
            .substring(0, 4000);
          resolve({
            name: file.name,
            type: "text",
            content: text || `[Word document: ${file.name} — text extraction limited, ${(file.size/1024).toFixed(0)}KB]`,
            size: file.size
          });
        } catch {
          resolve({ name: file.name, type: "text", content: `[Word document: ${file.name}]`, size: file.size });
        }
      };
      reader.onerror = () => resolve({ name: file.name, type: "text", content: null, size: file.size });
      reader.readAsArrayBuffer(file);
    });
  }

  // XLSX — extract as tab-separated text
  if (ext === "xlsx" || ext === "csv") {
    if (ext === "csv") {
      return new Promise(resolve => {
        const reader = new FileReader();
        reader.onload = e => resolve({
          name: file.name,
          type: "text",
          content: e.target.result?.substring(0, 3000) || "",
          size: file.size
        });
        reader.onerror = () => resolve({ name: file.name, type: "text", content: null, size: file.size });
        reader.readAsText(file);
      });
    }
    // xlsx binary — note content for AI
    return {
      name: file.name,
      type: "text",
      content: `[Excel spreadsheet: ${file.name} — ${(file.size/1024).toFixed(0)}KB. Upload as CSV for best results.]`,
      size: file.size
    };
  }

  // Fallback
  return { name: file.name, type: "text", content: `[File: ${file.name} — ${(file.size/1024).toFixed(0)}KB]`, size: file.size };
}