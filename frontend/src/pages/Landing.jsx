import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Target, BarChart3, Layers, ChevronDown } from 'lucide-react';
import './Landing.css';

const stats = [
  { value: '94%', label: 'Match Accuracy' },
  { value: '10×', label: 'Faster Screening' },
  { value: 'RAG', label: 'Powered Engine' },
  { value: '0', label: 'Hallucinations' },
];

const steps = [
  {
    num: '01',
    icon: <Layers size={22} />,
    title: 'Upload Inputs',
    desc: 'Drop in a resume and job description — PDF or plain text. Any format works.',
  },
  {
    num: '02',
    icon: <Zap size={22} />,
    title: 'AI Analysis',
    desc: 'Our RAG engine embeds and cross-references both documents for deep semantic matching.',
  },
  {
    num: '03',
    icon: <Target size={22} />,
    title: 'Get Match Score',
    desc: 'Receive a calibrated fit score with strengths, gaps, and key insights instantly.',
  },
  {
    num: '04',
    icon: <BarChart3 size={22} />,
    title: 'Chat & Explore',
    desc: 'Ask natural language questions about any candidate. Answers grounded in the resume only.',
  },
];

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function Landing() {
  return (
    <div className="lp-page">
      {/* Grid bg */}
      <div className="lp-grid-bg" aria-hidden="true" />

      {/* Navbar */}
      <header className="lp-nav">
        <div className="container lp-nav-inner">
          <div className="lp-brand">
            <span className="lp-brand-dot" />
            ResumeAI
          </div>
          <div className="lp-nav-links">
            <Link to="/upload" className="lp-nav-link">Analyze</Link>
            <Link to="/chat" className="lp-nav-link">Chat</Link>
            <Link to="/upload" className="lp-nav-cta">
              Get Started <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="lp-hero">
        <div className="container lp-hero-inner">
          <motion.div className="lp-hero-copy" {...fadeUp(0.1)}>
            <motion.div className="lp-badge" {...fadeUp(0.2)}>
              <span className="lp-badge-dot" />
              AI-Powered Resume Screening
            </motion.div>

            <motion.h1 className="lp-title" {...fadeUp(0.3)}>
              Hire smarter with<br />
              <span className="lp-title-accent">zero guesswork</span>
            </motion.h1>

            <motion.p className="lp-subtitle" {...fadeUp(0.4)}>
              Upload a resume and job description. Get an instant AI analysis with match score,
              skill gaps, and a chat interface to interrogate the candidate's background.
            </motion.p>

            <motion.div className="lp-hero-actions" {...fadeUp(0.5)}>
              <Link to="/upload" className="lp-btn-primary">
                Start Analyzing
                <ArrowRight size={16} />
              </Link>
              <a href="#how" className="lp-btn-ghost">
                See how it works
                <ChevronDown size={16} />
              </a>
            </motion.div>
          </motion.div>

          {/* Dashboard mockup */}
          <motion.div
            className="lp-hero-visual"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="lp-mockup">
              <div className="lp-mockup-bar">
                <span /><span /><span />
                <div className="lp-mockup-title">Analysis Report</div>
              </div>
              <div className="lp-mockup-body">
                <div className="lp-score-ring">
                  <svg viewBox="0 0 80 80" className="lp-ring-svg">
                    <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="6"/>
                    <motion.circle
                      cx="40" cy="40" r="34"
                      fill="none"
                      stroke="url(#cyanGrad)"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray="213.6"
                      initial={{ strokeDashoffset: 213.6 }}
                      animate={{ strokeDashoffset: 213.6 * 0.08 }}
                      transition={{ duration: 1.4, delay: 0.9, ease: "easeOut" }}
                      transform="rotate(-90 40 40)"
                    />
                    <defs>
                      <linearGradient id="cyanGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#00e5cc" />
                        <stop offset="100%" stopColor="#0ea5e9" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="lp-ring-label">
                    <motion.div
                      className="lp-ring-value"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.2 }}
                    >92%</motion.div>
                    <div className="lp-ring-sub">Match</div>
                  </div>
                </div>

                <div className="lp-mockup-metrics">
                  {[
                    { label: 'Skills Fit',     val: 88, color: '#00e5cc' },
                    { label: 'Experience',     val: 94, color: '#0ea5e9' },
                    { label: 'Culture Align',  val: 79, color: '#a78bfa' },
                  ].map(({ label, val, color }, i) => (
                    <div key={label} className="lp-metric-row">
                      <div className="lp-metric-meta">
                        <span>{label}</span>
                        <span style={{ color }}>{val}%</span>
                      </div>
                      <div className="lp-metric-track">
                        <motion.div
                          className="lp-metric-fill"
                          style={{ background: color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${val}%` }}
                          transition={{ duration: 0.9, delay: 1 + i * 0.15, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="lp-mockup-chips">
                  <span className="lp-chip lp-chip-green">✓ Python Expert</span>
                  <span className="lp-chip lp-chip-green">✓ 5yr Backend</span>
                  <span className="lp-chip lp-chip-amber">△ Kubernetes</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Stats bar */}
        <motion.div
          className="lp-stats"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          <div className="container lp-stats-inner">
            {stats.map(({ value, label }) => (
              <div key={label} className="lp-stat">
                <div className="lp-stat-value">{value}</div>
                <div className="lp-stat-label">{label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* How it works */}
      <section id="how" className="lp-section">
        <div className="container">
          <motion.div
            className="lp-section-head"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="lp-eyebrow">How it works</div>
            <h2 className="lp-section-title">From upload to insight<br />in seconds</h2>
          </motion.div>

          <div className="lp-steps">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                className="lp-step"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.1 }}
              >
                <div className="lp-step-num">{step.num}</div>
                <div className="lp-step-icon">{step.icon}</div>
                <div className="lp-step-title">{step.title}</div>
                <div className="lp-step-desc">{step.desc}</div>
              </motion.div>
            ))}
          </div>

          <motion.div
            className="lp-cta-block"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <h3 className="lp-cta-title">Ready to screen smarter?</h3>
            <p className="lp-cta-sub">No setup needed. Drop your files and go.</p>
            <Link to="/upload" className="lp-btn-primary lp-btn-lg">
              Analyze a Resume
              <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>

      <footer className="lp-footer">
        <div className="container lp-footer-inner">
          <div className="lp-footer-brand">
            <span className="lp-brand-dot" />
            ResumeAI
          </div>
          <div className="lp-footer-copy">© {new Date().getFullYear()} ResumeAI — Powered by RAG + Groq</div>
        </div>
      </footer>
    </div>
  );
}
