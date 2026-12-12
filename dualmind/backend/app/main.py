import os
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from pydantic import BaseModel, Field

load_dotenv()

app = FastAPI(title="DualMind AI API", version="0.1.0")

origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Role = Literal["researcher", "critic", "builder", "synthesizer"]

ROLE_PROMPTS = {
    "researcher": "You are the Researcher. Give a clear, evidence-aware overview. Separate known facts from assumptions and mention uncertainty.",
    "critic": "You are the Critical Analyst. Challenge weak assumptions, identify risks, edge cases, and missing information. Be constructive.",
    "builder": "You are the Builder. Turn the request into a practical implementation plan with concrete steps and technical considerations where relevant.",
    "synthesizer": "You are the Synthesizer. Combine the perspectives into a balanced, actionable answer. Do not claim that other independent AI providers were consulted.",
}


class RunRequest(BaseModel):
    prompt: str = Field(min_length=3, max_length=12000)
    role: Role = "synthesizer"


@app.get("/health")
def health():
    return {"status": "ok", "service": "dualmind-api"}


@app.post("/api/run")
def run_role(request: RunRequest):
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="Gemini is not configured yet. Add GEMINI_API_KEY to the backend environment.",
        )

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
            contents=f"{ROLE_PROMPTS[request.role]}\n\nUser request:\n{request.prompt}",
        )
        return {
            "role": request.role,
            "text": response.text or "The model returned an empty response.",
            "model": os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
        }
    except Exception:
        raise HTTPException(
            status_code=502,
            detail="The Gemini request failed. Check the backend logs and API configuration.",
        )
