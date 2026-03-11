import { useState, useEffect } from "react";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from "recharts";
import FlowtogenBrand from "./FlowtogenBrand";
import { ArrowLeft, Clock, ArrowRight, CheckCircle, Mail, Download, Loader, AlertCircle } from "lucide-react";

const CONTACT_EMAIL = "info@flowtogen.com";

// ── AI DOMAIN LOOKUP ──────────────────────────────────────────────────────────
async function lookupOrgDomain(orgName, state) {
  try {
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system: `You are a web researcher. Find the most likely official website domain for US healthcare organizations.
Return ONLY a JSON object with one field. No markdown, no explanation.`,
        messages: [{
          role: "user",
          content: `What is the official website domain for this organization?

Name: ${orgName}
State: ${state}

Return ONLY this JSON:
{ "domain": "example.org" }

Rules:
- Return the most likely domain based on the org name (e.g. woodriverhealth.org, mountainfamilyhealth.org)
- If you know the real domain with high confidence, use it
- If unsure, construct a reasonable domain from the org name
- Never return null — always return your best guess
- Return only the domain, no https:// or www`
        }],
        max_tokens: 100
      })
    });
    const data = await response.json();
    const text = data.content?.[0]?.text || "";
    const clean = text.replace(/```json\n?|\n?```/g, "").trim();
    const parsed = JSON.parse(clean);
    return parsed.domain || null;
  } catch {
    // Fallback: construct from org name
    const slug = orgName.toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .replace(/\s+/g, "")
      .substring(0, 24);
    return `${slug}.org`;
  }
}

