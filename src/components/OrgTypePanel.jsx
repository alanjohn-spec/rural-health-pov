import { useState, useEffect } from "react";
import { RefreshCw, CheckCircle, ChevronDown, ChevronUp, Plus } from "lucide-react";
import { getProfile } from "../data/orgTypeProfiles";

export default function OrgTypePanel({ orgType, onApply }) {
  const profile = getProfile(orgType);
  const [open, setOpen] = useState(false);
  const [extraChallenges, setExtraChallenges] = useState("");
  const [extraPriorities, setExtraPlaceholder] = useState("");
  const [applied, setApplied] = useState(false);

  useEffect(() => {
    setExtraChallenges("");
    setExtraPlaceholder("");
    setApplied(false);
    setOpen(false);
  }, [orgType]);

  if (!profile) return null;

  // Top 3 of each
  const top3challenges = profile.challengeSets.slice(0, 3);
  const top3priorities = profile.prioritySets.slice(0, 3);

  const buildText = (items, field, extra) =>
    items.map(i => i[field]).join(", ") + (extra?.trim() ? `, ${extra.trim()}` : "");

  const handleApply = () => {
    onApply({
      challenges: buildText(top3challenges, "challenges", extraChallenges),
      priorities: buildText(top3priorities, "priorities", extraPriorities),
    });
    setApplied(true);
    setTimeout(() => setApplied(false), 2000);
  };

  const inputStyle = {
    width: "100%", padding: "6px 10px", borderRadius: "5px",
    background: "#0d1424", border: "1px solid rgba(45,212,191,0.12)",
    color: "#94a3b8", fontSize: "11px", outline: "none",
    boxSizing: "border-box", resize: "none", fontFamily: "'DM Sans', sans-serif"
  };

  return (
    <div style={{
      borderRadius: "6px", border: `1px solid ${profile.color}20`,
      background: `${profile.color}05`, overflow: "hidden"
    }}>
      {/* Compact header row */}
      <div
        onClick={() => setOpen(v => !v)}
        style={{
          padding: "8px 12px", cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: profile.color, flexShrink: 0 }} />
          <span style={{ fontSize: "10px", fontFamily: "JetBrains Mono", color: profile.color, letterSpacing: "0.07em" }}>
            {profile.shortLabel} PROFILE
          </span>
          <span style={{ fontSize: "10px", color: "#334155" }}>
            — top 3 challenges & priorities pre-loaded
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <button
            onClick={e => { e.stopPropagation(); handleApply(); }}
            style={{
              display: "flex", alignItems: "center", gap: "4px",
              padding: "4px 10px", borderRadius: "4px", border: "none",
              background: applied ? "rgba(52,211,153,0.15)" : `${profile.color}20`,
              color: applied ? "#34d399" : profile.color,
              fontSize: "10px", fontWeight: "600", cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif", transition: "all 0.2s"
            }}
          >
            {applied
              ? <><CheckCircle size={10} /> Applied</>
              : <><RefreshCw size={10} /> Apply</>
            }
          </button>
          {open ? <ChevronUp size={11} style={{ color: "#475569" }} /> : <ChevronDown size={11} style={{ color: "#475569" }} />}
        </div>
      </div>

      {/* Expanded: preview + add more */}
      {open && (
        <div style={{ padding: "0 12px 12px", borderTop: `1px solid ${profile.color}10` }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", paddingTop: "10px" }}>

            {/* Challenges */}
            <div>
              <div style={{ fontSize: "9px", fontFamily: "JetBrains Mono", color: "#f43f5e", letterSpacing: "0.08em", marginBottom: "6px" }}>
                CHALLENGES (TOP 3)
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "8px" }}>
                {top3challenges.map((c, i) => (
                  <div key={i} style={{ display: "flex", gap: "6px", fontSize: "11px", color: "#64748b" }}>
                    <span style={{ color: "#f43f5e", flexShrink: 0, fontSize: "9px", marginTop: "2px" }}>✓</span>
                    <span>{c.label} <span style={{ color: "#1c2436", fontSize: "9px" }}>({c.source})</span></span>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "4px" }}>
                <Plus size={9} style={{ color: "#334155" }} />
                <span style={{ fontSize: "9px", color: "#334155", fontFamily: "JetBrains Mono" }}>ADD MORE</span>
              </div>
              <textarea
                rows={2}
                value={extraChallenges}
                onChange={e => setExtraChallenges(e.target.value)}
                placeholder="Type additional challenges..."
                style={inputStyle}
              />
            </div>

            {/* Priorities */}
            <div>
              <div style={{ fontSize: "9px", fontFamily: "JetBrains Mono", color: "#2dd4bf", letterSpacing: "0.08em", marginBottom: "6px" }}>
                PRIORITIES (TOP 3)
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "4px", marginBottom: "8px" }}>
                {top3priorities.map((p, i) => (
                  <div key={i} style={{ display: "flex", gap: "6px", fontSize: "11px", color: "#64748b" }}>
                    <span style={{ color: "#2dd4bf", flexShrink: 0, fontSize: "9px", marginTop: "2px" }}>✓</span>
                    <span>{p.label} <span style={{ color: "#1c2436", fontSize: "9px" }}>({p.source})</span></span>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "4px" }}>
                <Plus size={9} style={{ color: "#334155" }} />
                <span style={{ fontSize: "9px", color: "#334155", fontFamily: "JetBrains Mono" }}>ADD MORE</span>
              </div>
              <textarea
                rows={2}
                value={extraPriorities}
                onChange={e => setExtraPlaceholder(e.target.value)}
                placeholder="Type additional priorities..."
                style={inputStyle}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
