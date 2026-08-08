import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai

load_dotenv()

app = FastAPI(title="NEXUS AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    prompt: str

@app.get("/")
def root():
    return {"status": "online", "service": "NEXUS AI"}

@app.post("/api/analyze")
def analyze(data: AnalyzeRequest):
    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key or api_key == "PASTE_YOUR_NEW_GEMINI_KEY_HERE":
        return {
            "success": False,
            "error": "Gemini API key not configured."
        }

    client = genai.Client(api_key=api_key)

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=f"""
You are NEXUS AI, an advanced AI analysis engine.

Analyze the following request deeply.

REQUEST:
{data.prompt}

Return:
1. Executive Summary
2. Key Insights
3. Detailed Analysis
4. Risks / Problems
5. Recommended Actions
6. Final Verdict

Be concise but intelligent. Use Markdown.
"""
    )

    return {
        "success": True,
        "result": response.text
    }
