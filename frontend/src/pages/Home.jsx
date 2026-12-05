import { useState, useRef } from "react";
import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import {
  uploadStart,
  uploadSuccess,
  uploadFailure,
  uploadJobRole,
} from "../features/resume/interviewSlice.js";
import {
  IconBriefcase,
  IconUpload,
  IconFile,
  IconArrow,
  IconCheck,
  IconMic,
  IconBrain,
  IconChart,
  IconSparkles,
} from "../components/icons.jsx";

// ── Feature card ─────────────────────────────────────────────────────────────
function FeatureCard({ icon, title, desc }) {
  return (
    <div
      className="glass fade-up"
      style={{
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        background: "rgba(255,255,255,0.03)",
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: "rgba(99,102,241,.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#818cf8",
        }}
      >
        {icon}
      </div>
      <div style={{ fontWeight: 700, color: "var(--text-h)", fontSize: 16 }}>
        {title}
      </div>
      <div style={{ color: "var(--text)", fontSize: 14, lineHeight: 1.6 }}>
        {desc}
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function Home() {
  const [resume, setResume] = useState(null);
  const [jobRole, setJobRole] = useState("");
  const { user, signOut } = useAuth();
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { resumeData, loading, error } = useSelector((s) => s.interview);

  // ── Drag & Drop ─────────────────────────────────────────────────────────────
  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") setResume(file);
  };

  // ── Upload ──────────────────────────────────────────────────────────────────
  const handleUpload = async () => {
    if (!resume) return alert("Please select a PDF resume first.");
    if (!jobRole) return alert("Please enter the target job role.");

    const formData = new FormData();
    formData.append("resume", resume);
    try {
      dispatch(uploadStart());
      const res = await api.post("/api/resume/upload", formData);
      dispatch(uploadSuccess(res.data.summary));
      dispatch(uploadJobRole(jobRole));
    } catch {
      dispatch(uploadFailure("Upload failed. Please try again."));
    }
  };

  return (
    <div
      className="noise-bg"
      style={{ minHeight: "100svh", display: "flex", flexDirection: "column" }}
    >
      {/* ── Nav ── */}
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "18px 32px",
          borderBottom: "1px solid var(--border)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
            }}
          >
            <IconSparkles size={18} />
          </div>
          <span
            style={{ fontWeight: 700, fontSize: 17, color: "var(--text-h)" }}
          >
            Mirror Interview
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {user?.email && (
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
              {user.email}
            </span>
          )}
          <button
            type="button"
            onClick={() => navigate("/profile")}
            style={{
              fontSize: 13,
              color: "var(--text-h)",
              padding: "6px 12px",
              borderRadius: 99,
              border: "1px solid var(--border)",
              background: "var(--surface)",
              cursor: "pointer",
            }}
          >
            Profile & History
          </button>
          <button
            type="button"
            onClick={signOut}
            style={{
              fontSize: 13,
              color: "var(--text)",
              padding: "6px 12px",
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

      {/* ── Hero ── */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "48px 24px",
        }}
      >
        <div style={{ maxWidth: 680, width: "100%" }}>
          {/* Badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontSize: 13,
              color: "#818cf8",
              fontWeight: 600,
              padding: "5px 14px",
              borderRadius: 99,
              background: "rgba(99,102,241,.1)",
              border: "1px solid rgba(99,102,241,.25)",
              marginBottom: 24,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: "#818cf8",
                display: "inline-block",
              }}
            />
            Powered by Gemini AI
          </div>

          {/* Title */}
          <h1
            style={{
              fontSize: "clamp(32px,6vw,56px)",
              letterSpacing: "-1.5px",
              lineHeight: 1.1,
              marginBottom: 16,
            }}
          >
            Ace your next <span className="grad-text">interview</span>
            <br />
            with AI coaching.
          </h1>
          <p
            style={{
              fontSize: 17,
              color: "var(--text)",
              marginBottom: 40,
              maxWidth: 480,
              lineHeight: 1.7,
            }}
          >
            Upload your resume, tell us the role you're targeting — then answer
            questions as if it's the real thing. Get instant, personalized
            feedback.
          </p>

          {/* ── Card ── */}
          <div
            className="glass fade-up"
            style={{ padding: "32px", marginBottom: 24 }}
          >
            {/* File Drop */}
            <div style={{ marginBottom: 20 }}>
              <label
                style={{
                  display: "block",
                  fontWeight: 600,
                  fontSize: 14,
                  color: "var(--text-h)",
                  marginBottom: 8,
                }}
              >
                Resume (PDF)
              </label>
              <div
                className={`dropzone${dragOver ? " drag-over" : ""}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                style={{
                  padding: "28px 24px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                  textAlign: "center",
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  style={{ display: "none" }}
                  onChange={(e) => setResume(e.target.files[0])}
                />
                {resume ? (
                  <>
                    <div style={{ color: "#22c55e" }}>
                      <IconFile />
                    </div>
                    <div
                      style={{
                        fontWeight: 600,
                        color: "var(--text-h)",
                        fontSize: 14,
                      }}
                    >
                      {resume.name}
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      {(resume.size / 1024).toFixed(1)} KB · Click to replace
                    </div>
                  </>
                ) : (
                  <>
                    <div style={{ color: "var(--text-muted)" }}>
                      <IconUpload />
                    </div>
                    <div
                      style={{
                        fontWeight: 600,
                        color: "var(--text)",
                        fontSize: 14,
                      }}
                    >
                      Drop your PDF here
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      or click to browse
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Job Role */}
            <div style={{ marginBottom: 24 }}>
              <label
                style={{
                  display: "block",
                  fontWeight: 600,
                  fontSize: 14,
                  color: "var(--text-h)",
                  marginBottom: 8,
                }}
              >
                Target Role
              </label>
              <div style={{ position: "relative" }}>
                <span
                  style={{
                    position: "absolute",
                    left: 14,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-muted)",
                    pointerEvents: "none",
                  }}
                >
                  <IconBriefcase />
                </span>
                <input
                  type="text"
                  placeholder="e.g. Senior Frontend Engineer"
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleUpload()}
                  style={{
                    width: "100%",
                    padding: "12px 14px 12px 44px",
                    background: "var(--bg3)",
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius)",
                    color: "var(--text-h)",
                    fontSize: 15,
                    outline: "none",
                    transition: "border-color .2s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
                  onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
                />
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <button
                onClick={handleUpload}
                disabled={loading}
                className="btn btn-primary"
                style={{ width: "100%", padding: "13px", fontSize: 16 }}
              >
                {loading ? (
                  <>
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        border: "2px solid rgba(255,255,255,.4)",
                        borderTopColor: "#fff",
                        borderRadius: "50%",
                        display: "inline-block",
                        animation: "spin .7s linear infinite",
                      }}
                    />
                    Analyzing resume…
                  </>
                ) : (
                  <>
                    <IconUpload /> Analyze Resume
                  </>
                )}
              </button>

              {resumeData && (
                <button
                  onClick={() => navigate("/interview")}
                  className="btn btn-green"
                  style={{ width: "100%", padding: "13px", fontSize: 16 }}
                >
                  <IconCheck /> Resume Ready — Start Interview <IconArrow />
                </button>
              )}

              {error && (
                <div
                  style={{
                    padding: "12px 16px",
                    borderRadius: "var(--radius)",
                    background: "rgba(239,68,68,.1)",
                    border: "1px solid rgba(239,68,68,.25)",
                    color: "#fca5a5",
                    fontSize: 14,
                  }}
                >
                  ⚠️ {error}
                </div>
              )}
            </div>
          </div>

          {/* ── Feature Grid ── */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3,1fr)",
              gap: 12,
            }}
          >
            <FeatureCard
              icon={<IconMic />}
              title="Voice-based"
              desc="Answer naturally out loud — just like a real interview."
            />
            <FeatureCard
              icon={<IconBrain />}
              title="AI Adaptive"
              desc="Questions are tailored to your resume and role in real time."
            />
            <FeatureCard
              icon={<IconChart />}
              title="Instant Report"
              desc="Scores, strengths, weaknesses and a full coaching summary."
            />
          </div>
        </div>
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        input::placeholder { color: var(--text-muted); }
      `}</style>
    </div>
  );
}
