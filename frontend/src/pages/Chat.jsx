import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { SendHorizontal, Bot, User, Trash2, ArrowUpRight, AlertCircle } from 'lucide-react';
import Navbar from '../components/Navbar';
import './Chat.css';

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000';

const SUGGESTIONS = [
  'What are the candidate\'s key skills?',
  'How many years of experience do they have?',
  'What was their most recent role?',
  'Do they have leadership experience?',
];

function TypingDots() {
  return (
    <div className="typing-dots">
      {[0,1,2].map(i => (
        <motion.span key={i}
          className="typing-dot"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.type === 'user';
  return (
    <motion.div
      className={`msg-row ${isUser ? 'msg-user' : 'msg-ai'}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className={`msg-avatar ${isUser ? 'msg-avatar-user' : 'msg-avatar-ai'}`}>
        {isUser ? <User size={14}/> : <Bot size={14}/>}
      </div>
      <div className="msg-bubble-wrap">
        <div className="msg-sender">{isUser ? 'You' : 'AI Assistant'}</div>
        <div className={`msg-bubble ${isUser ? 'bubble-user' : 'bubble-ai'}`}>
          {msg.content}
        </div>
      </div>
    </motion.div>
  );
}

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput]       = useState('');
  const [typing, setTyping]     = useState(false);
  const [sessionId, setSessionId] = useState(() => localStorage.getItem('resumeChatSessionId') || '');
  const [hasAnalysis, setHasAnalysis] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem('resumeAnalysisData');
    setHasAnalysis(Boolean(saved));

    if (messages.length === 0) {
      setMessages([{
        id: 1,
        type: 'assistant',
        content: saved
          ? 'Resume loaded ✓ — Ask me anything about this candidate. My answers are grounded strictly in the resume content.'
          : 'No resume analyzed yet. Please go to the Analyze page first, then come back to ask questions.',
      }]);
    }
  }, []);

  useEffect(() => {
    if (sessionId) localStorage.setItem('resumeChatSessionId', sessionId);
    else localStorage.removeItem('resumeChatSessionId');
  }, [sessionId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  async function sendMessage(text) {
    const q = (text || input).trim();
    if (!q || typing) return;

    setMessages(prev => [...prev, { id: Date.now(), type: 'user', content: q }]);
    setInput('');
    setTyping(true);

    try {
      const resp = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q, session_id: sessionId || null }),
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || data?.error) throw new Error(data?.error || `Error ${resp.status}`);

      if (data?.session_id && data.session_id !== sessionId) setSessionId(data.session_id);

      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'assistant',
        content: data.answer || 'The resume does not contain information about this.',
      }]);
    } catch (e) {
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        type: 'assistant',
        content: `⚠ ${e?.message || 'Failed to get a response. Check backend connection.'}`,
      }]);
    } finally {
      setTyping(false);
    }
  }

  function handleClear() {
    setMessages([{ id: Date.now(), type: 'assistant', content: 'Chat cleared. Ask me anything about the resume.' }]);
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  }

  return (
    <div className="chat-page">
      <Navbar />

      <main className="container chat-main">
        <div className="chat-header-row">
          <div>
            <div className="chat-eyebrow">Chat</div>
            <h1 className="chat-title">Ask About the Resume</h1>
          </div>
          <div className="chat-header-actions">
            {!hasAnalysis && (
              <Link to="/upload" className="chat-warn-link">
                <AlertCircle size={14}/> Analyze a resume first <ArrowUpRight size={13}/>
              </Link>
            )}
            <button type="button" className="chat-clear-btn" onClick={handleClear}>
              <Trash2 size={13}/> Clear chat
            </button>
          </div>
        </div>

        <div className="chat-layout">
          {/* Messages */}
          <div className="chat-messages-area">
            <div className="chat-messages-scroll">
              <AnimatePresence initial={false}>
                {messages.map(msg => <Message key={msg.id} msg={msg} />)}
              </AnimatePresence>

              {typing && (
                <motion.div className="msg-row msg-ai"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="msg-avatar msg-avatar-ai"><Bot size={14}/></div>
                  <div className="msg-bubble-wrap">
                    <div className="msg-sender">AI Assistant</div>
                    <div className="msg-bubble bubble-ai"><TypingDots /></div>
                  </div>
                </motion.div>
              )}

              <div ref={endRef} />
            </div>

            {/* Suggestions */}
            {messages.length <= 1 && (
              <div className="chat-suggestions">
                {SUGGESTIONS.map(s => (
                  <button key={s} type="button" className="suggestion-btn"
                    onClick={() => sendMessage(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div className="chat-input-row">
              <div className="chat-input-box">
                <textarea
                  ref={inputRef}
                  className="chat-input"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask about the candidate's skills, experience, or background…"
                  rows={1}
                  disabled={typing}
                />
                <motion.button
                  type="button"
                  className={`chat-send-btn ${!input.trim() || typing ? 'disabled' : ''}`}
                  disabled={!input.trim() || typing}
                  onClick={() => sendMessage()}
                  whileHover={input.trim() && !typing ? { scale: 1.05 } : undefined}
                  whileTap={input.trim() && !typing ? { scale: 0.95 } : undefined}
                >
                  <SendHorizontal size={16}/>
                </motion.button>
              </div>
              <div className="chat-input-hint">Press Enter to send · Shift+Enter for new line</div>
            </div>
          </div>

          {/* Sidebar */}
          <aside className="chat-sidebar">
            <div className="sidebar-card">
              <div className="sidebar-label">Session</div>
              <div className="sidebar-value mono">
                {sessionId ? sessionId.slice(0, 16) + '…' : '—'}
              </div>
            </div>
            <div className="sidebar-card">
              <div className="sidebar-label">Resume Status</div>
              <div className={`sidebar-status ${hasAnalysis ? 'status-ok' : 'status-none'}`}>
                {hasAnalysis ? '● Loaded' : '○ Not loaded'}
              </div>
            </div>
            <div className="sidebar-card sidebar-info">
              <div className="sidebar-label">How it works</div>
              <p>Answers are generated using strict RAG — only information present in the resume is used. No hallucination.</p>
            </div>
            <Link to="/upload" className="sidebar-analyze-link">
              Analyze another resume <ArrowUpRight size={13}/>
            </Link>
          </aside>
        </div>
      </main>
    </div>
  );
}
