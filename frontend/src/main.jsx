import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const API = "https://nexus-ai-api-zj4r.onrender.com";

function App() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [token, setToken] = useState(
    () => localStorage.getItem("nexus_token") || ""
  );

  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [error, setError] = useState("");

  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(false);

  async function authenticate() {
    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }

    setAuthLoading(true);
    setError("");

    try {
      const endpoint =
        mode === "login"
          ? "/api/auth/login"
          : "/api/auth/signup";

      const response = await fetch(`${API}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Authentication failed."
        );
      }

      localStorage.setItem("nexus_token", data.token);
      setToken(data.token);
      setPassword("");
      setError("");
    } catch (err) {
      setError(err.message || "Unable to connect to backend.");
    } finally {
      setAuthLoading(false);
    }
  }

  function logout() {
    localStorage.removeItem("nexus_token");
    setToken("");
    setResult("");
    setReports([]);
  }

  async function analyze() {
    if (!prompt.trim()) {
      setError("Enter something to analyze.");
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const response = await fetch(`${API}/api/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "AI analysis failed."
        );
      }

      setResult(data.result);
    } catch (err) {
      setError(
        err.message || "Backend connection failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function saveReport() {
    if (!result || !prompt.trim()) {
      setError("Run an analysis before saving a report.");
      return;
    }

    setError("");

    try {
      const response = await fetch(`${API}/api/reports`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          result,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.detail || data.error || "Unable to save report."
        );
      }

      await loadReports();
      setError("");
    } catch (err) {
      setError(err.message || "Unable to save report.");
    }
  }

  async function loadReports() {
    if (!token) return;

    setReportsLoading(true);

    try {
      const response = await fetch(`${API}/api/reports`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to load reports."
        );
      }

      setReports(data.reports || []);
    } catch (err) {
      setError(err.message || "Unable to load reports.");
    } finally {
      setReportsLoading(false);
    }
  }

  async function deleteReport(id) {
    try {
      const response = await fetch(
        `${API}/api/reports/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.detail || "Unable to delete report."
        );
      }

      await loadReports();
    } catch (err) {
      setError(err.message || "Unable to delete report.");
    }
  }

  function openReport(report) {
    setPrompt(report.prompt);
    setResult(report.result);
    setError("");
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  useEffect(() => {
    if (token) {
      loadReports();
    }
  }, [token]);

  if (!token) {
    return (
      <div className="app">
        <header className="topbar">
          <div className="brand">
            NEXUS<span>AI</span>
          </div>

          <div className="status">
            <span className="status-dot" />
            AI ENGINE ONLINE
          </div>
        </header>

        <main className="auth-page">
          <div className="auth-card">
            <div className="auth-logo">✦</div>

            <p className="eyebrow">
              INTELLIGENCE PLATFORM
            </p>

            <h1>
              Think deeper.
              <br />
              <span>Build smarter.</span>
            </h1>

            <p className="auth-subtitle">
              Access your private AI intelligence workspace.
            </p>

            <div className="auth-tabs">
              <button
                className={mode === "login" ? "active" : ""}
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
              >
                LOGIN
              </button>

              <button
                className={mode === "signup" ? "active" : ""}
                onClick={() => {
                  setMode("signup");
                  setError("");
                }}
              >
                CREATE ACCOUNT
              </button>
            </div>

            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password — minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  authenticate();
                }
              }}
            />

            {error && (
              <div className="error-box">
                {error}
              </div>
            )}

            <button
              className="primary-btn"
              onClick={authenticate}
              disabled={authLoading}
            >
              {authLoading
                ? "CONNECTING..."
                : mode === "login"
                ? "ENTER NEXUS →"
                : "CREATE NEXUS ACCOUNT →"}
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          NEXUS<span>AI</span>
        </div>

        <div className="top-actions">
          <div className="status">
            <span className="status-dot" />
            AI ENGINE ONLINE
          </div>

          <button
            className="logout-btn"
            onClick={logout}
          >
            LOGOUT
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
          <p className="eyebrow">
            INTELLIGENCE WORKSPACE
          </p>

          <h1>
            Think deeper.
            <br />
            <span>Build smarter.</span>
          </h1>

          <p className="subtitle">
            AI-powered analysis engine for research,
            ideas, decisions and strategy.
          </p>
        </section>

        {error && (
          <div className="error-box global-error">
            {error}
          </div>
        )}

        <section className="workspace">
          <div className="input-card">
            <div className="card-heading">
              <span>01</span>
              <label>WHAT DO YOU WANT TO ANALYZE?</label>
            </div>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Example: Analyze the market opportunity for an AI-powered fitness SaaS..."
            />

            <button
              className="primary-btn"
              onClick={analyze}
              disabled={loading}
            >
              {loading
                ? "ANALYZING..."
                : "RUN AI ANALYSIS →"}
            </button>
          </div>

          <div className="result-card">
            <div className="result-header">
              <span>AI INTELLIGENCE REPORT</span>

              <span className="live">
                <span className="status-dot" />
                LIVE
              </span>
            </div>

            <div className="result">
              {loading ? (
                <div className="empty">
                  <div className="orb pulse">✦</div>
                  <h3>Processing intelligence</h3>
                  <p>
                    NEXUS AI is analyzing your request...
                  </p>
                </div>
              ) : result ? (
                <pre>{result}</pre>
              ) : (
                <div className="empty">
                  <div className="orb">✦</div>
                  <h3>
                    Awaiting intelligence request
                  </h3>
                  <p>
                    Your AI analysis will appear here.
                  </p>
                </div>
              )}
            </div>

            {result && !loading && (
              <div className="result-actions">
                <button
                  className="secondary-btn"
                  onClick={saveReport}
                >
                  SAVE REPORT
                </button>

                <button
                  className="secondary-btn"
                  onClick={() => {
                    setPrompt("");
                    setResult("");
                  }}
                >
                  NEW ANALYSIS
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="reports-section">
          <div className="section-header">
            <div>
              <p className="eyebrow">
                PRIVATE INTELLIGENCE VAULT
              </p>

              <h2>Saved Reports</h2>
            </div>

            <button
              className="secondary-btn"
              onClick={loadReports}
              disabled={reportsLoading}
            >
              {reportsLoading
                ? "LOADING..."
                : "REFRESH"}
            </button>
          </div>

          {reports.length === 0 ? (
            <div className="empty-reports">
              <div className="orb">◈</div>
              <h3>No saved reports yet</h3>
              <p>
                Run an analysis and save it to build
                your intelligence history.
              </p>
            </div>
          ) : (
            <div className="reports-grid">
              {reports.map((report) => (
                <article
                  className="report-item"
                  key={report.id}
                >
                  <div className="report-number">
                    #{report.id}
                  </div>

                  <h3>{report.prompt}</h3>

                  <p>
                    {report.result.length > 180
                      ? `${report.result.slice(
                          0,
                          180
                        )}...`
                      : report.result}
                  </p>

                  <div className="report-actions">
                    <button
                      className="secondary-btn"
                      onClick={() =>
                        openReport(report)
                      }
                    >
                      OPEN
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() =>
                        deleteReport(report.id)
                      }
                    >
                      DELETE
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

createRoot(
  document.getElementById("root")
).render(<App />);