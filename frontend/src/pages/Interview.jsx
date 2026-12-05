import React, { useEffect, useRef } from "react";
import api from "../lib/api";
import { useSelector, useDispatch } from "react-redux";
import {
  setQuestion,
  setInterviewId,
  setTranscript,
  setListening,
  setProcessing,
  updateInterviewMemory,
  setEvaluation,
  setFinalReport,
  setShowFinalReport,
} from "../features/resume/interviewSlice.js";
import { resetSilenceTimer, clearSilenceTimer } from "../utils/silenceDetection.js";
import { shouldEndInterview } from "../utils/interviewFlow";
import { useNavigate } from "react-router-dom";
import { IconMic, IconSend, IconSparkles } from "../components/icons.jsx";
import ScoreRing from "../components/ScoreRing.jsx";

// ── Waveform visualizer (animated bars while listening) ───────────────────────
function WaveformBars() {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, height: 36 }}>
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div
          key={i}
          className="wave-bar"
          style={{
            height: `${14 + ((i * 7) % 20)}px`,
            animationDelay: `${(i * 0.1) % 0.6}s`,
          }}
        />
      ))}
    </div>
  );
}

// ── Progress step indicator ───────────────────────────────────────────────────
function QuestionProgress({ current, max = 10 }) {
  return (
    <div style={{ width: "100%" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 6,
          fontSize: 13,
          color: "var(--text-muted)",
        }}
      >
        <span>Question {current}</span>
        <span>Approx {Math.round((current / max) * 100)}% complete</span>
      </div>
      <div className="progress-track" style={{ width: "100%" }}>
        <div
          className="progress-fill"
          style={{ width: `${Math.min((current / max) * 100, 100)}%` }}
        />
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
function Interview() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const {
    interviewId,
    resumeData,
    jobRole,
    currentQuestion,
    transcript,
    isListening,
    isProcessing,
    interviewMemory,
    feedback,
    technicalScore,
    communicationScore,
  } = useSelector((s) => s.interview);

  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef("");
  const listeningRef = useRef(false);
  const processingRef = useRef(false);
  const pendingSubmitRef = useRef(false);
  const memoryRef = useRef(interviewMemory);
  const hasFetched = useRef(false);

  // ── Keep refs in sync with Redux state so callbacks always read fresh values ──
  useEffect(() => {
    processingRef.current = isProcessing;
  }, [isProcessing]);
  useEffect(() => {
    memoryRef.current = interviewMemory;
  }, [interviewMemory]);

  const currentQuestionRef = useRef(currentQuestion);
  const interviewIdRef = useRef(interviewId);
  const jobRoleRef = useRef(jobRole);
  const resumeDataRef = useRef(resumeData);
  useEffect(() => {
    currentQuestionRef.current = currentQuestion;
  }, [currentQuestion]);
  useEffect(() => {
    interviewIdRef.current = interviewId;
  }, [interviewId]);
  useEffect(() => {
    jobRoleRef.current = jobRole;
  }, [jobRole]);
  useEffect(() => {
    resumeDataRef.current = resumeData;
  }, [resumeData]);

  // ── First question ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
    generateQuestions();
  }, []);

  // ── Speech recognition setup ─────────────────────────────────────────────────
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Speech Recognition not supported in this browser.");
      return;
    }

    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onstart = () => dispatch(setListening(true));

    rec.onend = () => {
      dispatch(setListening(false));

      if (pendingSubmitRef.current) {
        pendingSubmitRef.current = false;
        submitAnswer();
        return;
      }

      if (listeningRef.current && !memoryRef.current.interviewCompleted) {
        rec.start();
      }
    };

    rec.onerror = (e) => {
      if (e.error !== "no-speech") console.error("Speech error:", e.error);
    };

    rec.onresult = (event) => {
      if (processingRef.current) return;
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalTranscriptRef.current += t + " ";
        else interim += t;
      }
      dispatch(setTranscript(finalTranscriptRef.current + interim));
      resetSilenceTimer(handleSilenceDetected);
    };

    recognitionRef.current = rec;
    return () => rec.stop();
  }, []);

  // ── Start Listening ──────────────────────────────────────────────────────────
  const startListening = () => {
    if (listeningRef.current || processingRef.current) return;
    dispatch(setTranscript(""));
    finalTranscriptRef.current = "";
    listeningRef.current = true;
    pendingSubmitRef.current = false;
    recognitionRef.current.start();
  };

  // ── Stop & Submit (manual button) ────────────────────────────────────────────
  const stopListening = () => {
    if (processingRef.current) return;
    clearSilenceTimer();
    listeningRef.current = false;
    pendingSubmitRef.current = true;
    recognitionRef.current.stop();
  };

  // ── Generate final report ────────────────────────────────────────────────────
  const generateFinalReport = async (latestMemory = memoryRef.current) => {
    try {
      const res = await api.post("/api/interview/final-report", {
        interviewId: interviewIdRef.current,
        memory: latestMemory,
        jobRole: jobRoleRef.current,
      });
      dispatch(setFinalReport(res.data.report));
      dispatch(setShowFinalReport(true));
      navigate("/report");
    } catch (err) {
      console.error("Failed to generate report:", err);
    }
  };

  // ── Submit answer ────────────────────────────────────────────────────────────
  const submitAnswer = async () => {
    const ans = finalTranscriptRef.current.trim();
    if (!ans) {
      processingRef.current = false;
      return;
    }
    try {
      dispatch(setProcessing(true));
      processingRef.current = true;

      const nextRoundNumber = memoryRef.current.questionCount + 1;
      const res = await api.post("/api/interview/round", {
        interviewId: interviewIdRef.current,
        roundNumber: nextRoundNumber,
        question: currentQuestionRef.current,
        answer: ans,
        jobRole: jobRoleRef.current,
        resumeSummary: resumeDataRef.current,
        memory: memoryRef.current,
      });
      const data = res.data.data;

      dispatch(
        setEvaluation({
          feedback: data.feedback,
          technicalScore: data.technicalScore,
          communicationScore: data.communicationScore,
        })
      );

      const qc = nextRoundNumber;
      const tt = memoryRef.current.totalTechnicalScore + data.technicalScore;
      const tc = memoryRef.current.totalCommunicationScore + data.communicationScore;
      const avt = tt / qc;
      const avc = tc / qc;
      const done = shouldEndInterview({
        questionCount: qc,
        averageTechnicalScore: avt,
      });

      const nextMemory = {
        previousQuestions: [
          ...memoryRef.current.previousQuestions,
          currentQuestionRef.current,
        ],
        strengths: [...new Set([...memoryRef.current.strengths, ...data.strengths])],
        weaknesses: [...new Set([...memoryRef.current.weaknesses, ...data.weaknesses])],
        questionCount: qc,
        totalTechnicalScore: tt,
        totalCommunicationScore: tc,
        averageTechnicalScore: avt,
        averageCommunicationScore: avc,
        interviewCompleted: done,
      };

      memoryRef.current = nextMemory;
      dispatch(updateInterviewMemory(nextMemory));

      if (done) {
        listeningRef.current = false;
        await generateFinalReport(nextMemory);
      } else {
        dispatch(setQuestion(data.nextQuestion));
      }

      dispatch(setListening(false));
      dispatch(setTranscript(""));
      finalTranscriptRef.current = "";
      dispatch(setProcessing(false));
      processingRef.current = false;
    } catch (err) {
      console.error("Failed to submit:", err.response?.data || err.message);
      dispatch(setProcessing(false));
      processingRef.current = false;
    }
  };

  // ── Silence detected → stop mic then let onend submit ───────────────────────
  const handleSilenceDetected = () => {
    if (processingRef.current || !listeningRef.current) return;
    console.log("Silence detected — submitting…");
    processingRef.current = true;
    listeningRef.current = false;
    pendingSubmitRef.current = true;
    recognitionRef.current.stop();
  };

  // ── Generate first question ──────────────────────────────────────────────────
  const generateQuestions = async () => {
    try {
      const res = await api.post("/api/interview/start", {
        jobRole: jobRoleRef.current,
        resumeSummary: JSON.stringify(resumeDataRef.current),
      });
      if (res.data.interviewId) {
        interviewIdRef.current = res.data.interviewId;
        dispatch(setInterviewId(res.data.interviewId));
      }
      dispatch(setQuestion(res.data.question));
    } catch (err) {
      console.error("Failed to generate question", err);
    }
  };

  const qNum = interviewMemory.questionCount + 1;

  return (
    <div
      className="noise-bg"
      style={{ minHeight: "100svh", display: "flex", flexDirection: "column" }}
    >
      {/* ── Top bar ── */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 28px",
          borderBottom: "1px solid var(--border)",
          background: "rgba(10,10,15,.8)",
          backdropFilter: "blur(12px)",
          position: "sticky",
          top: 0,
          zIndex: 100,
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

        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {jobRole && (
            <div
              style={{
                fontSize: 13,
                color: "#818cf8",
                fontWeight: 600,
                padding: "4px 12px",
                borderRadius: 99,
                background: "rgba(99,102,241,.12)",
                border: "1px solid rgba(99,102,241,.25)",
              }}
            >
              {jobRole}
            </div>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              fontSize: 13,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: isListening
                  ? "var(--green)"
                  : isProcessing
                    ? "var(--amber)"
                    : "var(--text-muted)",
                display: "inline-block",
                boxShadow: isListening ? "0 0 8px rgba(34,197,94,.6)" : "none",
                transition: "background .3s, box-shadow .3s",
              }}
            />
            <span
              style={{
                color: isListening
                  ? "var(--green)"
                  : isProcessing
                    ? "var(--amber)"
                    : "var(--text-muted)",
              }}
            >
              {isListening
                ? "Listening"
                : isProcessing
                  ? "Processing…"
                  : "Idle"}
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main
        style={{
          flex: 1,
          display: "flex",
          gap: 20,
          padding: "24px 28px",
          maxWidth: 1100,
          margin: "0 auto",
          width: "100%",
        }}
      >
        {/* ── Left column ── */}
        <div
          style={{
            flex: "1 1 0",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            minWidth: 0,
          }}
        >
          {/* Progress */}
          <QuestionProgress current={qNum} />

          {/* Question Card */}
          <div className="glass fade-up" style={{ padding: "28px 28px 24px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#818cf8",
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  padding: "3px 10px",
                  borderRadius: 99,
                  background: "rgba(99,102,241,.1)",
                  border: "1px solid rgba(99,102,241,.2)",
                }}
              >
                Q{qNum}
              </div>
              {!currentQuestion && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    color: "var(--text-muted)",
                    fontSize: 13,
                  }}
                >
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      border: "2px solid var(--accent)",
                      borderTopColor: "transparent",
                      borderRadius: "50%",
                      display: "inline-block",
                      animation: "spin .7s linear infinite",
                    }}
                  />
                  Generating question…
                </div>
              )}
            </div>
            {currentQuestion && (
              <p
                style={{
                  fontSize: 20,
                  fontWeight: 600,
                  color: "var(--text-h)",
                  lineHeight: 1.55,
                  margin: 0,
                }}
              >
                {currentQuestion}
              </p>
            )}
          </div>

          {/* Transcript Card */}
          <div className="glass" style={{ padding: "20px 24px", flex: 1 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 12,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                Live Transcript
              </span>
              {isListening && <WaveformBars />}
            </div>

            {transcript ? (
              <p
                style={{
                  color: "var(--text-h)",
                  lineHeight: 1.7,
                  margin: 0,
                  fontSize: 15,
                }}
              >
                {transcript}
              </p>
            ) : (
              <p
                style={{
                  color: "var(--text-muted)",
                  fontStyle: "italic",
                  margin: 0,
                  fontSize: 14,
                }}
              >
                {isListening
                  ? "Listening for speech…"
                  : "Start answering to see your transcript here."}
              </p>
            )}
          </div>

          {/* Controls */}
          <div style={{ display: "flex", gap: 12 }}>
            <button
              onClick={startListening}
              disabled={isProcessing || isListening}
              className="btn btn-green"
              style={{
                flex: 1,
                padding: "14px",
                fontSize: 15,
                position: "relative",
              }}
            >
              {isListening ? (
                <>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: "#fff",
                      display: "inline-block",
                    }}
                  />{" "}
                  Speaking…
                </>
              ) : (
                <>
                  <IconMic size={20} /> Start Speaking
                </>
              )}
            </button>

            <button
              onClick={stopListening}
              disabled={isProcessing}
              className="btn btn-red"
              style={{ flex: 1, padding: "14px", fontSize: 15 }}
            >
              {isProcessing ? (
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
                  />{" "}
                  Processing…
                </>
              ) : (
                <>
                  <IconSend /> Submit Answer
                </>
              )}
            </button>
          </div>
        </div>

        {/* ── Right sidebar ── */}
        <div
          style={{
            width: 260,
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {/* Scores */}
          <div className="glass" style={{ padding: "24px 20px" }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "var(--text-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: 20,
              }}
            >
              Latest Scores
            </div>
            <div style={{ display: "flex", justifyContent: "space-around" }}>
              <ScoreRing
                score={technicalScore}
                label="Technical"
                color="#818cf8"
                size={80}
              />
              <ScoreRing
                score={communicationScore}
                label="Comm."
                color="#22c55e"
                size={80}
              />
            </div>
          </div>

          {/* Feedback */}
          {feedback && (
            <div className="glass fade-up" style={{ padding: "20px" }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  marginBottom: 10,
                }}
              >
                AI Feedback
              </div>
              <p
                style={{
                  color: "var(--text)",
                  lineHeight: 1.65,
                  margin: 0,
                  fontSize: 14,
                }}
              >
                {feedback}
              </p>
            </div>
          )}

          {/* Session stats */}
          <div className="glass" style={{ padding: "20px" }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "var(--text-muted)",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                marginBottom: 14,
              }}
            >
              Session
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Questions", value: interviewMemory.questionCount },
                {
                  label: "Avg Technical",
                  value: interviewMemory.questionCount
                    ? `${interviewMemory.averageTechnicalScore.toFixed(1)}/10`
                    : "—",
                },
                {
                  label: "Avg Comm.",
                  value: interviewMemory.questionCount
                    ? `${interviewMemory.averageCommunicationScore.toFixed(1)}/10`
                    : "—",
                },
              ].map(({ label, value }) => (
                <div
                  key={label}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
                    {label}
                  </span>
                  <span
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "var(--text-h)",
                    }}
                  >
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Tips */}
          <div
            style={{
              padding: "16px",
              borderRadius: "var(--radius)",
              background: "rgba(99,102,241,.07)",
              border: "1px solid rgba(99,102,241,.18)",
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "#818cf8",
                marginBottom: 8,
              }}
            >
              💡 Tips
            </div>
            <ul
              style={{
                margin: 0,
                paddingLeft: 18,
                color: "var(--text-muted)",
                fontSize: 13,
                lineHeight: 1.7,
              }}
            >
              <li>Speak clearly and at a normal pace.</li>
              <li>Silence is auto-detected after ~4 s.</li>
              <li>Structure answers with STAR method.</li>
            </ul>
          </div>
        </div>
      </main>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

export default Interview;
