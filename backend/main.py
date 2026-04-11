import os
import json
import time

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

from cv_analysis_agent import ResumeAnalysisAgent
from cv_chat_agent import ResumeChatAgent
from text_extract import extract_text_from_upload

app = FastAPI(
    title="Resume Screening AI",
    description="AI-powered resume analysis and Q&A API",
    version="1.0.0",
)

# CORS fix:
# - allow_credentials=True is INVALID with allow_origins=["*"] — browsers hard-block it
# - When ALLOWED_ORIGINS is not set, default to wildcard with credentials=False
_raw_origins = os.getenv("ALLOWED_ORIGINS", "*")
if _raw_origins.strip() == "*":
    allowed_origins = ["*"]
    allow_credentials = False
else:
    allowed_origins = [o.strip() for o in _raw_origins.split(",") if o.strip()]
    allow_credentials = True

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=allow_credentials,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
)

_agent = ResumeAnalysisAgent(
    chroma_path=os.path.join(os.path.dirname(__file__), "chroma_db"),
)

_chat_agent = ResumeChatAgent(
    chroma_path=os.path.join(os.path.dirname(__file__), "chroma_db"),
    similarity_threshold=0.35,
    top_k=5,
)


def _persist_latest_resume_doc_id(resume_doc_id: str | None) -> None:
    if not resume_doc_id:
        return
    try:
        chroma_path = os.path.join(os.path.dirname(__file__), "chroma_db")
        os.makedirs(chroma_path, exist_ok=True)
        meta_path = os.path.join(chroma_path, "latest_resume.json")
        with open(meta_path, "w", encoding="utf-8") as f:
            json.dump({"resume_doc_id": resume_doc_id, "timestamp": time.time()}, f)
    except Exception:
        pass


@app.get("/")
def root():
    return {"status": "Resume Screening AI backend running", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "ok"}


class ChatRequest(BaseModel):
    question: str
    session_id: str | None = None


class ChatResponseModel(BaseModel):
    answer: str
    session_id: str | None = None


@app.post("/chat", response_model=ChatResponseModel)
async def chat(request: ChatRequest):
    if not request.question or not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    response = _chat_agent.chat(request.question, session_id=request.session_id)
    return ChatResponseModel(answer=response.answer, session_id=response.session_id)


@app.post("/analyze")
async def analyze(
    resume_file: UploadFile | None = File(default=None),
    job_description_file: UploadFile | None = File(default=None),
    resume_text: str | None = Form(default=None),
    job_description_text: str | None = Form(default=None),
):
    if resume_file is None and not (resume_text and resume_text.strip()):
        raise HTTPException(status_code=400, detail="Provide resume_file or resume_text")
    if job_description_file is None and not (job_description_text and job_description_text.strip()):
        raise HTTPException(status_code=400, detail="Provide job_description_file or job_description_text")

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

    result = _agent.analyze(resume_text=resume_raw, jd_text=jd_raw)
    _persist_latest_resume_doc_id(_agent.get_last_resume_doc_id())

    return {
        "match_score": result.match_score,
        "strengths": result.strengths,
        "gaps": result.gaps,
        "key_insights": result.key_insights,
    }


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
