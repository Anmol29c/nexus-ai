import { useState } from "react";
import { ArrowUp, BrainCircuit, Check, ChevronDown, Command, Cpu, FlaskConical, GitBranch, Layers3, Menu, MessageSquareText, PanelLeftClose, Plus, Sparkles, Target, WandSparkles } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";
const roles = [
  { id: "researcher", name: "Researcher", desc: "Explore the problem", icon: FlaskConical },
  { id: "critic", name: "Critical analyst", desc: "Challenge assumptions", icon: Target },
  { id: "builder", name: "Builder", desc: "Create a practical plan", icon: GitBranch },
  { id: "synthesizer", name: "Final synthesis", desc: "Bring ideas together", icon: Layers3 },
];

export default function App() {
  const [prompt, setPrompt] = useState("");
  const [role, setRole] = useState("synthesizer");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  async function run() {
    if (prompt.trim().length < 3 || busy) return;
    setBusy(true); setError(""); setResult("");
    try {
      const response = await fetch(`${API}/api/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, role }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Request failed");
      setResult(data.text);
      setHistory((items) => [{ prompt, role, text: data.text }, ...items].slice(0, 8));
    } catch (err) {
      setError(err.message || "Could not reach the DualMind backend.");
    } finally { setBusy(false); }
  }

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark"><BrainCircuit size={21}/></div><span>dual<span className="muted-brand">mind</span><sup>AI</sup></span><button className="icon-btn side-toggle"><PanelLeftClose size={17}/></button></div>
      <button className="new-chat" onClick={() => {setPrompt("");setResult("");setError("");}}><Plus size={17}/> New session <span>⌘ K</span></button>
      <div className="side-label">WORKSPACE</div>
      <div className="side-link active"><MessageSquareText size={17}/> AI workspace</div>
      <div className="side-link"><Layers3 size={17}/> Projects <span className="soon">SOON</span></div>
      <div className="side-label recent-label">RECENT SESSIONS</div>
      {history.length ? history.map((item, i) => <button className="history-item" key={i} onClick={() => {setPrompt(item.prompt);setRole(item.role);setResult(item.text);}}>{item.prompt.slice(0, 30)}{item.prompt.length > 30 ? "…" : ""}</button>) : <div className="empty-history">Your sessions will appear here.</div>}
      <div className="sidebar-bottom"><div className="status-dot"></div><span>Gemini engine</span><span className="free-tag">FREE TIER</span></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb"><span>Workspace</span><span className="slash">/</span><b>AI command center</b></div><div className="top-actions"><span className="engine-pill"><span className="status-dot"></span> Gemini connected via backend</span><div className="avatar">DM</div></div><button className="mobile-menu"><Menu/></button></header>
      <section className="content">
        <div className="eyebrow"><span className="eyebrow-line"></span> MULTI-PERSPECTIVE INTELLIGENCE</div>
        <h1>Think beyond<br/><span>one perspective.</span></h1>
        <p className="intro">One question. Multiple ways to think. A clearer way forward.</p>
        <div className="role-grid">{roles.map(({id,name,desc,icon:Icon},i) => <button key={id} className={role===id?"role-card selected":"role-card"} onClick={()=>setRole(id)}><div className="role-top"><div className="role-icon"><Icon size={18}/></div><span className="role-number">0{i+1}</span></div><strong>{name}</strong><small>{desc}</small>{role===id&&<span className="selected-check"><Check size={12}/></span>}</button>)}</div>
        <div className="prompt-box"><div className="prompt-heading"><div><Sparkles size={15}/><span>YOUR OBJECTIVE</span></div><span className="private-label"><span className="status-dot"></span> PRIVATE SESSION</span></div><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&(e.ctrlKey||e.metaKey))run();}} placeholder="What are you trying to figure out, build, or solve?"/><div className="prompt-footer"><span><Command size={12}/> + Enter to run</span><button className="run-btn" onClick={run} disabled={busy||prompt.trim().length<3}>{busy?<><span className="spinner"/> Thinking</>:<>Run analysis <ArrowUp size={15}/></>}</button></div></div>
        {error&&<div className="notice error"><strong>Unable to run</strong><p>{error}</p></div>}
        {result&&<section className="result-card"><div className="result-head"><div className="result-title"><div className="role-icon"><WandSparkles size={17}/></div><div><strong>{roles.find(r=>r.id===role)?.name} response</strong><small>Generated with Gemini</small></div></div><button className="copy-btn" onClick={()=>navigator.clipboard?.writeText(result)}>Copy response</button></div><div className="result-text">{result}</div></section>}
        <div className="bottom-note"><Cpu size={14}/><span>Powered by Gemini · Multiple role perspectives · You stay in control</span></div>
      </section>
    </main>
  </div>;
}
