"use client";
import { useState, useEffect } from "react";
import { Fraunces, Inter, JetBrains_Mono } from "next/font/google";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

type Budget = {
  daily_estimate_usd: string;
  total_estimate_usd: string;
  breakdown: {
    accommodation: string;
    food: string;
    transport: string;
    activities: string;
  };
  note: string;
};

type WeatherDay = {
  date: string;
  high_c: number;
  low_c: number;
  precipitation_chance: number | null;
  condition: string;
};

type Weather = {
  location?: string;
  note?: string;
  forecast?: WeatherDay[];
  error?: string;
};

type Plan = {
  name: string;
  days: number;
  summary: string;
  activities: string[];
  local_food: string[];
  tip: string;
  best_season: string;
  budget?: Budget;
  weather?: Weather;
};

type HistoryItem = {
  city: string;
  days: number;
  month: string;
  budget: string;
  plan: Plan;
};

const AGENTS = [
  { icon: "◎", label: "Research Agent", sub: "Studying city culture & customs" },
  { icon: "◈", label: "Activities Agent", sub: "Finding best things to do" },
  { icon: "◐", label: "Weather Agent", sub: "Checking the forecast" },
  { icon: "◆", label: "Recommendation Agent", sub: "Crafting your perfect plan" },
];

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// ---- design tokens ----
const C = {
  bg: "#0A0D12",
  surface: "#12161D",
  surfaceRaised: "#161B23",
  border: "#1F252F",
  borderStrong: "#2B323F",
  text: "#EDEAE2",
  textDim: "#9BA1AC",
  textFaint: "#5D6470",
  gold: "#D9A441",
  goldBright: "#F0C368",
  blue: "#5B9BD1",
  blueDim: "#0E1B26",
  blueBorder: "#1F3247",
  green: "#7FAE8E",
  greenDim: "#0D1712",
  greenBorder: "#1D2D22",
  rust: "#BD6B3C",
  rustDim: "#17110B",
  rustBorder: "#2E2013",
};

