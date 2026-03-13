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
  const clean = text.replace(/```json[\r\n]?|[\r\n]?```/g, "").trim();

  try {
    return JSON.parse(clean);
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

export async function analyzeOrg(orgData, uploadedDocs) {
  const counties = orgData.counties || "unknown counties";
  const state = orgData.state || "unknown state";

  const system = `You are a Senior Healthcare Policy Analyst generating a Rural Health Transformation Opportunity analysis.

CRITICAL RULES:
1. This analysis MUST be specific to the exact counties provided — not generic rural health data.
2. Every health indicator must reference the SPECIFIC county or counties by name.
3. Every gap, initiative, and metric must be grounded in the realities of those specific counties.
4. NEVER fabricate statistics. If real county data exists in public datasets, cite it. If not, label clearly: INSUFFICIENT DATA — then provide your best inference labeled INFERRED.
5. Federal funding alignment must map to programs THIS specific org type in THESE counties would actually qualify for.
6. The $50B Rural Health Transformation Program (RHTP), established under P.L. 119-21 ("Working Families Tax Cuts"), is the DOMINANT funding context as of 2026. CMS announced on December 29, 2025 that all 50 states received RHTP awards — $10B/year from 2026-2030. If the state has a known RHTP allocation, identify the state RHTP subrecipient pathway as the PRIMARY funding strategy. This is more urgent and higher-value than individual federal grants.
7. Distinguish clearly between: (a) STATE RHTP subrecipient pathway — new 2026-2030, state-administered, FQHCs are named eligible subrecipients; and (b) direct federal grants (HRSA, SAMHSA, CDC — ongoing, smaller scale). Do NOT conflate these.
8. For FQHC and Rural Hospital org types: flag gaps where Medicaid revenue dependency creates sustainability risk. P.L. 119-21 reduces federal Medicaid spending by $911B over 10 years (cuts backloaded after 2030) — this is an existential planning issue that must be surfaced.
9. Tone: authoritative healthcare policy brief written for executives at this specific organization.

RHTP STATE CONTEXT: All 50 states received RHTP awards announced Dec 29, 2025. Use your knowledge of each specific state's award amount, priority areas, lead agency (typically state health dept or Medicaid office), and FQHC subrecipient pathway (typically via state primary care association). Apply this precisely to the state in this analysis.

County-level public datasets to draw from (use the most recent year available):
- County Health Rankings & Roadmaps (countyhealthrankings.org) — county-level health outcomes
- HRSA Health Professional Shortage Area (HPSA) designations — by county
- US Census ACS — county-level demographics, poverty, uninsured rates
- CDC BRFSS — state/county behavioral risk factors
- AHRQ Prevention Quality Indicators — county-level preventable hospitalizations
- CMS Rural Health — Medicare/Medicaid utilization by county
- FCC Broadband Data — county-level broadband access
- NACHC UDS Data — FQHC-specific patient and service data
- USDA Rural-Urban Continuum Codes — rural classification by county
- CMS Rural Health Transformation Program (RHTP) — $50B over 2026-2030 (P.L. 119-21), state allocations

Respond ONLY with valid JSON. No markdown, no preamble, no backticks.`;

  const prompt = `Generate a county-specific Rural Health Transformation Opportunity Assessment.

ORGANIZATION:
Name: ${orgData.name}
Type: ${orgData.type}
State: ${state}
Counties Served: ${counties}
Population Served: ${orgData.population}
Number of Facilities: ${orgData.facilities || "unknown"}
Clinical Service Areas: ${orgData.serviceAreas || "unknown"}
Known Challenges: ${orgData.challenges || "not specified"}
Strategic Priorities: ${orgData.priorities || "not specified"}

${uploadedDocs?.length > 0 ? "UPLOADED DOCUMENTS (" + uploadedDocs.length + " files — PDFs attached above, text docs summarized inline):\n" + uploadedDocs.map(d => "- " + d.name + " [" + d.type + (d.type === "pdf" ? ", attached natively" : d.content ? ", " + d.content.substring(0, 80) + "..." : ", no content") + "]").join("\n") : ""}

COUNTY-SPECIFIC REQUIREMENTS:
- Every health indicator must name the specific county (e.g. "Washington County, RI" not just "rural areas")
- Gaps must reflect actual documented conditions in ${counties}, ${state}
- Initiatives must be tailored to what is feasible and fundable for a ${orgData.type || "rural health organization"} in ${counties}
- Federal programs must be ones THIS org type actually qualifies for

Return this exact JSON structure:
{
  "landscape": {
    "summary": "3-sentence county-specific overview naming ${counties} explicitly, with data citations",
    "keyFindings": [
      "County-specific finding naming ${counties} — Source: dataset name + year",
      "County-specific finding — Source: dataset name + year",
      "County-specific finding — Source: dataset name + year",
      "County-specific finding — Source: dataset name + year"
    ],
    "healthIndicators": [
      {
        "metric": "specific metric name",
        "value": 0,
        "state_avg": 0,
        "national_avg": 0,
        "unit": "unit string",
        "source": "Dataset Name Year",
        "direction": "worse",
        "county": "${counties}"
      }
    ]
  },
  "gaps": [
    {
      "domain": "gap domain name",
      "severity": 0,
      "currentState": "specific current conditions in ${counties} with data",
      "evidence": "specific evidence citing county-level source",
      "impact": "specific community impact in ${counties}",
      "federalMandateLink": "which federal priority or mandate this gap connects to",
      "source": "dataset name",
      "dataStatus": "VERIFIED or INFERRED or INSUFFICIENT DATA",
      "medicaidRiskFlag": false,
      "medicaidContext": "if medicaidRiskFlag is true: describe the specific Medicaid revenue risk from P.L. 119-21's $911B reduction over 10 years and how it affects this org's financial sustainability; otherwise null"
    }
  ],
  "initiatives": [
    {
      "id": 1,
      "name": "initiative name",
      "category": "category",
      "countyContext": "why this initiative specifically fits ${counties}",
      "problem": "specific problem in ${counties} this addresses",
      "approach": "concrete approach for this org type and location",
      "outcome": "measurable expected outcome",
      "federal_alignment": ["specific federal program 1", "specific federal program 2"],
      "federalMandateContext": "how this aligns to federal rural health mandates",
      "fundingStrategy": "STATE_RHTP_PRIMARY or FEDERAL_GRANT or BOTH — STATE_RHTP_PRIMARY if the state RHTP allocation is the best pathway for this initiative",
      "stateRHTPAlignment": "how this initiative maps to the state's RHTP priority areas and the subrecipient pathway (e.g. state → FQHC via state primary care association), or null if not applicable",
      "priority": "HIGH or MEDIUM or LOW",
      "timeline": "timeline string",
      "estimatedFundingRange": "e.g. $500K - $2M"
    }
  ],
  "metrics": [
    {
      "name": "metric name",
      "baseline": 0,
      "target": 0,
      "unit": "unit",
      "method": "measurement method",
      "source": "data source",
      "domain": "domain category",
      "timeframe": "e.g. 24 months"
    }
  ],
  "opportunityScore": {
    "total": 0,
    "interpretation": "HIGH OPPORTUNITY or MODERATE OPPORTUNITY or EMERGING OPPORTUNITY",
    "components": [
      {"name": "component name", "score": 0, "description": "county-specific rationale"}
    ],
    "stateRHTPReadiness": {
      "score": 0,
      "allocation": "state RHTP dollar allocation and year if known (e.g. '$212.9M — 2026'), or null",
      "priorityAreaAlignment": ["state RHTP priority area 1 this org maps to", "priority area 2"],
      "subrecipientPathway": "how this org accesses RHTP funds (e.g. via state primary care association as subrecipient), or null",
      "urgentAction": "single most important action this org should take RIGHT NOW to position for RHTP subrecipient status"
    },
    "summary": "2-sentence summary referencing ${counties} specifically, including the state RHTP opportunity"
  }
}`;

  // Build message — PDFs sent as native Claude document blocks for full text reading
  const userContent = [];

  if (uploadedDocs?.length > 0) {
    for (const doc of uploadedDocs) {
      if (doc.type === "pdf" && doc.base64) {
        // Native PDF — Claude reads it directly
        userContent.push({
          type: "document",
          source: { type: "base64", media_type: "application/pdf", data: doc.base64 }
        });
      } else if (doc.content) {
        // Text-based doc — append inline to prompt
        userContent.push({
          type: "text",
          text: "--- DOCUMENT: " + doc.name + " ---\n" + doc.content + "\n---"
        });
      }
    }
  }

  userContent.push({ type: "text", text: prompt });

  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system,
      messages: [{ role: "user", content: userContent }],
      max_tokens: 4000
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || "Server error " + response.status);
  }

  const data = await response.json();
  const text = data.content?.find(b => b.type === "text")?.text || data.content?.[0]?.text || "";
  const clean = text.replace(/```json[\r\n]?|[\r\n]?```/g, "").trim();
  try {
    return JSON.parse(clean);
  } catch {
    throw new Error("Failed to parse AI response. Please try again.");
  }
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