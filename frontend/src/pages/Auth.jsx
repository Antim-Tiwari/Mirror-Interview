import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { IconSparkles, IconCheck } from "../components/icons";

function Auth() {
  const { isAuthenticated, loading, signIn, signUp } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  if (loading) {
    return (
      <div
        className="noise-bg"
        style={{
          minHeight: "100svh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--text-muted)",
        }}
      >
        Loading...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setMessage("");
    setConfirmPassword("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (mode === "signup" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        const { error: signInError } = await signIn(email.trim(), password);
        if (signInError) {
          setError(signInError.message);
        }
      } else {
        const { data, error: signUpError } = await signUp(email.trim(), password);
        if (signUpError) {
          setError(signUpError.message);
        } else if (!data?.session) {
          setMessage(
            "Account created! Check your email to confirm your address, then sign in."
          );
          setMode("login");
          setConfirmPassword("");
        }
      }
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const highlights = [
    "Resume-tailored technical & behavioral questions",
    "Hands-free voice interviewing with silence detection",
    "Saved interview history, round scores & final reports",
  ];

  return (
    <div
      className="noise-bg"
      style={{
        minHeight: "100svh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 920,
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
          gap: 32,
          alignItems: "center",
        }}
      >
        {/* Left: Brand & Feature Overview */}
        <div style={{ padding: "8px 4px" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 20,
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: "var(--accent-g)",
                boxShadow: "var(--shadow-glow)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
              }}
            >
              <IconSparkles size={20} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 19, color: "var(--text-h)" }}>
              Mirror Interview
            </span>
          </div>

          <h1
            style={{
              fontSize: "clamp(1.85rem, 3.2vw, 2.5rem)",
              lineHeight: 1.18,
              marginBottom: 14,
            }}
          >
            Practice real interviews with{" "}
            <span className="grad-text">instant AI feedback</span>
          </h1>

          <p style={{ fontSize: 15, color: "var(--text)", marginBottom: 24, maxWidth: 420 }}>
            Upload your resume, choose a target role, and speak naturally. Track your
            scores and review every round in your personal history.
          </p>

          <div style={{ display: "grid", gap: 12 }}>
            {highlights.map((item) => (
              <div
                key={item}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 14,
                  color: "var(--text-h)",
                }}
              >
                <span
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 99,
                    background: "rgba(99, 102, 241, 0.16)",
                    border: "1px solid rgba(99, 102, 241, 0.35)",
                    color: "#818cf8",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <IconCheck size={13} />
                </span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div >

        {/* Right: Auth Card */}
        < div
          className="glass"
          style={{
            padding: 32,
            boxShadow: "var(--shadow)",
          }
          }
        >
          {/* Segmented Mode Tabs */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 6,
              padding: 4,
              borderRadius: 12,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid var(--border)",
              marginBottom: 24,
            }}
          >
            {
              [
                { id: "login", label: "Sign In" },
                { id: "signup", label: "Create Account" },
              ].map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchMode(tab.id)}
                    style={{
                      padding: "9px 12px",
                      borderRadius: 9,
                      border: "none",
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: "pointer",
                      color: active ? "white" : "var(--text)",
                      background: active ? "var(--accent-g)" : "transparent",
                      transition: "all 0.15s ease",
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })
            }
          </div >

          <h2 style={{ fontSize: 20, marginBottom: 6 }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h2>
          <p style={{ fontSize: 13, color: "var(--text)", margin: "0 0 20px" }}>
            {mode === "login"
              ? "Enter your credentials to access your dashboard."
              : "Sign up to save interviews, rounds, and final reports."}
          </p>

          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
            <div>
              <label
                htmlFor="auth-email"
                style={{
                  display: "block",
                  fontSize: 13,
                  fontWeight: 500,
                  color: "var(--text-h)",
                  marginBottom: 6,
                }}
              >
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  width: "100%",
                  padding: "11px 13px",
                  borderRadius: 10,
                  border: "1px solid var(--border)",
                  background: "var(--bg2)",
                  color: "var(--text-h)",
                  fontSize: 14,
                  outline: "none",
                }}
              />
            </div>

            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 6,
                }}
              >
                <label
                  htmlFor="auth-password"
                  style={{ fontSize: 13, fontWeight: 500, color: "var(--text-h)" }}
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#818cf8",
                    fontSize: 12,
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                style={{
                  width: "100%",
                  padding: "11px 13px",
                  borderRadius: 10,
                  border: "1px solid var(--border)",
                  background: "var(--bg2)",
                  color: "var(--text-h)",
                  fontSize: 14,
                  outline: "none",
                }}
              />
            </div>

            {mode === "signup" && (
              <div>
                <label
                  htmlFor="auth-confirm-password"
                  style={{
                    display: "block",
                    fontSize: 13,
                    fontWeight: 500,
                    color: "var(--text-h)",
                    marginBottom: 6,
                  }}
                >
                  Confirm password
                </label>
                <input
                  id="auth-confirm-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  style={{
                    width: "100%",
                    padding: "11px 13px",
                    borderRadius: 10,
                    border: "1px solid var(--border)",
                    background: "var(--bg2)",
                    color: "var(--text-h)",
                    fontSize: 14,
                    outline: "none",
                  }}
                />
              </div>
            )}

            {error && (
              <div
                style={{
                  fontSize: 13,
                  color: "#fca5a5",
                  background: "rgba(239, 68, 68, 0.12)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  borderRadius: 10,
                  padding: "10px 12px",
                }}
              >
                {error}
              </div>
            )}

            {message && (
              <div
                style={{
                  fontSize: 13,
                  color: "#6ee7b7",
                  background: "rgba(34, 197, 94, 0.12)",
                  border: "1px solid rgba(34, 197, 94, 0.3)",
                  borderRadius: 10,
                  padding: "10px 12px",
                }}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              style={{
                width: "100%",
                padding: "12px 16px",
                borderRadius: 10,
                border: "none",
                background: "var(--accent-g)",
                boxShadow: "var(--shadow-glow)",
                color: "white",
                fontWeight: 600,
                fontSize: 14,
                cursor: submitting ? "not-allowed" : "pointer",
                opacity: submitting ? 0.7 : 1,
                marginTop: 4,
              }}
            >
              {submitting
                ? "Please wait..."
                : mode === "login"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>
        </div >
      </div >
    </div >
  );
}

export default Auth;
