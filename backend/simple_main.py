import os
import json
import time

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from text_extract import extract_text_from_upload

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simple mock analysis result for testing
class AnalysisResult:
    def __init__(self, match_score=75, strengths=None, gaps=None, key_insights=None):
        self.match_score = match_score
        self.strengths = strengths or ["Strong technical background", "Relevant experience"]
        self.gaps = gaps or ["Could improve in specific domain knowledge"]
        self.key_insights = key_insights or ["Good candidate for the role", "Recommend interview"]

@app.get("/")
def root():
    return {"status": "backend running"}

# Pydantic models for chat
class ChatRequest(BaseModel):
    question: str
    session_id: str | None = None

class ChatResponseModel(BaseModel):
    answer: str
    session_id: str | None = None

@app.post("/chat", response_model=ChatResponseModel)
async def chat(request: ChatRequest):
    """Simple chat endpoint that returns a mock response."""
    if not request.question or not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    
    # Mock response
    answer = f"Based on the resume, here's what I found about: {request.question}"
    return ChatResponseModel(answer=answer, session_id=request.session_id or "mock-session")

@app.post("/analyze")
async def analyze(
    resume_file: UploadFile | None = File(default=None),
    job_description_file: UploadFile | None = File(default=None),
    resume_text: str | None = Form(default=None),
    job_description_text: str | None = Form(default=None),
):
    """Simple analysis endpoint that returns mock results."""

    if resume_file is None and not (resume_text and resume_text.strip()):
        raise HTTPException(status_code=400, detail="Provide resume_file or resume_text")
    if job_description_file is None and not (job_description_text and job_description_text.strip()):
        raise HTTPException(status_code=400, detail="Provide job_description_file or job_description_text")

    # Extract text if files are provided
    if resume_file is not None:
        resume_bytes = await resume_file.read()
        resume_raw = extract_text_from_upload(resume_file.filename or "resume.pdf", resume_bytes)
    else:
        resume_raw = resume_text or ""

    if job_description_file is not None:
        jd_bytes = await job_description_file.read()
        jd_raw = extract_text_from_upload(job_description_file.filename or "jd.pdf", jd_bytes)
    else:
        jd_raw = job_description_text or ""

    # Mock analysis based on text length and content
    resume_length = len(resume_raw.split())
    jd_length = len(jd_raw.split())
    
    # Simple scoring based on content overlap
    resume_words = set(resume_raw.lower().split())
    jd_words = set(jd_raw.lower().split())
    overlap = len(resume_words.intersection(jd_words))
    match_score = min(95, max(30, (overlap * 100) // max(len(jd_words), 1)))
    
    strengths = [
        f"Resume contains {resume_length} words showing detailed experience",
        f"Found {overlap} matching keywords with job requirements",
        "Professional presentation and structure"
    ]
    
    gaps = [
        "Some specific technical skills could be highlighted better",
        "Consider adding more quantifiable achievements"
    ]
    
    insights = [
        f"Match score of {match_score}% indicates {'strong' if match_score > 70 else 'moderate'} alignment",
        "Candidate shows relevant background for the position",
        "Recommend proceeding with interview process"
    ]

    return {
        "match_score": match_score,
        "strengths": strengths,
        "gaps": gaps,
        "key_insights": insights,
    }

if __name__ == "__main__":
    import uvicorn
    print("Starting simplified backend server...")
    print("Note: This is a simplified version without ChromaDB due to compatibility issues.")
    print("The full AI-powered analysis will work once ChromaDB compatibility is resolved.")
    uvicorn.run(app, host="0.0.0.0", port=8001)