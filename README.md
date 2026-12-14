# SYNVORA

> **Think bigger. Make it real.**  
> An AI-powered intelligence workspace for learning, building, career growth, and discovery.

<p align="center">
  <a href="https://synvora-frontend.onrender.com"><img src="https://img.shields.io/badge/LIVE%20APP-Open%20SYNVORA-ffffff?style=for-the-badge&logo=render&logoColor=black" alt="Open SYNVORA"></a>
  <a href="https://synvora-xa5o.onrender.com"><img src="https://img.shields.io/badge/API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black" alt="Backend API"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-Vite-61DAFB?logo=react&logoColor=black" alt="React and Vite">
  <img src="https://img.shields.io/badge/Python-FastAPI-009688?logo=fastapi&logoColor=white" alt="FastAPI">
  <img src="https://img.shields.io/badge/AI-Google%20Gemini-8E75B6" alt="Google Gemini">
  <img src="https://img.shields.io/badge/Database-Appwrite-FD366E?logo=appwrite&logoColor=white" alt="Appwrite">
  <img src="https://img.shields.io/badge/Deploy-Render-46E3B7?logo=render&logoColor=black" alt="Render">
</p>

## 🌐 Live Links

| Service | Link |
|---|---|
| **SYNVORA — Live application** | https://synvora-frontend.onrender.com |
| Backend API | https://synvora-xa5o.onrender.com |
| Source code | https://github.com/Anmol29c/nexus-ai |

## ✨ About

SYNVORA is a full-stack AI workspace designed to turn questions, ideas, and goals into useful, structured outcomes. It brings multiple discovery and productivity spaces together in one responsive interface, with AI-powered assistance and tools for everyday learning and creation.

## 🧭 Explore SYNVORA

- **Study Smarter** — learning support and clear explanations.
- **Scholarships & Study Abroad** — explore education pathways and opportunities.
- **Internships & Careers** — career discovery and preparation.
- **Language Dojo** — language practice and progress tracking.
- **Space & Science** — explore scientific topics and discoveries.
- **Astrology Corner** — entertainment-focused astrology content.
- **Movies & Music** — entertainment discovery.
- **Health & Movement** — general, age-appropriate wellness information.
- **AI Project Studio** — turn project ideas into actionable starting points.

## 🧰 Workspace Features

- AI-assisted discovery and structured responses
- Searchable topic and module directory
- Recent activity and saved discoveries
- Follow-up suggestions and one-click copy
- Guest browsing and account sign-in
- Learning roadmaps with progress tracking
- Language XP and streak tracking
- Responsive layouts and dark/light appearance settings
- Browser-based utilities: image conversion, text-to-PDF, converters, and text tools

## 🏗️ Technology

| Layer | Technology |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python, FastAPI, Uvicorn |
| AI | Google Gemini |
| Data & Authentication | Appwrite |
| Hosting | Render |
| Version Control | Git, GitHub |

## 🗂️ Repository Structure

```text
dualmind/
├── frontend/       # React + Vite application
└── backend/        # FastAPI application
```

## 🔐 Configuration

The backend uses environment variables for private configuration. Set the required values in your deployment environment or in a local, untracked environment file.

Example:

```env
GEMINI_API_KEY=your_gemini_api_key
FRONTEND_ORIGIN=http://localhost:5173
```

Keep real credentials private. Never commit API keys, tokens, or secret environment files.

## 💻 Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/Anmol29c/nexus-ai.git
cd nexus-ai
```

### 2. Start the backend

```bash
cd dualmind/backend
python -m venv .venv
```

Activate the virtual environment, then install dependencies:

```bash
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Configure the required backend environment variables before starting the server.

### 3. Start the frontend

In a second terminal:

```bash
cd dualmind/frontend
npm install
npm run dev
```

Open the local Vite URL printed in your terminal.

## 🚀 Deployment

The production frontend and backend are deployed as separate Render services and connected through environment-based configuration.

- Frontend: https://synvora-frontend.onrender.com
- Backend: https://synvora-xa5o.onrender.com

## 👨‍💻 Creator

**Anmol Chaturvedi**  
B.Tech Computer Science & Engineering

- GitHub: https://github.com/Anmol29c
- LinkedIn: https://www.linkedin.com/in/anmol-chaturvedi-a911b5413/

---

<p align="center"><strong>SYNVORA — Think bigger. Make it real.</strong></p>


## Backend health check

The FastAPI service exposes `GET /health` for deployment monitoring. It reports
the service version, configured model name, enabled feature groups, and whether
an AI key is configured. It never returns the key itself. A healthy response
does not guarantee that an external AI provider is reachable; use a real
`POST /api/run` request for an end-to-end provider check.
