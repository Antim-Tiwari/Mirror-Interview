import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../lib/api";
import {
  setFinalReport,
  setInterviewId,
  setShowFinalReport,
  updateInterviewMemory,
  uploadJobRole,
} from "../features/resume/interviewSlice";
import {
  IconStar,
  IconHome,
  IconCheck,
  IconX,
  IconSparkles,
} from "../components/icons.jsx";
import ScoreRing from "../components/ScoreRing.jsx";

// ── Recommendation badge ──────────────────────────────────────────────────────
function RecBadge({ rec }) {
  const lower = rec?.toLowerCase() ?? "";
  const isHire = lower.includes("hire") || lower.includes("strong");
  const isMaybe = lower.includes("maybe") || lower.includes("consider");

  const color = isHire ? "#22c55e" : isMaybe ? "#f59e0b" : "#ef4444";
  const bg = isHire
    ? "rgba(34,197,94,.1)"
    : isMaybe
    ? "rgba(245,158,11,.1)"
    : "rgba(239,68,68,.1)";
  const border = isHire
    ? "rgba(34,197,94,.3)"
    : isMaybe
    ? "rgba(245,158,11,.3)"
    : "rgba(239,68,68,.3)";
  const icon = isHire ? "✅" : isMaybe ? "🤔" : "❌";

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        padding: "12px 20px",
        borderRadius: "var(--radius-lg)",
        background: bg,
        border: `1px solid ${border}`,
        color,
        fontWeight: 700,
        fontSize: 15,
      }}
    >
      <span>{icon}</span>
      {rec}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
