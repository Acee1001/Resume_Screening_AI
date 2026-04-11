import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileText, Briefcase, Upload as UploadIcon, X, CheckCircle2,
  AlertCircle, ArrowRight, Loader2, LayoutList, MessageSquare
} from 'lucide-react';
import Navbar from '../components/Navbar';
import './Upload.css';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';

/* ── FileDrop ── */
function FileDrop({ accept, file, onPick, onClear }) {
  const ref = useRef(null);
  const [drag, setDrag] = useState(false);

  const handleFiles = (files) => { if (files?.[0]) onPick(files[0]); };

  return (
    <div
      className={`filedrop ${drag ? 'drag' : ''} ${file ? 'has-file' : ''}`}
      onClick={() => ref.current?.click()}
      onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && ref.current?.click()}
      onDrop={e => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
      onDragOver={e => { e.preventDefault(); setDrag(true); }}
      onDragEnter={e => { e.preventDefault(); setDrag(true); }}
      onDragLeave={e => { e.preventDefault(); setDrag(false); }}
      role="button" tabIndex={0}
    >
      <input ref={ref} type="file" accept={accept} className="sr-only"
        onChange={e => handleFiles(e.target.files)} />

      {!file ? (
        <div className="filedrop-empty">
          <UploadIcon size={28} className="filedrop-icon" />
          <div className="filedrop-title">Drop your file here</div>
          <div className="filedrop-hint">or click to browse · PDF or TXT</div>
        </div>
      ) : (
        <div className="filedrop-filled">
          <CheckCircle2 size={20} className="filedrop-check" />
          <div className="filedrop-fname">{file.name}</div>
          <div className="filedrop-size">{Math.max(1, Math.round(file.size / 1024))} KB</div>
          <button
            type="button" className="filedrop-remove"
            onClick={e => { e.stopPropagation(); onClear(); }}
            aria-label="Remove file"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

/* ── InputCard ── */
function InputCard({ title, subtitle, icon: Icon, accept, file, onFilePick, onFileClear, text, onTextChange }) {
  const [mode, setMode] = useState('file');
  const hasInput = Boolean(file || text.trim());

  return (
    <div className={`input-card ${hasInput ? 'ready' : ''}`}>
      <div className="ic-head">
        <div className="ic-icon"><Icon size={18} /></div>
        <div className="ic-titles">
          <div className="ic-title">{title}</div>
          <div className="ic-sub">{subtitle}</div>
        </div>
        {hasInput && <div className="ic-badge-ready">Ready</div>}
      </div>

      <div className="ic-tabs">
        {['file', 'text'].map(m => (
          <button key={m} type="button"
            className={`ic-tab ${mode === m ? 'active' : ''}`}
            onClick={() => setMode(m)}>
            {m === 'file' ? 'Upload file' : 'Paste text'}
          </button>
        ))}
      </div>

      <div className="ic-body">
        {mode === 'file' ? (
          <FileDrop accept={accept} file={file} onPick={onFilePick} onClear={onFileClear} />
        ) : (
          <div className="ic-textarea-wrap">
            <textarea
              className="ic-textarea"
              value={text}
              onChange={e => onTextChange(e.target.value)}
              placeholder="Paste document content here…"
              rows={7}
            />
            {text && (
              <button type="button" className="ic-clear-text" onClick={() => onTextChange('')}>
                <X size={12} /> Clear
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Score ring ── */
function ScoreRing({ score }) {
  const r = 54, circ = 2 * Math.PI * r;
  const offset = circ * (1 - score / 100);
  const color = score >= 70 ? '#00e5cc' : score >= 50 ? '#f59e0b' : '#f87171';

  return (
    <div className="score-ring-wrap">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10"/>
        <motion.circle
          cx="70" cy="70" r={r}
          fill="none" stroke={color} strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          transform="rotate(-90 70 70)"
        />
      </svg>
      <div className="score-ring-label">
        <motion.div
          className="score-ring-value"
          style={{ color }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          {score}%
        </motion.div>
        <div className="score-ring-sub">Match Score</div>
      </div>
    </div>
  );
}

/* ── Results ── */
function Results({ data, onClear }) {
  const navigate = useNavigate();

  return (
    <motion.div
      className="results-panel"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="rp-header">
        <div className="rp-title">Analysis Results</div>
        <button type="button" className="rp-clear" onClick={onClear}><X size={14}/> Clear</button>
      </div>

      <div className="rp-top">
        <ScoreRing score={data.match_score} />
        <div className="rp-summary">
          <div className="rp-summary-label">Summary</div>
          <p className="rp-summary-text">
            {data.match_score >= 80
              ? 'Strong match. This candidate aligns well with the role requirements.'
              : data.match_score >= 60
              ? 'Moderate match. Some gaps exist but overall a promising candidate.'
              : 'Weak match. Significant gaps detected between resume and job description.'}
          </p>
          <button type="button" className="rp-chat-btn" onClick={() => navigate('/chat')}>
            <MessageSquare size={15}/> Chat about this resume <ArrowRight size={14}/>
          </button>
        </div>
      </div>

      <div className="rp-cols">
        <div className="rp-col rp-col-green">
          <div className="rp-col-head">
            <CheckCircle2 size={15}/> Strengths
          </div>
          <ul className="rp-list">
            {(data.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
            {!data.strengths?.length && <li className="rp-empty">No strengths detected.</li>}
          </ul>
        </div>
        <div className="rp-col rp-col-red">
          <div className="rp-col-head">
            <AlertCircle size={15}/> Gaps
          </div>
          <ul className="rp-list">
            {(data.gaps || []).map((g, i) => <li key={i}>{g}</li>)}
            {!data.gaps?.length && <li className="rp-empty">No gaps detected.</li>}
          </ul>
        </div>
      </div>

      {data.key_insights?.length > 0 && (
        <div className="rp-insights">
          <div className="rp-insights-head"><LayoutList size={14}/> Key Insights</div>
          <div className="rp-insights-grid">
            {data.key_insights.map((ins, i) => (
              <div key={i} className="rp-insight">{ins}</div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}

/* ── Upload page ── */
export default function Upload() {
  const [resumeFile, setResumeFile]   = useState(null);
  const [jobFile, setJobFile]         = useState(null);
  const [resumeText, setResumeText]   = useState('');
  const [jobText, setJobText]         = useState('');
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState('');
  const [result, setResult]           = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('resumeAnalysisData');
    if (saved) { try { setResult(JSON.parse(saved)); } catch {} }
  }, []);

  const canAnalyze = Boolean((resumeFile || resumeText.trim()) && (jobFile || jobText.trim()));

  async function handleAnalyze() {
    if (!canAnalyze || loading) return;
    setLoading(true); setError(''); setResult(null);

    try {
      const form = new FormData();
      if (resumeFile) form.append('resume_file', resumeFile);
      else form.append('resume_text', resumeText);
      if (jobFile) form.append('job_description_file', jobFile);
      else form.append('job_description_text', jobText);

      const resp = await fetch(`${API_BASE}/analyze`, { method: 'POST', body: form });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || data?.error) throw new Error(data?.error || `Error ${resp.status}`);

      setResult(data);
      localStorage.setItem('resumeAnalysisData', JSON.stringify(data));
    } catch (e) {
      setError(e?.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setResult(null); setError('');
    localStorage.removeItem('resumeAnalysisData');
  }

  return (
    <div className="up-page">
      <Navbar />

      <main className="container up-main">
        <div className="up-head">
          <div className="up-eyebrow">Analyze</div>
          <h1 className="up-title">Resume Screening</h1>
          <p className="up-sub">Upload or paste a resume and job description to get an instant AI match analysis.</p>
        </div>

        <div className="up-grid">
          <InputCard
            title="Resume"
            subtitle="Candidate's resume"
            icon={FileText}
            accept=".pdf,.txt"
            file={resumeFile}
            onFilePick={f => { setResumeFile(f); setResumeText(''); }}
            onFileClear={() => setResumeFile(null)}
            text={resumeText}
            onTextChange={t => { setResumeText(t); if (t.trim()) setResumeFile(null); }}
          />
          <InputCard
            title="Job Description"
            subtitle="Role requirements"
            icon={Briefcase}
            accept=".pdf,.txt"
            file={jobFile}
            onFilePick={f => { setJobFile(f); setJobText(''); }}
            onFileClear={() => setJobFile(null)}
            text={jobText}
            onTextChange={t => { setJobText(t); if (t.trim()) setJobFile(null); }}
          />
        </div>

        <div className="up-action">
          <motion.button
            type="button"
            className={`up-analyze-btn ${!canAnalyze ? 'disabled' : ''}`}
            disabled={!canAnalyze || loading}
            onClick={handleAnalyze}
            whileHover={canAnalyze && !loading ? { scale: 1.015 } : undefined}
            whileTap={canAnalyze && !loading ? { scale: 0.985 } : undefined}
          >
            {loading ? (
              <><Loader2 size={18} className="spin" /> Analyzing…</>
            ) : (
              <>Analyze Match <ArrowRight size={16}/></>
            )}
          </motion.button>
          <div className="up-hint">
            {canAnalyze
              ? 'Both inputs ready. Click to analyze.'
              : 'Add a resume and job description to continue.'}
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div className="up-error"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}>
              <AlertCircle size={16} /> {error}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {result && <Results data={result} onClear={handleClear} />}
        </AnimatePresence>
      </main>
    </div>
  );
}
