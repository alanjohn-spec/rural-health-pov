import { useState, useEffect } from "react";
import { ArrowLeft, Download } from "lucide-react";

export default function DashboardHeader({ org, score, onReset }) {
  const [animated, setAnimated] = useState(false);
  useEffect(() => { setTimeout(() => setAnimated(true), 300); }, []);

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score.total / 100) * circumference;
  const scoreColor = score.total >= 70 ? "#f43f5e" : score.total >= 50 ? "#fbbf24" : "#34d399";

  return (
    <div style={{ borderBottom: "1px solid rgba(45,212,191,0.1)", background: "rgba(10,15,30,0.97)", backdropFilter: "blur(10px)" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "16px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "24px" }}>

          {/* Left */}
          <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
            <button onClick={onReset} style={{ display: "flex", alignItems: "center", gap: "6px", background: "none", border: "none", cursor: "pointer", color: "#64748b", fontSize: "12px" }}>
              <ArrowLeft size={13} /> New Analysis
            </button>
            <div style={{ width: "1px", height: "32px", background: "rgba(45,212,191,0.15)" }} />
            <div>
              <div className="section-label" style={{ marginBottom: "2px" }}>TRANSFORMATION OPPORTUNITY ASSESSMENT</div>
              <h1 className="display-heading" style={{ fontSize: "20px", fontWeight: "700", color: "white", margin: "0 0 2px" }}>{org.name}</h1>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "11px", color: "#64748b" }}>{org.type}</span>
                <span style={{ color: "#334155" }}>·</span>
                <span style={{ fontSize: "11px", color: "#64748b" }}>{org.state}</span>
                <span style={{ color: "#334155" }}>·</span>
                <span style={{ fontSize: "11px", color: "#64748b" }}>{org.counties}</span>
              </div>
            </div>
          </div>

          {/* Right */}
          <div style={{ display: "flex", alignItems: "center", gap: "32px" }}>
            <div style={{ textAlign: "right" }}>
              <div className="section-label" style={{ marginBottom: "4px" }}>POPULATION SERVED</div>
              <div style={{ fontSize: "24px", fontWeight: "700", color: "white", fontFamily: "JetBrains Mono" }}>{org.population}</div>
              <div style={{ fontSize: "11px", color: "#475569" }}>{org.facilities} facilities</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div className="section-label" style={{ marginBottom: "8px" }}>OPPORTUNITY SCORE</div>
              <div style={{ width: "72px", height: "72px", position: "relative" }}>
                <svg viewBox="0 0 100 100" style={{ width: "100%", height: "100%" }}>
                  <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(45,212,191,0.1)" strokeWidth="8" />
                  <circle cx="50" cy="50" r={radius} fill="none" stroke={scoreColor} strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={animated ? offset : circumference}
                    style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%", transition: "stroke-dashoffset 1.5s ease", filter: `drop-shadow(0 0 6px ${scoreColor}60)` }}
                  />
                  <text x="50" y="46" textAnchor="middle" fill="white" fontSize="18" fontWeight="bold" fontFamily="JetBrains Mono">{score.total}</text>
                  <text x="50" y="60" textAnchor="middle" fill="#64748b" fontSize="8">/100</text>
                </svg>
              </div>
              <div className="section-label" style={{ marginTop: "4px", color: scoreColor, fontSize: "9px" }}>{score.interpretation}</div>
            </div>

            <button onClick={() => window.print()} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "6px 12px", borderRadius: "6px", border: "1px solid rgba(45,212,191,0.2)", background: "none", cursor: "pointer", color: "#94a3b8", fontSize: "12px" }}>
              <Download size={12} /> Export
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
