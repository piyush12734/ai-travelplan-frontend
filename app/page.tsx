"use client";
import { useState, useEffect } from "react";

type Plan = {
  name: string;
  days: number;
  summary: string;
  activities: string[];
  local_food: string[];
  tip: string;
  best_season: string;
};

type HistoryItem = {
  city: string;
  days: number;
  plan: Plan;
};

const AGENTS = [
  { icon: "🔍", label: "Research Agent", sub: "Studying city culture & customs" },
  { icon: "🎯", label: "Activities Agent", sub: "Finding best things to do" },
  { icon: "💡", label: "Recommendation Agent", sub: "Crafting your perfect plan" },
];

export default function Home() {
  const [city, setCity] = useState("");
  const [days, setDays] = useState("");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeAgent, setActiveAgent] = useState(-1);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("tripHistory");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveToHistory = (city: string, days: number, plan: Plan) => {
    const newItem: HistoryItem = { city, days, plan };
    const updated = [newItem, ...history.filter((h) => h.city !== city)].slice(0, 5);
    setHistory(updated);
    localStorage.setItem("tripHistory", JSON.stringify(updated));
  };

  const handleSubmit = async () => {
    if (!city || !days) { setError("Please enter both city and days."); return; }
    setError("");
    setLoading(true);
    setPlan(null);
    setActiveAgent(0);
    setTimeout(() => setActiveAgent(1), 3000);
    setTimeout(() => setActiveAgent(2), 6000);
    try {
      const res = await fetch(`https://ai-travelplan-backend.onrender.com/plan?city=${city}&days=${days}`);
      const data = await res.json();
      setPlan(data);
      saveToHistory(city, parseInt(days), data);
    } catch {
      setError("Cannot connect to backend. Make sure FastAPI is running.");
    } finally {
      setLoading(false);
      setActiveAgent(-1);
    }
  };

  return (
    <main style={{ minHeight: "100vh", background: "#080808", color: "#fff", fontFamily: "system-ui, sans-serif" }}>

      {/* Navbar */}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 32px", borderBottom: "0.5px solid #1f1f1f" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#6366f1" }} />
          <span style={{ fontSize: 15, fontWeight: 500 }}>AI TravelPlan</span>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#111", border: "0.5px solid #6366f1", color: "#6366f1" }}>
            Multi-agent
          </span>
          {history.length > 0 && (
            <button onClick={() => setShowHistory(!showHistory)}
              style={{ fontSize: 12, padding: "4px 12px", borderRadius: 8, background: "#111", border: "0.5px solid #333", color: "#888", cursor: "pointer" }}>
              {showHistory ? "Hide" : "Recent trips"} ({history.length})
            </button>
          )}
        </div>
      </nav>

      {/* Hero */}
      <div style={{ textAlign: "center", padding: "72px 32px 48px" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, padding: "4px 12px", borderRadius: 20, background: "#111", border: "0.5px solid #333", color: "#666", marginBottom: 24 }}>
          ✦ Powered by LangGraph + GROQ
        </div>
        <h1 style={{ fontSize: 52, fontWeight: 500, letterSpacing: -2, lineHeight: 1.1, marginBottom: 16 }}>
          Plan your trip with<br />
          <span style={{ color: "#6366f1" }}>AI agents</span>
        </h1>
        <p style={{ fontSize: 16, color: "#555", maxWidth: 440, margin: "0 auto 40px" }}>
          Three specialized agents research, discover activities, and craft your perfect itinerary.
        </p>

        {/* Search Box */}
        <div style={{ maxWidth: 520, margin: "0 auto", background: "#111", border: "0.5px solid #222", borderRadius: 16, padding: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 100px", gap: 10, marginBottom: 10 }}>
            <input value={city} onChange={e => setCity(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              placeholder="Where do you want to go?"
              style={{ background: "#0a0a0a", border: "0.5px solid #333", borderRadius: 10, padding: "12px 16px", color: "#fff", fontSize: 14, outline: "none", width: "100%" }} />
            <input value={days} onChange={e => setDays(e.target.value)}
              placeholder="Days"
              type="number"
              style={{ background: "#0a0a0a", border: "0.5px solid #333", borderRadius: 10, padding: "12px 16px", color: "#fff", fontSize: 14, outline: "none", width: "100%" }} />
          </div>
          {error && <p style={{ fontSize: 12, color: "#ef4444", marginBottom: 10 }}>{error}</p>}
          <button onClick={handleSubmit} disabled={loading}
            style={{ width: "100%", padding: "13px", background: loading ? "#2a2a2e" : "#6366f1", color: "#fff", border: "none", borderRadius: 10, fontSize: 15, fontWeight: 500, cursor: loading ? "not-allowed" : "pointer", marginBottom: 14 }}>
            {loading ? "Planning your trip..." : "✈ Plan my trip"}
          </button>
          <div style={{ display: "flex", gap: 8, justifyContent: "center", flexWrap: "wrap" }}>
            {AGENTS.map((a, i) => (
              <div key={i} style={{ fontSize: 11, padding: "3px 10px", borderRadius: 20, background: "#0a0a0a", border: "0.5px solid #222", color: "#555" }}>
                {a.icon} {a.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 760, margin: "0 auto", padding: "0 24px 64px" }}>

        {/* Trip History */}
        {showHistory && history.length > 0 && (
          <div style={{ background: "#111", border: "0.5px solid #222", borderRadius: 16, padding: 20, marginBottom: 20 }}>
            <div style={{ fontSize: 11, color: "#555", textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>Recent trips</div>
            {history.map((h, i) => (
              <div key={i} onClick={() => { setCity(h.city); setDays(String(h.days)); setPlan(h.plan); setShowHistory(false); }}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: i < history.length - 1 ? "0.5px solid #1a1a1a" : "none", cursor: "pointer" }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500, color: "#ccc" }}>{h.city}</div>
                  <div style={{ fontSize: 12, color: "#555", marginTop: 2 }}>{h.days} days · {h.plan.best_season}</div>
                </div>
                <span style={{ fontSize: 12, color: "#6366f1" }}>View →</span>
              </div>
            ))}
          </div>
        )}

        {/* Agent Loading */}
        {loading && (
          <div style={{ background: "#111", border: "0.5px solid #222", borderRadius: 16, padding: 24, marginBottom: 20 }}>
            <div style={{ fontSize: 13, color: "#555", marginBottom: 16 }}>Agents working on {city}...</div>
            {AGENTS.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: i < 2 ? "0.5px solid #1a1a1a" : "none" }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15,
                  background: i < activeAgent ? "#0d2818" : i === activeAgent ? "#1a1a2e" : "#0a0a0a",
                  border: i === activeAgent ? "0.5px solid #6366f1" : "0.5px solid #1a1a1a"
                }}>
                  {i < activeAgent ? "✓" : a.icon}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: i <= activeAgent ? "#fff" : "#444" }}>{a.label}</div>
                  <div style={{ fontSize: 11, color: "#555", marginTop: 2 }}>{i === activeAgent ? a.sub : i < activeAgent ? "Done" : "Waiting..."}</div>
                </div>
                {i === activeAgent && (
                  <div style={{ marginLeft: "auto", width: 16, height: 16, border: "2px solid #6366f1", borderTop: "2px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                )}
              </div>
            ))}
            <div style={{ height: 2, background: "#1a1a1a", borderRadius: 1, marginTop: 14 }}>
              <div style={{ height: "100%", background: "#6366f1", borderRadius: 1, width: `${((activeAgent + 1) / 3) * 100}%`, transition: "width 0.5s" }} />
            </div>
          </div>
        )}

        {/* Results */}
        {plan && !loading && (
          <div>
            {/* City Header */}
            <div style={{ background: "#111", border: "0.5px solid #222", borderRadius: 16, padding: 28, marginBottom: 14 }}>
              <div style={{ fontSize: 38, fontWeight: 500, letterSpacing: -1, marginBottom: 10 }}>{plan.name}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                {[`${plan.days} days`, plan.best_season].map((m, i) => (
                  <span key={i} style={{ fontSize: 12, padding: "3px 10px", borderRadius: 20, background: "#1a1a1a", border: "0.5px solid #2a2a2a", color: "#888" }}>{m}</span>
                ))}
              </div>
              <p style={{ fontSize: 14, color: "#666", lineHeight: 1.7 }}>{plan.summary}</p>
            </div>

            {/* Activities */}
            <div style={{ background: "#111", border: "0.5px solid #222", borderRadius: 16, padding: 24, marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: "#555", textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 }}>🎯 Activities</div>
              {plan.activities.map((act, i) => (
                <div key={i} style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: i < plan.activities.length - 1 ? "0.5px solid #1a1a1a" : "none" }}>
                  <div style={{ width: 24, height: 24, borderRadius: 6, background: "#1a1a2e", color: "#6366f1", fontSize: 11, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                    {i + 1}
                  </div>
                  <span style={{ fontSize: 14, color: "#bbb", lineHeight: 1.6 }}>{act}</span>
                </div>
              ))}
            </div>

            {/* Food + Tip */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
              <div style={{ background: "#111", border: "0.5px solid #222", borderRadius: 16, padding: 24 }}>
                <div style={{ fontSize: 11, color: "#555", textTransform: "uppercase", letterSpacing: 1, marginBottom: 14 }}>🍜 Local food</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {plan.local_food.map((f, i) => (
                    <span key={i} style={{ fontSize: 13, padding: "6px 14px", borderRadius: 20, background: "#1a110a", border: "0.5px solid #3a2a1a", color: "#d97706" }}>{f}</span>
                  ))}
                </div>
              </div>
              <div style={{ background: "#0d150d", border: "0.5px solid #1a2e1a", borderRadius: 16, padding: 24 }}>
                <div style={{ fontSize: 11, color: "#555", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>💡 Travel tip</div>
                <p style={{ fontSize: 13, color: "#86efac", lineHeight: 1.7 }}>{plan.tip}</p>
              </div>
            </div>

          </div>
        )}
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </main>
  );
}