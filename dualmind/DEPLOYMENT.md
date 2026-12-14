# SYNVORA deployment

SYNVORA is deployed as two Render services from the `dualmind-ai` branch.

## Live services

- Frontend: https://synvora-frontend.onrender.com
- Backend: https://synvora-xa5o.onrender.com
- Backend health check: https://synvora-xa5o.onrender.com/health

## Render configuration

### Frontend
- Root directory: `dualmind/frontend`
- Build command: `npm install && npm run build`
- Publish directory: `dualmind/frontend/dist`
- Branch: `dualmind-ai`

### Backend
- Root directory: `dualmind/backend`
- Build command: `pip install -r requirements.txt`
- Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Branch: `dualmind-ai`

## Environment

Configure private values in the Render dashboard, not in Git:

- Backend: `GEMINI_API_KEY`, `FRONTEND_ORIGIN`
- Frontend: `VITE_API_URL` (if required by the deployed frontend configuration)

Set `FRONTEND_ORIGIN` to `https://synvora-frontend.onrender.com`.

## Deployment notes

- Both services currently deploy from the `dualmind-ai` branch.
- Keep this branch available while the Render services use it.
- Render free services may spin down after inactivity and need time to wake.
- Never commit API keys, tokens, or other secrets.
