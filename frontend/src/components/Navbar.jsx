import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BrainCircuit } from 'lucide-react';
import './Navbar.css';

export default function Navbar() {
  const { pathname } = useLocation();

  const links = [
    { to: '/upload', label: 'Analyze' },
    { to: '/chat',   label: 'Chat'    },
  ];

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand">
          <BrainCircuit size={20} className="brand-icon" />
          <span className="brand-name">ResumeAI</span>
        </Link>

        <nav className="navbar-links">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} className={`nav-link ${pathname === to ? 'active' : ''}`}>
              {label}
              {pathname === to && (
                <motion.div className="nav-active-bar" layoutId="nav-bar" />
              )}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
