import { useState, useEffect } from "react";

const BASE = import.meta.env.VITE_API_BASE || "";

function statsBadge(label, value, color = "#2dd4bf") {
  return (
    <div style={{
      background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: "10px", padding: "20px 24px", minWidth: "140px"
    }}>
      <div style={{ fontSize: "11px", color: "#64748b", fontFamily: "JetBrains Mono", marginBottom: "8px" }}>{label}</div>
      <div style={{ fontSize: "28px", fontWeight: 700, color }}>{value}</div>
    </div>
  );
}

export default function AdminPage({ onExit }) {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [events, setEvents] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");

  const login = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE}/api/admin?password=${encodeURIComponent(password)}`);
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Unauthorized"); return; }
      setEvents(data.events || []);
      setAuthed(true);
    } catch {
      setError("Could not reach admin endpoint");
    } finally {
      setLoading(false);
    }
  };

  // Stats
  const totalGenerated = events.filter(e => e.action === "report_generated").length;
  const totalDetail = events.filter(e => e.action === "report_detail_viewed").length;
  const uniqueOrgs = new Set(events.map(e => e.orgName)).size;
  const stateBreakdown = events.reduce((acc, e) => {
    if (e.state) acc[e.state] = (acc[e.state] || 0) + 1;
    return acc;
  }, {});
  const topStates = Object.entries(stateBreakdown).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const filtered = events.filter(e =>
    !filter || e.orgName?.toLowerCase().includes(filter.toLowerCase()) ||
    e.state?.toLowerCase().includes(filter.toLowerCase()) ||
    e.action?.toLowerCase().includes(filter.toLowerCase())
  );

  const exportCSV = () => {
    const rows = [["Timestamp", "Action", "Org Name", "State", "Type", "IP"]];
    events.forEach(e => rows.push([e.timestamp, e.action, e.orgName, e.state, e.orgType, e.ip]));
    const csv = rows.map(r => r.map(c => `"${(c || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `rural-health-engagement-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
  };

  const actionLabel = (action) => ({
    report_generated: "Summary Generated",
    report_detail_viewed: "Full Report Viewed",
  }[action] || action);

  const actionColor = (action) => ({
    report_generated: "#2dd4bf",
    report_detail_viewed: "#818cf8",
  }[action] || "#64748b");

  if (!authed) {
    return (
      <div className="grid-bg" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: "100%", maxWidth: "360px", padding: "0 24px" }}>
          <div style={{ marginBottom: "32px", textAlign: "center" }}>
            <div style={{ fontSize: "11px", color: "#2dd4bf", fontFamily: "JetBrains Mono", letterSpacing: "0.15em", marginBottom: "8px" }}>ADMIN ACCESS</div>
            <h1 style={{ color: "white", fontSize: "22px", fontWeight: 700, margin: 0 }}>Engagement Dashboard</h1>
            <p style={{ color: "#475569", fontSize: "13px", marginTop: "8px" }}>Rural Health POV · flowtogen</p>
          </div>
          <form onSubmit={login}>
            <input
              type="password"
              placeholder="Admin password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoFocus
              style={{
                width: "100%", padding: "12px 14px", borderRadius: "8px", fontSize: "14px",
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                color: "white", outline: "none", boxSizing: "border-box", marginBottom: "12px"
              }}
            />
            {error && <div style={{ color: "#fb7185", fontSize: "12px", marginBottom: "10px" }}>{error}</div>}
            <button type="submit" disabled={loading || !password} style={{
              width: "100%", padding: "12px", borderRadius: "8px", fontFamily: "JetBrains Mono",
              fontSize: "12px", letterSpacing: "0.1em", fontWeight: 600, border: "none", cursor: "pointer",
              background: loading ? "rgba(45,212,191,0.3)" : "#2dd4bf", color: "#0a0a0f"
            }}>
              {loading ? "VERIFYING..." : "ACCESS DASHBOARD"}
            </button>
          </form>
          <div style={{ textAlign: "center", marginTop: "16px" }}>
            <button onClick={onExit} style={{ background: "none", border: "none", color: "#475569", fontSize: "12px", cursor: "pointer" }}>
              ← Back to app
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid-bg" style={{ minHeight: "100vh", padding: "32px 24px" }}>
      <div style={{ maxWidth: "1000px", margin: "0 auto" }}>

        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "32px", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <div style={{ fontSize: "11px", color: "#2dd4bf", fontFamily: "JetBrains Mono", letterSpacing: "0.15em", marginBottom: "6px" }}>ADMIN · FLOWTOGEN</div>
            <h1 style={{ color: "white", fontSize: "24px", fontWeight: 700, margin: 0 }}>Engagement Dashboard</h1>
            <p style={{ color: "#475569", fontSize: "12px", margin: "4px 0 0", fontFamily: "JetBrains Mono" }}>Rural Health POV · {events.length} total events</p>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button onClick={exportCSV} style={{
              padding: "8px 16px", borderRadius: "6px", fontSize: "11px", fontFamily: "JetBrains Mono",
              letterSpacing: "0.1em", border: "1px solid rgba(45,212,191,0.4)", color: "#2dd4bf",
              background: "rgba(45,212,191,0.08)", cursor: "pointer"
            }}>EXPORT CSV</button>
            <button onClick={onExit} style={{
              padding: "8px 16px", borderRadius: "6px", fontSize: "11px", fontFamily: "JetBrains Mono",
              letterSpacing: "0.1em", border: "1px solid rgba(255,255,255,0.1)", color: "#64748b",
              background: "transparent", cursor: "pointer"
            }}>← BACK</button>
          </div>
        </div>

        {/* Stats Row */}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "28px" }}>
          {statsBadge("SUMMARIES GENERATED", totalGenerated)}
          {statsBadge("FULL REPORTS VIEWED", totalDetail, "#818cf8")}
          {statsBadge("UNIQUE ORGS", uniqueOrgs, "#f59e0b")}
          {statsBadge("TOTAL EVENTS", events.length, "#64748b")}
        </div>

        {/* Top States */}
        {topStates.length > 0 && (
          <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", padding: "20px 24px", marginBottom: "20px" }}>
            <div style={{ fontSize: "11px", color: "#64748b", fontFamily: "JetBrains Mono", marginBottom: "14px", letterSpacing: "0.1em" }}>TOP STATES BY ACTIVITY</div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {topStates.map(([state, count]) => (
                <div key={state} style={{ background: "rgba(45,212,191,0.1)", borderRadius: "6px", padding: "6px 14px", display: "flex", gap: "8px", alignItems: "center" }}>
                  <span style={{ color: "white", fontWeight: 600, fontSize: "13px" }}>{state}</span>
                  <span style={{ color: "#2dd4bf", fontSize: "11px", fontFamily: "JetBrains Mono" }}>{count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Event Table */}
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", overflow: "hidden" }}>
          <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: "11px", color: "#64748b", fontFamily: "JetBrains Mono", letterSpacing: "0.1em" }}>RECENT ACTIVITY</div>
            <input
              placeholder="Filter by org, state, action..."
              value={filter}
              onChange={e => setFilter(e.target.value)}
              style={{
                padding: "6px 12px", borderRadius: "6px", fontSize: "12px",
                background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
                color: "white", outline: "none", width: "220px"
              }}
            />
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
                  {["Timestamp", "Action", "Organization", "State", "Type"].map(h => (
                    <th key={h} style={{ padding: "10px 16px", textAlign: "left", color: "#475569", fontFamily: "JetBrains Mono", fontSize: "10px", letterSpacing: "0.1em", fontWeight: 500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr><td colSpan={5} style={{ padding: "32px", textAlign: "center", color: "#475569", fontFamily: "JetBrains Mono", fontSize: "11px" }}>No events found</td></tr>
                )}
                {filtered.map((e, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)", background: i % 2 === 0 ? "transparent" : "rgba(255,255,255,0.01)" }}>
                    <td style={{ padding: "10px 16px", color: "#64748b", fontFamily: "JetBrains Mono", whiteSpace: "nowrap" }}>
                      {new Date(e.timestamp).toLocaleString()}
                    </td>
                    <td style={{ padding: "10px 16px" }}>
                      <span style={{ padding: "3px 8px", borderRadius: "4px", fontSize: "10px", fontFamily: "JetBrains Mono", letterSpacing: "0.05em", background: `${actionColor(e.action)}18`, color: actionColor(e.action) }}>
                        {actionLabel(e.action)}
                      </span>
                    </td>
                    <td style={{ padding: "10px 16px", color: "white", maxWidth: "220px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.orgName}</td>
                    <td style={{ padding: "10px 16px", color: "#94a3b8", fontFamily: "JetBrains Mono" }}>{e.state}</td>
                    <td style={{ padding: "10px 16px", color: "#64748b", maxWidth: "160px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{e.orgType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