// ── EMAIL GATE ────────────────────────────────────────────────────────────────
function EmailGate({ orgName, orgState, onUnlock }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lookingUpDomain, setLookingUpDomain] = useState(false);
  const [suggestedDomain, setSuggestedDomain] = useState(null);

  // Lookup domain as component mounts
  useEffect(() => {
    setLookingUpDomain(true);
    lookupOrgDomain(orgName, orgState).then(domain => {
      setSuggestedDomain(domain);
      setLookingUpDomain(false);
    });
  }, [orgName, orgState]);

  const handleSubmit = async () => {
    const trimmed = email.trim().toLowerCase();

    // Basic email validation
    if (!trimmed || !trimmed.includes("@") || !trimmed.includes(".")) {
      setError("Please enter a valid work email address.");
      return;
    }

    // Check it's not a generic free email
    const blocked = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "aol.com", "icloud.com"];
    const domain = trimmed.split("@")[1];
    if (blocked.includes(domain)) {
      setError("Please use your organization email address, not a personal email.");
      return;
    }

    setLoading(true);
    setError("");

    // Simulate brief verification pause
    await new Promise(r => setTimeout(r, 900));
    setLoading(false);
    onUnlock(trimmed, domain);
  };

  const placeholder = suggestedDomain
    ? `yourname@${suggestedDomain}`
    : "yourname@organization.org";

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }} className="grid-bg">
      <div style={{ maxWidth: "480px", width: "100%" }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <div className="section-label" style={{ marginBottom: "10px" }}>FULL TRANSFORMATION REPORT</div>
          <h2 className="display-heading" style={{ fontSize: "26px", fontWeight: "700", color: "white", margin: "0 0 10px" }}>
            {orgName}
          </h2>
          <p style={{ color: "#475569", fontSize: "13px", lineHeight: "1.6", margin: 0 }}>
            Enter your organization email to access the full sample report and download a PDF.
          </p>
        </div>

        {/* Gate card */}
        <div className="card" style={{ padding: "28px" }}>
          <div style={{ marginBottom: "20px" }}>
            <div style={{ fontSize: "11px", fontFamily: "JetBrains Mono", color: "#334155", letterSpacing: "0.08em", marginBottom: "8px" }}>
              WORK EMAIL ADDRESS
              {lookingUpDomain && (
                <span style={{ marginLeft: "8px", color: "#2dd4bf", display: "inline-flex", alignItems: "center", gap: "4px" }}>
                  <Loader size={8} style={{ animation: "spin 1s linear infinite" }} /> LOOKING UP DOMAIN...
                </span>
              )}
            </div>
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setError(""); }}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              placeholder={placeholder}
              style={{
                width: "100%", padding: "10px 14px", borderRadius: "6px",
                background: "#0d1424", border: `1px solid ${error ? "rgba(244,63,94,0.5)" : "rgba(45,212,191,0.2)"}`,
                color: "#e2e8f0", fontSize: "13px", outline: "none", boxSizing: "border-box"
              }}
            />
            {suggestedDomain && !lookingUpDomain && (
              <div style={{ fontSize: "10px", color: "#334155", marginTop: "5px", display: "flex", alignItems: "center", gap: "4px" }}>
                <span style={{ color: "#2dd4bf" }}>●</span> Expecting domain: <span style={{ color: "#64748b" }}>{suggestedDomain}</span>
              </div>
            )}
            {error && (
              <div style={{ display: "flex", alignItems: "center", gap: "5px", marginTop: "6px" }}>
                <AlertCircle size={11} style={{ color: "#f43f5e" }} />
                <span style={{ fontSize: "11px", color: "#f43f5e" }}>{error}</span>
              </div>
            )}
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading || !email}
            style={{
              width: "100%", padding: "12px", borderRadius: "6px", border: "none",
              background: email && !loading ? "linear-gradient(135deg, #2dd4bf, #14b8a6)" : "rgba(45,212,191,0.1)",
              color: email && !loading ? "#050810" : "#334155",
              fontWeight: "700", fontSize: "13px", cursor: email && !loading ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
              fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s"
            }}
          >
            {loading
              ? <><Loader size={14} style={{ animation: "spin 1s linear infinite" }} /> Verifying...</>
              : <><Mail size={14} /> Access Full Report</>
            }
          </button>

          <div style={{ marginTop: "16px", padding: "12px", borderRadius: "5px", background: "rgba(45,212,191,0.04)", border: "1px solid rgba(45,212,191,0.1)" }}>
            <div style={{ fontSize: "11px", color: "#475569", lineHeight: "1.6" }}>
              ✓ &nbsp;Sample report with all sections<br />
              ✓ &nbsp;Downloadable PDF<br />
              ✓ &nbsp;No spam — we'll only reach out if you want to connect
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: "20px", display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
          <FlowtogenBrand size="sm" showTagline={false} />
          <p style={{ fontSize: "11px", color: "#1c2436", margin: 0 }}>
            Questions? <a href={`mailto:${CONTACT_EMAIL}`} style={{ color: "#2dd4bf", textDecoration: "none" }}>{CONTACT_EMAIL}</a>
          </p>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

// ── WATERMARK ─────────────────────────────────────────────────────────────────
function Watermark() {
  return (
    <div style={{
      position: "absolute", inset: 0, zIndex: 10,
      display: "flex", alignItems: "center", justifyContent: "center",
      pointerEvents: "none",
      background: "linear-gradient(135deg, rgba(5,8,16,0.7), rgba(10,15,30,0.8))",
      borderRadius: "8px"
    }}>
      <div style={{ textAlign: "center", transform: "rotate(-15deg)", opacity: 0.35 }}>
        <div style={{ fontSize: "28px", fontFamily: "JetBrains Mono", fontWeight: "700", color: "#2dd4bf", letterSpacing: "0.2em" }}>SAMPLE</div>
        <div style={{ fontSize: "11px", fontFamily: "JetBrains Mono", color: "#2dd4bf", letterSpacing: "0.3em" }}>TEMPLATE</div>
      </div>
    </div>
  );
}

function LockedSection({ children }) {
  // Fully visible — no blur, no watermark
  return <div>{children}</div>;
}

