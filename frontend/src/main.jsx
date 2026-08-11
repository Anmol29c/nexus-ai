import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

// =========================
// API CONFIG
// =========================

const API =
  import.meta.env.VITE_API_URL ||
  "http://127.0.0.1:8000";

// =========================
// ERROR MESSAGE HELPER
// =========================

function getErrorMessage(data, fallback = "Something went wrong.") {
  if (!data) {
    return fallback;
  }

  // Simple string
  if (typeof data === "string") {
    return data;
  }

  // FastAPI detail as string
  if (typeof data.detail === "string") {
    return data.detail;
  }

  // Normal backend error
  if (typeof data.error === "string") {
    return data.error;
  }

  // FastAPI validation errors
  if (Array.isArray(data.detail)) {
    return data.detail
      .map((item) => {
        if (typeof item === "string") {
          return item;
        }

        if (item && item.msg) {
          const location = Array.isArray(item.loc)
            ? item.loc[item.loc.length - 1]
            : "";

          return location
            ? `${location}: ${item.msg}`
            : item.msg;
        }

        try {
          return JSON.stringify(item);
        } catch {
          return "Validation error";
        }
      })
      .join(", ");
  }

  // Object error
  if (
    data.detail &&
    typeof data.detail === "object"
  ) {
    try {
      return JSON.stringify(data.detail);
    } catch {
      return fallback;
    }
  }

  if (
    data.error &&
    typeof data.error === "object"
  ) {
    try {
      return JSON.stringify(data.error);
    } catch {
      return fallback;
    }
  }

  return fallback;
}

