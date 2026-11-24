import React from "react";

export default function ScoreRing({
  score,
  max = 10,
  color = "#818cf8",
  label,
  size = 80,
  strokeWidth = 8,
  showGrade = false,
}) {
  const r = (size - strokeWidth - 2) / 2;
  const circ = 2 * Math.PI * r;
  const numericScore = typeof score === "number" ? score : null;
  const pct = numericScore != null ? Math.min(Math.max(numericScore / max, 0), 1) : 0;
  const dash = circ * pct;

  const grade =
    pct >= 0.85
      ? "Excellent"
      : pct >= 0.7
      ? "Good"
      : pct >= 0.55
      ? "Average"
      : "Needs Work";

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: showGrade ? 8 : 4 }}>
      <div className="score-ring" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="var(--bg3)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${dash} ${circ - dash}`}
            strokeLinecap="round"
            style={{
              transition: "stroke-dasharray .6s ease",
              transform: "rotate(-90deg)",
              transformOrigin: "50% 50%",
            }}
          />
        </svg>
        <div className="ring-label">
          <span
            style={{
              fontWeight: showGrade ? 800 : 700,
              fontSize: size >= 100 ? 22 : 17,
              color: "var(--text-h)",
            }}
          >
            {numericScore != null
              ? Number.isInteger(numericScore)
                ? numericScore
                : numericScore.toFixed(1)
              : "—"}
          </span>
          <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
            /{max}
          </span>
        </div>
      </div>

      {label && (
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontSize: showGrade ? 14 : 12,
              color: showGrade ? "var(--text-h)" : "var(--text-muted)",
              fontWeight: showGrade ? 700 : 600,
              textTransform: showGrade ? "none" : "uppercase",
              letterSpacing: showGrade ? "normal" : "0.5px",
            }}
          >
            {label}
          </div>
          {showGrade && (
            <div style={{ fontSize: 12, color, fontWeight: 600, marginTop: 2 }}>
              {grade}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
