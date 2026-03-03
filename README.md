# প্রহরী — PROHORI
### Security-as-a-Service (SECaaS) Platform for Bangladeshi SMEs

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🛡️ Features

| Feature | Description |
|---|---|
| **Unified Dashboard** | Real-time server health, threat detection & event logs |
| **AI Security Analyst** | Groq & Gemini-powered chat in Bangla & English |
| **Compliance Engine** | One-click PDF reports for CSA 2023, Bangladesh Bank, GDPR |
| **Bug Bounty Marketplace** | VDP platform for crowdsourced vulnerability detection |
| **Local Payments** | bKash & Nagad subscription integration |
| **Dark / Light Theme** | Toggle in the top-right corner |

---

## 🏗️ Tech Stack

- **Frontend:** React 18 + Vite
- **Styling:** Inline styles (no CSS framework dependency)
- **AI Layer:** Groq API (real-time chat) + Gemini API (log analysis)
- **SIEM:** Wazuh (open-source)
- **Cloud:** Oracle Cloud Infrastructure (Always Free tier)
- **Auth & DB:** Supabase (PostgreSQL)
- **Reporting:** LaTeX templates → PDF

---

## 📁 Project Structure

```
prohori/
├── index.html
├── package.json
├── vite.config.js
├── README.md
└── src/
    ├── main.jsx       # React entry point
    └── App.jsx        # Main Prohori application
```

---

## 🔌 Connecting Real APIs

To connect the AI Analyst to real Groq/Gemini APIs, replace the simulated `sendAI` function in `src/App.jsx` with actual API calls:

```js
// Groq (real-time chat)
const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
  method: "POST",
  headers: { Authorization: `Bearer ${GROQ_API_KEY}`, "Content-Type": "application/json" },
  body: JSON.stringify({ model: "llama3-70b-8192", messages: [...] })
});

// Gemini (log analysis)
const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
  method: "POST",
  body: JSON.stringify({ contents: [{ parts: [{ text: logData }] }] })
});
```

---

## 📜 License

Built for SMEs in Bangladesh. © 2026 Prohori Team.
