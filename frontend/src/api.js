const base = import.meta.env.VITE_API_BASE;

if (!base && import.meta.env.PROD) {
  console.error(
    '[ResumeAI] VITE_API_BASE is not set! ' +
    'Add it in Vercel → Settings → Environment Variables. ' +
    'Value should be your Render backend URL, e.g. https://resume-screening-ai-xxxx.onrender.com'
  );
}

export const API_BASE = base || 'http://localhost:8000';
