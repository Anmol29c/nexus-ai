import os

from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from pydantic import BaseModel
from sqlalchemy.orm import Session

from .auth import (
    create_access_token,
    get_current_user_id,
    hash_password,
    verify_password,
)
from .database import get_db
from .models import Report, User


load_dotenv()


app = FastAPI(
    title="NEXUS AI",
    version="2.0.0",
)


# =========================
# CORS
# =========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://nexus-ai-zeta-ten.vercel.app",
        "https://nexus-c7ddr8pzs-anmol-chaturvedi-s-projects1.vercel.app",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================
# REQUEST MODELS
# =========================

class AnalyzeRequest(BaseModel):
    prompt: str


class AuthRequest(BaseModel):
    email: str
    password: str


class SaveReportRequest(BaseModel):
    prompt: str
    result: str


# =========================
# BASIC ROUTES
# =========================

@app.get("/")
def root():
    return {
        "status": "online",
        "service": "NEXUS AI",
        "version": "2.0.0",
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "service": "NEXUS AI",
        "version": "2.0.0",
    }


# =========================
# AUTH - SIGNUP
# =========================

@app.post("/api/auth/signup")
def signup(
    data: AuthRequest,
    db: Session = Depends(get_db),
):
    email = data.email.strip().lower()

    if len(data.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 8 characters.",
        )

    existing_user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="An account with this email already exists.",
        )

    user = User(
        email=email,
        password_hash=hash_password(data.password),
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user.id)

    return {
        "success": True,
        "message": "Account created successfully.",
        "token": token,
        "user": {
            "id": user.id,
            "email": user.email,
        },
    }


# =========================
# AUTH - LOGIN
# =========================

@app.post("/api/auth/login")
def login(
    data: AuthRequest,
    db: Session = Depends(get_db),
):
    email = data.email.strip().lower()

    user = (
        db.query(User)
        .filter(User.email == email)
        .first()
    )

    if not user or not verify_password(
        data.password,
        user.password_hash,
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password.",
        )

    token = create_access_token(user.id)

    return {
        "success": True,
        "message": "Login successful.",
        "token": token,
        "user": {
            "id": user.id,
            "email": user.email,
        },
    }


# =========================
# AI ANALYSIS
# =========================

@app.post("/api/analyze")
def analyze(data: AnalyzeRequest):
    prompt = data.prompt.strip()

    if not prompt:
        raise HTTPException(
            status_code=400,
            detail="Prompt cannot be empty.",
        )

    api_key = os.getenv("GEMINI_API_KEY")

    if not api_key:
        return {
            "success": False,
            "error": "Gemini API key not configured.",
        }

    try:
        client = genai.Client(api_key=api_key)

        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=f"""
You are NEXUS AI, an advanced AI intelligence engine.

Analyze this request:

{prompt}

Return:

1. Executive Summary
2. Key Insights
3. Detailed Analysis
4. Risks / Problems
5. Recommended Actions
6. Final Verdict

Be concise but intelligent.
Use Markdown.
""",
        )

        return {
            "success": True,
            "result": response.text,
        }

    except Exception as error:
        return {
            "success": False,
            "error": str(error),
        }


# =========================
# SAVE REPORT
# =========================

@app.post("/api/reports")
def save_report(
    data: SaveReportRequest,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    report = Report(
        user_id=user_id,
        prompt=data.prompt,
        result=data.result,
    )

    db.add(report)
    db.commit()
    db.refresh(report)

    return {
        "success": True,
        "message": "Report saved successfully.",
        "report": {
            "id": report.id,
            "prompt": report.prompt,
            "result": report.result,
            "created_at": report.created_at,
        },
    }


# =========================
# GET REPORTS
# =========================

@app.get("/api/reports")
def get_reports(
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    reports = (
        db.query(Report)
        .filter(Report.user_id == user_id)
        .order_by(Report.created_at.desc())
        .all()
    )

    return {
        "success": True,
        "count": len(reports),
        "reports": [
            {
                "id": report.id,
                "prompt": report.prompt,
                "result": report.result,
                "created_at": report.created_at,
            }
            for report in reports
        ],
    }


# =========================
# DELETE REPORT
# =========================

@app.delete("/api/reports/{report_id}")
def delete_report(
    report_id: int,
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id),
):
    report = (
        db.query(Report)
        .filter(
            Report.id == report_id,
            Report.user_id == user_id,
        )
        .first()
    )

    if not report:
        raise HTTPException(
            status_code=404,
            detail="Report not found.",
        )

    db.delete(report)
    db.commit()

    return {
        "success": True,
        "message": "Report deleted successfully.",
    }