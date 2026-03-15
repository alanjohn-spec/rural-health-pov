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
  const system = `You are a rural health data analyst. Return only publicly verifiable data about US rural health orgs.
Rules: Only return serviceAreas, challenges, priorities (no location fields). Confidence: green=85%+, yellow=75-84%, null=below 75%.
Respond ONLY with valid JSON. No markdown, no preamble.`;

  const prompt = `Enrich: ${orgName} (${orgType || "unknown"}, ${state}, ${counties || "unknown"})
Only return serviceAreas, challenges, priorities — no location data.
JSON (null any field below 75% confidence):
{"serviceAreas":string|null,"challenges":string|null,"priorities":string|null,"confidence":{"serviceAreas":"green|yellow|null","challenges":"green|yellow|null","priorities":"green|yellow|null"},"sources":[string]}`;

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

async function callAnalyze(system, userContent, max_tokens, model, track = null) { // v2
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system,
      messages: [{ role: "user", content: userContent }],
      max_tokens,
      model,
      ...(track ? { track } : {})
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

  // ── PHASE 1: Haiku — county health data (landscape + gaps) ───────────────────
  const phase1System = `You are a US Rural Health Data Analyst producing the evidence layer for a McKinsey-style strategy brief.
Rules:
1. Name exact counties always — never "rural areas" or generic terms.
2. Cite public datasets (County Health Rankings, HRSA UDS, Census ACS, CDC BRFSS, AHRQ PQI, CMS, FCC, NACHC).
3. Label every data point: "VERIFIED DATA" (confirmed from dataset), "DERIVED ESTIMATE" (calculated from benchmarks), or "MODELED PROJECTION" (methodology-based inference).
4. Use ranges for estimates, never false precision. Prefer "68–74 per 100k" over "71 per 100k" when exact data is unavailable.
Respond ONLY with valid JSON. No markdown, no preamble.`;

  const phase1Prompt = `${orgContext}
${docNote}

Return ONLY this JSON (3 keyFindings, 4 healthIndicators, 4 gaps, all string values ≤20 words):
{"landscape":{"summary":"2-sentence overview naming ${counties} with data citations","keyFindings":["finding — Source: dataset | VERIFIED DATA|DERIVED ESTIMATE|MODELED PROJECTION"],"healthIndicators":[{"metric":string,"value":number,"state_avg":number,"unit":string,"source":string,"direction":"worse|better|neutral","county":string,"dataType":"VERIFIED DATA|DERIVED ESTIMATE|MODELED PROJECTION"}]},"gaps":[{"domain":string,"severity":number,"currentState":string,"communityImpact":string,"source":string,"dataStatus":"VERIFIED DATA|DERIVED ESTIMATE|MODELED PROJECTION"}]}`;

  progress(5, "Retrieving county health indicators...");
  const phase1Content = [...docBlocks, { type: "text", text: phase1Prompt }];
  const phase1 = await callAnalyze(phase1System, phase1Content, 2500, "haiku", {
    orgName: orgData.name, state: orgData.state, orgType: orgData.type, reportType: "Summary Report"
  });
  progress(35, "Health data complete — building RHTP strategy...");

  // ── PHASE 2: Sonnet — strategic intelligence (RHTP, score, heatmap) ──────────
  const modeledGaps = (phase1.gaps || []).filter(g => g.dataStatus === "MODELED PROJECTION").map(g => g.domain);

  const phase1Summary = {
    summary: phase1.landscape?.summary || "",
    gaps: (phase1.gaps || []).map(g => ({ domain: g.domain, severity: g.severity, dataStatus: g.dataStatus }))
  };

  const phase2System = `You are a US Rural Health Strategy Advisor (McKinsey-style analyst) producing the strategic intelligence layer of a transformation brief for healthcare executives and policymakers.
Tone: data-driven, policy-aware, executive-friendly. No marketing language. Use ranges for funding estimates. Neutral and credible.
Rules:
1. Specific to exact counties — never generic. Label inferences: "DERIVED ESTIMATE" or "MODELED PROJECTION".
2. PRIMARY FUNDING 2026: $50B RHTP (P.L. 119-21), awarded to all 50 states Dec 29, 2025 ($10B/year 2026-2030). Surface state RHTP subrecipient pathway first. Secondary: HRSA/SAMHSA/CDC grants. For FQHCs/Rural Hospitals: flag Medicaid sustainability risk (P.L. 119-21 cuts $911B federal Medicaid over 10 years, backloaded post-2030).
3. Use state-specific RHTP award amount, priority areas, lead agency, FQHC pathway (typically via state primary care association).
Respond ONLY with valid JSON. No markdown, no preamble.`;

  const phase2Prompt = `ORGANIZATION: ${orgContext}

PHASE 1 GAPS: ${JSON.stringify(phase1Summary)}
${modeledGaps.length > 0 ? `LOW-CONFIDENCE AREAS (MODELED PROJECTION): ${modeledGaps.join(", ")}` : ""}

Return ONLY this JSON (all string values ≤15 words except thirtySecondSummary ≤40 words, summary ≤30 words):
{"executiveSnapshot":{"topOpportunities":[string],"estimatedFundingRange":string,"urgentAction":string,"thirtySecondSummary":string},"opportunityHeatmap":[{"domain":string,"gapSeverity":"Low|Moderate|High|Critical","fundingAlignment":"Strong|Moderate|Limited","primaryProgram":string}],"gapEnhancements":[{"domain":"(match Phase 1 domain)","communityImpact":string,"medicaidRiskFlag":boolean,"medicaidContext":string|null}],"opportunityScore":{"total":number,"interpretation":"HIGH OPPORTUNITY|MODERATE OPPORTUNITY|EMERGING OPPORTUNITY","components":[{"name":string,"score":number,"description":string}],"stateRHTPReadiness":{"score":number,"allocation":string|null,"priorityAreaAlignment":[string],"subrecipientPathway":string|null,"urgentAction":string},"summary":string}}`;

  progress(40, "Mapping RHTP funding pathways...");
  const phase2Content = [...docBlocks, { type: "text", text: phase2Prompt }];
  const phase2 = await callAnalyze(phase2System, phase2Content, 2500, "sonnet");
  progress(90, "Finalizing summary...");

  // ── MERGE Phase 1 + Phase 2 ───────────────────────────────────────────────────
  const gapMap = {};
  (phase2.gapEnhancements || []).forEach(e => { gapMap[e.domain] = e; });

  const mergedGaps = (phase1.gaps || []).map(gap => ({
    ...gap,
    ...(gapMap[gap.domain] || {}),
    domain: gap.domain
  }));

  return {
    landscape: phase1.landscape,
    gaps: mergedGaps,
    executiveSnapshot: phase2.executiveSnapshot || null,
    opportunityHeatmap: phase2.opportunityHeatmap || [],
    opportunityScore: phase2.opportunityScore || {},
    // Phase 3 fields — populated on-demand via analyzeOrgDetail
    initiatives: [],
    implementationTimeline: null,
    metrics: [],
    technologyEnablement: null
  };
}

