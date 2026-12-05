import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import {
  setFinalReport,
  setInterviewId,
  setShowFinalReport,
  updateInterviewMemory,
  uploadJobRole,
} from "../features/resume/interviewSlice";
import { IconSparkles, IconHome } from "../components/icons";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatScore(val) {
  if (val === null || val === undefined) return "—";
  return `${Number(val).toFixed(1)}/10`;
}

function Profile() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, signOut } = useAuth();

  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [openingReportId, setOpeningReportId] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      try {
        setLoading(true);
        setError("");
        const res = await api.get("/api/interview");
        if (active) {
          setInterviews(res.data.interviews ?? []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.error || "Failed to load interview history."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHistory();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const total = interviews.length;
    const completed = interviews.filter((i) => i.status === "completed");
    const techScored = completed.filter(
      (i) => i.average_technical_score !== null && i.average_technical_score !== undefined
    );
    const commScored = completed.filter(
      (i) =>
        i.average_communication_score !== null &&
        i.average_communication_score !== undefined
    );

    const avgTech = techScored.length
      ? techScored.reduce((sum, i) => sum + Number(i.average_technical_score), 0) /
      techScored.length
      : null;
    const avgComm = commScored.length
      ? commScored.reduce(
        (sum, i) => sum + Number(i.average_communication_score),
        0
      ) / commScored.length
      : null;

    return {
      total,
      completedCount: completed.length,
      avgTech,
      avgComm,
    };
  }, [interviews]);

  const handleInspect = async (id) => {
    if (selectedInterview?.id === id) {
      setSelectedInterview(null);
      return;
    }
    try {
      setLoadingDetail(true);
      const res = await api.get(`/api/interview/${id}`);
      setSelectedInterview(res.data.interview);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load interview details.");
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this interview and all its rounds?")) return;
    try {
      setDeletingId(id);
      await api.delete(`/api/interview/${id}`);
      setInterviews((prev) => prev.filter((item) => item.id !== id));
      if (selectedInterview?.id === id) {
        setSelectedInterview(null);
      }
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete interview.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleOpenReport = async (id) => {
    try {
      setOpeningReportId(id);
      setError("");
      const res = await api.get(`/api/interview/${id}`);
      const full = res.data.interview;
      if (!full?.final_report) {
        setError("Final report is not available for this interview.");
        return;
      }

      const mem = full.memory ?? {};
      const roundsCount = full.rounds?.length ?? 0;

      dispatch(setInterviewId(full.id));
      dispatch(uploadJobRole(full.job_role));
      dispatch(
        updateInterviewMemory({
          previousQuestions: mem.previousQuestions ?? [],
          strengths: mem.strengths ?? [],
          weaknesses: mem.weaknesses ?? [],
          questionCount: mem.questionCount ?? roundsCount,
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
      navigate(`/report?id=${full.id}`);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to load full report.");
    } finally {
      setOpeningReportId(null);
    }
  };

  const initials = (user?.email?.[0] ?? "U").toUpperCase();

  return (
    <div
      className="noise-bg"
      style={{ minHeight: "100svh", display: "flex", flexDirection: "column" }}
    >
      {/* Top Navbar */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "18px 32px",
          borderBottom: "1px solid var(--border)",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div
          onClick={() => navigate("/")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
          }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "var(--accent-g)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
            }}
          >
            <IconSparkles size={18} />
          </div>
          <span style={{ fontWeight: 700, fontSize: 17, color: "var(--text-h)" }}>
            Mirror Interview
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            onClick={() => navigate("/")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              fontSize: 13,
              color: "var(--text-h)",
              padding: "7px 14px",
              borderRadius: 99,
              border: "1px solid var(--border)",
              background: "var(--surface)",
              cursor: "pointer",
            }}
          >
            <IconHome size={14} />
            New Interview
          </button>
          <button
            type="button"
            onClick={signOut}
            style={{
              fontSize: 13,
              color: "var(--text)",
              padding: "7px 14px",
              borderRadius: 99,
              border: "1px solid var(--border)",
              background: "transparent",
              cursor: "pointer",
            }}
          >
            Sign Out
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main
        style={{
          width: "100%",
          maxWidth: 960,
          margin: "0 auto",
          padding: "32px 20px 64px",
          display: "grid",
          gap: 28,
        }}
      >
        {/* User Profile & Summary Stats */}
        <section
          className="glass"
          style={{
            padding: 28,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 16,
                background: "var(--accent-g)",
                boxShadow: "var(--shadow-glow)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontWeight: 700,
                fontSize: 22,
              }}
            >
              {initials}
            </div>
            <div>
              <h1 style={{ fontSize: 20, marginBottom: 4 }}>{user?.email}</h1>
              <div style={{ fontSize: 13, color: "var(--text)" }}>
                Member since {formatDate(user?.created_at)}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(90px, 1fr))",
              gap: 12,
            }}
          >
            {[
              { label: "Total", value: stats.total },
              { label: "Completed", value: stats.completedCount },
              { label: "Avg Tech", value: formatScore(stats.avgTech) },
              { label: "Avg Comm", value: formatScore(stats.avgComm) },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  padding: "10px 14px",
                  borderRadius: 12,
                  background: "var(--bg2)",
                  border: "1px solid var(--border)",
                  textAlign: "center",
                }}
              >
                <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text-h)" }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: 12, color: "var(--text)" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Interview History */}
        <section style={{ display: "grid", gap: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <h2 style={{ fontSize: 20 }}>Interview History</h2>
            <span style={{ fontSize: 13, color: "var(--text)" }}>
              {interviews.length} {interviews.length === 1 ? "session" : "sessions"}
            </span>
          </div>

          {error && (
            <div
              style={{
                fontSize: 13,
                color: "#fca5a5",
                background: "rgba(239, 68, 68, 0.12)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                borderRadius: 10,
                padding: "10px 14px",
              }}
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="glass" style={{ padding: 32, textAlign: "center" }}>
              Loading interview history...
            </div>
          ) : interviews.length === 0 ? (
            <div
              className="glass"
              style={{
                padding: 40,
                textAlign: "center",
                display: "grid",
                gap: 14,
                justifyItems: "center",
              }}
            >
              <div style={{ fontSize: 16, fontWeight: 600, color: "var(--text-h)" }}>
                No interviews yet
              </div>
              <p style={{ margin: 0, fontSize: 14, color: "var(--text)", maxWidth: 380 }}>
                Start your first AI mock interview to see your round-by-round scores and
                final feedback reports here.
              </p>
              <button
                type="button"
                onClick={() => navigate("/")}
                style={{
                  padding: "10px 18px",
                  borderRadius: 10,
                  border: "none",
                  background: "var(--accent-g)",
                  color: "white",
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: "pointer",
                }}
              >
                Start an Interview
              </button>
            </div>
          ) : (
            <div style={{ display: "grid", gap: 14 }}>
              {interviews.map((item) => {
                const isCompleted = item.status === "completed";
                const isExpanded = selectedInterview?.id === item.id;

                return (
                  <div
                    key={item.id}
                    className="glass"
                    style={{ padding: 20, display: "grid", gap: 16 }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            marginBottom: 4,
                          }}
                        >
                          <h3 style={{ fontSize: 17 }}>{item.job_role}</h3>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 600,
                              padding: "3px 9px",
                              borderRadius: 99,
                              textTransform: "uppercase",
                              color: isCompleted ? "#4ade80" : "#fbbf24",
                              background: isCompleted
                                ? "rgba(34,197,94,0.12)"
                                : "rgba(245,158,11,0.12)",
                              border: `1px solid ${isCompleted
                                  ? "rgba(34,197,94,0.3)"
                                  : "rgba(245,158,11,0.3)"
                                }`,
                            }}
                          >
                            {isCompleted ? "Completed" : "In Progress"}
                          </span>
                        </div>
                        <div style={{ fontSize: 13, color: "var(--text)" }}>
                          {formatDate(item.created_at)} · Tech:{" "}
                          <strong style={{ color: "var(--text-h)" }}>
                            {formatScore(item.average_technical_score)}
                          </strong>{" "}
                          · Comm:{" "}
                          <strong style={{ color: "var(--text-h)" }}>
                            {formatScore(item.average_communication_score)}
                          </strong>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        {item.final_report && (
                          <button
                            type="button"
                            disabled={openingReportId === item.id}
                            onClick={() => handleOpenReport(item.id)}
                            style={{
                              padding: "7px 13px",
                              borderRadius: 9,
                              border: "none",
                              background: "var(--accent-g)",
                              color: "white",
                              fontSize: 13,
                              fontWeight: 600,
                              cursor:
                                openingReportId === item.id ? "not-allowed" : "pointer",
                              opacity: openingReportId === item.id ? 0.7 : 1,
                            }}
                          >
                            {openingReportId === item.id ? "Loading..." : "Full Report"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleInspect(item.id)}
                          style={{
                            padding: "7px 13px",
                            borderRadius: 9,
                            border: "1px solid var(--border)",
                            background: "var(--bg2)",
                            color: "var(--text-h)",
                            fontSize: 13,
                            cursor: "pointer",
                          }}
                        >
                          {isExpanded ? "Hide Rounds" : "View Rounds"}
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === item.id}
                          onClick={() => handleDelete(item.id)}
                          style={{
                            padding: "7px 12px",
                            borderRadius: 9,
                            border: "1px solid rgba(239,68,68,0.3)",
                            background: "rgba(239,68,68,0.08)",
                            color: "#fca5a5",
                            fontSize: 13,
                            cursor: deletingId === item.id ? "not-allowed" : "pointer",
                          }}
                        >
                          {deletingId === item.id ? "..." : "Delete"}
                        </button>
                      </div>
                    </div>

                    {/* Expanded Rounds & Summary */}
                    {isExpanded && (
                      <div
                        style={{
                          borderTop: "1px solid var(--border)",
                          paddingTop: 16,
                          display: "grid",
                          gap: 12,
                        }}
                      >
                        {loadingDetail ? (
                          <div style={{ fontSize: 13, color: "var(--text)" }}>
                            Loading rounds...
                          </div>
                        ) : selectedInterview.rounds?.length ? (
                          selectedInterview.rounds.map((r) => (
                            <div
                              key={r.id}
                              style={{
                                padding: 14,
                                borderRadius: 12,
                                background: "var(--bg2)",
                                border: "1px solid var(--border)",
                                display: "grid",
                                gap: 6,
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  fontSize: 12,
                                  color: "#818cf8",
                                  fontWeight: 600,
                                }}
                              >
                                <span>Round {r.round_number}</span>
                                <span>
                                  Tech: {formatScore(r.technical_score)} · Comm:{" "}
                                  {formatScore(r.communication_score)}
                                </span>
                              </div>
                              <div
                                style={{
                                  fontSize: 14,
                                  fontWeight: 600,
                                  color: "var(--text-h)",
                                }}
                              >
                                Q: {r.question}
                              </div>
                              <div style={{ fontSize: 13, color: "var(--text)" }}>
                                <strong style={{ color: "var(--text-h)" }}>Your answer:</strong>{" "}
                                {r.answer}
                              </div>
                              {r.feedback && (
                                <div style={{ fontSize: 13, color: "var(--text)" }}>
                                  <strong style={{ color: "var(--text-h)" }}>Feedback:</strong>{" "}
                                  {r.feedback}
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div style={{ fontSize: 13, color: "var(--text)" }}>
                            No rounds recorded for this session.
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Profile;
