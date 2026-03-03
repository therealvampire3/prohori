import { useState, useEffect, useRef } from "react";

const DARK = {
  bg: "#0a0e1a", surface: "#0f1629", card: "#131c35", border: "#1e2d4a",
  accent: "#00d4ff", accent2: "#7c3aed", green: "#10b981", red: "#ef4444",
  yellow: "#f59e0b", text: "#e2e8f0", muted: "#64748b", subtext: "#94a3b8",
  navActive: "#00d4ff22", rowAlt: "#0f162988", inputBg: "#0f1629",
  shadow: "0 4px 24px #00000044",
};

const LIGHT = {
  bg: "#f0f4ff", surface: "#ffffff", card: "#ffffff", border: "#dde3f0",
  accent: "#0284c7", accent2: "#7c3aed", green: "#059669", red: "#dc2626",
  yellow: "#d97706", text: "#0f172a", muted: "#64748b", subtext: "#475569",
  navActive: "#0284c722", rowAlt: "#f8faff88", inputBg: "#f1f5f9",
  shadow: "0 4px 24px #0000001a",
};

const generateLogs = () => [
  { time: "14:32:01", type: "ALERT", msg: "Brute force attempt detected from 192.168.1.45", severity: "high" },
  { time: "14:31:47", type: "INFO", msg: "User admin logged in successfully", severity: "low" },
  { time: "14:31:12", type: "WARN", msg: "Unusual outbound traffic spike on port 8080", severity: "medium" },
  { time: "14:30:55", type: "ALERT", msg: "Malware signature detected in /tmp/upload.php", severity: "high" },
  { time: "14:30:21", type: "INFO", msg: "SSL certificate renewed successfully", severity: "low" },
  { time: "14:29:44", type: "WARN", msg: "Failed login attempt: user@company.bd (3rd attempt)", severity: "medium" },
  { time: "14:29:10", type: "INFO", msg: "Wazuh agent heartbeat — server02.prohori", severity: "low" },
  { time: "14:28:33", type: "ALERT", msg: "File integrity check failed: /etc/passwd modified", severity: "high" },
];

const SERVERS = [
  { name: "web-server-01", cpu: 34, mem: 58, status: "healthy" },
  { name: "db-server-01", cpu: 72, mem: 81, status: "warning" },
  { name: "api-server-01", cpu: 21, mem: 44, status: "healthy" },
  { name: "mail-server-01", cpu: 89, mem: 93, status: "critical" },
];

const BOUNTY_REPORTS = [
  { id: "#VDP-001", hacker: "0xShadow_BD", severity: "Critical", title: "SQL Injection in login endpoint", reward: "৳15,000", status: "verified" },
  { id: "#VDP-002", hacker: "NullByte99", severity: "High", title: "XSS stored in comment field", reward: "৳8,000", status: "pending" },
  { id: "#VDP-003", hacker: "HexBreaker", severity: "Medium", title: "IDOR in user profile API", reward: "৳4,000", status: "verified" },
  { id: "#VDP-004", hacker: "RedTeam_Dhaka", severity: "Low", title: "Verbose error messages exposed", reward: "৳1,500", status: "closed" },
];

const COMPLIANCE_ITEMS = [
  { name: "CSA 2023 — Data Encryption", status: true },
  { name: "CSA 2023 — Incident Reporting", status: true },
  { name: "Bangladesh Bank IT Guidelines", status: true },
  { name: "Digital Health Strategy 2027", status: false },
  { name: "GDPR Baseline Controls", status: true },
  { name: "ISO 27001 Annex A Controls", status: false },
];

