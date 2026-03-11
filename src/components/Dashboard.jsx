// Dashboard.jsx
import DashboardHeader from "./DashboardHeader";
import { LandscapeSection, GapAnalysisSection } from "./LandscapeGap";
import { InitiativesSection, MetricsSection, OpportunityScoreSection } from "./Sections";
import { DEMO_LANDSCAPE, DEMO_GAPS, DEMO_INITIATIVES, DEMO_METRICS, OPPORTUNITY_SCORE } from "../data/demoData";

export default function Dashboard({ org, analysisData, isDemo, onReset }) {
  const landscape = analysisData?.landscape || DEMO_LANDSCAPE;
  const gaps = analysisData?.gaps || DEMO_GAPS;
  const initiatives = analysisData?.initiatives || DEMO_INITIATIVES;
  const metrics = analysisData?.metrics || DEMO_METRICS;
  const score = analysisData?.opportunityScore || OPPORTUNITY_SCORE;

  return (
    <div className="grid-bg" style={{ minHeight: "100vh" }}>
      <div style={{ position: "sticky", top: 0, zIndex: 50 }}>
        <DashboardHeader org={org} score={score} onReset={onReset} />
      </div>

      {isDemo && (
        <div style={{ padding: "8px 24px", textAlign: "center", fontSize: "11px", background: "rgba(251,191,36,0.08)", borderBottom: "1px solid rgba(251,191,36,0.15)", color: "#fbbf24" }}>
          ⚡ DEMO MODE — Sample analysis using verified public data · Add your Claude API key on the input screen for a live AI analysis of your organization
        </div>
      )}

      <div style={{ padding: "8px 24px", textAlign: "center", fontSize: "10px", background: "rgba(5,8,16,0.8)", borderBottom: "1px solid rgba(45,212,191,0.08)", color: "#334155", fontFamily: "JetBrains Mono", letterSpacing: "0.05em" }}>
        DATA: HRSA HPSA 2023 · County Health Rankings 2023 · US Census ACS 2022 · CDC BRFSS · AHRQ 2022 · FCC Broadband 2023
      </div>

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>

        {/* Score cards row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
          {score.components.map((c, i) => {
            const color = c.score >= 70 ? "#f43f5e" : c.score >= 50 ? "#fbbf24" : "#34d399";
            return (
              <div key={i} className="card fade-in" style={{ padding: "16px", animationDelay: `${i * 0.05}s` }}>
                <div className="section-label" style={{ marginBottom: "8px" }}>{c.name}</div>
                <div style={{ fontSize: "28px", fontWeight: "700", fontFamily: "JetBrains Mono", color, marginBottom: "6px" }}>{c.score}</div>
                <div style={{ height: "3px", borderRadius: "2px", background: "rgba(255,255,255,0.05)", marginBottom: "8px" }}>
                  <div style={{ height: "100%", borderRadius: "2px", width: `${c.score}%`, background: color, transition: "width 1.2s ease" }} />
                </div>
                <p style={{ fontSize: "10px", color: "#475569", margin: 0, lineHeight: "1.4" }}>{c.description}</p>
              </div>
            );
          })}
        </div>

        <LandscapeSection landscape={landscape} org={org} />
        <GapAnalysisSection gaps={gaps} />
        <InitiativesSection initiatives={initiatives} />
        <MetricsSection metrics={metrics} />
        <OpportunityScoreSection score={score} />

        <div style={{ textAlign: "center", padding: "24px 0", fontSize: "10px", color: "#334155", fontFamily: "JetBrains Mono" }}>
          Rural Health Transformation Platform · Proof of Value · Powered by Claude AI + Public Health Datasets<br />
          All statistics sourced from verified public datasets. Claims labeled VERIFIED, INFERRED, or INSUFFICIENT DATA.
        </div>
      </div>
    </div>
  );
}
