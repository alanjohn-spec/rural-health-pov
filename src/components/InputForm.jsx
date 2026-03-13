import { useState, useEffect, useRef, useMemo } from "react";
import { Upload, FileText, X, ChevronRight, Zap, Info, CheckCircle, Sparkles, Loader } from "lucide-react";
import FlowtogenBrand from "./FlowtogenBrand";
import { extractDocumentText, enrichOrgData } from "../utils/claudeApi";
import OrgTypePanel from "./OrgTypePanel";
import { findOrgMatch } from "../data/knownOrgs";
import fqhcData from "../data/fqhcData.json";

const US_STATES = [
  ["AL","Alabama"],["AK","Alaska"],["AZ","Arizona"],["AR","Arkansas"],["CA","California"],
  ["CO","Colorado"],["CT","Connecticut"],["DC","Washington DC"],["DE","Delaware"],["FL","Florida"],
  ["GA","Georgia"],["HI","Hawaii"],["ID","Idaho"],["IL","Illinois"],["IN","Indiana"],
  ["IA","Iowa"],["KS","Kansas"],["KY","Kentucky"],["LA","Louisiana"],["ME","Maine"],
  ["MD","Maryland"],["MA","Massachusetts"],["MI","Michigan"],["MN","Minnesota"],["MS","Mississippi"],
  ["MO","Missouri"],["MT","Montana"],["NE","Nebraska"],["NV","Nevada"],["NH","New Hampshire"],
  ["NJ","New Jersey"],["NM","New Mexico"],["NY","New York"],["NC","North Carolina"],["ND","North Dakota"],
  ["OH","Ohio"],["OK","Oklahoma"],["OR","Oregon"],["PA","Pennsylvania"],["RI","Rhode Island"],
  ["SC","South Carolina"],["SD","South Dakota"],["TN","Tennessee"],["TX","Texas"],["UT","Utah"],
  ["VT","Vermont"],["VA","Virginia"],["WA","Washington"],["WV","West Virginia"],["WI","Wisconsin"],["WY","Wyoming"],
  ["AS","American Samoa"],["GU","Guam"],["PR","Puerto Rico"],["VI","US Virgin Islands"]
];

const REQUIRED = ["name", "type", "state", "counties", "population"];

const FQHC_DEFAULTS = {
  challenges: "Workforce shortages and high staff turnover, behavioral health demand exceeding capacity, Medicaid/Medicare reimbursement sustainability (P.L. 119-21 cuts), 340B program compliance burden, health IT modernization gaps, transportation barriers for rural patients",
  priorities: "RHTP subrecipient positioning via state primary care association, behavioral health integration, telehealth expansion, workforce recruitment and retention, value-based care transition, federal grant alignment (HRSA, SAMHSA, CDC)"
};

function ConfidenceBadge({ level }) {
  if (!level) return null;
  const isGreen = level === "green";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: "3px",
      padding: "1px 6px", borderRadius: "3px", fontSize: "9px",
      fontFamily: "JetBrains Mono", letterSpacing: "0.05em",
      background: isGreen ? "rgba(52,211,153,0.12)" : "rgba(251,191,36,0.12)",
      color: isGreen ? "#34d399" : "#fbbf24",
      border: `1px solid ${isGreen ? "rgba(52,211,153,0.25)" : "rgba(251,191,36,0.25)"}`,
      marginLeft: "6px", verticalAlign: "middle", flexShrink: 0
    }}>
      {isGreen ? "● VERIFIED" : "◐ ESTIMATED"}
    </span>
  );
}