function Report() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const reportId = searchParams.get("id");
  const { finalReport, interviewMemory } = useSelector((s) => s.interview);

  useEffect(() => {
    if (finalReport || !reportId) return;
    let active = true;
    api
      .get(`/api/interview/${reportId}`)
      .then((res) => {
        if (!active) return;
        const full = res.data.interview;
        if (!full?.final_report) return;
        const mem = full.memory ?? {};
        dispatch(setInterviewId(full.id));
        dispatch(uploadJobRole(full.job_role));
        dispatch(
          updateInterviewMemory({
            previousQuestions: mem.previousQuestions ?? [],
            strengths: mem.strengths ?? [],
            weaknesses: mem.weaknesses ?? [],
            questionCount: mem.questionCount ?? full.rounds?.length ?? 0,
            totalTechnicalScore: mem.totalTechnicalScore ?? 0,
            totalCommunicationScore: mem.totalCommunicationScore ?? 0,
            averageTechnicalScore: Number(
              mem.averageTechnicalScore ?? full.average_technical_score ?? 0
            ),
            averageCommunicationScore: Number(
              mem.averageCommunicationScore ?? full.average_communication_score ?? 0
            ),
            interviewCompleted: true,
          })
        );
        dispatch(setFinalReport(full.final_report));
        dispatch(setShowFinalReport(true));
      })
      .catch((err) => {
        console.error("Failed to fetch report:", err);
      });
    return () => {
      active = false;
    };
  }, [dispatch, finalReport, reportId]);

  if (!finalReport) {
    return (
      <div
        className="noise-bg"
        style={{
          minHeight: "100svh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "column",
          gap: 16,
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            border: "3px solid var(--accent)",
            borderTopColor: "transparent",
            borderRadius: "50%",
            animation: "spin .8s linear infinite",
          }}
        />
        <p style={{ color: "var(--text-muted)" }}>Generating your report…</p>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const techAvg = Number(interviewMemory.averageTechnicalScore ?? 0);
  const commAvg = Number(interviewMemory.averageCommunicationScore ?? 0);
  const overall = ((techAvg + commAvg) / 2).toFixed(1);

  return (
    <div className="noise-bg" style={{ minHeight: "100svh" }}>
      {/* ── Header ── */}
      <header
        style={{
          background: "rgba(10,10,15,.85)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid var(--border)",
          padding: "16px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 9,
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
            }}
          >
            <IconSparkles size={16} />
          </div>
          <span
            style={{ fontWeight: 700, fontSize: 15, color: "var(--text-h)" }}
          >
            Mirror Interview
          </span>
        </div>
        <button
          onClick={() => navigate("/")}
          className="btn btn-ghost"
          style={{ gap: 7, fontSize: 14 }}
        >
          <IconHome /> New Interview
        </button>
      </header>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "36px 24px" }}>
        {/* ── Title ── */}
        <div style={{ marginBottom: 32, textAlign: "center" }}>
          <div
            style={{
              fontSize: 13,
              color: "#818cf8",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "1px",
              marginBottom: 10,
            }}
          >
            Interview Complete
          </div>
          <h1
            className="grad-text"
            style={{
              fontSize: "clamp(28px,5vw,44px)",
              letterSpacing: "-1px",
              display: "inline-block",
            }}
          >
            Your Results
          </h1>
        </div>

        {/* ── Score Overview ── */}
        <div
          className="glass fade-up"
          style={{ padding: "32px", marginBottom: 20, textAlign: "center" }}
        >
          <div style={{ marginBottom: 24 }}>
            <div
              style={{
                fontSize: 13,
                color: "var(--text-muted)",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: 4,
              }}
            >
              Overall Score
            </div>
            <div
              style={{
                fontSize: 56,
                fontWeight: 800,
                color: "var(--text-h)",
                lineHeight: 1,
              }}
            >
              {overall}
              <span
                style={{
                  fontSize: 24,
                  color: "var(--text-muted)",
                  fontWeight: 500,
                }}
              >
                /10
              </span>
            </div>
            <div style={{ marginTop: 10 }}>
              {[...Array(10)]
                .map((_, i) => <IconStar key={i} />)
                .slice(0, Math.round(Number(overall)))}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 48,
              flexWrap: "wrap",
            }}
          >
            <ScoreRing
              score={techAvg}
              max={10}
              color="#818cf8"
              label="Technical"
              size={120}
              strokeWidth={10}
              showGrade={true}
            />
            <ScoreRing
              score={commAvg}
              max={10}
              color="#22c55e"
              label="Communication"
              size={120}
              strokeWidth={10}
              showGrade={true}
            />
          </div>

          <div
            style={{
              marginTop: 24,
              paddingTop: 24,
              borderTop: "1px solid var(--border)",
            }}
          >
            <div
              style={{
                fontSize: 13,
                color: "var(--text-muted)",
                marginBottom: 10,
              }}
            >
              Hiring Recommendation
            </div>
            <RecBadge rec={finalReport?.recommendation} />
          </div>
        </div>

        {/* ── Stats Row ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3,1fr)",
            gap: 12,
            marginBottom: 20,
          }}
        >
          {[
            {
              label: "Questions Answered",
              value: interviewMemory.questionCount,
              color: "#818cf8",
            },
            {
              label: "Technical Avg",
              value: `${techAvg.toFixed(1)}/10`,
              color: "#818cf8",
            },
            {
              label: "Communication Avg",
              value: `${commAvg.toFixed(1)}/10`,
              color: "#22c55e",
            },
          ].map(({ label, value, color }) => (
            <div
              key={label}
              className="glass"
              style={{ padding: "20px", textAlign: "center" }}
            >
              <div style={{ fontSize: 26, fontWeight: 800, color }}>
                {value}
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: "var(--text-muted)",
                  marginTop: 4,
                }}
              >
                {label}
              </div>
            </div>
          ))}
        </div>

        {/* ── Strengths + Weaknesses ── */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            marginBottom: 20,
          }}
        >
          {/* Strengths */}
          <div className="glass fade-up" style={{ padding: "24px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(34,197,94,.12)",
                  color: "#22c55e",
                }}
              >
                <IconCheck />
              </div>
              <h2
                style={{
                  fontSize: 17,
                  fontWeight: 700,
                  color: "var(--text-h)",
                }}
              >
                Strengths
              </h2>
            </div>
            <ul
              style={{
                margin: 0,
                padding: 0,
                listStyle: "none",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {finalReport.finalStrengths?.map((s, i) => (
                <li
                  key={i}
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start",
                  }}
                >
                  <span
                    style={{
                      color: "#22c55e",
                      marginTop: 2,
                      flexShrink: 0,
                    }}
                  >
                    ✓
                  </span>
                  <span
                    style={{
                      color: "var(--text)",
                      fontSize: 14,
                      lineHeight: 1.6,
                    }}
                  >
                    {s}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div className="glass fade-up" style={{ padding: "24px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(239,68,68,.12)",
                  color: "#ef4444",
                }}
              >
                <IconX />
              </div>
              <h2
                style={{
                  fontSize: 17,
                  fontWeight: 700,
                  color: "var(--text-h)",
                }}
              >
                Areas to Improve
              </h2>
            </div>
            <ul
              style={{
                margin: 0,
                padding: 0,
                listStyle: "none",
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {finalReport.finalWeaknesses?.map((w, i) => (
                <li
                  key={i}
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start",
                  }}
                >
                  <span
                    style={{
                      color: "#ef4444",
                      marginTop: 2,
                      flexShrink: 0,
                    }}
                  >
                    ⚡
                  </span>
                  <span
                    style={{
                      color: "var(--text)",
                      fontSize: 14,
                      lineHeight: 1.6,
                    }}
                  >
                    {w}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ── AI Summary ── */}
        <div className="glass fade-up" style={{ padding: "28px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(99,102,241,.14)",
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#818cf8"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h2
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: "var(--text-h)",
              }}
            >
              AI Evaluation
            </h2>
          </div>
          <p
            style={{
              color: "var(--text)",
              lineHeight: 1.75,
              margin: "0 0 20px",
              fontSize: 15,
            }}
          >
            {finalReport?.summary}
          </p>
        </div>

        {/* ── CTA ── */}
        <div
          style={{
            marginTop: 28,
            display: "flex",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <button
            onClick={() => navigate("/")}
            className="btn btn-primary"
            style={{ padding: "13px 28px", fontSize: 15 }}
          >
            <IconHome /> Start a New Interview
          </button>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default Report;
