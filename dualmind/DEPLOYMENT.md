# DualMind AI deployment

Deploy from the `dualmind-ai` branch. Keep the repository's `main` branch unchanged.

## 1. Deploy the backend on Render

1. In Render, create a new **Blueprint** and connect `Anmol29c/nexus-ai`.
2. Select branch `dualmind-ai`. Render should detect the root `render.yaml`.
3. When prompted, enter `GEMINI_API_KEY` privately in Render. Never commit it or paste it into chat.
4. Set `FRONTEND_ORIGIN` to the Vercel frontend origin after deploying the frontend (for the first deploy, use the Vercel project domain once it exists).
5. Deploy. The backend health endpoint is `https://YOUR-RENDER-SERVICE.onrender.com/health`.

The free Render service may sleep when idle and take time to wake up.

## 2. Deploy the frontend on Vercel

1. Import `Anmol29c/nexus-ai` into Vercel and select branch `dualmind-ai`.
2. Set **Root Directory** to `dualmind/frontend`.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Add environment variable `VITE_API_URL` with the backend base URL, e.g. `https://YOUR-RENDER-SERVICE.onrender.com`.
5. Deploy and copy the Vercel production origin (for example, `https://your-project.vercel.app`).

## 3. Finish the backend CORS setting

In Render → your service → Environment, set `FRONTEND_ORIGIN` to the exact Vercel origin, with no trailing slash, then save and redeploy.

## 4. Smoke test

- Open the Render `/health` URL; it should return a healthy status.
- Open the Vercel app, submit a non-sensitive test prompt, and confirm the role-based analysis appears.
- If the frontend cannot reach the backend, check `VITE_API_URL` and `FRONTEND_ORIGIN`.

## Security and model transparency

- The Gemini API key belongs only in Render's secret environment variables. Never expose it in frontend code or Git.
- Do not submit passwords, private documents, or sensitive personal information to test prompts.
- The Researcher, Critic, Builder, and Synthesizer are distinct prompt roles run through the configured Gemini model. They are not independent AI providers.
- Free-tier availability, quotas, model names, and data-use terms can change; check Google's current AI Studio terms before using real data.