const AI_RESPONSES = {
  "Why is my site slow today?": "আপনার সাইট ধীর হওয়ার কারণ: mail-server-01 এ CPU ব্যবহার ৮৯% এবং মেমোরি ৯৩% পর্যন্ত পৌঁছেছে। **Recommendation:** Immediately restart the mail service or scale up resources. Consider offloading to a dedicated SMTP relay.",
  "Am I under attack?": "⚠️ **Active Threat Detected!** 12 brute-force attempts recorded in the last hour from IP 192.168.1.45. Additionally, a malware signature was found in `/tmp/upload.php`. **Immediate Action Required:** Block IP, delete the malicious file, and run a full system scan.",
  "Generate compliance summary": "✅ **Compliance Status (CSA 2023):** You are compliant with 4 out of 6 controls. **Gaps identified:** Digital Health Strategy 2027 reporting module not configured, and ISO 27001 Annex A controls need documentation. A full PDF report can be generated with one click.",
  "What threats were detected today?": "Today's threat summary: **19 XSS attempts** (highest), **12 brute-force attacks**, **7 SQL injection probes**, **5 port scans**, and **3 malware detections**. The XSS attempts are targeting your comment submission form — consider implementing a WAF rule immediately.",
};

const Sparkline = ({ data, color }) => {
  const max = Math.max(...data), min = Math.min(...data);
  const points = data.map((v, i) => `${(i / (data.length - 1)) * 100},${100 - ((v - min) / (max - min + 1)) * 80 - 10}`).join(" ");
  return (
    <svg viewBox="0 0 100 100" style={{ width: 80, height: 30 }} preserveAspectRatio="none">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};

const RadialGauge = ({ value, color, label, C }) => {
  const r = 28, cx = 36, cy = 36, circ = 2 * Math.PI * r;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <svg width="72" height="72">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.border} strokeWidth="6" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="6"
          strokeDasharray={`${(value / 100) * circ} ${circ}`} strokeLinecap="round"
          transform={`rotate(-90 ${cx} ${cy})`} />
        <text x={cx} y={cy + 5} textAnchor="middle" fill={C.text} fontSize="13" fontWeight="bold">{value}%</text>
      </svg>
      <span style={{ fontSize: 11, color: C.muted }}>{label}</span>
    </div>
  );
};

const ThemeToggle = ({ isDark, onToggle }) => (
  <button onClick={onToggle} title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
    style={{
      position: "relative", width: 64, height: 32, borderRadius: 99, border: "none",
      background: isDark ? "linear-gradient(135deg, #1e2d4a, #0f1629)" : "linear-gradient(135deg, #bae6fd, #e0f2fe)",
      cursor: "pointer", transition: "background 0.4s",
      boxShadow: isDark ? "0 0 12px #00d4ff33, inset 0 1px 0 #ffffff11" : "0 0 12px #0284c722, inset 0 1px 0 #ffffff88",
      outline: "none", display: "flex", alignItems: "center", padding: "0 4px", flexShrink: 0,
    }}>
    <span style={{ position: "absolute", left: 7, fontSize: 13, transition: "opacity 0.3s", opacity: isDark ? 1 : 0 }}>🌙</span>
    <span style={{ position: "absolute", right: 7, fontSize: 13, transition: "opacity 0.3s", opacity: isDark ? 0 : 1 }}>☀️</span>
    <span style={{
      width: 24, height: 24, borderRadius: "50%",
      background: isDark ? "linear-gradient(135deg, #00d4ff, #7c3aed)" : "linear-gradient(135deg, #f59e0b, #fbbf24)",
      boxShadow: isDark ? "0 0 8px #00d4ff88" : "0 2px 6px #0000002a",
      transform: isDark ? "translateX(0px)" : "translateX(32px)",
      transition: "transform 0.35s cubic-bezier(.4,0,.2,1), background 0.4s",
      display: "block", flexShrink: 0,
    }} />
  </button>
);

