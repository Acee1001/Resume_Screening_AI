import os
import json
import time
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic models for chat
class ChatRequest(BaseModel):
    question: str
    session_id: str | None = None

class ChatResponseModel(BaseModel):
    answer: str
    session_id: str | None = None

# Mock data store for testing
mock_resume_data = {
    "skills": ["Python", "FastAPI", "React", "JavaScript", "Machine Learning", "Data Analysis"],
    "experience": "3 years of software development experience",
    "education": "Bachelor's degree in Computer Science",
    "projects": ["E-commerce platform", "Data analytics dashboard", "ML prediction model"]
}

@app.get("/")
def root():
    return {"status": "simple backend running"}

@app.post("/chat", response_model=ChatResponseModel)
async def chat(request: ChatRequest):
    """
    Simple chat endpoint that provides mock responses based on keywords in the question.
    """
    if not request.question or not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    
    question = request.question.lower().strip()
    
    # Generate session ID if not provided
    session_id = request.session_id or f"session_{int(time.time())}"
    
    # Simple keyword-based responses
    if "skill" in question:
        answer = f"Based on the resume, here are his skills: {', '.join(mock_resume_data['skills'])}"
    elif "experience" in question:
        answer = f"The candidate has {mock_resume_data['experience']}"
    elif "education" in question:
        answer = f"Education background: {mock_resume_data['education']}"
    elif "project" in question:
        answer = f"Key projects include: {', '.join(mock_resume_data['projects'])}"
    elif "hello" in question or "hi" in question:
        answer = "Hello! I can help you with questions about the resume. Ask me about skills, experience, education, or projects."
    else:
        answer = "The resume does not contain specific information about this. Try asking about skills, experience, education, or projects."
    
    return ChatResponseModel(answer=answer, session_id=session_id)

@app.post("/analyze")
async def analyze():
    """
    Mock analysis endpoint
    """
    return {
        "match_score": 85,
        "strengths": ["Strong technical skills", "Relevant experience", "Good project portfolio"],
        "gaps": ["Could benefit from more leadership experience"],
        "key_insights": ["Well-rounded candidate with solid technical foundation"]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)