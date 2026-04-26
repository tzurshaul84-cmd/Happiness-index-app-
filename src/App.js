import { useState, useEffect, useRef } from "react";

var STORAGE_KEY = "whi-v1";

// ── MOCK GLOBAL DATA ──────────────────────────────────────────────────────────
var MOCK_GLOBAL = 68;
var MOCK_TOTAL = 142839;
var MOCK_CITIES = [
  { name: "Auckland", country: "NZ", flag: "🇳🇿", score: 79, people: 1243 },
  { name: "Copenhagen", country: "DK", flag: "🇩🇰", score: 77, people: 2891 },
  { name: "Tel Aviv", country: "IL", flag: "🇮🇱", score: 74, people: 4102 },
  { name: "Amsterdam", country: "NL", flag: "🇳🇱", score: 73, people: 3340 },
  { name: "Tokyo", country: "JP", flag: "🇯🇵", score: 72, people: 8821 },
  { name: "Berlin", country: "DE", flag: "🇩🇪", score: 71, people: 5210 },
  { name: "Haifa", country: "IL", flag: "🇮🇱", score: 70, people: 1890 },
  { name: "Melbourne", country: "AU", flag: "🇦🇺", score: 69, people: 3102 },
];
var MOCK_COUNTRIES = [
  { name: "Finland", flag: "🇫🇮", score: 78, people: 18200 },
  { name: "Denmark", flag: "🇩🇰", score: 77, people: 15400 },
  { name: "Israel", flag: "🇮🇱", score: 72, people: 28900 },
  { name: "Netherlands", flag: "🇳🇱", score: 71, people: 22100 },
  { name: "Sweden", flag: "🇸🇪", score: 70, people: 19800 },
  { name: "Germany", flag: "🇩🇪", score: 68, people: 41200 },
  { name: "Japan", flag: "🇯🇵", score: 67, people: 38900 },
  { name: "USA", flag: "🇺🇸", score: 65, people: 89400 },
];
var MOCK_WEEK = [62, 65, 71, 68, 74, 70, 68];

// ── HELPERS ───────────────────────────────────────────────────────────────────
function getColor(s) {
  if (s <= 20) return "#ff3b5c";
  if (s <= 40) return "#ff7c2a";
  if (s <= 60) return "#f5c842";
  if (s <= 80) return "#3de8a0";
  return "#00d4ff";
}
function getGrad(s) {
  if (s <= 20) return "linear-gradient(135deg,#ff3b5c,#c0003c)";
  if (s <= 40) return "linear-gradient(135deg,#ff7c2a,#c94400)";
  if (s <= 60) return "linear-gradient(135deg,#f5c842,#c49000)";
  if (s <= 80) return "linear-gradient(135deg,#3de8a0,#00b870)";
  return "linear-gradient(135deg,#00d4ff,#0088cc)";
}
function getEmoji(s) {
  if (s <= 20) return "😞";
  if (s <= 40) return "😕";
  if (s <= 60) return "😐";
  if (s <= 80) return "🙂";
  return "😄";
}
function getLabel(s) {
  if (s <= 20) return "יום קשה";
  if (s <= 40) return "לא קל";
  if (s <= 60) return "סבבה";
  if (s <= 80) return "יום טוב!";
  return "יום מעולה!";
}
function todayStr() { return new Date().toISOString().slice(0, 10); }
function fmtShort(d) { return new Date(d).toLocaleDateString("he-IL", { weekday: "short", day: "numeric", month: "short" }); }
function fmtLong(d) { return new Date(d).toLocaleDateString("he-IL", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
function fmtMonth(d) { return new Date(d).toLocaleDateString("he-IL", { month: "long", year: "numeric" }); }

// ── GLOBE ─────────────────────────────────────────────────────────────────────
function Globe(props) {
  var s = props.score;
  var size = props.size || 140;
  var c = getColor(s);
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ filter: "drop-shadow(0 0 30px " + c + "44)" }}>
      <defs>
        <radialGradient id="gb" cx="38%" cy="35%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.3" />
        </radialGradient>
        <radialGradient id="gc" cx="50%" cy="50%">
          <stop offset="0%" stopColor={c} stopOpacity="0.7" />
          <stop offset="100%" stopColor={c} stopOpacity="0.1" />
        </radialGradient>
        <clipPath id="gclip"><circle cx="100" cy="100" r="80" /></clipPath>
      </defs>
      <circle cx="100" cy="100" r="90" fill={c} fillOpacity="0.06" />
      <circle cx="100" cy="100" r="80" fill="#0a0a14" />
      <circle cx="100" cy="100" r="80" fill="url(#gc)" />
      <g clipPath="url(#gclip)" fill="none" stroke={c} strokeOpacity="0.25" strokeWidth="0.8">
        <ellipse cx="100" cy="100" rx="80" ry="20" />
        <ellipse cx="100" cy="100" rx="80" ry="42" />
        <ellipse cx="100" cy="100" rx="80" ry="64" />
        <line x1="20" y1="100" x2="180" y2="100" />
        <line x1="100" y1="20" x2="100" y2="180" />
        <line x1="55" y1="20" x2="55" y2="180" />
        <line x1="145" y1="20" x2="145" y2="180" />
      </g>
      <circle cx="100" cy="100" r="80" fill="url(#gb)" />
      <circle cx="100" cy="100" r="80" fill="none" stroke={c} strokeOpacity="0.5" strokeWidth="1.5" />
    </svg>
  );
}

