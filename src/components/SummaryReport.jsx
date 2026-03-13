import { useState, useEffect } from "react";
import FlowtogenBrand from "./FlowtogenBrand";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from "recharts";
import { ArrowLeft, ChevronRight, TrendingDown, TrendingUp, ExternalLink } from "lucide-react";

// ── HEADER ────────────────────────────────────────────────────────────────────
function Header({ org, score, onReset, onViewDetail }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { setTimeout(() => setAnimated(true), 300); }, []);

  const radius = 45;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (score.total / 100) * circ;
  const scoreColor = score.total >= 70 ? "#f43f5e" : score.total >= 50 ? "#fbbf24" : "#34d399";

  return (
    <div style={{ borderBottom: "1px solid rgba(45,212,191,0.1)", background: "rgba(10,15,30,0.97)", backdropFilter: "blur(10px)", position: "sticky", top: 0, zIndex: 50 }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "14px 32px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <FlowtogenBrand size="sm" showTagline={false} />
            <div style={{ width: "1px", height: "32px", background: "rgba(45,212,191,0.15)" }} />
            <button onClick={onReset} style={{ display: "flex", alignItems: "center", gap: "6px", background: "none", border: "none", cursor: "pointer", color: "#475569", fontSize: "12px" }}>
              <ArrowLeft size={13} /> New Analysis
            </button>
            <div style={{ width: "1px", height: "32px", background: "rgba(45,212,191,0.15)" }} />
            <div>
              <div className="section-label" style={{ marginBottom: "2px" }}>TRANSFORMATION OPPORTUNITY ASSESSMENT</div>
              <h1 className="display-heading" style={{ fontSize: "18px", fontWeight: "700", color: "white", margin: "0 0 2px" }}>{org.name}</h1>
              <div style={{ display: "flex", gap: "10px" }}>
                {[org.type, org.state, org.counties].filter(Boolean).map((v, i) => (
                  <span key={i} style={{ fontSize: "11px", color: "#475569" }}>{v}</span>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div className="section-label" style={{ marginBottom: "6px" }}>OPPORTUNITY SCORE</div>
              <div style={{ width: "64px", height: "64px" }}>
                <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
                  <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(45,212,191,0.1)" strokeWidth="9" />
                  <circle cx="50" cy="50" r={radius} fill="none" stroke={scoreColor} strokeWidth="9" strokeLinecap="round"
                    strokeDasharray={circ} strokeDashoffset={animated ? offset : circ}
                    style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%", transition: "stroke-dashoffset 1.5s ease", filter: `drop-shadow(0 0 6px ${scoreColor}50)` }}
                  />
                  <text x="50" y="46" textAnchor="middle" fill="white" fontSize="19" fontWeight="bold" fontFamily="JetBrains Mono">{score.total}</text>
                  <text x="50" y="60" textAnchor="middle" fill="#475569" fontSize="8">/100</text>
                </svg>
              </div>
              <div className="section-label" style={{ marginTop: "3px", color: scoreColor, fontSize: "8px" }}>{score.interpretation}</div>
            </div>

            <button onClick={onViewDetail} style={{
              display: "flex", alignItems: "center", gap: "6px", padding: "9px 18px", borderRadius: "6px", border: "none",
              background: "linear-gradient(135deg, #2dd4bf, #14b8a6)", color: "#050810",
              fontSize: "12px", fontWeight: "700", cursor: "pointer", fontFamily: "'DM Sans', sans-serif"
            }}>
              View Full Report <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── OPPORTUNITY SCORE ─────────────────────────────────────────────────────────
function ScoreSection({ score }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { setTimeout(() => setAnimated(true), 400); }, []);

  const radarData = (score.components || []).map(c => ({
    subject: c.name.split(" ").slice(0, 2).join(" "), value: c.score, fullMark: 100
  }));
  const scoreColor = score.total >= 70 ? "#f43f5e" : score.total >= 50 ? "#fbbf24" : "#34d399";

  return (
    <div className="card fade-in" style={{ padding: "20px" }}>
      <div style={{ marginBottom: "16px" }}>
        <div className="section-label" style={{ marginBottom: "4px" }}>OPPORTUNITY SCORE BREAKDOWN</div>
        <p style={{ color: "#475569", fontSize: "12px", margin: 0 }}>{score.summary}</p>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", alignItems: "center" }}>
        <ResponsiveContainer width="100%" height={200}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="rgba(45,212,191,0.1)" />
            <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748b", fontSize: 10 }} />
            <Radar dataKey="value" stroke={scoreColor} fill={scoreColor} fillOpacity={0.15} strokeWidth={1.5} />
          </RadarChart>
        </ResponsiveContainer>
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {(score.components || []).map((c, i) => {
            const color = c.score >= 70 ? "#f43f5e" : c.score >= 50 ? "#fbbf24" : "#34d399";
            return (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                  <span style={{ color: "#94a3b8" }}>{c.name}</span>
                  <span style={{ fontFamily: "JetBrains Mono", color }}>{c.score}</span>
                </div>
                <div style={{ height: "3px", borderRadius: "2px", background: "rgba(255,255,255,0.05)" }}>
                  <div style={{ height: "100%", borderRadius: "2px", width: animated ? `${c.score}%` : "0%", background: `linear-gradient(90deg, ${color}50, ${color})`, transition: `width 1s ease ${i * 0.12}s` }} />
                </div>
                <p style={{ fontSize: "10px", color: "#334155", margin: "2px 0 0" }}>{c.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── TOP 3 GAPS ────────────────────────────────────────────────────────────────
function GapsSection({ gaps }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { setTimeout(() => setAnimated(true), 500); }, []);

  const top3 = [...(gaps || [])].sort((a, b) => b.severity - a.severity).slice(0, 3);
  const getColor = s => s >= 75 ? "#f43f5e" : s >= 50 ? "#fbbf24" : "#34d399";
  const getLabel = s => s >= 75 ? "CRITICAL" : s >= 50 ? "MODERATE" : "EMERGING";

  return (
    <div className="card fade-in" style={{ padding: "20px", animationDelay: "0.1s" }}>
      <div style={{ marginBottom: "16px" }}>
        <div className="section-label" style={{ marginBottom: "4px" }}>TOP 3 HEALTH GAPS</div>
        <p style={{ color: "#475569", fontSize: "12px", margin: 0 }}>Highest severity gaps identified from county health data</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {top3.map((gap, i) => {
          const color = getColor(gap.severity);
          return (
            <div key={i} style={{ padding: "14px", borderRadius: "6px", background: "rgba(5,8,16,0.6)", border: `1px solid ${color}20` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: color, boxShadow: `0 0 6px ${color}60`, flexShrink: 0 }} />
                  <span style={{ color: "white", fontSize: "13px", fontWeight: "500" }}>{gap.domain}</span>
                  <span style={{ padding: "2px 6px", borderRadius: "3px", fontSize: "9px", fontFamily: "JetBrains Mono", background: `${color}15`, color, border: `1px solid ${color}30` }}>{getLabel(gap.severity)}</span>
                  {gap.dataStatus && (
                    <span style={{ padding: "2px 6px", borderRadius: "3px", fontSize: "9px", background: gap.dataStatus === "VERIFIED" ? "rgba(52,211,153,0.1)" : "rgba(251,191,36,0.1)", color: gap.dataStatus === "VERIFIED" ? "#34d399" : "#fbbf24" }}>
                      {gap.dataStatus === "VERIFIED" ? "✓ VERIFIED" : "⚠ INFERRED"}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: "22px", fontWeight: "700", fontFamily: "JetBrains Mono", color }}>{gap.severity}</span>
              </div>
              <div style={{ height: "3px", borderRadius: "2px", background: "rgba(255,255,255,0.05)", marginBottom: "10px" }}>
                <div style={{ height: "100%", borderRadius: "2px", width: animated ? `${gap.severity}%` : "0%", background: `linear-gradient(90deg, ${color}50, ${color})`, transition: `width 1s ease ${i * 0.15}s` }} />
              </div>
              <p style={{ fontSize: "12px", color: "#94a3b8", margin: "0 0 4px", lineHeight: "1.5" }}>{gap.currentState}</p>
              <p style={{ fontSize: "11px", color: "#475569", margin: "0", fontStyle: "italic" }}>{gap.impact}</p>
              {gap.source && <div style={{ fontSize: "10px", color: "#1c2436", marginTop: "6px" }}>↳ {gap.source}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── INITIATIVES ───────────────────────────────────────────────────────────────
const CAT_COLORS = {
  "Behavioral Health Access": "#f43f5e",
  "Workforce Development": "#fbbf24",
  "Telehealth Expansion": "#2dd4bf",
  "Chronic Disease Prevention": "#34d399",
  "Health IT Modernization": "#a78bfa",
  "Innovative Care Models": "#fb923c",
};

function InitiativesSection({ initiatives }) {
  const top3 = [...(initiatives || [])].filter(i => i.priority === "HIGH").slice(0, 3);
  const show = top3.length >= 2 ? top3 : (initiatives || []).slice(0, 3);

  return (
    <div className="card fade-in" style={{ padding: "20px", animationDelay: "0.2s" }}>
      <div style={{ marginBottom: "16px" }}>
        <div className="section-label" style={{ marginBottom: "4px" }}>RECOMMENDED INITIATIVES</div>
        <p style={{ color: "#475569", fontSize: "12px", margin: 0 }}>High-priority transformation opportunities aligned with federal programs</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {show.map((init, i) => {
          const color = CAT_COLORS[init.category] || "#2dd4bf";
          return (
            <div key={i} style={{ padding: "14px", borderRadius: "6px", background: "rgba(5,8,16,0.6)", border: "1px solid rgba(45,212,191,0.08)", display: "flex", gap: "14px", alignItems: "flex-start" }}>
              <div style={{ width: "30px", height: "30px", borderRadius: "5px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: "12px", fontWeight: "700", fontFamily: "JetBrains Mono", background: `${color}15`, color, border: `1px solid ${color}30` }}>
                {String(i + 1).padStart(2, "0")}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px", flexWrap: "wrap" }}>
                  <span style={{ color: "white", fontSize: "13px", fontWeight: "600" }}>{init.name}</span>
                  <span style={{ padding: "2px 7px", borderRadius: "3px", fontSize: "10px", background: `${color}12`, color, border: `1px solid ${color}25` }}>{init.category}</span>
                  {init.priority === "HIGH" && <span style={{ padding: "2px 6px", borderRadius: "3px", fontSize: "9px", background: "rgba(244,63,94,0.12)", color: "#f43f5e" }}>HIGH PRIORITY</span>}
                </div>
                <p style={{ fontSize: "12px", color: "#94a3b8", margin: "0 0 8px", lineHeight: "1.4" }}>{init.outcome}</p>
                {init.federal_alignment?.length > 0 && (
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {init.federal_alignment.slice(0, 3).map((p, j) => (
                      <span key={j} style={{ padding: "2px 7px", borderRadius: "3px", fontSize: "10px", background: "rgba(45,212,191,0.05)", border: "1px solid rgba(45,212,191,0.15)", color: "#5eead4" }}>{p}</span>
                    ))}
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

// ── FEDERAL FUNDING TEASER ────────────────────────────────────────────────────
function FederalTeaser({ initiatives, gaps }) {
  // Collect all unique federal programs from initiatives
  const programs = [...new Set((initiatives || []).flatMap(i => i.federal_alignment || []))].slice(0, 8);
  const totalOpportunity = (initiatives || []).length * 2; // rough programs count

  return (
    <div className="card fade-in" style={{ padding: "20px", animationDelay: "0.3s", borderColor: "rgba(251,191,36,0.2)", background: "linear-gradient(135deg, rgba(10,15,30,0.95), rgba(16,20,36,0.95))" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
        <div>
          <div className="section-label" style={{ marginBottom: "4px", color: "#fbbf24" }}>FEDERAL FUNDING ALIGNMENT</div>
          <p style={{ color: "#475569", fontSize: "12px", margin: 0 }}>Programs your gaps directly qualify for</p>
        </div>
        <div style={{ padding: "4px 10px", borderRadius: "4px", background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.3)" }}>
          <span style={{ color: "#fbbf24", fontSize: "11px", fontFamily: "JetBrains Mono" }}>{programs.length} PROGRAMS IDENTIFIED</span>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "8px", marginBottom: "16px" }}>
        {programs.map((p, i) => (
          <div key={i} style={{ padding: "8px 12px", borderRadius: "5px", background: "rgba(251,191,36,0.05)", border: "1px solid rgba(251,191,36,0.15)", display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#fbbf24", flexShrink: 0 }} />
            <span style={{ fontSize: "11px", color: "#94a3b8" }}>{p}</span>
          </div>
        ))}
      </div>

      <div style={{ padding: "12px 16px", borderRadius: "6px", background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.2)", fontSize: "12px", color: "#94a3b8", lineHeight: "1.5" }}>
        <strong style={{ color: "#fbbf24" }}>Full report includes:</strong> Gap-to-program mapping, estimated funding ranges, application readiness scores, and a 36-month implementation roadmap tailored to your organization.
      </div>
    </div>
  );
}

// ── DATA SOURCES FOOTER ──────────────────────────────────────────────────────
const STATIC_SOURCES = [
  { name: "HRSA Health Professional Shortage Area (HPSA) Data", url: "https://data.hrsa.gov/topics/health-workforce/shortage-areas", type: "Federal", desc: "Provider shortage designations by county" },
  { name: "County Health Rankings & Roadmaps", url: "https://www.countyhealthrankings.org", type: "Academic", desc: "County-level health outcomes, University of Wisconsin Population Health Institute" },
  { name: "US Census Bureau — American Community Survey (ACS)", url: "https://www.census.gov/programs-surveys/acs", type: "Federal", desc: "County demographics, poverty, uninsured rates" },
  { name: "CDC Behavioral Risk Factor Surveillance System (BRFSS)", url: "https://www.cdc.gov/brfss", type: "Federal", desc: "State and county behavioral health risk factors" },
  { name: "AHRQ Prevention Quality Indicators (PQI)", url: "https://www.ahrq.gov/prevention/quality-indicators", type: "Federal", desc: "County-level preventable hospitalization rates" },
  { name: "CMS Rural Health Program Data", url: "https://www.cms.gov/Medicare/Rural-Health/RuralHealth", type: "Federal", desc: "Medicare/Medicaid utilization for rural providers" },
  { name: "FCC Fixed Broadband Deployment Data", url: "https://broadbandmap.fcc.gov", type: "Federal", desc: "County-level broadband access and coverage" },
  { name: "NACHC Uniform Data System (UDS)", url: "https://bphc.hrsa.gov/data-reporting/uds-training-and-technical-assistance", type: "Federal", desc: "FQHC patient, staffing, and service delivery data" },
  { name: "USDA Rural-Urban Continuum Codes (RUCC)", url: "https://www.ers.usda.gov/data-products/rural-urban-continuum-codes", type: "Federal", desc: "Rural classification system by county" },
  { name: "HRSA Health Center Program Data", url: "https://data.hrsa.gov/tools/data-reporting/program-data", type: "Federal", desc: "Health center locations, services, and patient data" },
  { name: "CMS Rural Health Transformation Program (RHTP)", url: "https://www.cms.gov/priorities/innovation/innovation-models/rural-health-transformation-program", type: "Federal", desc: "$50B program (P.L. 119-21), $10B/year 2026-2030 — state allocations announced Dec 29, 2025" },
];

const TYPE_COLORS = { Federal: "#2dd4bf", Academic: "#a78bfa", State: "#fbbf24" };

function DataSourcesFooter({ data }) {
  const [expanded, setExpanded] = useState(false);

  // Collect sources actually cited in this analysis
  const citedSources = new Set();
  (data.landscape?.keyFindings || []).forEach(f => {
    STATIC_SOURCES.forEach(s => { if (f.toLowerCase().includes(s.name.toLowerCase().split(" ")[0].toLowerCase())) citedSources.add(s.name); });
  });
  (data.gaps || []).forEach(g => {
    if (g.source) STATIC_SOURCES.forEach(s => { if (s.name.toLowerCase().includes(g.source.toLowerCase().split(" ")[0].toLowerCase())) citedSources.add(s.name); });
  });

  return (
    <div style={{ borderRadius: "8px", border: "1px solid rgba(45,212,191,0.1)", overflow: "hidden", marginBottom: "8px" }}>

      {/* Privacy banner */}
      <div style={{ padding: "10px 16px", background: "rgba(52,211,153,0.06)", borderBottom: "1px solid rgba(52,211,153,0.12)", display: "flex", alignItems: "center", gap: "8px" }}>
        <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#34d399", flexShrink: 0 }} />
        <span style={{ fontSize: "11px", color: "#34d399", fontWeight: "600" }}>No client data collected or stored.</span>
        <span style={{ fontSize: "11px", color: "#475569" }}>This analysis is generated entirely from public federal and academic datasets listed below. Nothing you entered is retained.</span>
      </div>

      {/* Toggle header */}
      <div
        onClick={() => setExpanded(v => !v)}
        style={{ padding: "10px 16px", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(5,8,16,0.4)" }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "10px", fontFamily: "JetBrains Mono", color: "#475569", letterSpacing: "0.08em" }}>DATA SOURCES</span>
          <span style={{ padding: "1px 7px", borderRadius: "10px", fontSize: "10px", background: "rgba(45,212,191,0.08)", color: "#2dd4bf", border: "1px solid rgba(45,212,191,0.15)" }}>{STATIC_SOURCES.length} public datasets</span>
        </div>
        <span style={{ fontSize: "10px", color: "#334155" }}>{expanded ? "▲ collapse" : "▼ view all sources"}</span>
      </div>

      {expanded && (
        <div style={{ padding: "12px 16px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "8px" }}>
          {STATIC_SOURCES.map((s, i) => (
            <div key={i} style={{ padding: "8px 12px", borderRadius: "5px", background: "rgba(5,8,16,0.5)", border: `1px solid ${TYPE_COLORS[s.type] || "#334155"}15` }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "6px", marginBottom: "3px" }}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: "11px", color: "white", fontWeight: "500", textDecoration: "none", lineHeight: "1.3" }}
                  onMouseOver={e => e.target.style.color = "#2dd4bf"} onMouseOut={e => e.target.style.color = "white"}>
                  {s.name}
                </a>
                <span style={{ padding: "1px 6px", borderRadius: "3px", fontSize: "9px", background: `${TYPE_COLORS[s.type] || "#334155"}15`, color: TYPE_COLORS[s.type] || "#334155", flexShrink: 0 }}>{s.type}</span>
              </div>
              <p style={{ fontSize: "10px", color: "#475569", margin: 0, lineHeight: "1.4" }}>{s.desc}</p>
            </div>
          ))}
        </div>
      )}

      {/* Always-visible compact list */}
      {!expanded && (
        <div style={{ padding: "8px 16px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
          {STATIC_SOURCES.map((s, i) => (
            <span key={i} style={{ fontSize: "10px", color: "#334155", display: "flex", alignItems: "center", gap: "3px" }}>
              <span style={{ width: "4px", height: "4px", borderRadius: "50%", background: TYPE_COLORS[s.type] || "#334155", display: "inline-block" }} />
              {s.name.split("—")[0].split("(")[0].trim()}
              {i < STATIC_SOURCES.length - 1 && <span style={{ color: "#1c2436", marginLeft: "6px" }}>·</span>}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ── SUMMARY REPORT (MAIN EXPORT) ─────────────────────────────────────────────
export default function SummaryReport({ org, data, onReset, onViewDetail }) {
  const score = data.opportunityScore || {};
  const gaps = data.gaps || [];
  const initiatives = data.initiatives || [];

  return (
    <div className="grid-bg" style={{ minHeight: "100vh" }}>
      <Header org={org} score={score} onReset={onReset} onViewDetail={onViewDetail} />

      <div style={{ padding: "6px 24px", textAlign: "center", fontSize: "10px", background: "rgba(5,8,16,0.8)", borderBottom: "1px solid rgba(45,212,191,0.06)", color: "#1c2436", fontFamily: "JetBrains Mono", letterSpacing: "0.05em" }}>
        ALL DATA FROM PUBLIC SOURCES ONLY · NO CLIENT DATA COLLECTED OR REFERENCED
      </div>

      <div style={{ maxWidth: "1400px", margin: "0 auto", padding: "24px 32px", display: "flex", flexDirection: "column", gap: "16px" }}>

        {/* Landscape summary — 2-col: text left, findings right */}
        {data.landscape?.summary && (
          <div className="card fade-in" style={{ padding: "20px 24px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", alignItems: "start" }}>
              <div>
                <div className="section-label" style={{ marginBottom: "8px" }}>RURAL HEALTH LANDSCAPE</div>
                <p style={{ color: "#94a3b8", fontSize: "13px", lineHeight: "1.75", margin: 0 }}>{data.landscape.summary}</p>
              </div>
              {data.landscape.keyFindings?.length > 0 && (
                <div>
                  <div className="section-label" style={{ marginBottom: "10px" }}>KEY FINDINGS</div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {data.landscape.keyFindings.map((f, i) => (
                      <div key={i} style={{ display: "flex", gap: "10px", fontSize: "12px", color: "#64748b", lineHeight: "1.5", padding: "8px 10px", borderRadius: "5px", background: "rgba(45,212,191,0.03)", borderLeft: "2px solid rgba(45,212,191,0.2)" }}>
                        <span style={{ color: "#2dd4bf", flexShrink: 0, marginTop: "1px" }}>→</span>{f}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Health indicators */}
        {data.landscape?.healthIndicators?.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
            {data.landscape.healthIndicators.map((ind, i) => {
              const worse = ind.direction === "worse";
              return (
                <div key={i} className="card fade-in" style={{ padding: "12px", borderColor: worse ? "rgba(244,63,94,0.2)" : "rgba(52,211,153,0.2)", animationDelay: `${i * 0.04}s` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                    <span style={{ fontSize: "10px", color: "#475569", lineHeight: "1.3" }}>{ind.metric}</span>
                    {worse ? <TrendingDown size={10} style={{ color: "#fb7185" }} /> : <TrendingUp size={10} style={{ color: "#34d399" }} />}
                  </div>
                  <div style={{ fontSize: "22px", fontWeight: "700", fontFamily: "JetBrains Mono", color: worse ? "#fb7185" : "#34d399", marginBottom: "2px" }}>
                    {ind.value}<span style={{ fontSize: "10px", color: "#334155", marginLeft: "2px" }}>{ind.unit}</span>
                  </div>
                  <div style={{ fontSize: "10px", color: "#334155" }}>State avg: {ind.state_avg}{ind.unit}{ind.national_avg ? ` · US: ${ind.national_avg}${ind.unit}` : ""}</div>
                  {ind.county && <div style={{ fontSize: "10px", color: "#2dd4bf", marginTop: "2px" }}>{ind.county}</div>}
                  <div style={{ fontSize: "9px", color: "#1c2436", marginTop: "3px" }}>↳ {ind.source}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* 2-column dashboard grid: Score+Gaps LEFT | Initiatives+Federal RIGHT */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <ScoreSection score={score} />
            <GapsSection gaps={gaps} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <InitiativesSection initiatives={initiatives} />
            <FederalTeaser initiatives={initiatives} gaps={gaps} />

            {/* CTA — right column bottom */}
            <div style={{ padding: "24px", borderRadius: "8px", background: "rgba(45,212,191,0.04)", border: "1px solid rgba(45,212,191,0.15)", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "12px" }}>
              <div>
                <div className="section-label" style={{ marginBottom: "6px" }}>READY TO GO DEEPER?</div>
                <h3 className="display-heading" style={{ fontSize: "18px", color: "white", margin: "0 0 6px" }}>See the Full Transformation Report</h3>
                <p style={{ color: "#475569", fontSize: "12px", margin: 0, lineHeight: "1.6" }}>
                  Complete gap analysis, initiative roadmap, metrics framework, and federal funding alignment for {org.name}.
                </p>
              </div>
              <button onClick={onViewDetail} style={{
                padding: "10px 24px", borderRadius: "6px", border: "none", cursor: "pointer",
                background: "linear-gradient(135deg, #2dd4bf, #14b8a6)", color: "#050810",
                fontSize: "13px", fontWeight: "700", fontFamily: "'DM Sans', sans-serif",
                display: "inline-flex", alignItems: "center", gap: "6px", alignSelf: "flex-start"
              }}>
                View Full Report <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        <DataSourcesFooter data={data} />
      </div>
    </div>
  );
}