export default function InputForm({ onAnalyze, isLoading }) {
  const [org, setOrg] = useState({});
  const [docs, setDocs] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [touched, setTouched] = useState({});
  const [matchedOrg, setMatchedOrg] = useState(null);
  const [confidence, setConfidence] = useState({});
  const [autoFilled, setAutoFilled] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [enriching, setEnriching] = useState(false);
  const [enrichSources, setEnrichSources] = useState([]);
  const [selectedState, setSelectedState] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const nameDebounce = useRef(null);
  const prevName = useRef("");
  const suggestionsRef = useRef(null);

  // Filter FQHC list by selected state
  const fqhcPool = useMemo(() =>
    selectedState ? fqhcData.filter(o => o.state === selectedState) : fqhcData
  , [selectedState]);

  // Autocomplete suggestions — show all state orgs on state select, filter as user types
  useEffect(() => {
    const name = org.name?.trim() || "";
    const lower = name.toLowerCase();
    if (name.length < 2) {
      // No typing yet — show all orgs in selected state (up to 12)
      if (selectedState && fqhcPool.length > 0) {
        setSuggestions(fqhcPool.slice(0, 12));
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
      return;
    }
    const matches = fqhcPool.filter(o => o.name.toLowerCase().includes(lower)).slice(0, 10);
    setSuggestions(matches);
    setShowSuggestions(matches.length > 0);
  }, [org.name, fqhcPool, selectedState]);

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e) => { if (suggestionsRef.current && !suggestionsRef.current.contains(e.target)) setShowSuggestions(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Select org from FQHC dropdown
  const selectFqhc = (fqhc) => {
    const type = org.type || "FQHC";
    const isFqhc = type === "FQHC";
    const filled = {
      ...org,
      name: fqhc.name,
      state: fqhc.state,
      type,
      facilities: String(fqhc.facilities || ""),
      counties: fqhc.counties || "",
      population: fqhc.population || "",
      // Pre-fill challenges/priorities from FQHC defaults — no API call needed
      challenges: isFqhc ? FQHC_DEFAULTS.challenges : org.challenges || "",
      priorities: isFqhc ? FQHC_DEFAULTS.priorities : org.priorities || "",
    };
    setOrg(filled);
    setSelectedState(fqhc.state);
    setShowSuggestions(false);
    setAutoFilled(true);
    setShowBanner(false);
    setConfidence({
      counties: "green",
      population: "yellow",
      ...(isFqhc ? { challenges: "green", priorities: "green" } : {})
    });
    // For FQHC: only enrich serviceAreas (org-specific). Challenges/priorities already set.
    // For other types: enrich all three fields.
    runAiEnrichment(fqhc.name, fqhc.state, type, filled.counties, filled, {});
  };

  const update = (k, v) => {
    setOrg(prev => ({ ...prev, [k]: v }));
    setTouched(prev => ({ ...prev, [k]: true }));
    if (k !== "name" && confidence[k]) {
      setConfidence(prev => ({ ...prev, [k]: null }));
    }
  };

  // Debounced org name matching
  useEffect(() => {
    const name = org.name?.trim() || "";
    clearTimeout(nameDebounce.current);

    if (name.length < 3) {
      setMatchedOrg(null);
      setShowBanner(false);
      return;
    }

    if (name === prevName.current) return;
    prevName.current = name;

    nameDebounce.current = setTimeout(() => {
      const result = findOrgMatch(name);
      if (result) {
        setMatchedOrg(result);
        setShowBanner(true);
        setAutoFilled(false);
      } else {
        setMatchedOrg(null);
        setShowBanner(false);
      }
    }, 450);

    return () => clearTimeout(nameDebounce.current);
  }, [org.name]);

  // Apply static auto-fill from known orgs database (75%+ confidence only)
  const applyStaticFill = () => {
    if (!matchedOrg) return;
    const { org: matched, confidence: conf, sources } = matchedOrg;

    // NEVER fill type — always let user choose
    const filled = {
      name: matched.name || org.name,
      type: org.type || "",
      state: matched.state || "",
      counties: matched.counties || "",
      population: matched.population || "",
      facilities: matched.facilities || "",
      serviceAreas: matched.serviceAreas || "",
      challenges: matched.challenges || "",
      priorities: matched.priorities || "",
    };

    setOrg(filled);
    setConfidence(conf || {});
    setAutoFilled(true);
    setShowBanner(false);
    setEnrichSources(sources || []);

    // After static fill, run AI enrichment for dynamic fields
    runAiEnrichment(org.name, matched.state, org.type, matched.counties, filled, conf);
  };

  // AI enrichment — fills service areas; skips challenges/priorities for FQHCs (use defaults)
  const runAiEnrichment = async (name, state, type, counties, currentFill, currentConf) => {
    setEnriching(true);
    const isFqhc = type === "FQHC";
    try {
      const result = await enrichOrgData(name, state, type, counties);
      if (!result) return;

      const updates = {};
      const confUpdates = {};

      if (result.serviceAreas && result.confidence?.serviceAreas) {
        updates.serviceAreas = result.serviceAreas;
        confUpdates.serviceAreas = result.confidence.serviceAreas;
      }
      // Skip challenges/priorities for FQHC — defaults already pre-filled, no verification needed
      if (!isFqhc) {
        if (result.challenges && result.confidence?.challenges) {
          updates.challenges = result.challenges;
          confUpdates.challenges = result.confidence.challenges;
        }
        if (result.priorities && result.confidence?.priorities) {
          updates.priorities = result.priorities;
          confUpdates.priorities = result.confidence.priorities;
        }
      }

      if (Object.keys(updates).length > 0) {
        setOrg(prev => ({ ...prev, ...updates }));
        setConfidence(prev => ({ ...prev, ...confUpdates }));
        if (result.sources?.length) {
          setEnrichSources(prev => [...new Set([...prev, ...result.sources])]);
        }
      }
    } catch (err) {
      // Silent fail — static data is already shown
      console.warn("AI enrichment failed:", err.message);
    } finally {
      setEnriching(false);
    }
  };

  const handleOrgTypeApply = ({ challenges, priorities }) => {
    if (challenges) {
      setOrg(prev => ({ ...prev, challenges }));
      setConfidence(prev => ({ ...prev, challenges: "green" }));
    }
    if (priorities) {
      setOrg(prev => ({ ...prev, priorities }));
      setConfidence(prev => ({ ...prev, priorities: "green" }));
    }
  };

  const handleFiles = async (files) => {
    const processed = await Promise.all([...files].map(extractDocumentText));
    setDocs(prev => [...prev, ...processed]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer?.files) handleFiles(e.dataTransfer.files);
  };

  const missingRequired = REQUIRED.filter(k => !org[k]?.trim());
  const canSubmit = missingRequired.length === 0;

  const handleSubmit = () => {
    const allTouched = REQUIRED.reduce((acc, k) => ({ ...acc, [k]: true }), {});
    setTouched(allTouched);
    if (!canSubmit) return;
    onAnalyze({ org, docs });
  };

  const fieldStyle = (k) => ({
    background: "#0d1424",
    border: `1px solid ${
      touched[k] && !org[k]?.trim()
        ? "rgba(244,63,94,0.6)"
        : confidence[k] === "green"
        ? "rgba(52,211,153,0.35)"
        : confidence[k] === "yellow"
        ? "rgba(251,191,36,0.35)"
        : "rgba(45,212,191,0.18)"
    }`,
    color: "#e2e8f0",
    borderRadius: "6px",
    padding: "9px 12px",
    fontSize: "13px",
    width: "100%",
    outline: "none",
    transition: "border-color 0.2s",
    boxSizing: "border-box"
  });

  const Label = ({ k, children, required }) => (
    <div style={{ marginBottom: "6px", display: "flex", alignItems: "center", flexWrap: "wrap", gap: "2px" }}>
      <span className="section-label">{children}</span>
      {required && <span style={{ color: "#f43f5e", fontSize: "12px", marginLeft: "3px" }}>*</span>}
      {confidence[k] && <ConfidenceBadge level={confidence[k]} />}
      {enriching && ["serviceAreas", "challenges", "priorities"].includes(k) && !confidence[k] && (
        <span style={{ marginLeft: "6px", display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "9px", color: "#2dd4bf", fontFamily: "JetBrains Mono" }}>
          <Loader size={8} style={{ animation: "spin 1s linear infinite" }} /> SEARCHING...
        </span>
      )}
    </div>
  );

  const FieldError = ({ k, msg }) =>
    touched[k] && !org[k]?.trim()
      ? <div style={{ color: "#f43f5e", fontSize: "10px", marginTop: "4px" }}>{msg}</div>
      : null;

  const orgName = org.name?.trim() || "";

  return (
    <div className="grid-bg" style={{ minHeight: "100vh", padding: "40px 40px 80px" }}>
      <div style={{ maxWidth: "1400px", margin: "0 auto", display: "grid", gridTemplateColumns: "340px 1fr", gap: "48px", alignItems: "start" }}>

        {/* LEFT PANEL — sticky brand + intro */}
        <div style={{ position: "sticky", top: "32px" }}>
          <div style={{ marginBottom: "28px" }}>
            <FlowtogenBrand size="lg" showTagline={true} />
          </div>
          <div className="section-label" style={{ marginBottom: "14px" }}>RURAL HEALTH TRANSFORMATION PLATFORM</div>
          <h1 className="display-heading" style={{ fontSize: "30px", fontWeight: "700", color: "white", margin: "0 0 14px", lineHeight: "1.2", minHeight: "40px" }}>
            {orgName
              ? <>{orgName}<span style={{ color: "#2dd4bf" }}>.</span></>
              : <span style={{ color: "#1c2436" }}>Your Organization.</span>
            }
          </h1>
          <p style={{ color: "#475569", fontSize: "13px", lineHeight: "1.7", margin: "0 0 28px" }}>
            Generate a county-specific Rural Health Transformation opportunity assessment backed by verified public health datasets and AI analysis.
          </p>

          {/* What you get */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {[
              { icon: "→", label: "County-specific health indicators", sub: "HRSA, Census, CDC BRFSS" },
              { icon: "→", label: "Gap analysis with severity scores", sub: "Verified or clearly labeled Inferred" },
              { icon: "→", label: "Transformation initiatives", sub: "Aligned to federal funding" },
              { icon: "→", label: "Federal program mapping", sub: "Programs you qualify for now" },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", gap: "10px", padding: "10px 12px", borderRadius: "6px", background: "rgba(45,212,191,0.03)", border: "1px solid rgba(45,212,191,0.08)" }}>
                <span style={{ color: "#2dd4bf", fontSize: "12px", flexShrink: 0, marginTop: "1px" }}>{item.icon}</span>
                <div>
                  <div style={{ color: "#94a3b8", fontSize: "12px", fontWeight: "500" }}>{item.label}</div>
                  <div style={{ color: "#334155", fontSize: "10px", marginTop: "2px" }}>{item.sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT PANEL — form */}
        <div>

        {/* Legend */}
        <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "20px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span style={{ color: "#f43f5e", fontSize: "12px" }}>*</span>
            <span style={{ color: "#475569", fontSize: "11px" }}>Required</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#34d399", display: "inline-block" }} />
            <span style={{ color: "#475569", fontSize: "11px" }}>Verified from public data</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#fbbf24", display: "inline-block" }} />
            <span style={{ color: "#475569", fontSize: "11px" }}>AI estimated</span>
          </div>
        </div>

        {/* Recognition banner */}
        {showBanner && matchedOrg && (
          <div style={{
            padding: "14px 16px", borderRadius: "8px", marginBottom: "16px",
            background: "rgba(45,212,191,0.06)", border: "1px solid rgba(45,212,191,0.28)",
            display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px",
            animation: "fadeIn 0.3s ease"
          }}>
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
              <Sparkles size={14} style={{ color: "#2dd4bf", marginTop: "2px", flexShrink: 0 }} />
              <div>
                <div style={{ color: "#2dd4bf", fontSize: "10px", fontFamily: "JetBrains Mono", letterSpacing: "0.08em", marginBottom: "3px" }}>
                  ORGANIZATION RECOGNIZED
                </div>
                <div style={{ color: "#94a3b8", fontSize: "12px", lineHeight: "1.4" }}>
                  Found <strong style={{ color: "white" }}>{matchedOrg.org.name}</strong> — {matchedOrg.org.state}.
                  {" "}Fields with 75%+ confidence will auto-fill. AI will enrich remaining fields.
                </div>
              </div>
            </div>
            <button onClick={applyStaticFill} style={{
              padding: "7px 16px", borderRadius: "6px", border: "none", cursor: "pointer", whiteSpace: "nowrap",
              background: "linear-gradient(135deg, #2dd4bf, #14b8a6)", color: "#050810",
              fontSize: "12px", fontWeight: "600", flexShrink: 0
            }}>
              Auto-Fill
            </button>
          </div>
        )}

        {/* Filled confirmation + AI enriching indicator */}
        {autoFilled && (
          <div style={{
            padding: "10px 14px", borderRadius: "6px", marginBottom: "16px",
            background: "rgba(52,211,153,0.06)", border: "1px solid rgba(52,211,153,0.2)",
            display: "flex", alignItems: "center", gap: "8px"
          }}>
            {enriching
              ? <Loader size={12} style={{ color: "#2dd4bf", animation: "spin 1s linear infinite", flexShrink: 0 }} />
              : <CheckCircle size={12} style={{ color: "#34d399", flexShrink: 0 }} />
            }
            <span style={{ color: enriching ? "#2dd4bf" : "#34d399", fontSize: "10px", fontFamily: "JetBrains Mono", letterSpacing: "0.05em" }}>
              {enriching ? "AI ENRICHING FIELDS..." : "AUTO-FILLED"}
            </span>
            <span style={{ color: "#475569", fontSize: "11px" }}>
              {enriching
                ? "Searching public sources for service areas, challenges and priorities..."
                : `Data from: ${enrichSources.slice(0, 2).join(", ")}. Review and edit any field before generating.`
              }
            </span>
          </div>
        )}

        {/* Org Context */}
        <div className="card" style={{ padding: "20px", marginBottom: "16px" }}>
          <div className="section-label" style={{ marginBottom: "18px" }}>01 — ORGANIZATION CONTEXT</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>

            {/* State filter — narrows the org name suggestions */}
            <div style={{ gridColumn: "span 2" }}>
              <div style={{ marginBottom: "6px" }}><span className="section-label">Filter by State</span><span style={{ color: "#475569", fontSize: "10px", marginLeft: "8px" }}>optional — narrows org search</span></div>
              <select
                value={selectedState}
                onChange={e => { setSelectedState(e.target.value); if (e.target.value) update("state", e.target.value); }}
                style={fieldStyle("_state_filter")}
              >
                <option value="">All states — or select to filter</option>
                {US_STATES.map(([abbr, name]) => <option key={abbr} value={abbr}>{name} ({abbr})</option>)}
              </select>
            </div>

            <div style={{ gridColumn: "span 2", position: "relative" }} ref={suggestionsRef}>
              <Label k="name" required>Organization Name</Label>
              <input
                value={org.name || ""}
                onChange={e => update("name", e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                placeholder={selectedState ? `Type to search ${fqhcPool.length} orgs in ${selectedState}...` : "Start typing to search 1,639 FQHCs nationwide..."}
                style={fieldStyle("name")}
                autoComplete="off"
              />
              <FieldError k="name" msg="Organization name is required" />
              {showSuggestions && suggestions.length > 0 && (
                <div style={{
                  position: "absolute", top: "100%", left: 0, right: 0, zIndex: 50,
                  background: "#0d1424", border: "1px solid rgba(45,212,191,0.25)",
                  borderRadius: "6px", overflow: "hidden", boxShadow: "0 8px 24px rgba(0,0,0,0.5)", marginTop: "2px"
                }}>
                  {suggestions.map((s, i) => (
                    <div key={i} onMouseDown={() => selectFqhc(s)} style={{
                      padding: "9px 12px", cursor: "pointer", borderBottom: i < suggestions.length - 1 ? "1px solid rgba(45,212,191,0.06)" : "none",
                      display: "flex", justifyContent: "space-between", alignItems: "center",
                      transition: "background 0.1s"
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(45,212,191,0.07)"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <div>
                        <div style={{ color: "white", fontSize: "12px", fontWeight: "500" }}>{s.name}</div>
                        <div style={{ color: "#475569", fontSize: "10px", marginTop: "1px" }}>{s.city}, {s.state} · {s.facilities} site{s.facilities !== 1 ? "s" : ""}</div>
                      </div>
                      <span style={{ fontSize: "9px", color: "#2dd4bf", fontFamily: "JetBrains Mono", flexShrink: 0, marginLeft: "8px" }}>FQHC</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Type — always blank, user must choose */}
            <div>
              <Label k="type" required>Organization Type</Label>
              <select value={org.type || ""} onChange={e => update("type", e.target.value)} style={fieldStyle("type")}>
                <option value="" disabled>Select type...</option>
                <option value="FQHC">FQHC</option>
                <option value="Rural Hospital">Rural Hospital</option>
                <option value="Rural Clinic">Rural Clinic</option>
                <option value="Health Network">Health Network</option>
                <option value="CAH">Critical Access Hospital</option>
              </select>
              <FieldError k="type" msg="Organization type is required" />
            </div>

            {org.type && (
              <div style={{ gridColumn: "span 2" }}>
                <OrgTypePanel
                  orgType={org.type}
                  onApply={handleOrgTypeApply}
                />
              </div>
            )}

            <div>
              <Label k="state" required>Primary State</Label>
              <input value={org.state || ""} onChange={e => update("state", e.target.value)} placeholder="e.g. Colorado" style={fieldStyle("state")} />
              <FieldError k="state" msg="State is required" />
            </div>

            <div style={{ gridColumn: "span 2" }}>
              <Label k="counties" required>Counties Served</Label>
              <input value={org.counties || ""} onChange={e => update("counties", e.target.value)} placeholder="e.g. Garfield County, Mesa County" style={fieldStyle("counties")} />
              <FieldError k="counties" msg="Counties served is required" />
            </div>

            <div>
              <Label k="population" required>Population Served</Label>
              <input value={org.population || ""} onChange={e => update("population", e.target.value)} placeholder="e.g. 45,000" style={fieldStyle("population")} />
              <FieldError k="population" msg="Population is required" />
            </div>

            <div>
              <Label k="facilities">Number of Facilities</Label>
              <input value={org.facilities || ""} onChange={e => update("facilities", e.target.value)} placeholder="e.g. 5" style={fieldStyle("facilities")} />
            </div>

            <div style={{ gridColumn: "span 2" }}>
              <Label k="serviceAreas">Service Areas</Label>
              <input
                value={org.serviceAreas || ""}
                onChange={e => update("serviceAreas", e.target.value)}
                placeholder={enriching ? "AI searching..." : "e.g. Primary Care, Behavioral Health, Dental, WIC"}
                style={fieldStyle("serviceAreas")}
              />
            </div>

            <div style={{ gridColumn: "span 2" }}>
              <Label k="challenges">Known Challenges</Label>
              <textarea
                value={org.challenges || ""}
                onChange={e => update("challenges", e.target.value)}
                rows={2}
                placeholder={enriching ? "AI searching..." : "e.g. Workforce shortages, behavioral health demand..."}
                style={{ ...fieldStyle("challenges"), resize: "none" }}
              />
            </div>

            <div style={{ gridColumn: "span 2" }}>
              <Label k="priorities">Strategic Priorities</Label>
              <textarea
                value={org.priorities || ""}
                onChange={e => update("priorities", e.target.value)}
                rows={2}
                placeholder={enriching ? "AI searching..." : "e.g. Federal funding alignment, digital modernization..."}
                style={{ ...fieldStyle("priorities"), resize: "none" }}
              />
            </div>

          </div>
        </div>

        {/* Documents */}
        <div className="card" style={{ padding: "20px", marginBottom: "16px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
            <div className="section-label">02 — DOCUMENT INGESTION</div>
            <span style={{ fontSize: "9px", color: "#334155", fontFamily: "JetBrains Mono", letterSpacing: "0.1em" }}>OPTIONAL</span>
          </div>
          <div
            onDrop={handleDrop}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onClick={() => document.getElementById("file-input").click()}
            style={{
              border: `2px dashed ${dragging ? "rgba(45,212,191,0.5)" : "rgba(45,212,191,0.12)"}`,
              borderRadius: "8px", padding: "22px", textAlign: "center", cursor: "pointer",
              background: dragging ? "rgba(45,212,191,0.04)" : "transparent", transition: "all 0.2s"
            }}
          >
            <input id="file-input" type="file" multiple style={{ display: "none" }} onChange={e => handleFiles(e.target.files)} accept=".pdf,.docx,.txt,.pptx,.xlsx,.md" />
            <Upload size={16} style={{ color: "#2dd4bf", margin: "0 auto 8px", display: "block" }} />
            <p style={{ color: "#475569", fontSize: "12px", margin: "0 0 3px" }}>Drop files or click to upload</p>
            <p style={{ color: "#334155", fontSize: "11px", margin: 0 }}>Strategic plans · CHNAs · Grant proposals · PDF · Word · Excel</p>
          </div>
          {docs.length > 0 && (
            <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
              {docs.map((d, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "8px", padding: "7px 12px", borderRadius: "6px", background: "rgba(45,212,191,0.04)", border: "1px solid rgba(45,212,191,0.12)" }}>
                  <FileText size={11} style={{ color: "#2dd4bf", flexShrink: 0 }} />
                  <span style={{ fontSize: "12px", color: "#cbd5e1", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.name}</span>
                  <span style={{
                    fontSize: "9px", fontFamily: "JetBrains Mono", padding: "1px 5px", borderRadius: "3px", flexShrink: 0,
                    background: d.type === "pdf" ? "rgba(45,212,191,0.1)" : d.content ? "rgba(52,211,153,0.1)" : "rgba(100,116,139,0.1)",
                    color: d.type === "pdf" ? "#2dd4bf" : d.content ? "#34d399" : "#64748b",
                    border: `1px solid ${d.type === "pdf" ? "rgba(45,212,191,0.2)" : d.content ? "rgba(52,211,153,0.2)" : "rgba(100,116,139,0.2)"}`
                  }}>
                    {d.type === "pdf" ? "PDF ✓" : d.content ? "TEXT ✓" : "LIMITED"}
                  </span>
                  <button onClick={() => setDocs(prev => prev.filter((_, j) => j !== i))} style={{ background: "none", border: "none", cursor: "pointer", color: "#334155", padding: 0 }}>
                    <X size={11} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          disabled={isLoading || enriching}
          style={{
            width: "100%", padding: "14px", borderRadius: "8px", border: "none",
            background: isLoading || enriching ? "rgba(45,212,191,0.1)" : canSubmit ? "linear-gradient(135deg, #2dd4bf, #14b8a6)" : "rgba(45,212,191,0.1)",
            color: canSubmit && !isLoading && !enriching ? "#050810" : "#334155",
            fontWeight: "600", fontSize: "14px", fontFamily: "'DM Sans', sans-serif",
            cursor: isLoading || enriching ? "not-allowed" : "pointer",
            display: "flex", alignItems: "center", justifyContent: "center", gap: "8px",
            transition: "all 0.2s"
          }}
        >
          {isLoading
            ? <><div style={{ width: "14px", height: "14px", border: "2px solid #334155", borderTopColor: "#2dd4bf", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />Analyzing...</>
            : enriching
            ? <><Loader size={14} style={{ animation: "spin 1s linear infinite" }} />Enriching org data...</>
            : <><Zap size={15} />Generate Transformation Dashboard<ChevronRight size={15} /></>
          }
        </button>

        {!canSubmit && Object.keys(touched).length > 0 && (
          <p style={{ textAlign: "center", color: "#f43f5e", fontSize: "11px", marginTop: "8px" }}>
            Please complete all required fields marked with *
          </p>
        )}

      </div>
      </div>
    </div>
  );
}
