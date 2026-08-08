import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  async function analyze() {
    if (!prompt.trim()) return;

    setLoading(true);
    setResult("");

    try {
      const res = await fetch("https://nexus-ai-api-zj4r.onrender.com/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ prompt })
      });

      const data = await res.json();

      if (data.success) {
        setResult(data.result);
      } else {
        setResult("⚠️ " + data.error);
      }
    } catch (error) {
      setResult("❌ Backend connection failed.");
    }

    setLoading(false);
  }

  return (
    <div className="app">
      <nav>
        <div className="logo">NEXUS<span>AI</span></div>
        <div className="status">
          <i></i> AI ENGINE ONLINE
        </div>
      </nav>

      <main>
        <section className="hero">
          <p className="eyebrow">INTELLIGENCE WORKSPACE</p>
          <h1>Think deeper.<br/><span>Build smarter.</span></h1>
          <p className="subtitle">
            AI-powered analysis engine for research, ideas, decisions and strategy.
          </p>
        </section>

        <section className="workspace">
          <div className="input-card">
            <label>WHAT DO YOU WANT TO ANALYZE?</label>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Example: Analyze the market opportunity for an AI-powered fitness SaaS..."
            />

            <button onClick={analyze} disabled={loading}>
              {loading ? "ANALYZING..." : "RUN AI ANALYSIS →"}
            </button>
          </div>

          <div className="result-card">
            <div className="result-header">
              <span>AI INTELLIGENCE REPORT</span>
              <span className="live">● LIVE</span>
            </div>

            <div className="result">
              {result ? (
                <pre>{result}</pre>
              ) : (
                <div className="empty">
                  <div className="orb">✦</div>
                  <h3>Awaiting intelligence request</h3>
                  <p>Your AI analysis will appear here.</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
