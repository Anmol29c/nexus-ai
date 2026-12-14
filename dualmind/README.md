# DualMind AI

A multi-role AI workspace powered by Google's Gemini API.

## Project structure
- `frontend/` — React + Vite dashboard
- `backend/` — FastAPI service and Gemini integration

## Local development

### Backend
1. Open a terminal in `dualmind/backend`.
2. Create a virtual environment and activate it.
3. Install dependencies: `pip install -r requirements.txt`.
4. Copy `.env.example` to `.env` and add your Gemini API key locally.
5. Run: `uvicorn app.main:app --reload`.

### Frontend
1. Open another terminal in `dualmind/frontend`.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Run `npm run dev`.

The frontend expects the backend at `http://localhost:8000` by default.

## Security
Never commit API keys. Use local `.env` files for development and your hosting provider's secret/environment-variable settings for deployment. The `.env` files are ignored by Git.

## Current stage
The dashboard and API scaffold are ready for configuration. Gemini-powered responses require a valid key in the backend environment.
