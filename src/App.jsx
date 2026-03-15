import { useState } from "react";
import InputForm from "./components/InputForm";
import SummaryReport from "./components/SummaryReport";
import DetailedReport from "./components/DetailedReport";
import AdminPage from "./components/AdminPage";
import { analyzeOrg, analyzeOrgDetail } from "./utils/claudeApi";

const BASE = import.meta.env.VITE_API_BASE || "";
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

function trackEvent(action, orgData) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return;
  // Write directly from browser — bypasses Vercel network issues
  fetch(`${SUPABASE_URL}/rest/v1/events`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
      "Prefer": "return=minimal",
    },
    body: JSON.stringify({
      action,
      org_name: orgData?.name || "",
      state: orgData?.state || "",
      org_type: orgData?.type || "",
      ip: "browser",
    }),
  }).catch(() => {});
}

export default function App() {
  const [view, setView] = useState(window.location.hash === "#admin" ? "admin" : "form");
  // form | loading | summary | detailLoading | detail | admin
  const [org, setOrg] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState({ pct: 0, label: "Starting analysis..." });
  const [detailProgress, setDetailProgress] = useState({ pct: 0, label: "Generating full report..." });

  const handleAnalyze = async ({ org: orgData, docs }) => {
    setOrg(orgData);
    setError(null);
    setIsLoading(true);
    setProgress({ pct: 0, label: "Starting analysis..." });
    setView("loading");
    trackEvent("report_generated", orgData); // track at start — captures all attempts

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

  const handleViewDetail = async () => {
    // If Phase 3 already ran, go straight to detail
    if (analysisData?.initiatives?.length > 0) {
      setView("detail");
      return;
    }
    setError(null);
    setDetailProgress({ pct: 0, label: "Generating full report..." });
    setView("detailLoading");
    try {
      const detail = await analyzeOrgDetail(org, analysisData, (p) => setDetailProgress(p));
      setAnalysisData(prev => ({ ...prev, ...detail }));
      trackEvent("report_detail_viewed", org);
      setView("detail");
    } catch (err) {
      setError(err.message);
      setView("summary");
    }
  };

  const handleReset = () => {
    setView("form");
    setAnalysisData(null);
    setError(null);
    setOrg(null);
  };

  // ── ADMIN ──
  if (view === "admin") {
    return <AdminPage onExit={() => { window.location.hash = ""; setView("form"); }} />;
  }

  // ── SUMMARY LOADING ──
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

          <div style={{ background: "rgba(45,212,191,0.08)", borderRadius: "999px", height: "6px", marginBottom: "10px", overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: "999px", background: "#2dd4bf", width: `${progress.pct}%`, transition: "width 0.6s ease" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
            <span style={{ fontSize: "11px", color: "#475569", fontFamily: "JetBrains Mono" }}>{progress.label}</span>
            <span style={{ fontSize: "11px", color: "#2dd4bf", fontFamily: "JetBrains Mono" }}>{progress.pct}%</span>
          </div>
          <p style={{ color: "#334155", fontSize: "11px", fontFamily: "JetBrains Mono" }}>
            {progress.pct < 36 ? "↳ Phase 1 — Haiku: county health data retrieval" : "↳ Phase 2 — Sonnet: RHTP strategy & opportunity score"}
          </p>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // ── DETAIL LOADING ──
  if (view === "detailLoading") {
    return (
      <div className="grid-bg" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div className="fade-in" style={{ textAlign: "center", width: "100%", maxWidth: "360px", padding: "0 24px" }}>
          <div style={{ position: "relative", width: "56px", height: "56px", margin: "0 auto 24px" }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid rgba(45,212,191,0.15)" }} />
            <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "2px solid transparent", borderTopColor: "#2dd4bf", animation: "spin 0.8s linear infinite" }} />
          </div>
          <div className="section-label" style={{ marginBottom: "12px" }}>BUILDING FULL REPORT</div>
          <h2 className="display-heading" style={{ fontSize: "22px", color: "white", margin: "0 0 20px" }}>{org?.name}</h2>

          <div style={{ background: "rgba(45,212,191,0.08)", borderRadius: "999px", height: "6px", marginBottom: "10px", overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: "999px", background: "#2dd4bf", width: `${detailProgress.pct}%`, transition: "width 0.6s ease" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "20px" }}>
            <span style={{ fontSize: "11px", color: "#475569", fontFamily: "JetBrains Mono" }}>{detailProgress.label}</span>
            <span style={{ fontSize: "11px", color: "#2dd4bf", fontFamily: "JetBrains Mono" }}>{detailProgress.pct}%</span>
          </div>
          <p style={{ color: "#334155", fontSize: "11px", fontFamily: "JetBrains Mono" }}>
            ↳ Phase 3 — Haiku: initiatives & implementation roadmap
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
        onViewDetail={handleViewDetail}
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