// ── SCORE RING ────────────────────────────────────────────────────────────────
function Ring(props) {
  var score = props.score;
  var size = props.size || 120;
  var c = getColor(score);
  var r = size / 2 - 8;
  var circ = 2 * Math.PI * r;
  var dash = (score / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#ffffff10" strokeWidth="7" />
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={c} strokeWidth="7"
        strokeDasharray={dash + " " + (circ - dash)} strokeLinecap="round"
        style={{ filter: "drop-shadow(0 0 8px " + c + ")" }} />
    </svg>
  );
}

// ── WEEK CHART ────────────────────────────────────────────────────────────────
function WeekBar(props) {
  var data = props.data;
  var labels = props.labels;
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 64 }}>
      {data.map(function(v, i) {
        var isLast = i === data.length - 1;
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <div style={{
              width: "100%", height: (v / 100) * 52, minHeight: 3,
              background: isLast ? getColor(v) : getColor(v) + "55",
              borderRadius: "3px 3px 0 0",
              boxShadow: isLast ? ("0 0 8px " + getColor(v)) : "none"
            }} />
            <div style={{ fontSize: 9, color: "#ffffff33" }}>{labels[i]}</div>
          </div>
        );
      })}
    </div>
  );
}

// ── LEADERBOARD ROW ───────────────────────────────────────────────────────────
function LRow(props) {
  var i = props.i;
  var name = props.name;
  var sub = props.sub;
  var score = props.score;
  var flag = props.flag;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 14px", background: "#0d0d1a", borderRadius: 12, border: "1px solid #1a1a2e" }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: "#ffffff25", minWidth: 18 }}>{i + 1}</div>
      {flag && <div style={{ fontSize: 20 }}>{flag}</div>}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 700 }}>{name}</div>
        {sub && <div style={{ fontSize: 11, color: "#ffffff35" }}>{sub}</div>}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ height: 4, width: 52, background: "#1a1a2e", borderRadius: 2 }}>
          <div style={{ height: "100%", width: score + "%", background: getColor(score), borderRadius: 2 }} />
        </div>
        <div style={{ fontSize: 17, fontWeight: 900, color: getColor(score), minWidth: 26, textAlign: "center" }}>{score}</div>
      </div>
    </div>
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function App() {
  var [entries, setEntries] = useState({});
  var [tab, setTab] = useState("today");
  var [score, setScore] = useState(70);
  var [city, setCity] = useState("");
  var [country, setCountry] = useState("");
  var [special, setSpecial] = useState("");
  var [mediaPreview, setMediaPreview] = useState(null);
  var [mediaType, setMediaType] = useState(null);
  var [saved, setSaved] = useState(false);
  var [videoError, setVideoError] = useState("");
  var [worldTab, setWorldTab] = useState("cities");
  var [historyTab, setHistoryTab] = useState("list");
  var [selectedEntry, setSelectedEntry] = useState(null);
  var [exportMsg, setExportMsg] = useState("");
  var [animGlobal, setAnimGlobal] = useState(0);
  var [historyMonth, setHistoryMonth] = useState(null);
  var fileRef = useRef();
  var today = todayStr();

  useEffect(function() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setEntries(JSON.parse(raw));
    } catch(e) {}
  }, []);

  useEffect(function() {
    var e = entries[today];
    if (e) {
      setScore(e.score);
      setCity(e.city || "");
      setCountry(e.country || "");
      setSpecial(e.special || "");
      setMediaPreview(e.mediaPreview || null);
      setMediaType(e.mediaType || null);
    }
  }, [entries, today]);

  useEffect(function() {
    var start = Date.now();
    var end = MOCK_GLOBAL;
    function tick() {
      var p = Math.min((Date.now() - start) / 1200, 1);
      var e2 = 1 - Math.pow(1 - p, 3);
      setAnimGlobal(Math.round(end * e2));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, []);

  function save() {
    var updated = Object.assign({}, entries);
    updated[today] = { score: score, city: city, country: country, special: special, mediaPreview: mediaPreview, mediaType: mediaType, date: today };
    setEntries(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setSaved(true);
    setTimeout(function() { setSaved(false); }, 2500);
  }

  function handleMedia(e) {
    var file = e.target.files[0];
    if (!file) return;
    setVideoError("");
    if (file.type.startsWith("video/")) {
      var url = URL.createObjectURL(file);
      var vid = document.createElement("video");
      vid.src = url;
      vid.onloadedmetadata = function() {
        URL.revokeObjectURL(url);
        if (vid.duration > 10) { setVideoError("הסרטון ארוך מ-10 שניות"); return; }
        var r = new FileReader();
        r.onload = function(ev) { setMediaPreview(ev.target.result); setMediaType("video"); };
        r.readAsDataURL(file);
      };
    } else if (file.type.startsWith("image/")) {
      var r = new FileReader();
      r.onload = function(ev) { setMediaPreview(ev.target.result); setMediaType("image"); };
      r.readAsDataURL(file);
    }
  }

  function removeMedia() {
    setMediaPreview(null);
    setMediaType(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function exportCSV() {
    var rows = [["תאריך", "ציון", "עיר", "מדינה", "מיוחד"]];
    sorted.forEach(function(e) {
      rows.push([e.date, e.score, e.city || "", e.country || "", (e.special || "").replace(/,/g, " ")]);
    });
    var csv = rows.map(function(r) { return r.join(","); }).join("\n");
    var blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "happiness-journal.csv";
    a.click();
    setExportMsg("CSV הורד!");
    setTimeout(function() { setExportMsg(""); }, 2000);
  }

  function exportJSON() {
    var clean = {};
    Object.keys(entries).forEach(function(k) {
      clean[k] = Object.assign({}, entries[k], { mediaPreview: entries[k].mediaPreview ? "[media]" : null });
    });
    var blob = new Blob([JSON.stringify(clean, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "happiness-journal.json";
    a.click();
    setExportMsg("JSON הורד!");
    setTimeout(function() { setExportMsg(""); }, 2000);
  }

  var sorted = Object.values(entries).sort(function(a, b) { return b.date.localeCompare(a.date); });
  var todayEntry = entries[today];
  var diff = score - MOCK_GLOBAL;
  var streak = (function() {
    var s = 0;
    var d = new Date();
    while (true) {
      var ds = d.toISOString().slice(0, 10);
      if (entries[ds]) { s++; d.setDate(d.getDate() - 1); } else break;
    }
    return s;
  })();

  // Group by month for calendar view
  var byMonth = {};
  sorted.forEach(function(e) {
    var m = e.date.slice(0, 7);
    if (!byMonth[m]) byMonth[m] = [];
    byMonth[m].push(e);
  });
  var months = Object.keys(byMonth).sort(function(a, b) { return b.localeCompare(a); });
  var activeMonth = historyMonth || months[0];

  var TABS = [
    { id: "today", icon: "✍️", label: "היום" },
    { id: "world", icon: "🌍", label: "עולם" },
    { id: "history", icon: "📅", label: "ארכיון" },
    { id: "export", icon: "💾", label: "ייצוא" },
  ];

  var weekLabels = ["ב׳", "ג׳", "ד׳", "ה׳", "ו׳", "ש׳", "א׳"];
  var myWeek = (function() {
    var arr = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date();
      d.setDate(d.getDate() - i);
      var ds = d.toISOString().slice(0, 10);
      arr.push(entries[ds] ? entries[ds].score : null);
    }
    return arr;
  })();

  var css = [
    "@import url('https://fonts.googleapis.com/css2?family=Heebo:wght@400;500;700;900&display=swap');",
    "* { box-sizing: border-box; margin: 0; padding: 0; }",
    "body { background: #07070f; font-family: Heebo, sans-serif; }",
    "::-webkit-scrollbar { width: 4px; }",
    "::-webkit-scrollbar-thumb { background: #1a1a2e; border-radius: 2px; }",
    "input[type=range] { -webkit-appearance: none; appearance: none; width: 100%; height: 4px; border-radius: 2px; outline: none; cursor: pointer; border: none; }",
    "input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 24px; height: 24px; border-radius: 50%; background: #fff; cursor: pointer; border: 3px solid #07070f; box-shadow: 0 0 0 2px var(--rc), 0 0 16px var(--rc); }",
    "textarea, input[type=text] { background: #0d0d1a; border: 1px solid #1a1a2e; border-radius: 11px; color: #e0e0f0; font-family: Heebo, sans-serif; font-size: 14px; line-height: 1.6; padding: 11px 14px; width: 100%; outline: none; resize: none; }",
    "textarea::placeholder, input[type=text]::placeholder { color: #2a2a40; }",
    "textarea:focus, input[type=text]:focus { border-color: #3de8a044; }",
    ".tab { background: none; border: none; cursor: pointer; font-family: Heebo, sans-serif; font-size: 11px; font-weight: 700; color: #ffffff30; padding: 7px 4px 5px; border-radius: 10px; transition: all .2s; display: flex; flex-direction: column; align-items: center; gap: 3px; flex: 1; }",
    ".tab.on { color: #e0e0f0; background: #14142a; }",
    ".stab { background: none; border: none; cursor: pointer; font-family: Heebo, sans-serif; font-size: 13px; font-weight: 600; padding: 7px 14px; border-radius: 20px; transition: all .2s; color: #ffffff35; white-space: nowrap; }",
    ".stab.on { color: #fff; background: #ffffff12; }",
    ".card { background: #0d0d1a; border: 1px solid #1a1a2e; border-radius: 18px; padding: 18px; }",
    ".erow { background: #0d0d1a; border: 1px solid #1a1a2e; border-radius: 13px; padding: 13px 15px; cursor: pointer; transition: all .15s; display: flex; align-items: center; gap: 10px; }",
    ".erow:hover { background: #111124; transform: translateX(-2px); }",
    ".pbtn { width: 100%; border: none; border-radius: 13px; font-family: Heebo, sans-serif; font-size: 16px; font-weight: 900; padding: 15px; cursor: pointer; transition: all .2s; }",
    ".pbtn:hover { opacity: .9; transform: translateY(-1px); }",
    ".abtn { border: 1px solid #1a1a2e; border-radius: 12px; padding: 14px; background: #0d0d1a; color: #c9d1d9; font-family: Heebo, sans-serif; font-size: 15px; font-weight: 600; cursor: pointer; transition: all .2s; display: flex; align-items: center; gap: 12px; width: 100%; }",
    ".abtn:hover { background: #111124; border-color: #3de8a033; }",
    ".uzone { border: 1.5px dashed #1a1a2e; border-radius: 12px; padding: 20px; text-align: center; cursor: pointer; background: #0a0a14; transition: all .2s; }",
    ".uzone:hover { border-color: #3de8a044; background: #0d0d1a; }",
    ".modal { position: fixed; inset: 0; background: rgba(0,0,0,.93); z-index: 100; display: flex; align-items: center; justify-content: center; padding: 18px; }",
    ".mbox { background: #0d0d1a; border: 1px solid #1a1a2e; border-radius: 20px; padding: 24px; max-width: 450px; width: 100%; max-height: 88vh; overflow-y: auto; }",
    "@keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }",
    ".fu { animation: fadeUp .35s ease both; }",
    ".badge { background: linear-gradient(135deg,#ff8c42,#ff3b5c); border-radius: 20px; padding: 3px 11px; font-size: 11px; font-weight: 700; color: #fff; }",
  ].join("\n");

  return (
    <div style={{ minHeight: "100vh", background: "#07070f", fontFamily: "Heebo, sans-serif", direction: "rtl", color: "#e0e0f0" }}>
      <style>{css}</style>

      {/* Stars */}
      <div style={{ position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none", overflow: "hidden" }}>
        {[...Array(50)].map(function(_, i) {
          return (
            <div key={i} style={{
              position: "absolute",
              left: ((i * 137.5) % 100) + "%",
              top: ((i * 97.3) % 100) + "%",
              width: (i % 3) + 1, height: (i % 3) + 1,
              borderRadius: "50%", background: "#fff",
              opacity: 0.06 + (i % 5) * 0.03
            }} />
          );
        })}
      </div>

      <div style={{ position: "relative", zIndex: 1, maxWidth: 500, margin: "0 auto", padding: "0 0 80px" }}>

        {/* Header */}
        <div style={{ padding: "24px 18px 0", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#f0f0ff", letterSpacing: -0.5 }}>מדד האושר</div>
            <div style={{ fontSize: 12, color: "#ffffff35" }}>{fmtLong(today)}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 5 }}>
            {streak > 0 && <div className="badge">🔥 {streak} ברצף</div>}
            <div style={{ fontSize: 11, color: "#ffffff30" }}>{sorted.length} ימים</div>
          </div>
        </div>

        {/* ════ TODAY ════ */}
        {tab === "today" && (
          <div className="fu" style={{ padding: "0 18px", display: "flex", flexDirection: "column", gap: 14 }}>

            {/* Score card */}
            <div className="card" style={{ background: "linear-gradient(135deg, #0d0d1a 60%, " + getColor(score) + "11)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 }}>
                <div>
                  <div style={{ fontSize: 11, color: "#ffffff35", marginBottom: 5, textTransform: "uppercase", letterSpacing: 1 }}>ציון היום</div>
                  <div style={{ fontSize: 14, color: getColor(score), fontWeight: 700 }}>{getLabel(score)}</div>
                </div>
                <div style={{ position: "relative", width: 100, height: 100 }}>
                  <div style={{ position: "absolute", inset: 0 }}>
                    <Ring score={score} size={100} />
                  </div>
                  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <div style={{ fontSize: 32, fontWeight: 900, color: getColor(score), lineHeight: 1 }}>{score}</div>
                    <div style={{ fontSize: 20 }}>{getEmoji(score)}</div>
                  </div>
                </div>
              </div>
              <input type="range" min="0" max="100" value={score}
                onChange={function(e) { setScore(Number(e.target.value)); }}
                style={{ background: "linear-gradient(to left, " + getColor(score) + " " + score + "%, #1a1a2e " + score + "%)", "--rc": getColor(score) }} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6, fontSize: 10, color: "#ffffff20" }}>
                <span>0</span><span>50</span><span>100</span>
              </div>
            </div>

            {/* Location */}
            <div style={{ display: "flex",