export default function Prohori() {
  const [isDark, setIsDark] = useState(true);
  const C = isDark ? DARK : LIGHT;
  const [activeTab, setActiveTab] = useState("dashboard");
  const [logs] = useState(generateLogs());
  const [aiInput, setAiInput] = useState("");
  const [aiChat, setAiChat] = useState([
    { role: "ai", text: "Assalamu Alaikum! আমি আপনার AI Security Analyst। আপনার নিরাপত্তা সম্পর্কে যেকোনো প্রশ্ন করুন — Bangla বা English এ।" }
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [aiChat]);

  const sendAI = async () => {
    if (!aiInput.trim()) return;
    const userMsg = aiInput.trim();
    setAiChat(c => [...c, { role: "user", text: userMsg }]);
    setAiInput("");
    setAiLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    const found = Object.entries(AI_RESPONSES).find(([k]) => userMsg.toLowerCase().includes(k.toLowerCase().split(" ")[0]));
    const reply = found ? found[1] : `বিশ্লেষণ করা হচ্ছে... Based on current log data, I found **${Math.floor(Math.random() * 5) + 1} relevant events** matching your query. Your security posture is currently at **72/100**. No immediate critical action required beyond the ongoing brute-force block recommendation.`;
    setAiChat(c => [...c, { role: "ai", text: reply }]);
    setAiLoading(false);
  };

  const severityColor = sv => sv === "high" ? C.red : sv === "medium" ? C.yellow : C.green;
  const statusColor = st => st === "healthy" ? C.green : st === "warning" ? C.yellow : C.red;

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "⬡" },
    { id: "threats", label: "Threats", icon: "⚡" },
    { id: "ai", label: "AI Analyst", icon: "◈" },
    { id: "compliance", label: "Compliance", icon: "✦" },
    { id: "bounty", label: "Bug Bounty", icon: "◎" },
    { id: "payments", label: "Payments", icon: "◉" },
  ];

  const THREATS_DATA = [
    { name: "Brute Force", count: 12, color: C.red },
    { name: "Malware", count: 3, color: C.yellow },
    { name: "SQL Injection", count: 7, color: C.accent2 },
    { name: "XSS Attempt", count: 19, color: C.accent },
    { name: "Port Scan", count: 5, color: C.green },
  ];

  const card = { background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "20px 24px", marginBottom: 20, transition: "background 0.3s, border-color 0.3s", boxShadow: C.shadow };
  const statCard = { background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, padding: "18px 20px", boxShadow: C.shadow, transition: "background 0.3s" };
  const grid2 = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 20 };
  const grid3 = { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20, marginBottom: 20 };
  const grid4 = { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 20, marginBottom: 20 };
  const h3 = { fontSize: 13, color: C.muted, marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 };
  const bigNum = { fontSize: 32, fontWeight: 800, lineHeight: 1 };
  const badge = (c) => ({ background: c + "22", color: c, border: `1px solid ${c}44`, borderRadius: 6, padding: "2px 8px", fontSize: 11, fontWeight: 600 });
  const tag = (c) => ({ background: c + "22", color: c, padding: "3px 10px", borderRadius: 99, fontSize: 12, fontWeight: 600 });
  const tbl = { width: "100%", borderCollapse: "collapse" };
  const th = { padding: "10px 14px", textAlign: "left", fontSize: 12, color: C.muted, borderBottom: `1px solid ${C.border}`, textTransform: "uppercase", letterSpacing: 1 };
  const td = { padding: "12px 14px", fontSize: 13, borderBottom: `1px solid ${C.border}20`, color: C.text };
  const btn = (c) => ({ background: `linear-gradient(135deg, ${c}, ${c}cc)`, border: "none", color: "#fff", padding: "10px 20px", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 14 });
  const navBtn = (active) => ({
    display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px", marginBottom: 4,
    background: active ? C.navActive : "transparent",
    border: active ? `1px solid ${C.accent}44` : "1px solid transparent",
    borderRadius: 10, cursor: "pointer", color: active ? C.accent : C.muted,
    fontSize: 14, fontWeight: active ? 600 : 400, transition: "all 0.2s",
  });

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.text, fontFamily: "'DM Sans','Segoe UI',sans-serif", display: "flex", transition: "background 0.3s, color 0.3s" }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: C.surface, borderRight: `1px solid ${C.border}`, display: "flex", flexDirection: "column", padding: "0 0 20px", transition: "background 0.3s, border-color 0.3s", flexShrink: 0 }}>
        <div style={{ padding: "24px 20px 20px", borderBottom: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 22, fontWeight: 800, background: `linear-gradient(135deg, ${C.accent}, ${C.accent2})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>প্রহরী</div>
          <div style={{ fontSize: 16, fontWeight: 800, background: `linear-gradient(135deg, ${C.accent}, ${C.accent2})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>PROHORI</div>
          <div style={{ fontSize: 10, color: C.muted, letterSpacing: 3, marginTop: 2 }}>SECAAS PLATFORM</div>
        </div>
        <nav style={{ flex: 1, padding: "16px 12px" }}>
          {tabs.map(t => (
            <button key={t.id} style={navBtn(activeTab === t.id)} onClick={() => setActiveTab(t.id)}>
              <span style={{ fontSize: 16 }}>{t.icon}</span>{t.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: "0 12px" }}>
          <div style={{ ...card, padding: "14px", marginBottom: 0, background: `linear-gradient(135deg, ${C.accent2}22, ${C.accent}11)` }}>
            <div style={{ fontSize: 11, color: C.muted, marginBottom: 6 }}>SUBSCRIPTION</div>
            <div style={{ fontWeight: 700, color: C.accent }}>SME Pro Plan</div>
            <div style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>৳2,499/month via bKash</div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex: 1, overflow: "auto", padding: 28 }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0, color: C.text }}>{tabs.find(t => t.id === activeTab)?.label}</h1>
            <div style={{ color: C.muted, fontSize: 13, marginTop: 2 }}>Last updated: {new Date().toLocaleTimeString("en-BD")} — Dhaka, Bangladesh</div>
          </div>
          {/* ── RIGHT CORNER CONTROLS ── */}
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, background: C.card, border: `1px solid ${C.border}`, borderRadius: 8, padding: "8px 14px" }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: C.green, display: "inline-block", boxShadow: `0 0 8px ${C.green}` }}></span>
              <span style={{ fontSize: 13, color: C.text }}>Wazuh Active</span>
            </div>
            <button style={btn(C.accent2)}>Generate Report</button>
            <ThemeToggle isDark={isDark} onToggle={() => setIsDark(d => !d)} />
          </div>
        </div>

        {/* ── DASHBOARD ── */}
        {activeTab === "dashboard" && (
          <>
            <div style={grid4}>
              {[
                { label: "Active Threats", value: "46", color: C.red, icon: "⚠" },
                { label: "Servers Monitored", value: "4", color: C.accent, icon: "◫" },
                { label: "Compliance Score", value: "67%", color: C.yellow, icon: "✦" },
                { label: "Events Today", value: "1,284", color: C.green, icon: "◉" },
              ].map((item, i) => (
                <div key={i} style={{ ...statCard, borderLeft: `3px solid ${item.color}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <div style={h3}>{item.label}</div>
                      <div style={{ ...bigNum, color: item.color }}>{item.value}</div>
                    </div>
                    <span style={{ fontSize: 24, color: item.color + "88" }}>{item.icon}</span>
                  </div>
                  <div style={{ marginTop: 12 }}>
                    <Sparkline data={[10, 15, 12, 18, 14, 22, 18, 20, 17, 24, 21, 19]} color={item.color} />
                  </div>
                </div>
              ))}
            </div>

            <div style={grid2}>
              <div style={card}>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: C.text }}>Server Health Monitor</div>
                {SERVERS.map((srv, i) => (
                  <div key={i} style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{srv.name}</span>
                      <span style={tag(statusColor(srv.status))}>{srv.status.toUpperCase()}</span>
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      {[["CPU", srv.cpu], ["MEM", srv.mem]].map(([lbl, val]) => (
                        <div key={lbl} style={{ flex: 1 }}>
                          <div style={{ fontSize: 11, color: C.muted, marginBottom: 3 }}>{lbl} {val}%</div>
                          <div style={{ height: 6, background: C.border, borderRadius: 3 }}>
                            <div style={{ height: "100%", width: `${val}%`, background: val > 80 ? C.red : val > 60 ? C.yellow : C.green, borderRadius: 3 }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div style={card}>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, display: "flex", justifyContent: "space-between", color: C.text }}>
                  Live Security Logs <span style={tag(C.accent)}>LIVE</span>
                </div>
                <div style={{ maxHeight: 260, overflowY: "auto" }}>
                  {logs.map((log, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, padding: "8px 10px", background: C.inputBg, borderRadius: 8, borderLeft: `3px solid ${severityColor(log.severity)}` }}>
                      <span style={{ fontSize: 11, color: C.muted, whiteSpace: "nowrap", marginTop: 1 }}>{log.time}</span>
                      <div>
                        <span style={{ ...badge(severityColor(log.severity)), marginRight: 6 }}>{log.type}</span>
                        <span style={{ fontSize: 12, color: C.subtext }}>{log.msg}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={card}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: C.text }}>Threat Intelligence Overview</div>
              <div style={{ display: "flex", justifyContent: "space-around", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
                {THREATS_DATA.map((t, i) => (
                  <div key={i} style={{ textAlign: "center" }}>
                    <RadialGauge value={Math.floor((t.count / 20) * 100)} color={t.color} label={t.name} C={C} />
                    <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4, color: t.color }}>{t.count} events</div>
                  </div>
                ))}
                <div style={{ flex: 1, minWidth: 200, paddingLeft: 20 }}>
                  <div style={{ fontSize: 13, color: C.muted, marginBottom: 10 }}>Overall Security Score</div>
                  <div style={{ fontSize: 52, fontWeight: 900, background: `linear-gradient(135deg, ${C.accent}, ${C.accent2})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>72</div>
                  <div style={{ fontSize: 13, color: C.muted }}>out of 100 — Fair</div>
                  <div style={{ height: 8, background: C.border, borderRadius: 4, marginTop: 10 }}>
                    <div style={{ height: "100%", width: "72%", background: `linear-gradient(90deg, ${C.accent}, ${C.accent2})`, borderRadius: 4 }} />
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── THREATS ── */}
        {activeTab === "threats" && (
          <>
            <div style={grid3}>
              {[{ label: "Critical", count: 3, color: C.red }, { label: "High", count: 12, color: C.yellow }, { label: "Medium", count: 19, color: C.accent }].map((item, i) => (
                <div key={i} style={{ ...statCard, textAlign: "center", borderTop: `3px solid ${item.color}` }}>
                  <div style={h3}>{item.label} Severity</div>
                  <div style={{ ...bigNum, color: item.color, fontSize: 42 }}>{item.count}</div>
                </div>
              ))}
            </div>
            <div style={card}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: C.text }}>Active Threat Feed — Real-time via Wazuh SIEM</div>
              <table style={tbl}>
                <thead><tr>{["Time", "Severity", "Category", "Description", "Source IP", "Action"].map(h2 => <th key={h2} style={th}>{h2}</th>)}</tr></thead>
                <tbody>
                  {[
                    { time: "14:32:01", sev: "high", cat: "Brute Force", desc: "Multiple failed SSH logins", ip: "192.168.1.45" },
                    { time: "14:30:55", sev: "high", cat: "Malware", desc: "Malicious PHP shell detected", ip: "10.0.0.22" },
                    { time: "14:28:33", sev: "high", cat: "File Integrity", desc: "/etc/passwd modified unexpectedly", ip: "localhost" },
                    { time: "14:25:11", sev: "medium", cat: "XSS", desc: "Reflected XSS probe in search param", ip: "45.77.12.88" },
                    { time: "14:22:44", sev: "medium", cat: "SQL Injection", desc: "Union-based SQLi attempt in login", ip: "77.83.142.6" },
                    { time: "14:18:02", sev: "medium", cat: "Port Scan", desc: "Nmap SYN scan detected (22,80,443)", ip: "5.188.206.14" },
                    { time: "14:15:33", sev: "low", cat: "Auth", desc: "Admin login from new browser", ip: "172.16.0.5" },
                  ].map((r, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? C.rowAlt : "transparent" }}>
                      <td style={td}><span style={{ fontFamily: "monospace", fontSize: 12 }}>{r.time}</span></td>
                      <td style={td}><span style={badge(severityColor(r.sev))}>{r.sev.toUpperCase()}</span></td>
                      <td style={td}>{r.cat}</td>
                      <td style={td}>{r.desc}</td>
                      <td style={td}><code style={{ background: C.border, padding: "2px 6px", borderRadius: 4, fontSize: 12, color: C.text }}>{r.ip}</code></td>
                      <td style={td}><button style={{ ...btn(C.red), padding: "4px 10px", fontSize: 12 }}>Block IP</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* ── AI ANALYST ── */}
        {activeTab === "ai" && (
          <>
            <div style={{ ...card, background: isDark ? `linear-gradient(135deg, ${C.accent2}22, ${C.bg})` : `linear-gradient(135deg, ${C.accent2}11, ${C.surface})`, borderColor: C.accent2 + "44" }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: C.accent }}>◈ AI Security Analyst — Powered by Groq & Gemini</div>
              <div style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>আপনার নিরাপত্তা লগ বিশ্লেষণ করুন — Bangla বা English এ প্রশ্ন করুন</div>
            </div>
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              {Object.keys(AI_RESPONSES).map((q, i) => (
                <button key={i} onClick={() => setAiInput(q)} style={{ background: C.inputBg, border: `1px solid ${C.border}`, color: C.muted, borderRadius: 8, padding: "8px 14px", cursor: "pointer", fontSize: 13 }}>
                  💬 {q}
                </button>
              ))}
            </div>
            <div style={{ ...card, height: 380, overflowY: "auto", marginBottom: 16 }}>
              {aiChat.map((msg, i) => (
                <div key={i} style={{ display: "flex", gap: 10, marginBottom: 16, justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                  {msg.role === "ai" && (
                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg, ${C.accent}, ${C.accent2})`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 14 }}>◈</div>
                  )}
                  <div style={{
                    maxWidth: "75%", background: msg.role === "ai" ? C.inputBg : `linear-gradient(135deg, ${C.accent2}44, ${C.accent}22)`,
                    border: `1px solid ${msg.role === "ai" ? C.border : C.accent2 + "44"}`,
                    borderRadius: 12, padding: "12px 16px", fontSize: 13, lineHeight: 1.7, color: C.text
                  }}>
                    {msg.text.split("**").map((part, j) => j % 2 === 1 ? <strong key={j} style={{ color: C.accent }}>{part}</strong> : part)}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div style={{ display: "flex", gap: 8, alignItems: "center", color: C.muted, fontSize: 13 }}>
                  <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg, ${C.accent}, ${C.accent2})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>◈</div>
                  <span>বিশ্লেষণ করছি... Analyzing logs...</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <input value={aiInput} onChange={e => setAiInput(e.target.value)} onKeyDown={e => e.key === "Enter" && sendAI()}
                placeholder="Ask in Bangla or English... e.g. কোন সার্ভারে সমস্যা আছে?"
                style={{ background: C.inputBg, border: `1px solid ${C.border}`, color: C.text, padding: "10px 14px", borderRadius: 8, fontSize: 14, flex: 1, outline: "none" }} />
              <button onClick={sendAI} style={btn(C.accent2)}>Analyze ◈</button>
            </div>
          </>
        )}

        {/* ── COMPLIANCE ── */}
        {activeTab === "compliance" && (
          <div style={grid2}>
            <div style={card}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, color: C.text }}>Compliance Status</div>
              <div style={{ fontSize: 13, color: C.muted, marginBottom: 16 }}>CSA 2023 & Digital Health Strategy 2027</div>
              {COMPLIANCE_ITEMS.map((item, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: i < COMPLIANCE_ITEMS.length - 1 ? `1px solid ${C.border}` : "none" }}>
                  <span style={{ fontSize: 13, color: C.text }}>{item.name}</span>
                  <span style={tag(item.status ? C.green : C.red)}>{item.status ? "✓ COMPLIANT" : "✗ NON-COMPLIANT"}</span>
                </div>
              ))}
            </div>
            <div>
              <div style={card}>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, color: C.text }}>Overall Score</div>
                <div style={{ fontSize: 52, fontWeight: 900, color: C.yellow }}>4/6</div>
                <div style={{ fontSize: 13, color: C.muted }}>Controls passing — 67% compliant</div>
                <div style={{ height: 10, background: C.border, borderRadius: 5, marginTop: 12 }}>
                  <div style={{ height: "100%", width: "67%", background: `linear-gradient(90deg, ${C.yellow}, ${C.green})`, borderRadius: 5 }} />
                </div>
              </div>
              <div style={card}>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: C.text }}>Generate PDF Report</div>
                <div style={{ fontSize: 13, color: C.muted, marginBottom: 16 }}>One-click compliance certificate via LaTeX templates</div>
                {["CSA 2023 Full Audit Report", "Bangladesh Bank IT Report", "Digital Health Strategy 2027", "ISO 27001 Gap Analysis"].map((rep, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 0", borderBottom: i < 3 ? `1px solid ${C.border}` : "none" }}>
                    <span style={{ fontSize: 13, color: C.text }}>📄 {rep}</span>
                    <button style={{ ...btn(C.accent), padding: "6px 14px", fontSize: 12 }}>Generate</button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── BUG BOUNTY ── */}
        {activeTab === "bounty" && (
          <>
            <div style={grid3}>
              {[{ label: "Open Programs", value: "3", color: C.accent }, { label: "Reports Submitted", value: "12", color: C.yellow }, { label: "Total Paid Out", value: "৳28,500", color: C.green }].map((item, i) => (
                <div key={i} style={{ ...statCard, borderTop: `3px solid ${item.color}` }}>
                  <div style={h3}>{item.label}</div>
                  <div style={{ ...bigNum, color: item.color }}>{item.value}</div>
                </div>
              ))}
            </div>
            <div style={card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: C.text }}>◎ SME Bug Bounty Marketplace</div>
                <button style={btn(C.accent2)}>+ Launch New Program</button>
              </div>
              <table style={tbl}>
                <thead><tr>{["ID", "Researcher", "Severity", "Vulnerability", "Reward", "Status"].map(h2 => <th key={h2} style={th}>{h2}</th>)}</tr></thead>
                <tbody>
                  {BOUNTY_REPORTS.map((r, i) => (
                    <tr key={i} style={{ background: i % 2 === 0 ? C.rowAlt : "transparent" }}>
                      <td style={td}><code style={{ color: C.accent, fontSize: 12 }}>{r.id}</code></td>
                      <td style={td}><span style={{ fontWeight: 600 }}>🔐 {r.hacker}</span></td>
                      <td style={td}><span style={badge(r.severity === "Critical" ? C.red : r.severity === "High" ? C.yellow : r.severity === "Medium" ? C.accent2 : C.muted)}>{r.severity}</span></td>
                      <td style={td}>{r.title}</td>
                      <td style={td}><span style={{ color: C.green, fontWeight: 700 }}>{r.reward}</span></td>
                      <td style={td}><span style={tag(r.status === "verified" ? C.green : r.status === "pending" ? C.yellow : C.muted)}>{r.status.toUpperCase()}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={card}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: C.text }}>Reward Tiers</div>
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                {[{ level: "Critical", range: "৳10,000 – ৳50,000", color: C.red }, { level: "High", range: "৳5,000 – ৳15,000", color: C.yellow }, { level: "Medium", range: "৳2,000 – ৳8,000", color: C.accent2 }, { level: "Low", range: "৳500 – ৳2,000", color: C.muted }].map((t, i) => (
                  <div key={i} style={{ ...statCard, flex: 1, minWidth: 150, borderLeft: `3px solid ${t.color}`, padding: "14px 16px" }}>
                    <div style={h3}>{t.level}</div>
                    <div style={{ fontWeight: 700, color: t.color, fontSize: 15 }}>{t.range}</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── PAYMENTS ── */}
        {activeTab === "payments" && (
          <>
            <div style={grid3}>
              {[{ label: "Current Plan", value: "SME Pro", color: C.accent2 }, { label: "Next Billing", value: "Apr 3, 2026", color: C.accent }, { label: "Monthly Cost", value: "৳2,499", color: C.green }].map((item, i) => (
                <div key={i} style={{ ...statCard, borderTop: `3px solid ${item.color}` }}>
                  <div style={h3}>{item.label}</div>
                  <div style={{ ...bigNum, color: item.color, fontSize: 26 }}>{item.value}</div>
                </div>
              ))}
            </div>
            <div style={grid2}>
              <div style={card}>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: C.text }}>Local Payment Methods</div>
                {[{ name: "bKash", number: "01712-XXXXXX", color: "#e2136e", logo: "💳" }, { name: "Nagad", number: "01612-XXXXXX", color: "#f7941d", logo: "📱" }].map((pm, i) => (
                  <div key={i} style={{ background: C.inputBg, border: `1px solid ${pm.color}44`, borderRadius: 10, padding: "16px", marginBottom: 12, display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 10, background: pm.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>{pm.logo}</div>
                    <div>
                      <div style={{ fontWeight: 700, color: pm.color }}>{pm.name}</div>
                      <div style={{ fontSize: 12, color: C.muted }}>{pm.number}</div>
                    </div>
                    <button style={{ ...btn(pm.color), marginLeft: "auto", padding: "6px 14px", fontSize: 12 }}>Pay Now</button>
                  </div>
                ))}
                <div style={{ fontSize: 12, color: C.muted, marginTop: 8 }}>* Payments processed through secure local gateways. No credit card required.</div>
              </div>
              <div style={card}>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 16, color: C.text }}>Subscription Plans</div>
                {[
                  { name: "SME Starter", price: "৳999/mo", features: ["1 server", "Basic monitoring", "Email alerts"], color: C.muted },
                  { name: "SME Pro", price: "৳2,499/mo", features: ["5 servers", "AI Analyst", "Compliance reports", "Bug bounty (1 program)"], color: C.accent, current: true },
                  { name: "Enterprise", price: "৳7,999/mo", features: ["Unlimited servers", "Priority support", "Custom VDP", "24/7 SOC"], color: C.accent2 },
                ].map((plan, i) => (
                  <div key={i} style={{ background: plan.current ? `linear-gradient(135deg, ${C.accent}11, ${C.accent2}11)` : C.inputBg, border: `1px solid ${plan.current ? C.accent + "44" : C.border}`, borderRadius: 10, padding: "14px", marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: 700, color: plan.color }}>{plan.name}</span>
                      {plan.current && <span style={tag(C.accent)}>CURRENT</span>}
                      <span style={{ fontWeight: 700, color: C.text }}>{plan.price}</span>
                    </div>
                    <div style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>{plan.features.join(" · ")}</div>
                  </div>
                ))}
              </div>
            </div>
            <div style={card}>
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12, color: C.text }}>Payment History</div>
              <table style={tbl}>
                <thead><tr>{["Date", "Method", "Plan", "Amount", "Status"].map(h2 => <th key={h2} style={th}>{h2}</th>)}</tr></thead>
                <tbody>
                  {[
                    { date: "Mar 3, 2026", method: "bKash", plan: "SME Pro", amount: "৳2,499", status: "paid" },
                    { date: "Feb 3, 2026", method: "bKash", plan: "SME Pro", amount: "৳2,499", status: "paid" },
                    { date: "Jan 3, 2026", method: "Nagad", plan: "SME Starter", amount: "৳999", status: "paid" },
                  ].map((r, i) => (
                    <tr key={i}>
                      <td style={td}>{r.date}</td>
                      <td style={td}>{r.method}</td>
                      <td style={td}>{r.plan}</td>
                      <td style={td}><strong style={{ color: C.green }}>{r.amount}</strong></td>
                      <td style={td}><span style={tag(C.green)}>✓ {r.status.toUpperCase()}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
