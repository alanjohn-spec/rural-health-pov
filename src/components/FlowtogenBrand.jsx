import { useState, useEffect } from "react";

const TAGLINES = ["Advisory", "Research", "Engineering"];

export default function FlowtogenBrand({ size = "md", showTagline = false, linkToSite = true }) {
  const [tagIndex, setTagIndex] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!showTagline) return;
    const interval = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setTagIndex(i => (i + 1) % TAGLINES.length);
        setFading(false);
      }, 300);
    }, 2200);
    return () => clearInterval(interval);
  }, [showTagline]);

  const sizes = {
    sm: { word: 14, tag: 8.5 },
    md: { word: 18, tag: 9.5 },
    lg: { word: 26, tag: 11 },
  };
  const s = sizes[size] || sizes.md;

  const content = (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-start", gap: "3px" }}>

      {/* Wordmark: "flowto" white, "gen" purple */}
      <div>
        <span style={{
          fontSize: s.word,
          fontWeight: "700",
          fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
          letterSpacing: "-0.03em",
          lineHeight: 1,
          color: "white",
        }}>
          flowto
        </span>
        <span style={{
          fontSize: s.word,
          fontWeight: "700",
          fontFamily: "'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif",
          letterSpacing: "-0.03em",
          lineHeight: 1,
          color: "#a78bfa",
        }}>
          gen
        </span>
      </div>

      {/* Rotating tagline */}
      {showTagline && (
        <div style={{ display: "flex", alignItems: "center", gap: "4px", height: "13px" }}>
          <span style={{
            fontSize: s.tag,
            color: "rgba(255,255,255,0.38)",
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: "400",
          }}>
            Agentic AI
          </span>
          <span style={{ fontSize: s.tag, color: "rgba(255,255,255,0.18)" }}>·</span>
          <span style={{
            fontSize: s.tag,
            color: "#a78bfa",
            fontFamily: "'DM Sans', sans-serif",
            fontWeight: "500",
            opacity: fading ? 0 : 1,
            transition: "opacity 0.3s ease",
          }}>
            {TAGLINES[tagIndex]}
          </span>
        </div>
      )}
    </div>
  );

  if (linkToSite) {
    return (
      <a href="https://flowtogen.com" target="_blank" rel="noopener noreferrer"
        style={{ textDecoration: "none", display: "inline-block" }}>
        {content}
      </a>
    );
  }

  return content;
}
