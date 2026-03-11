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

  const handleAnalyze = async ({ org: orgData, docs }) => {
    setOrg(orgData);
    setError(null);
    setIsLoading(true);
    setView("loading");

    try {
      const result = await analyzeOrg(orgData, docs);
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
        <div className="fade-in" style={{ textAlign: "center" }}>
          <div style={{ position: "relative", width: "56px", height: "56px", margin: "0 auto 24px" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid rgba(45,212,191,0.15)" }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid transparent", borderTopColor: "#2dd4bf", animation: "spin 0.8s linear infinite" }} />
          </div>
          <div className="section-label" style={{ marginBottom: "12px" }}>ANALYSIS IN PROGRESS</div>
          <h2 className="display-heading" style={{ fontSize: "22px", color: "white", margin: "0 0 8px" }}>{org?.name}</h2>
          <p style={{ color: "#475569", fontSize: "13px", maxWidth: "280px", margin: "0 auto 24px" }}>
            Analyzing rural health gaps, workforce data, and federal funding opportunities...
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxWidth: "300px", margin: "0 auto", textAlign: "left" }}>
            {[
              "Retrieving county health indicators",
              "Analyzing provider shortage data",
              "Mapping federal funding programs",
              "Generating initiative recommendations",
              "Calculating opportunity score",
            ].map((step, i) => (
              <div key={i} className="pulse-dot" style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", color: "#334155", fontFamily: "JetBrains Mono", animationDelay: `${i * 0.3}s` }}>
                <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "#2dd4bf", flexShrink: 0 }} />
                ↳ {step}
              </div>
            ))}
          </div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } } @keyframes fadeIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }`}</style>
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