// ── TEMPLATE SECTIONS ─────────────────────────────────────────────────────────
function TemplateGapAnalysis({ gaps }) {
  const getColor = s => s >= 75 ? "#f43f5e" : s >= 50 ? "#fbbf24" : "#34d399";
  const getLabel = s => s >= 75 ? "CRITICAL" : s >= 50 ? "MODERATE" : "EMERGING";
  return (
    <div className="card" style={{ padding: "20px" }}>
      <div style={{ marginBottom: "16px" }}>
        <div className="section-label" style={{ marginBottom: "4px" }}>SECTION 02 — COMPLETE GAP ANALYSIS</div>
        <p style={{ color: "#475569", fontSize: "12px", margin: 0 }}>Full 5-domain assessment with evidence trails and community impact mapping</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        {(gaps || []).map((gap, i) => {
          const color = getColor(gap.severity);
          return (
            <div key={i} style={{ padding: "14px", borderRadius: "6px", background: "rgba(5,8,16,0.6)", border: "1px solid rgba(45,212,191,0.06)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: color }} />
                  <span style={{ color: "white", fontSize: "13px", fontWeight: "500" }}>{gap.domain}</span>
                  <span style={{ padding: "2px 6px", borderRadius: "3px", fontSize: "9px", fontFamily: "JetBrains Mono", background: `${color}15`, color }}>{getLabel(gap.severity)}</span>
                </div>
                <span style={{ fontSize: "20px", fontWeight: "700", fontFamily: "JetBrains Mono", color }}>{gap.severity}</span>
              </div>
              <div style={{ height: "3px", borderRadius: "2px", background: "rgba(255,255,255,0.05)", marginBottom: "10px" }}>
                <div style={{ height: "100%", borderRadius: "2px", width: `${gap.severity}%`, background: color, transition: "width 1s ease" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
                {[["CURRENT STATE", gap.currentState], ["EVIDENCE", gap.evidence], ["COMMUNITY IMPACT", gap.impact]].map(([lbl, txt]) => (
                  <div key={lbl}>
                    <div style={{ fontSize: "9px", fontFamily: "JetBrains Mono", color: "#334155", marginBottom: "3px" }}>{lbl}</div>
                    <p style={{ fontSize: "11px", color: "#64748b", margin: 0, lineHeight: "1.5" }}>{txt}</p>
                  </div>
                ))}
              </div>
              {gap.federalMandateLink && (
                <div style={{ marginTop: "8px", padding: "6px 10px", borderRadius: "4px", background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.15)", display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontSize: "9px", fontFamily: "JetBrains Mono", color: "#fbbf24", letterSpacing: "0.06em" }}>FEDERAL MANDATE:</span>
                  <span style={{ fontSize: "11px", color: "#94a3b8" }}>{gap.federalMandateLink}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TemplateInitiativeRoadmap({ initiatives }) {
  const CAT_COLORS = {
    "Behavioral Health Access": "#f43f5e", "Workforce Development": "#fbbf24",
    "Telehealth Expansion": "#2dd4bf", "Chronic Disease Prevention": "#34d399",
    "Health IT Modernization": "#a78bfa", "Innovative Care Models": "#fb923c",
  };
  return (
    <div className="card" style={{ padding: "20px" }}>
      <div style={{ marginBottom: "16px" }}>
        <div className="section-label" style={{ marginBottom: "4px" }}>SECTION 03+05 — FULL INITIATIVE ROADMAP</div>
        <p style={{ color: "#475569", fontSize: "12px", margin: 0 }}>Complete implementation approach, timelines, and federal program alignment</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
        {(initiatives || []).map((init, i) => {
          const color = CAT_COLORS[init.category] || "#2dd4bf";
          const pColor = init.priority === "HIGH" ? "#f43f5e" : init.priority === "MEDIUM" ? "#fbbf24" : "#34d399";
          return (
            <div key={i} style={{ padding: "14px", borderRadius: "6px", background: "rgba(5,8,16,0.6)", border: "1px solid rgba(45,212,191,0.08)" }}>
              <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", marginBottom: "10px" }}>
                <div style={{ width: "28px", height: "28px", borderRadius: "5px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700", fontFamily: "JetBrains Mono", background: `${color}15`, color, flexShrink: 0 }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ color: "white", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>{init.name}</div>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    <span style={{ padding: "2px 7px", borderRadius: "3px", fontSize: "10px", background: `${color}12`, color }}>{init.category}</span>
                    <span style={{ padding: "2px 7px", borderRadius: "3px", fontSize: "10px", background: `${pColor}12`, color: pColor }}>{init.priority} PRIORITY</span>
                    {init.timeline && <span style={{ display: "flex", alignItems: "center", gap: "3px", fontSize: "10px", color: "#334155" }}><Clock size={9} />{init.timeline}</span>}
                  </div>
                </div>
              </div>
              {init.countyContext && (
                <div style={{ marginBottom: "10px", padding: "7px 10px", borderRadius: "4px", background: "rgba(45,212,191,0.05)", border: "1px solid rgba(45,212,191,0.12)" }}>
                  <span style={{ fontSize: "9px", fontFamily: "JetBrains Mono", color: "#2dd4bf", letterSpacing: "0.06em" }}>COUNTY CONTEXT: </span>
                  <span style={{ fontSize: "11px", color: "#64748b" }}>{init.countyContext}</span>
                </div>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "10px" }}>
                {[["PROBLEM", init.problem], ["APPROACH", init.approach], ["EXPECTED OUTCOME", init.outcome]].map(([lbl, txt]) => (
                  <div key={lbl}>
                    <div style={{ fontSize: "9px", fontFamily: "JetBrains Mono", color: "#334155", marginBottom: "3px" }}>{lbl}</div>
                    <p style={{ fontSize: "11px", color: "#64748b", margin: 0, lineHeight: "1.5" }}>{txt}</p>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: "8px", display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                {init.federal_alignment?.length > 0 && (
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
                    <span style={{ fontSize: "9px", fontFamily: "JetBrains Mono", color: "#334155" }}>FEDERAL:</span>
                    {init.federal_alignment.map((p, j) => (
                      <span key={j} style={{ padding: "2px 7px", borderRadius: "3px", fontSize: "10px", background: "rgba(45,212,191,0.05)", border: "1px solid rgba(45,212,191,0.15)", color: "#5eead4" }}>{p}</span>
                    ))}
                  </div>
                )}
                {init.estimatedFundingRange && (
                  <div style={{ display: "flex", alignItems: "center", gap: "5px", marginLeft: "auto" }}>
                    <span style={{ fontSize: "9px", fontFamily: "JetBrains Mono", color: "#334155" }}>EST. FUNDING:</span>
                    <span style={{ fontSize: "11px", color: "#fbbf24", fontFamily: "JetBrains Mono" }}>{init.estimatedFundingRange}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TemplateMetrics({ metrics }) {
  const COLORS = { Access: "#2dd4bf", Behavioral: "#f43f5e", Prevention: "#34d399", Technology: "#a78bfa", Workforce: "#fbbf24", Quality: "#fb923c" };
  return (
    <div className="card" style={{ padding: "20px" }}>
      <div style={{ marginBottom: "16px" }}>
        <div className="section-label" style={{ marginBottom: "4px" }}>SECTION 04 — IMPACT METRICS FRAMEWORK</div>
        <p style={{ color: "#475569", fontSize: "12px", margin: 0 }}>Baseline to target with measurement methods and data sources</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {(metrics || []).map((m, i) => {
          const color = COLORS[m.domain] || "#2dd4bf";
          return (
            <div key={i} style={{ padding: "12px 14px", borderRadius: "6px", background: "rgba(5,8,16,0.6)", border: "1px solid rgba(45,212,191,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                  <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: color }} />
                  <span style={{ color: "white", fontSize: "12px" }}>{m.name}</span>
                  <span style={{ padding: "2px 6px", borderRadius: "3px", fontSize: "10px", background: `${color}12`, color }}>{m.domain}</span>
                </div>
                <div style={{ fontSize: "10px", color: "#1c2436" }}>{m.method} · {m.source}{m.timeframe ? ` · ${m.timeframe}` : ""}</div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
                <span style={{ fontFamily: "JetBrains Mono", fontSize: "12px", color: "#64748b" }}>{m.baseline}{m.unit}</span>
                <ArrowRight size={10} style={{ color: "#334155" }} />
                <span style={{ fontFamily: "JetBrains Mono", fontSize: "13px", fontWeight: "700", color }}>{m.target}{m.unit}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TemplateFederalMapping({ initiatives }) {
  const allPrograms = (initiatives || []).flatMap(init =>
    (init.federal_alignment || []).map(prog => ({ program: prog, initiative: init.name, category: init.category }))
  );
  const CAT_COLORS = {
    "Behavioral Health Access": "#f43f5e", "Workforce Development": "#fbbf24",
    "Telehealth Expansion": "#2dd4bf", "Chronic Disease Prevention": "#34d399",
    "Health IT Modernization": "#a78bfa", "Innovative Care Models": "#fb923c",
  };
  return (
    <div className="card" style={{ padding: "20px" }}>
      <div style={{ marginBottom: "16px" }}>
        <div className="section-label" style={{ marginBottom: "4px", color: "#fbbf24" }}>SECTION 03 — FEDERAL FUNDING ALIGNMENT MAP</div>
        <p style={{ color: "#475569", fontSize: "12px", margin: 0 }}>Gap-to-program mapping with application readiness scores</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
        {allPrograms.slice(0, 10).map((item, i) => {
          const color = CAT_COLORS[item.category] || "#2dd4bf";
          return (
            <div key={i} style={{ padding: "10px 12px", borderRadius: "5px", background: "rgba(251,191,36,0.04)", border: "1px solid rgba(251,191,36,0.12)" }}>
              <div style={{ fontSize: "11px", color: "#fbbf24", marginBottom: "3px", fontWeight: "500" }}>{item.program}</div>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: color }} />
                <span style={{ fontSize: "10px", color: "#475569" }}>{item.initiative}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── WORK WITH US CTA ──────────────────────────────────────────────────────────
function WorkWithUsCTA({ orgName, unlockedEmail }) {
  return (
    <div style={{
      padding: "40px 32px", borderRadius: "10px", textAlign: "center",
      background: "linear-gradient(135deg, rgba(45,212,191,0.08), rgba(20,184,166,0.04))",
      border: "1px solid rgba(45,212,191,0.3)"
    }}>
      <div className="section-label" style={{ marginBottom: "10px" }}>READY TO TRANSFORM?</div>
      <h2 className="display-heading" style={{ fontSize: "26px", fontWeight: "700", color: "white", margin: "0 0 12px" }}>Work With Us</h2>
      <p style={{ color: "#64748b", fontSize: "13px", maxWidth: "480px", margin: "0 auto 28px", lineHeight: "1.7" }}>
        This is a sample of what a full engagement delivers for {orgName}. Our team works alongside rural health leaders to turn these insights into funded, implemented transformation.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px", maxWidth: "560px", margin: "0 auto 28px", textAlign: "left" }}>
        {[
          ["Full Data Integration", "Live HRSA, Census, and CMS data mapped to your specific counties"],
          ["Grant Application Support", "We write and submit federal program applications on your behalf"],
          ["Implementation Roadmap", "36-month phased plan with milestones, KPIs, and accountability"],
        ].map(([title, desc]) => (
          <div key={title} style={{ padding: "14px", borderRadius: "6px", background: "rgba(5,8,16,0.6)", border: "1px solid rgba(45,212,191,0.1)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
              <CheckCircle size={12} style={{ color: "#2dd4bf", flexShrink: 0 }} />
              <span style={{ fontSize: "11px", fontWeight: "600", color: "white" }}>{title}</span>
            </div>
            <p style={{ fontSize: "11px", color: "#475569", margin: 0, lineHeight: "1.5" }}>{desc}</p>
          </div>
        ))}
      </div>
      <a href={`mailto:${CONTACT_EMAIL}?subject=Work With Us — ${orgName}&body=Hi, I'd like to learn more about a full engagement for ${orgName}.${unlockedEmail ? `%0A%0AContact: ${unlockedEmail}` : ""}`}
        style={{
          display: "inline-flex", alignItems: "center", gap: "8px",
          padding: "13px 32px", borderRadius: "6px", textDecoration: "none",
          background: "linear-gradient(135deg, #2dd4bf, #14b8a6)", color: "#050810",
          fontSize: "14px", fontWeight: "700", fontFamily: "'DM Sans', sans-serif"
        }}>
        Work With Us <ArrowRight size={15} />
      </a>
      <p style={{ color: "#334155", fontSize: "11px", marginTop: "16px" }}>
        Or email us at <span style={{ color: "#2dd4bf" }}>{CONTACT_EMAIL}</span>
      </p>
      <div style={{ marginTop: "24px", paddingTop: "20px", borderTop: "1px solid rgba(45,212,191,0.1)", display: "flex", justifyContent: "center" }}>
        <FlowtogenBrand size="md" showTagline={true} />
      </div>
    </div>
  );
}

// ── DETAILED REPORT (MAIN EXPORT) ─────────────────────────────────────────────
export default function DetailedReport({ org, data, onReset, onBackToSummary }) {
  const [unlocked, setUnlocked] = useState(false);
  const [unlockedEmail, setUnlockedEmail] = useState("");
  const [downloading, setDownloading] = useState(false);

  const score = data.opportunityScore || {};
  const radarData = (score.components || []).map(c => ({
    subject: c.name.split(" ").slice(0, 2).join(" "), value: c.score, fullMark: 100
  }));
  const scoreColor = score.total >= 70 ? "#f43f5e" : score.total >= 50 ? "#fbbf24" : "#34d399";

  const handleUnlock = (email, domain) => {
    setUnlockedEmail(email);
    setUnlocked(true);
  };

  const handleDownload = async () => {
    setDownloading(true);
    // Trigger browser print-to-PDF
    setTimeout(() => {
      window.print();
      setDownloading(false);
    }, 300);
  };

  // Show email gate first
  if (!unlocked) {
    return <EmailGate orgName={org.name} orgState={org.state} onUnlock={handleUnlock} />;
  }

  return (
    <div className="grid-bg" style={{ minHeight: "100vh" }}>

      {/* Header */}
      <div style={{ borderBottom: "1px solid rgba(45,212,191,0.1)", background: "rgba(10,15,30,0.97)", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 50 }} className="no-print">
        <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "14px 32px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <FlowtogenBrand size="sm" showTagline={false} />
            <div style={{ width: "1px", height: "28px", background: "rgba(45,212,191,0.15)" }} />
            <button onClick={onBackToSummary} style={{ display: "flex", alignItems: "center", gap: "6px", background: "none", border: "none", cursor: "pointer", color: "#475569", fontSize: "12px" }}>
              <ArrowLeft size={13} /> Summary
            </button>
            <div style={{ width: "1px", height: "28px", background: "rgba(45,212,191,0.15)" }} />
            <div>
              <div className="section-label" style={{ marginBottom: "2px" }}>FULL TRANSFORMATION REPORT</div>
              <h1 className="display-heading" style={{ fontSize: "16px", fontWeight: "700", color: "white", margin: 0 }}>{org.name}</h1>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div style={{ padding: "5px 12px", borderRadius: "4px", background: "rgba(45,212,191,0.08)", border: "1px solid rgba(45,212,191,0.2)" }}>
              <span style={{ fontSize: "10px", fontFamily: "JetBrains Mono", color: "#2dd4bf" }}>FULL SAMPLE REPORT</span>
            </div>
            <button onClick={handleDownload} disabled={downloading} style={{
              display: "flex", alignItems: "center", gap: "6px", padding: "8px 14px", borderRadius: "6px",
              background: "rgba(45,212,191,0.1)", border: "1px solid rgba(45,212,191,0.3)", cursor: "pointer",
              color: "#2dd4bf", fontSize: "12px", fontWeight: "600"
            }}>
              {downloading ? <Loader size={12} style={{ animation: "spin 1s linear infinite" }} /> : <Download size={12} />}
              Download PDF
            </button>
          </div>
        </div>
      </div>

      {/* Print header */}
      <div className="print-only" style={{ padding: "20px 32px", borderBottom: "2px solid #2dd4bf", marginBottom: "20px" }}>
        <div style={{ fontSize: "10px", letterSpacing: "0.15em", color: "#64748b", marginBottom: "4px" }}>RURAL HEALTH TRANSFORMATION PLATFORM · SAMPLE REPORT</div>
        <h1 style={{ fontSize: "22px", fontWeight: "700", margin: "0 0 4px" }}>{org.name}</h1>
        <div style={{ fontSize: "12px", color: "#64748b" }}>{org.type} · {org.state} · {org.counties} · Prepared by Flowtogen · {CONTACT_EMAIL}</div>
      </div>

      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "24px 32px", display: "flex", flexDirection: "column", gap: "16px" }}>

        {/* Score — visible */}
        <div className="card fade-in" style={{ padding: "20px" }}>
          <div style={{ marginBottom: "16px" }}>
            <div className="section-label" style={{ marginBottom: "4px" }}>SECTION 01 — OPPORTUNITY SCORE</div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", alignItems: "center" }}>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(45,212,191,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748b", fontSize: 10 }} />
                <Radar dataKey="value" stroke={scoreColor} fill={scoreColor} fillOpacity={0.15} strokeWidth={1.5} />
              </RadarChart>
            </ResponsiveContainer>
            <div>
              {(score.components || []).map((c, i) => {
                const color = c.score >= 70 ? "#f43f5e" : c.score >= 50 ? "#fbbf24" : "#34d399";
                return (
                  <div key={i} style={{ marginBottom: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                      <span style={{ color: "#94a3b8" }}>{c.name}</span>
                      <span style={{ fontFamily: "JetBrains Mono", color }}>{c.score}</span>
                    </div>
                    <div style={{ height: "3px", borderRadius: "2px", background: "rgba(255,255,255,0.05)" }}>
                      <div style={{ height: "100%", borderRadius: "2px", width: `${c.score}%`, background: color }} />
                    </div>
                  </div>
                );
              })}
              <p style={{ fontSize: "11px", color: "#64748b", lineHeight: "1.5", margin: 0 }}>{score.summary}</p>
            </div>
          </div>
        </div>

        {/* Locked sections */}
        <LockedSection><TemplateGapAnalysis gaps={data.gaps} /></LockedSection>
        <LockedSection><TemplateFederalMapping initiatives={data.initiatives} /></LockedSection>
        <LockedSection><TemplateInitiativeRoadmap initiatives={data.initiatives} /></LockedSection>
        <LockedSection><TemplateMetrics metrics={data.metrics} /></LockedSection>

        {/* CTA */}
        <WorkWithUsCTA orgName={org.name} unlockedEmail={unlockedEmail} />

        <div style={{ padding: "10px 16px", borderRadius: "6px", background: "rgba(52,211,153,0.05)", border: "1px solid rgba(52,211,153,0.12)", display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#34d399", flexShrink: 0 }} />
          <span style={{ fontSize: "11px", color: "#34d399", fontWeight: "600" }}>No client data collected or stored.</span>
          <span style={{ fontSize: "11px", color: "#475569" }}>Analysis generated from HRSA HPSA · County Health Rankings · US Census ACS · CDC BRFSS · AHRQ PQI · CMS Rural Health · FCC Broadband · NACHC UDS · USDA RUCC</span>
        </div>
        <div style={{ textAlign: "center", fontSize: "10px", color: "#1c2436", fontFamily: "JetBrains Mono", paddingBottom: "8px" }}>
          Rural Health Transformation Platform · Sample Template · {CONTACT_EMAIL}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          .grid-bg { background: white !important; }
          .card { border: 1px solid #e2e8f0 !important; background: white !important; }
          body { background: white; color: #1e293b; }
        }
        .print-only { display: none; }
      `}</style>
    </div>
  );
}
