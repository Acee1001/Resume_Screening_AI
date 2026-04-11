# ResumeAI — Intelligent Candidate Screening

AI-powered resume screening platform. Upload a resume + job description and get an instant match score, strengths/gaps analysis, and a RAG-powered chat interface to interrogate the candidate's background.

---

## Architecture

```
frontend/   → React + Vite  →  Deploy on Vercel
backend/    → FastAPI        →  Deploy on Render
```

---

## Local Development

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt

cp .env.example .env
# Edit .env: add your GROQ_API_KEY

uvicorn main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
echo "VITE_API_BASE=http://localhost:8000" > .env.local
npm run dev
```

---

## Deploy: Backend → Render

1. Push repo to GitHub.
2. Render → **New Web Service** → connect repo.
3. Settings:
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Environment Variables:
   - `GROQ_API_KEY` = your key
   - `ALLOWED_ORIGINS` = `https://your-frontend.vercel.app`

---

## Deploy: Frontend → Vercel

1. Vercel → **Add New Project** → import repo.
2. **Root Directory**: `frontend`
3. Environment Variables:
   - `VITE_API_BASE` = your Render backend URL
4. Deploy.

---

## Environment Variables

### Backend
| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | ✅ | Groq API key |
| `ALLOWED_ORIGINS` | optional | CORS origins (comma-separated) |

### Frontend
| Variable | Required | Description |
|---|---|---|
| `VITE_API_BASE` | ✅ | Backend URL |

---

## API

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check |
| POST | `/analyze` | Analyze resume vs JD |
| POST | `/chat` | RAG Q&A about resume |