export default function Home() {
  const [city, setCity] = useState("");
  const [days, setDays] = useState("");
  const [month, setMonth] = useState("");
  const [budget, setBudget] = useState("");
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

  const saveToHistory = (city: string, days: number, month: string, budget: string, plan: Plan) => {
    const newItem: HistoryItem = { city, days, month, budget, plan };
    const updated = [newItem, ...history.filter((h) => h.city !== city)].slice(0, 5);
    setHistory(updated);
    localStorage.setItem("tripHistory", JSON.stringify(updated));
  };

  const handleSubmit = async () => {
    if (!city || !days || !month || !budget) { setError("Please enter city, days, travel month, and your budget."); return; }
    setError("");
    setLoading(true);
    setPlan(null);
    setActiveAgent(0);
    setTimeout(() => setActiveAgent(1), 2500);
    setTimeout(() => setActiveAgent(2), 5000);
    setTimeout(() => setActiveAgent(3), 7500);
    try {
      const res = await fetch(`https://ai-travelplan-backend.onrender.com/plan?city=${city}&days=${days}&month=${month}&budget=${budget}`);
      const data = await res.json();
      setPlan(data);
      saveToHistory(city, parseInt(days), month, budget, data);
    } catch {
      setError("Cannot connect to backend. Make sure FastAPI is running.");
    } finally {
      setLoading(false);
      setActiveAgent(-1);
    }
  };

  return (
    <main
      className={`${fraunces.variable} ${inter.variable} ${mono.variable}`}
      style={{
        minHeight: "100vh",
        background: C.bg,
        color: C.text,
        fontFamily: "var(--font-body), system-ui, sans-serif",
      }}
    >
      {/* Navbar */}
      <nav style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 32px", borderBottom: `1px solid ${C.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="9.5" stroke={C.gold} strokeWidth="1.2" />
            <path d="M15.5 8.5L10.8 10.8L8.5 15.5L13.2 13.2L15.5 8.5Z" fill={C.gold} />
          </svg>
          <span style={{ fontFamily: "var(--font-display)", fontSize: 17, fontWeight: 500, letterSpacing: "-0.01em" }}>
            AI TravelPlan
          </span>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{
            fontFamily: "var(--font-mono)", fontSize: 10.5, letterSpacing: "0.04em", padding: "4px 11px", borderRadius: 20,
            background: "transparent", border: `1px solid ${C.borderStrong}`, color: C.textDim, textTransform: "uppercase",
          }}>
            Multi-agent system
          </span>
          {history.length > 0 && (
            <button onClick={() => setShowHistory(!showHistory)} className="af-btn-ghost"
              style={{ fontFamily: "var(--font-body)", fontSize: 12.5, padding: "6px 14px", borderRadius: 8, background: "transparent", border: `1px solid ${C.borderStrong}`, color: C.textDim, cursor: "pointer" }}>
              {showHistory ? "Hide" : "Recent trips"} ({history.length})
            </button>
          )}
        </div>
      </nav>

      {/* Hero */}
      <div className="af-hero-bg" style={{ textAlign: "center", padding: "84px 32px 52px", position: "relative" }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 7, fontFamily: "var(--font-mono)", fontSize: 11, letterSpacing: "0.03em", padding: "5px 13px", borderRadius: 20, background: C.surface, border: `1px solid ${C.borderStrong}`, color: C.textDim, marginBottom: 28 }}>
          <span style={{ color: C.gold }}>✦</span> Powered by LangGraph + Groq
        </div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(40px, 6vw, 58px)", fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1.08, marginBottom: 18 }}>
          Plan your trip with<br />
          <span style={{
            background: `linear-gradient(100deg, ${C.gold} 10%, ${C.goldBright} 45%, #E8875A 85%)`,
            WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", fontStyle: "italic",
          }}>AI agents</span>
        </h1>
        <p style={{ fontSize: 16, color: C.textDim, maxWidth: 460, margin: "0 auto 8px", lineHeight: 1.6 }}>
          Four specialized agents research, discover activities, check the weather, and craft your perfect itinerary.
        </p>

        <RouteIllustration gold={C.gold} rust="#E8875A" faint={C.border} />

        {/* Search Box */}
        <div style={{ maxWidth: 540, margin: "0 auto", background: C.surface, border: `1px solid ${C.border}`, borderRadius: 18, padding: 22, textAlign: "left", boxShadow: "0 24px 60px -20px rgba(0,0,0,0.6)" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10, marginBottom: 12 }}>
            <input
              className="af-input"
              value={city} onChange={e => setCity(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
              placeholder="Where do you want to go?"
              style={inputStyle()}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 76px 1fr", gap: 10 }}>
              <SelectField value={month} onChange={setMonth} placeholder="Travel month">
                {MONTHS.map((m) => <option key={m} value={m}>{m}</option>)}
              </SelectField>
              <input
                className="af-input"
                value={days} onChange={e => setDays(e.target.value)}
                placeholder="Days" type="number" min={1}
                style={inputStyle()}
              />
              <input
                className="af-input"
                value={budget} onChange={e => setBudget(e.target.value)}
                placeholder="Budget (₹)" type="number" min={0}
                style={inputStyle()}
              />
            </div>
          </div>
          {error && <p style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "#E27D6B", marginBottom: 12 }}>⚠ {error}</p>}
          <button onClick={handleSubmit} disabled={loading} className="af-btn-primary"
            style={{
              width: "100%", padding: "14px", background: loading ? C.surfaceRaised : C.gold,
              color: loading ? C.textFaint : "#0A0D12", border: "none", borderRadius: 11,
              fontFamily: "var(--font-body)", fontSize: 14.5, fontWeight: 600, letterSpacing: "0.01em",
              cursor: loading ? "not-allowed" : "pointer", marginBottom: 16, transition: "transform 0.15s ease, box-shadow 0.15s ease",
            }}>
            {loading ? "Planning your trip…" : "Plan my trip →"}
          </button>
          <div style={{ display: "flex", gap: 7, justifyContent: "center", flexWrap: "wrap" }}>
            {AGENTS.map((a, i) => (
              <div key={i} style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, padding: "4px 10px", borderRadius: 20, background: C.bg, border: `1px solid ${C.border}`, color: C.textFaint }}>
                {a.icon} {a.label}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 780, margin: "0 auto", padding: "0 24px 72px" }}>

        {/* Trip History */}
        {showHistory && history.length > 0 && (
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 22, marginBottom: 22 }}>
            <SectionLabel>Recent trips</SectionLabel>
            {history.map((h, i) => (
              <div key={i} onClick={() => { setCity(h.city); setDays(String(h.days)); setMonth(h.month); setBudget(h.budget); setPlan(h.plan); setShowHistory(false); }}
                className="af-history-row"
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 4px", borderBottom: i < history.length - 1 ? `1px solid ${C.border}` : "none", cursor: "pointer", borderRadius: 8 }}>
                <div>
                  <div style={{ fontSize: 14.5, fontWeight: 500, color: C.text }}>{h.city}</div>
                  <div style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: C.textFaint, marginTop: 3 }}>{h.days} days · {h.month} · ₹{h.budget}</div>
                </div>
                <span style={{ fontSize: 12, color: C.gold }}>View →</span>
              </div>
            ))}
          </div>
        )}

        {/* Agent Loading */}
        {loading && (
          <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 26, marginBottom: 22 }}>
            <div style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: C.textFaint, marginBottom: 18 }}>Agents working on {city}…</div>
            {AGENTS.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 14, padding: "11px 0", borderBottom: i < AGENTS.length - 1 ? `1px solid ${C.border}` : "none" }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15,
                  background: i < activeAgent ? C.greenDim : i === activeAgent ? "#1A1710" : C.bg,
                  border: i === activeAgent ? `1px solid ${C.gold}` : `1px solid ${C.border}`,
                  color: i < activeAgent ? C.green : i === activeAgent ? C.gold : C.textFaint,
                  transition: "all 0.3s ease",
                }}>
                  {i < activeAgent ? "✓" : a.icon}
                </div>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 500, color: i <= activeAgent ? C.text : C.textFaint }}>{a.label}</div>
                  <div style={{ fontSize: 11.5, color: C.textFaint, marginTop: 2 }}>{i === activeAgent ? a.sub : i < activeAgent ? "Done" : "Waiting…"}</div>
                </div>
                {i === activeAgent && (
                  <div style={{ marginLeft: "auto", width: 15, height: 15, border: `2px solid ${C.gold}`, borderTop: "2px solid transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                )}
              </div>
            ))}
            <div style={{ height: 3, background: C.border, borderRadius: 2, marginTop: 16, overflow: "hidden" }}>
              <div style={{ height: "100%", background: `linear-gradient(90deg, ${C.gold}, ${C.goldBright})`, borderRadius: 2, width: `${((activeAgent + 1) / AGENTS.length) * 100}%`, transition: "width 0.6s ease" }} />
            </div>
          </div>
        )}

        {/* Results */}
        {plan && !loading && (
          <div className="af-fade-in">
            {/* City Header */}
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 30, marginBottom: 16 }}>
              <div style={{ fontFamily: "var(--font-display)", fontSize: 40, fontWeight: 500, letterSpacing: "-0.01em", marginBottom: 12 }}>{plan.name}</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                {[`${plan.days} days`, month && `Traveling in ${month}`, budget && `Budget ₹${budget}`, plan.best_season].filter(Boolean).map((m, i) => (
                  <Badge key={i}>{m}</Badge>
                ))}
              </div>
              <p style={{ fontSize: 14.5, color: C.textDim, lineHeight: 1.75, maxWidth: 620 }}>{plan.summary}</p>
            </div>

            {/* Weather */}
            {plan.weather && (
              <div style={{ background: C.blueDim, border: `1px solid ${C.blueBorder}`, borderRadius: 16, padding: 26, marginBottom: 16 }}>
                <SectionLabel color={C.blue}>◐ Weather {plan.weather.location ? `— ${plan.weather.location}` : ""}</SectionLabel>
                {plan.weather.error ? (
                  <p style={{ fontSize: 13, color: C.textFaint }}>{plan.weather.error}</p>
                ) : (
                  <>
                    <div style={{ display: "flex", gap: 10, overflowX: "auto", paddingBottom: 6 }}>
                      {plan.weather.forecast?.map((d, i) => (
                        <div key={i} style={{ flexShrink: 0, minWidth: 92, background: "#0B1520", border: `1px solid ${C.blueBorder}`, borderRadius: 12, padding: "12px 13px", textAlign: "center" }}>
                          <div style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "#6FA0C4", marginBottom: 6 }}>
                            {new Date(d.date).toLocaleDateString(undefined, { weekday: "short", day: "numeric" })}
                          </div>
                          <div style={{ fontFamily: "var(--font-mono)", fontSize: 14, color: C.text, fontWeight: 500 }}>{Math.round(d.high_c)}° / {Math.round(d.low_c)}°</div>
                          <div style={{ fontSize: 10.5, color: "#7BA3C6", marginTop: 6 }}>{d.condition}</div>
                          {d.precipitation_chance !== null && (
                            <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#6FA0C4", marginTop: 4 }}>{d.precipitation_chance}% rain</div>
                          )}
                        </div>
                      ))}
                    </div>
                    {plan.weather.note && (
                      <p style={{ fontSize: 11.5, color: "#5A7A94", marginTop: 14, lineHeight: 1.6 }}>{plan.weather.note}</p>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Budget */}
            {plan.budget && (
              <div style={{ background: C.rustDim, border: `1px solid ${C.rustBorder}`, borderRadius: 16, padding: 26, marginBottom: 16 }}>
                <SectionLabel color={C.gold}>◆ Budget estimate</SectionLabel>
                <div style={{ display: "flex", gap: 28, flexWrap: "wrap", marginBottom: 18 }}>
                  <div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "#A87B3F", textTransform: "uppercase", letterSpacing: "0.04em" }}>Per day</div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 500, color: C.goldBright, marginTop: 4 }}>₹{plan.budget.daily_estimate_usd}</div>
                  </div>
                  <div>
                    <div style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, color: "#A87B3F", textTransform: "uppercase", letterSpacing: "0.04em" }}>Total · {plan.days} days</div>
                    <div style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 500, color: C.goldBright, marginTop: 4 }}>₹{plan.budget.total_estimate_usd}</div>
                  </div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
                  {Object.entries(plan.budget.breakdown).map(([key, val], i) => (
                    <div key={i} style={{ background: "#1C130A", border: `1px solid #2E2013`, borderRadius: 10, padding: "11px 13px" }}>
                      <div style={{ fontFamily: "var(--font-mono)", fontSize: 10, color: "#8A6530", textTransform: "capitalize", marginBottom: 3, letterSpacing: "0.02em" }}>{key}</div>
                      <div style={{ fontSize: 13, color: "#E0B563" }}>{val}</div>
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: 12.5, color: "#A87B3F", lineHeight: 1.65 }}>{plan.budget.note}</p>
              </div>
            )}

            {/* Activities — timeline style */}
            <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 16, padding: 26, marginBottom: 16 }}>
              <SectionLabel>◈ Activities</SectionLabel>
              <div style={{ position: "relative" }}>
                {plan.activities.map((act, i) => (
                  <div key={i} style={{ display: "flex", gap: 15, position: "relative", paddingBottom: i < plan.activities.length - 1 ? 20 : 0 }}>
                    {i < plan.activities.length - 1 && (
                      <div style={{ position: "absolute", left: 13, top: 28, bottom: 0, width: 1, background: C.border }} />
                    )}
                    <div style={{
                      width: 27, height: 27, borderRadius: "50%", background: C.bg, border: `1px solid ${C.borderStrong}`,
                      color: C.gold, fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 500,
                      display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, zIndex: 1,
                    }}>
                      {i + 1}
                    </div>
                    <span style={{ fontSize: 14.5, color: C.textDim, lineHeight: 1.65, paddingTop: 4 }}>{act}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Food + Tip */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: C.rustDim, border: `1px solid ${C.rustBorder}`, borderRadius: 16, padding: 24 }}>
                <SectionLabel color={C.rust}>🍽 Local food</SectionLabel>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {plan.local_food.map((f, i) => (
                    <span key={i} style={{ fontSize: 13, padding: "7px 14px", borderRadius: 20, background: "#1C130A", border: `1px solid #2E2013`, color: "#D89058" }}>{f}</span>
                  ))}
                </div>
              </div>
              <div style={{ background: C.greenDim, border: `1px solid ${C.greenBorder}`, borderRadius: 16, padding: 24 }}>
                <SectionLabel color={C.green}>✎ Travel tip</SectionLabel>
                <p style={{ fontSize: 13.5, color: "#9BC7AA", lineHeight: 1.75 }}>{plan.tip}</p>
              </div>
            </div>

          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes af-fade-up { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .af-fade-in { animation: af-fade-up 0.45s ease both; }
        .af-hero-bg::before {
          content: "";
          position: absolute;
          inset: 0;
          background-image: radial-gradient(rgba(217,164,65,0.10) 1px, transparent 1px);
          background-size: 26px 26px;
          mask-image: radial-gradient(ellipse 60% 50% at 50% 30%, black 40%, transparent 100%);
          pointer-events: none;
        }
        .af-input, .af-select {
          transition: border-color 0.15s ease, background 0.15s ease;
        }
        .af-input:focus, .af-select:focus {
          outline: none;
          border-color: #D9A441 !important;
          background: #0D1015 !important;
        }
        .af-input::placeholder { color: #5D6470; }
        .af-btn-primary:not(:disabled):hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 24px -8px rgba(217,164,65,0.5);
        }
        .af-btn-primary:not(:disabled):active { transform: translateY(0); }
        .af-btn-ghost:hover { border-color: #D9A441 !important; color: #EDEAE2 !important; }
        .af-history-row:hover { background: #161B23; }
        select.af-select option { background: #12161D; color: #EDEAE2; }
      `}</style>
    </main>
  );
}

function RouteIllustration({ gold, rust, faint }: { gold: string; rust: string; faint: string }) {
  return (
    <svg
      viewBox="0 0 400 64" width="100%" height="64" preserveAspectRatio="xMidYMid meet"
      style={{ display: "block", maxWidth: 340, margin: "0 auto 36px", overflow: "visible" }}
      aria-hidden="true"
    >
      <path id="af-route-path" d="M 20 48 Q 130 -10 200 32 T 380 16" fill="none" stroke={faint} strokeWidth="1.5" strokeDasharray="1 7" strokeLinecap="round" />
      <circle cx="20" cy="48" r="4" fill={rust} />
      <circle cx="380" cy="16" r="4" fill={gold} />
      <circle cx="20" cy="48" r="8" fill="none" stroke={rust} strokeWidth="1" opacity="0.4" />
      <circle cx="380" cy="16" r="8" fill="none" stroke={gold} strokeWidth="1" opacity="0.4" />
      <g>
        <text x="0" y="0" fontSize="15" fill={gold} textAnchor="middle" dominantBaseline="central" transform="rotate(-45)">✈</text>
        <animateMotion dur="5.5s" repeatCount="indefinite" path="M 20 48 Q 130 -10 200 32 T 380 16" rotate="auto" />
      </g>
    </svg>
  );
}

function inputStyle(): React.CSSProperties {
  return {
    background: "#0A0D12", border: "1px solid #1F252F", borderRadius: 10, padding: "13px 16px",
    color: "#EDEAE2", fontSize: 14, fontFamily: "var(--font-body)", outline: "none", width: "100%",
  };
}

function SectionLabel({ children, color }: { children: React.ReactNode; color?: string }) {
  return (
    <div style={{
      fontFamily: "var(--font-mono)", fontSize: 11, color: color ?? "#5D6470",
      textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 16,
    }}>
      {children}
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span style={{
      fontSize: 12, padding: "4px 12px", borderRadius: 20, background: "#161B23",
      border: "1px solid #2B323F", color: "#9BA1AC",
    }}>
      {children}
    </span>
  );
}

function SelectField({ value, onChange, placeholder, children }: {
  value: string; onChange: (v: string) => void; placeholder: string; children: React.ReactNode;
}) {
  return (
    <div style={{ position: "relative" }}>
      <select
        className="af-select"
        value={value}
        onChange={e => onChange(e.target.value)}
        style={{
          background: "#0A0D12", border: "1px solid #1F252F", borderRadius: 10, padding: "13px 32px 13px 16px",
          color: value ? "#EDEAE2" : "#5D6470", fontSize: 14, fontFamily: "var(--font-body)", outline: "none",
          width: "100%", WebkitAppearance: "none", MozAppearance: "none", appearance: "none", cursor: "pointer",
        }}
      >
        <option value="">{placeholder}</option>
        {children}
      </select>
      <span style={{ position: "absolute", right: 14, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "#5D6470", fontSize: 10 }}>▾</span>
    </div>
  );
}