// ── PHASE 3 (on-demand): Haiku — initiatives, timeline, metrics, tech ─────────
export async function analyzeOrgDetail(orgData, summaryData, onProgress) {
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

  const phase3System = `You are a US Rural Health Implementation Planner generating structured, county-specific action plans for healthcare executives.
Rules:
1. Name exact counties — never generic terms. Tie every initiative to a specific gap domain.
2. Initiative categories: Behavioral Health Access, Workforce Development, Telehealth Expansion, Chronic Disease Prevention, Health IT Modernization, Innovative Care Models.
3. Implementation timeline: 3 phases — 0–6 months (planning/applications), 6–18 months (implementation), 18–36 months (scale/sustainability).
4. For funding, use ranges (never exact figures). Reference RHTP, HRSA, SAMHSA, CDC, CMS programs by name.
5. Metrics: 2 per gap domain max. Include realistic baselines, targets, and data sources.
Respond ONLY with valid JSON. No markdown, no preamble.`;

  const phase3Prompt = `ORGANIZATION: ${orgContext}

STRATEGIC CONTEXT:
- Opportunity Score: ${summaryData.opportunityScore?.total || "N/A"} (${summaryData.opportunityScore?.interpretation || ""})
- RHTP Readiness: ${summaryData.opportunityScore?.stateRHTPReadiness?.urgentAction || ""}
- Top Opportunities: ${(summaryData.executiveSnapshot?.topOpportunities || []).join("; ")}
- Gap Domains: ${(summaryData.gaps || []).map(g => g.domain + " (severity " + g.severity + ")").join(", ")}

Return ONLY this JSON (3 initiatives, 5 metrics total, 2 actions per timeline phase, 2 tech capabilities, all strings ≤20 words):
{"initiatives":[{"id":1,"name":string,"category":string,"countyContext":string,"approach":string,"outcome":string,"federal_alignment":[string],"fundingStrategy":"STATE_RHTP_PRIMARY|FEDERAL_GRANT|BOTH","stateRHTPAlignment":string|null,"priority":"HIGH|MEDIUM|LOW","timeline":string,"estimatedFundingRange":string}],"implementationTimeline":{"phase1":{"label":"0–6 months","focus":string,"actions":[string]},"phase2":{"label":"6–18 months","focus":string,"actions":[string]},"phase3":{"label":"18–36 months","focus":string,"actions":[string]}},"metrics":[{"name":string,"baseline":number,"target":number,"unit":string,"source":string,"domain":string,"timeframe":string}],"technologyEnablement":{"summary":string,"capabilities":[{"area":string,"description":string}]}}`;

  progress(20, "Generating initiatives & roadmap...");
  const phase3 = await callAnalyze(phase3System, [{ type: "text", text: phase3Prompt }], 3500, "haiku", {
    orgName: orgData.name, state: orgData.state, orgType: orgData.type, reportType: "Full Report"
  });
  progress(100, "Full report ready.");

  return {
    initiatives: phase3.initiatives || [],
    implementationTimeline: phase3.implementationTimeline || null,
    metrics: phase3.metrics || [],
    technologyEnablement: phase3.technologyEnablement || null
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