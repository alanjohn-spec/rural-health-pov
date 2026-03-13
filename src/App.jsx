import { useState } from "react";
import InputForm from "./components/InputForm";
import SummaryReport from "./components/SummaryReport";
import DetailedReport from "./components/DetailedReport";
import { analyzeOrg } from "./utils/claudeApi";

export default function App() {
  const [view, setView] = useState("form"); // form | loading | summary | detail
  const [org, setOrg] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState({ pct: 0, label: "Starting analysis..." });

  const handleAnalyze = async ({ org: orgData, docs }) => {
    setOrg(orgData);
    setError(null);
    setIsLoading(true);
    setProgress({ pct: 0, label: "Starting analysis..." });
    setView("loading");

    try {
      const result = await analyzeOrg(orgData, docs, (p) => setProgress(p));
      setProgress({ pct: 100, label: "Complete!" });
      setAnalysisData(result);
      setView("summary");
    } catch (err) {
      setError(err.message);
      setView("form");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setView("form");
    setAnalysisData(null);
    setError(null);
    setOrg(null);
  };

  // ── LOADING ──
  if (view === "loading") {
    return (
      <div className="grid-bg" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="fade-in" style={{ textAlign: "center", width: "100%", maxWidth: "360px", padding: "0 24px" }}>
          <div style={{ position: "relative", width: "56px", height: "56px", margin: "0 auto 24px" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid rgba(45,212,191,0.15)" }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid transparent", borderTopColor: "#2dd4bf", animation: "spin 0.8s linear infinite" }} />
          </div>
          <div className="section-label" style={{ marginBottom: "12px" }}>ANALYSIS IN PROGRESS</div>
          <h2 className="display-heading" style={{ fontSize: "22px", color: "white", margin: "0 0 20px" }}>{org?.name}</h2>

          {/* Progress bar */}
          <div style={{ background: "rgba(45,212,191,0.08)", borderRadius: "999px", height: "6px", marginBottom: "10px", overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: "999px", background: "#2dd4bf",
              width: `${progress.pct}%`,
              transition: "width 0.6s ease"
            }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
            <span style={{ fontSize: "11px", color: "#475569", fontFamily: "JetBrains Mono" }}>{progress.label}</span>
            <span style={{ fontSize: "11px", color: "#2dd4bf", fontFamily: "JetBrains Mono" }}>{progress.pct}%</span>
          </div>

          <p style={{ color: "#334155", fontSize: "11px", fontFamily: "JetBrains Mono" }}>
            {progress.pct < 36 ? "↳ Phase 1 — Haiku: county health data retrieval" : progress.pct < 66 ? "↳ Phase 2 — Sonnet: RHTP strategy & opportunity score" : "↳ Phase 3 — Haiku: initiatives & implementation roadmap"}
          </p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── SUMMARY ──
  if (view === "summary") {
    return (
      <SummaryReport
        org={org}
        data={analysisData}
        onReset={handleReset}
        onViewDetail={() => setView("detail")}
      />
    );
  }

  // ── DETAIL ──
  if (view === "detail") {
    return (
      <DetailedReport
        org={org}
        data={analysisData}
        onReset={handleReset}
        onBackToSummary={() => setView("summary")}
      />
    );
  }

  // ── FORM ──
  return (
    <>
      {error && (
        <div style={{
          position: "fixed", top: "16px", left: "50%", transform: "translateX(-50%)",
          zIndex: 100, padding: "12px 20px", borderRadius: "8px", maxWidth: "440px",
          background: "rgba(244,63,94,0.15)", border: "1px solid rgba(244,63,94,0.4)",
          color: "#fb7185", fontSize: "13px"
        }}>
          <strong>Error:</strong> {error}
          {error.includes("API key not configured") && (
            <div style={{ fontSize: "11px", marginTop: "4px", color: "#f43f5e" }}>
              Add ANTHROPIC_API_KEY to your Vercel environment variables.
            </div>
          )}
        </div>
      )}
      <InputForm onAnalyze={handleAnalyze} isLoading={isLoading} />
    </>
  );
}
