import { useState, useEffect } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";

export function LandscapeSection({ landscape, org }) {
  const indicators = landscape?.healthIndicators || [];

  return (
    <div className="card fade-in" style={{ padding: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
        <div>
          <div className="section-label" style={{ marginBottom: "4px" }}>SECTION 01</div>
          <h2 className="display-heading" style={{ fontSize: "18px", fontWeight: "600", color: "white", margin: 0 }}>Rural Health Landscape</h2>
        </div>
        <span style={{ padding: "4px 10px", borderRadius: "4px", fontSize: "11px", background: "rgba(45,212,191,0.1)", color: "#2dd4bf", border: "1px solid rgba(45,212,191,0.2)" }}>
          {org.counties}
        </span>
      </div>

      {landscape?.summary && (
        <p style={{ color: "#94a3b8", fontSize: "13px", lineHeight: "1.6", marginBottom: "16px", paddingBottom: "16px", borderBottom: "1px solid rgba(45,212,191,0.08)" }}>
          {landscape.summary}
        </p>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px", marginBottom: "16px" }}>
        {indicators.map((ind, i) => {
          const worse = ind.direction === "worse";
          return (
            <div key={i} style={{ padding: "12px", borderRadius: "6px", background: "rgba(5,8,16,0.6)", border: `1px solid ${worse ? "rgba(244,63,94,0.2)" : "rgba(52,211,153,0.2)"}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                <span style={{ fontSize: "11px", color: "#64748b", lineHeight: "1.3" }}>{ind.metric}</span>
                {worse ? <TrendingDown size={10} style={{ color: "#fb7185", flexShrink: 0 }} /> : <TrendingUp size={10} style={{ color: "#34d399", flexShrink: 0 }} />}
              </div>
              <div style={{ fontSize: "20px", fontWeight: "700", fontFamily: "JetBrains Mono", color: worse ? "#fb7185" : "#34d399", marginBottom: "2px" }}>
                {ind.value}<span style={{ fontSize: "11px", color: "#475569", marginLeft: "2px" }}>{ind.unit}</span>
              </div>
              <div style={{ fontSize: "10px", color: "#475569" }}>State: {ind.state_avg}{ind.unit}</div>
              <div style={{ fontSize: "10px", color: "#334155", marginTop: "4px" }}>↳ {ind.source}</div>
            </div>
          );
        })}
      </div>

      {landscape?.keyFindings?.length > 0 && (
        <div>
          <div className="section-label" style={{ marginBottom: "8px" }}>KEY FINDINGS</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {landscape.keyFindings.map((f, i) => (
              <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "12px", color: "#94a3b8" }}>
                <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#2dd4bf", marginTop: "6px", flexShrink: 0 }} />
                {f}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function GapAnalysisSection({ gaps }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { setTimeout(() => setAnimated(true), 400); }, []);

  const getColor = (s) => s >= 75 ? "#f43f5e" : s >= 50 ? "#fbbf24" : "#34d399";
  const getLabel = (s) => s >= 75 ? "CRITICAL" : s >= 50 ? "MODERATE" : "EMERGING";

  return (
    <div className="card fade-in" style={{ padding: "20px", animationDelay: "0.1s" }}>
      <div style={{ marginBottom: "16px" }}>
        <div className="section-label" style={{ marginBottom: "4px" }}>SECTION 02</div>
        <h2 className="display-heading" style={{ fontSize: "18px", fontWeight: "600", color: "white", margin: "0 0 4px" }}>Rural Health Gap Analysis</h2>
        <p style={{ color: "#475569", fontSize: "11px", margin: 0 }}>Gap severity indexed 0–100 against state and national benchmarks</p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {gaps.map((gap, i) => {
          const color = getColor(gap.severity);
          return (
            <div key={i} style={{ padding: "16px", borderRadius: "6px", background: "rgba(5,8,16,0.6)", border: "1px solid rgba(45,212,191,0.08)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: color, boxShadow: `0 0 6px ${color}60` }} />
                  <span style={{ color: "white", fontSize: "14px", fontWeight: "500" }}>{gap.domain}</span>
                  <span style={{ padding: "2px 6px", borderRadius: "4px", fontSize: "10px", fontFamily: "JetBrains Mono", background: `${color}15`, color, border: `1px solid ${color}30` }}>{getLabel(gap.severity)}</span>
                  {gap.dataStatus && (
                    <span style={{ padding: "2px 6px", borderRadius: "4px", fontSize: "10px", background: gap.dataStatus === "VERIFIED" ? "rgba(52,211,153,0.1)" : "rgba(251,191,36,0.1)", color: gap.dataStatus === "VERIFIED" ? "#34d399" : "#fbbf24" }}>
                      {gap.dataStatus === "VERIFIED" ? "✓ " : "⚠ "}{gap.dataStatus}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: "20px", fontWeight: "700", fontFamily: "JetBrains Mono", color }}>{gap.severity}</span>
              </div>

              <div style={{ height: "4px", borderRadius: "2px", background: "rgba(255,255,255,0.05)", marginBottom: "12px" }}>
                <div style={{ height: "100%", borderRadius: "2px", width: animated ? `${gap.severity}%` : "0%", background: `linear-gradient(90deg, ${color}60, ${color})`, transition: `width 1s ease ${i * 0.1}s` }} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
                {[["CURRENT STATE", gap.currentState], ["EVIDENCE", gap.evidence], ["COMMUNITY IMPACT", gap.impact]].map(([label, text]) => (
                  <div key={label}>
                    <div style={{ fontSize: "9px", fontFamily: "JetBrains Mono", letterSpacing: "0.1em", color: "#475569", marginBottom: "4px" }}>{label}</div>
                    <p style={{ fontSize: "12px", color: "#94a3b8", margin: 0, lineHeight: "1.5" }}>{text}</p>
                  </div>
                ))}
              </div>
              {gap.source && <div style={{ marginTop: "8px", fontSize: "10px", color: "#334155" }}>↳ {gap.source}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