// =========================
// APP
// =========================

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

  // =========================
  // LOGIN / SIGNUP
  // =========================

  async function authenticate() {
    if (!email.trim() || !password.trim()) {
      setError(
        "Email and password are required."
      );
      return;
    }

    if (
      mode === "signup" &&
      password.length < 8
    ) {
      setError(
        "Password must be at least 8 characters."
      );
      return;
    }

    setAuthLoading(true);
    setError("");

    try {
      const endpoint =
        mode === "login"
          ? "/api/auth/login"
          : "/api/auth/signup";

      const response = await fetch(
        `${API}${endpoint}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            "Authentication failed."
          )
        );
      }

      if (!data.token) {
        throw new Error(
          "Backend did not return a token."
        );
      }

      localStorage.setItem(
        "nexus_token",
        data.token
      );

      setToken(data.token);
      setPassword("");
      setError("");
    } catch (err) {
      console.error("AUTH ERROR:", err);

      setError(
        err.message ||
          "Unable to connect to backend."
      );
    } finally {
      setAuthLoading(false);
    }
  }

  // =========================
  // LOGOUT
  // =========================

  function logout() {
    localStorage.removeItem("nexus_token");

    setToken("");
    setResult("");
    setPrompt("");
    setReports([]);
    setError("");
  }

  // =========================
  // AI ANALYSIS
  // =========================

  async function analyze() {
    if (!prompt.trim()) {
      setError(
        "Enter something to analyze."
      );
      return;
    }

    setLoading(true);
    setError("");
    setResult("");

    try {
      const response = await fetch(
        `${API}/api/analyze`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            prompt: prompt.trim(),
          }),
        }
      );

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          getErrorMessage(
            data,
            "AI analysis failed."
          )
        );
      }

      // Make sure result is displayed safely
      if (
        typeof data.result === "string"
      ) {
        setResult(data.result);
      } else if (data.result) {
        try {
          setResult(
            JSON.stringify(
              data.result,
              null,
              2
            )
          );
        } catch {
          setResult(
            "AI returned an invalid result."
          );
        }
      } else {
        setResult(
          "AI returned an empty response."
        );
      }
    } catch (err) {
      console.error(
        "ANALYZE ERROR:",
        err
      );

      setError(
        err.message ||
          "Backend connection failed."
      );
    } finally {
      setLoading(false);
    }
  }

  // =========================
  // SAVE REPORT
  // =========================

  async function saveReport() {
    if (!result || !prompt.trim()) {
      setError(
        "Run an analysis before saving a report."
      );
      return;
    }

    if (!token) {
      setError(
        "Please login first."
      );
      return;
    }

    setError("");

    try {
      const response = await fetch(
        `${API}/api/reports`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
            Authorization:
              `Bearer ${token}`,
          },
          body: JSON.stringify({
            prompt: prompt.trim(),
            result,
          }),
        }
      );

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          getErrorMessage(
            data,
            "Unable to save report."
          )
        );
      }

      await loadReports();

      setError("");
    } catch (err) {
      console.error(
        "SAVE REPORT ERROR:",
        err
      );

      setError(
        err.message ||
          "Unable to save report."
      );
    }
  }

  // =========================
  // LOAD REPORTS
  // =========================

  async function loadReports() {
    if (!token) {
      return;
    }

    setReportsLoading(true);

    try {
      const response = await fetch(
        `${API}/api/reports`,
        {
          method: "GET",
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data,
            "Unable to load reports."
          )
        );
      }

      if (
        Array.isArray(data.reports)
      ) {
        setReports(data.reports);
      } else {
        setReports([]);
      }
    } catch (err) {
      console.error(
        "LOAD REPORTS ERROR:",
        err
      );

      setError(
        err.message ||
          "Unable to load reports."
      );
    } finally {
      setReportsLoading(false);
    }
  }

  // =========================
  // DELETE REPORT
  // =========================

  async function deleteReport(id) {
    if (!token) {
      return;
    }

    try {
      const response = await fetch(
        `${API}/api/reports/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      );

      let data = {};

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          getErrorMessage(
            data,
            "Unable to delete report."
          )
        );
      }

      await loadReports();
    } catch (err) {
      console.error(
        "DELETE REPORT ERROR:",
        err
      );

      setError(
        err.message ||
          "Unable to delete report."
      );
    }
  }

  // =========================
  // OPEN REPORT
  // =========================

  function openReport(report) {
    setPrompt(
      typeof report.prompt === "string"
        ? report.prompt
        : ""
    );

    setResult(
      typeof report.result === "string"
        ? report.result
        : JSON.stringify(
            report.result || "",
            null,
            2
          )
    );

    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // =========================
  // LOAD REPORTS AFTER LOGIN
  // =========================

  useEffect(() => {
    if (token) {
      loadReports();
    }
  }, [token]);

  // =========================
  // AUTH PAGE
  // =========================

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

            <div className="auth-logo">
              ✦
            </div>

            <p className="eyebrow">
              INTELLIGENCE PLATFORM
            </p>

            <h1>
              Think deeper.
              <br />
              <span>
                Build smarter.
              </span>
            </h1>

            <p className="auth-subtitle">
              Access your private AI
              intelligence workspace.
            </p>

            <div className="auth-tabs">

              <button
                className={
                  mode === "login"
                    ? "active"
                    : ""
                }
                onClick={() => {
                  setMode("login");
                  setError("");
                }}
              >
                LOGIN
              </button>

              <button
                className={
                  mode === "signup"
                    ? "active"
                    : ""
                }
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
              onChange={(e) =>
                setEmail(e.target.value)
              }
              onKeyDown={(e) => {
                if (
                  e.key === "Enter"
                ) {
                  authenticate();
                }
              }}
            />

            <input
              type="password"
              placeholder="Password — minimum 8 characters"
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
              onKeyDown={(e) => {
                if (
                  e.key === "Enter"
                ) {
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

  // =========================
  // DASHBOARD
  // =========================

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

        {/* HERO */}

        <section className="hero">

          <p className="eyebrow">
            INTELLIGENCE WORKSPACE
          </p>

          <h1>
            Think deeper.
            <br />
            <span>
              Build smarter.
            </span>
          </h1>

          <p className="subtitle">
            AI-powered analysis engine
            for research, ideas,
            decisions and strategy.
          </p>

        </section>

        {/* GLOBAL ERROR */}

        {error && (
          <div className="error-box global-error">
            {error}
          </div>
        )}

        {/* WORKSPACE */}

        <section className="workspace">

          {/* INPUT */}

          <div className="input-card">

            <div className="card-heading">

              <span>
                01
              </span>

              <label>
                WHAT DO YOU WANT TO ANALYZE?
              </label>

            </div>

            <textarea
              value={prompt}
              onChange={(e) =>
                setPrompt(
                  e.target.value
                )
              }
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

          {/* RESULT */}

          <div className="result-card">

            <div className="result-header">

              <span>
                AI INTELLIGENCE REPORT
              </span>

              <span className="live">

                <span className="status-dot" />

                LIVE

              </span>

            </div>

            <div className="result">

              {loading ? (

                <div className="empty">

                  <div className="orb pulse">
                    ✦
                  </div>

                  <h3>
                    Processing intelligence
                  </h3>

                  <p>
                    NEXUS AI is analyzing
                    your request...
                  </p>

                </div>

              ) : result ? (

                <pre>
                  {result}
                </pre>

              ) : (

                <div className="empty">

                  <div className="orb">
                    ✦
                  </div>

                  <h3>
                    Awaiting intelligence request
                  </h3>

                  <p>
                    Your AI analysis will
                    appear here.
                  </p>

                </div>

              )}

            </div>

            {/* RESULT ACTIONS */}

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
                    setError("");
                  }}
                >
                  NEW ANALYSIS
                </button>

              </div>
            )}

          </div>

        </section>

        {/* REPORTS */}

        <section className="reports-section">

          <div className="section-header">

            <div>

              <p className="eyebrow">
                PRIVATE INTELLIGENCE VAULT
              </p>

              <h2>
                Saved Reports
              </h2>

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

          {/* NO REPORTS */}

          {reports.length === 0 ? (

            <div className="empty-reports">

              <div className="orb">
                ◈
              </div>

              <h3>
                No saved reports yet
              </h3>

              <p>
                Run an analysis and
                save it to build your
                intelligence history.
              </p>

            </div>

          ) : (

            <div className="reports-grid">

              {reports.map((report) => {

                const reportPrompt =
                  typeof report.prompt ===
                  "string"
                    ? report.prompt
                    : "Untitled report";

                const reportResult =
                  typeof report.result ===
                  "string"
                    ? report.result
                    : JSON.stringify(
                        report.result || "",
                        null,
                        2
                      );

                return (
                  <article
                    className="report-item"
                    key={report.id}
                  >

                    <div className="report-number">
                      #{report.id}
                    </div>

                    <h3>
                      {reportPrompt}
                    </h3>

                    <p>
                      {reportResult.length >
                      180
                        ? `${reportResult.slice(
                            0,
                            180
                          )}...`
                        : reportResult}
                    </p>

                    <div className="report-actions">

                      <button
                        className="secondary-btn"
                        onClick={() =>
                          openReport(
                            report
                          )
                        }
                      >
                        OPEN
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() =>
                          deleteReport(
                            report.id
                          )
                        }
                      >
                        DELETE
                      </button>

                    </div>

                  </article>
                );
              })}

            </div>

          )}

        </section>

      </main>

    </div>
  );
}

// =========================
// START APP
// =========================

createRoot(
  document.getElementById("root")
).render(
  <App />
);