import { useState, useEffect } from "react";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer } from "recharts";
import { Clock, ArrowRight } from "lucide-react";

const CATEGORY_COLORS = {
  "Behavioral Health Access": "#f43f5e",
  "Workforce Development": "#fbbf24",
  "Telehealth Expansion": "#2dd4bf",
  "Chronic Disease Prevention": "#34d399",
  "Health IT Modernization": "#a78bfa",
  "Innovative Care Models": "#fb923c",
};

export function InitiativesSection({ initiatives }) {
  const order = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  const sorted = [...(initiatives || [])].sort((a, b) => (order[a.priority] || 1) - (order[b.priority] || 1));

  return (
    <div className="card fade-in" style={{ padding: "20px", animationDelay: "0.2s" }}>
      <div style={{ marginBottom: "20px" }}>
        <div className="section-label" style={{ marginBottom: "4px" }}>SECTION 03 + 05</div>
        <h2 className="display-heading" style={{ fontSize: "18px", fontWeight: "600", color: "white", margin: "0 0 4px" }}>Transformation Initiative Map</h2>
        <p style={{ color: "#475569", fontSize: "11px", margin: 0 }}>Federal funding-aligned initiatives ranked by impact priority</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {sorted.map((init, i) => {
          const color = CATEGORY_COLORS[init.category] || "#2dd4bf";
          const pColor = init.priority === "HIGH" ? "#f43f5e" : init.priority === "MEDIUM" ? "#fbbf24" : "#34d399";
          return (
            <div key={init.id || i} className="initiative-card" style={{ padding: "16px", borderRadius: "6px", background: "rgba(5,8,16,0.6)", border: "1px solid rgba(45,212,191,0.1)", transition: "all 0.2s ease" }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", marginBottom: "12px" }}>
                <div style={{ width: "32px", height: "32px", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: "13px", fontWeight: "700", fontFamily: "JetBrains Mono", background: `${color}15`, color, border: `1px solid ${color}30` }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ color: "white", fontSize: "14px", fontWeight: "600", marginBottom: "4px" }}>{init.name}</div>
                  <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
                    <span style={{ padding: "2px 8px", borderRadius: "4px", fontSize: "10px", background: `${color}15`, color, border: `1px solid ${color}25` }}>{init.category}</span>
                    <span style={{ padding: "2px 8px", borderRadius: "4px", fontSize: "10px", background: `${pColor}15`, color: pColor }}>{init.priority} PRIORITY</span>
                    {init.timeline && (
                      <span style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "10px", color: "#475569" }}>
                        <Clock size={9} />{init.timeline}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "12px" }}>
                {[["PROBLEM", init.problem], ["APPROACH", init.approach], ["EXPECTED OUTCOME", init.outcome]].map(([label, text]) => (
                  <div key={label}>
                    <div style={{ fontSize: "9px", fontFamily: "JetBrains Mono", letterSpacing: "0.1em", color: "#475569", marginBottom: "4px" }}>{label}</div>
                    <p style={{ fontSize: "12px", color: "#94a3b8", margin: 0, lineHeight: "1.5" }}>{text}</p>
                  </div>
                ))}
              </div>

              {init.federal_alignment?.length > 0 && (
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "9px", fontFamily: "JetBrains Mono", color: "#475569", letterSpacing: "0.1em" }}>FEDERAL ALIGNMENT:</span>
                  {init.federal_alignment.map((p, j) => (
                    <span key={j} style={{ padding: "2px 8px", borderRadius: "4px", fontSize: "10px", background: "rgba(45,212,191,0.05)", border: "1px solid rgba(45,212,191,0.15)", color: "#5eead4" }}>{p}</span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MetricsSection({ metrics }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { setTimeout(() => setAnimated(true), 600); }, []);

  const domainColors = { Access: "#2dd4bf", Behavioral: "#f43f5e", Prevention: "#34d399", Technology: "#a78bfa", Workforce: "#fbbf24", Quality: "#fb923c" };

  return (
    <div className="card fade-in" style={{ padding: "20px", animationDelay: "0.3s" }}>
      <div style={{ marginBottom: "20px" }}>
        <div className="section-label" style={{ marginBottom: "4px" }}>SECTION 04</div>
        <h2 className="display-heading" style={{ fontSize: "18px", fontWeight: "600", color: "white", margin: "0 0 4px" }}>Impact Metrics Framework</h2>
        <p style={{ color: "#475569", fontSize: "11px", margin: 0 }}>Baseline to target improvement across transformation domains</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {(metrics || []).map((m, i) => {
          const color = domainColors[m.domain] || "#2dd4bf";
          const improvement = m.inverse
            ? ((m.baseline - m.target) / m.baseline * 100).toFixed(0)
            : ((m.target - m.baseline) / m.baseline * 100).toFixed(0);

          return (
            <div key={i} style={{ padding: "16px", borderRadius: "6px", background: "rgba(5,8,16,0.6)", border: "1px solid rgba(45,212,191,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: color, flexShrink: 0 }} />
                  <span style={{ color: "white", fontSize: "13px" }}>{m.name}</span>
                  <span style={{ padding: "2px 6px", borderRadius: "4px", fontSize: "10px", background: `${color}15`, color, border: `1px solid ${color}25` }}>{m.domain}</span>
                </div>
                <div style={{ fontSize: "11px", fontFamily: "JetBrains Mono", color: m.inverse ? "#34d399" : color }}>
                  {m.inverse ? "↓" : "↑"} {Math.abs(improvement)}% target
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "8px" }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "#475569", marginBottom: "4px" }}>
                    <span>Baseline</span><span style={{ fontFamily: "JetBrains Mono" }}>{m.baseline}{m.unit}</span>
                  </div>
                  <div style={{ height: "4px", borderRadius: "2px", background: "rgba(255,255,255,0.05)" }}>
                    <div style={{ height: "100%", borderRadius: "2px", width: animated ? `${m.inverse ? 100 : (m.baseline / m.target * 100)}%` : "0%", background: "rgba(100,116,139,0.5)", transition: `width 0.8s ease ${i * 0.05}s` }} />
                  </div>
                </div>
                <ArrowRight size={11} style={{ color: "#334155", flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "10px", color: "#475569", marginBottom: "4px" }}>
                    <span>Target</span><span style={{ fontFamily: "JetBrains Mono", color }}>{m.target}{m.unit}</span>
                  </div>
                  <div style={{ height: "4px", borderRadius: "2px", background: "rgba(255,255,255,0.05)" }}>
                    <div style={{ height: "100%", borderRadius: "2px", width: animated ? "100%" : "0%", background: `linear-gradient(90deg, ${color}60, ${color})`, transition: `width 0.8s ease ${i * 0.05 + 0.3}s` }} />
                  </div>
                </div>
              </div>

              <div style={{ fontSize: "10px", color: "#334155" }}>
                Measure: {m.method} &nbsp;·&nbsp; Source: {m.source}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function OpportunityScoreSection({ score }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { setTimeout(() => setAnimated(true), 500); }, []);

  const radarData = (score?.components || []).map(c => ({
    subject: c.name.split(" ").slice(0, 2).join(" "),
    value: c.score,
    fullMark: 100
  }));

  const scoreColor = score?.total >= 70 ? "#f43f5e" : score?.total >= 50 ? "#fbbf24" : "#34d399";

  return (
    <div className="card fade-in" style={{ padding: "20px", animationDelay: "0.4s" }}>
      <div style={{ marginBottom: "20px" }}>
        <div className="section-label" style={{ marginBottom: "4px" }}>SECTION 06</div>
        <h2 className="display-heading" style={{ fontSize: "18px", fontWeight: "600", color: "white", margin: 0 }}>Opportunity Score Breakdown</h2>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
        <div>
          <div className="section-label" style={{ marginBottom: "12px" }}>DOMAIN RADAR</div>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(45,212,191,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: "#64748b", fontSize: 10 }} />
              <Radar dataKey="value" stroke={scoreColor} fill={scoreColor} fillOpacity={0.15} strokeWidth={1.5} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div>
          <div className="section-label" style={{ marginBottom: "12px" }}>SCORE COMPONENTS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "16px" }}>
            {(score?.components || []).map((c, i) => {
              const color = c.score >= 70 ? "#f43f5e" : c.score >= 50 ? "#fbbf24" : "#34d399";
              return (
                <div key={i}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", marginBottom: "4px" }}>
                    <span style={{ color: "#94a3b8" }}>{c.name}</span>
                    <span style={{ fontFamily: "JetBrains Mono", color }}>{c.score}</span>
                  </div>
                  <div style={{ height: "4px", borderRadius: "2px", background: "rgba(255,255,255,0.05)" }}>
                    <div style={{ height: "100%", borderRadius: "2px", width: animated ? `${c.score}%` : "0%", background: `linear-gradient(90deg, ${color}60, ${color})`, transition: `width 1s ease ${i * 0.15}s` }} />
                  </div>
                  {c.description && <p style={{ fontSize: "10px", color: "#475569", margin: "2px 0 0" }}>{c.description}</p>}
                </div>
              );
            })}
          </div>

          <div style={{ padding: "12px", borderRadius: "6px", background: "rgba(45,212,191,0.05)", border: "1px solid rgba(45,212,191,0.15)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
              <div style={{ width: "24px", height: "24px", borderRadius: "4px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "11px", fontWeight: "700", fontFamily: "JetBrains Mono", background: `${scoreColor}20`, color: scoreColor }}>{score?.total}</div>
              <span style={{ fontSize: "11px", fontWeight: "600", color: scoreColor }}>{score?.interpretation}</span>
            </div>
            <p style={{ fontSize: "12px", color: "#94a3b8", margin: 0, lineHeight: "1.5" }}>{score?.summary}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
