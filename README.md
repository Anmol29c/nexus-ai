# 🧠 NEXUS AI

> **AI-powered intelligence workspace for turning questions, ideas, and business problems into structured analysis.**

[![Live](https://img.shields.io/badge/Status-Live-success)](https://nexus-ai-zeta-ten.vercel.app/)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB)](https://react.dev/)
[![Backend](https://img.shields.io/badge/Backend-FastAPI-009688)](https://fastapi.tiangolo.com/)
[![AI](https://img.shields.io/badge/AI-Google%20Gemini-8E75B6)](https://ai.google.dev/)

## 🌐 Live Demo

**Try NEXUS AI:** https://nexus-ai-zeta-ten.vercel.app/

---

## 🎯 What is NEXUS AI?

NEXUS AI is a full-stack AI application that accepts a question, idea, research prompt, or business scenario and turns it into a structured intelligence report.

Instead of returning a plain chatbot response, the application is designed around a clear workflow:

```text
User Prompt
    ↓
React Frontend
    ↓
FastAPI REST API
    ↓
Google Gemini
    ↓
Structured Intelligence Report
```

## ✨ Key Features

- 🤖 Gemini-powered analysis
- 📋 Structured AI-generated reports
- ⚡ REST API built with FastAPI
- 💻 React + Vite frontend
- 🌐 Separate frontend/backend deployment
- 🔐 Server-side API-key configuration through environment variables
- 📱 Responsive dark SaaS interface
- 🔄 Real-time request/response workflow

## 🏗️ Architecture

| Layer | Technology |
|---|---|
| Frontend | React + Vite + JavaScript + CSS |
| Backend | Python + FastAPI + Uvicorn + Pydantic |
| AI | Google Gemini API + `google-genai` |
| Hosting | Vercel + Render |
| Source Control | Git + GitHub |

## 📂 Project Structure

```text
nexus-ai/
├── backend/
│   ├── app/
│   │   └── main.py
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── main.jsx
│   │   └── style.css
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md
```

## 🔌 API

The frontend communicates with the backend through:

```http
POST /api/analyze
```

The backend receives the prompt, handles the Gemini request server-side, and returns the generated analysis to the frontend.

## 🔒 Security

API credentials are intentionally kept outside the frontend source code and repository.

```env
GEMINI_API_KEY=your_gemini_api_key
```

The `.env` file is excluded through `.gitignore`. **Never commit real API keys.**

## 🚀 Run Locally

### 1. Clone

```bash
git clone https://github.com/Anmol29c/nexus-ai.git
cd nexus-ai
```

### 2. Backend

```bash
cd backend
python -m pip install -r requirements.txt
```

Create `backend/.env` with your Gemini key, then:

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL shown in your terminal.

## 🧪 Example

**Prompt:**

> Analyze the market opportunity for an AI-powered SaaS platform for college students in India.

**Report structure:**

- Executive Summary
- Key Insights
- Detailed Analysis
- Risks & Problems
- Recommended Actions
- Final Verdict

## 🗺️ Roadmap

- [x] Gemini integration
- [x] AI analysis API
- [x] React interface
- [x] FastAPI backend
- [x] Cloud deployment
- [ ] Authentication
- [ ] Persistent report history
- [ ] PostgreSQL database
- [ ] RAG and document analysis
- [ ] Vector search
- [ ] AI agents and tool use
- [ ] Analytics and observability

## 💡 Engineering Takeaways

Building NEXUS AI helped me work across the full request lifecycle: frontend UX, REST API design, environment-based secrets, AI API integration, deployment, and production debugging.

## 👨‍💻 Author

**Anmol Chaturvedi**  
B.Tech CSE (AI/ML) • AI/ML Developer • Full-Stack Builder

[GitHub](https://github.com/Anmol29c) • [LinkedIn](https://www.linkedin.com/in/anmol-chaturvedi-a911b5413/)

---

⭐ If you find the project interesting, consider starring the repository.