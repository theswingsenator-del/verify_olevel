import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck, ArrowRight, CheckCircle2, Clock,
  TrendingUp, Zap, XCircle, AlertTriangle, FileWarning,
  Timer, Users2, Cpu
} from 'lucide-react';
import './Landing.css';

// ─── Animated Counter Hook ────────────────────────────────────────────────────
function useCounter(target, duration = 1800, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime = null;
    const step = (ts) => {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(ease * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

// ─── Floating Preview Card ────────────────────────────────────────────────────
const PREVIEW_GRADES = [
  { sub: 'ENG', g: 'A1', c: '#00e5a0' },
  { sub: 'MTH', g: 'A1', c: '#00e5a0' },
  { sub: 'PHY', g: 'A1', c: '#00e5a0' },
  { sub: 'CHE', g: 'B2', c: '#4ade80' },
  { sub: 'BIO', g: 'A1', c: '#00e5a0' },
  { sub: 'CSC', g: 'A1', c: '#00e5a0' },
];

function HeroCard() {
  return (
    <div className="hero-card-wrap">
      {/* Glow behind card */}
      <div className="hc-glow" />
      {/* Shadow card (depth) */}
      <div className="hc-shadow-card" />
      {/* Main card */}
      <div className="hc-main card card-glass">
        <div className="hc-topbar">
          <div className="hc-status-dot" />
          <span className="hc-status-text">Verification Complete</span>
          <span className="hc-timing">12.3s</span>
        </div>
        <div className="hc-divider-line" />
        <div className="hc-name">Chidinma Okonkwo</div>
        <div className="hc-meta">
          <span className="hc-badge waec">WAEC</span>
          <span>2024 · UI/2024/SCI/002</span>
        </div>
        <div className="hc-grades-grid">
          {PREVIEW_GRADES.map((g) => (
            <div key={g.sub} className="hc-grade-pill" style={{ '--gc': g.c }}>
              <span className="hg-sub">{g.sub}</span>
              <span className="hg-grade">{g.g}</span>
            </div>
          ))}
        </div>
        <div className="hc-footer">
          <div className="hc-credits">
            <CheckCircle2 size={13} style={{ color: '#00e5a0' }} />
            <span>7 Credits &amp; Above</span>
          </div>
          <span className="hc-total">9 Subjects</span>
        </div>
      </div>

      {/* Floating badges */}
      <div className="hc-float-badge b1"><ShieldCheck size={11} /> Verified</div>
      <div className="hc-float-badge b2"><CheckCircle2 size={11} /> WAEC ✓</div>
      <div className="hc-float-badge b3"><Timer size={11} /> 12.3s</div>
    </div>
  );
}

// ─── Stats Section ────────────────────────────────────────────────────────────
function StatCounter({ value, suffix = '', label }) {
  const ref = useRef(null);
  const [started, setStarted] = useState(false);
  const count = useCounter(value, 2000, started);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setStarted(true); },
      { threshold: 0.3 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="stat-counter-card card card-glass">
      <div className="scc-value">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="scc-label">{label}</div>
    </div>
  );
}

// ─── Main Landing ─────────────────────────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="landing">
      <div className="mesh-bg" />
      <div className="landing-orbs">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="landing-header">
        <div className="container">
          <div className="flex items-center gap-2">
            <div className="logo-mark">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div className="logo-text">VerifyUI</div>
              <div className="logo-sub">University of Ibadan · Admissions</div>
            </div>
          </div>
          <nav className="landing-nav">
            <a href="#problem">The Problem</a>
            <a href="#features">Features</a>
            <a href="#how">How It Works</a>
          </nav>
        </div>
      </header>

      {/* ── Hero (Split Layout) ─────────────────────────────────────────────── */}
      <section className={`hero-split ${mounted ? 'visible' : ''}`}>
        <div className="container hero-inner">
          {/* Left */}
          <div className="hero-left">
            <div className="hero-season-badge">
              <span className="badge-dot" />
              2025/2026 Admissions Season · Now Live
            </div>
            <h1 className="hero-headline">
              O'Level Results<br />
              Verification<br />
              <span className="glow-text">Done Right.</span>
            </h1>
            <p className="hero-sub">
              The University of Ibadan Admission Office now verifies WAEC &amp; NECO results
              in seconds — eliminating the manual backlog that plagued every admissions cycle.
            </p>
            <div className="hero-cta-row">
              <button
                id="verify-now-btn"
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/verify')}
              >
                Verify My Results <ArrowRight size={18} />
              </button>
              <a href="#how" className="btn btn-secondary btn-lg">
                See How It Works
              </a>
            </div>
            <div className="hero-trust-row">
              <div className="trust-item"><CheckCircle2 size={14} /> WAEC Integrated</div>
              <div className="trust-item"><CheckCircle2 size={14} /> NECO Integrated</div>
              <div className="trust-item"><CheckCircle2 size={14} /> Fraud Detection</div>
            </div>
          </div>

          {/* Right — Floating Product Card */}
          <div className="hero-right">
            <HeroCard />
          </div>
        </div>
      </section>

      {/* ── Stats ──────────────────────────────────────────────────────────── */}
      <section className="stats-band">
        <div className="container">
          <div className="stats-band-grid">
            <StatCounter value={5437}  suffix="+"  label="Applicants Per Session" />
            <StatCounter value={987}   suffix=""   label="Tokens Verified Today" />
            <StatCounter value={98}    suffix=".7%" label="Verification Accuracy" />
            <StatCounter value={0}     suffix=""   label="Manual Lookups Required" />
          </div>
          <p className="stats-note">
            Compared to an average of <strong>3–5 days</strong> under manual verification —
            the system now processes each application in <strong>under 15 seconds.</strong>
          </p>
        </div>
      </section>

      {/* ── Problem Statement ───────────────────────────────────────────────── */}
      <section id="problem" className="problem-section">
        <div className="container">
          <div className="section-label">The Problem We Solved</div>
          <h2 className="section-title">
            Manual verification was<br />
            <span className="glow-text">breaking the admissions process</span>
          </h2>
          <p className="section-sub">
            With over 5,437 applicants per session, admission officers individually verified
            WAEC scratch cards and NECO tokens one by one — a process riddled with delays,
            fraud, and administrative overload.
          </p>

          <div className="before-after">
            {/* Before */}
            <div className="ba-card ba-before card">
              <div className="ba-header">
                <XCircle size={18} style={{ color: 'var(--ui-red)' }} />
                <span>Before VerifyUI</span>
                <span className="ba-badge bad">Manual Process</span>
              </div>
              <ul className="ba-list">
                {[
                  { icon: <FileWarning size={15} />, text: 'Officer manually inputs each token into WAEC/NECO portal' },
                  { icon: <Clock size={15} />, text: 'Average processing time: 3–5 working days per applicant' },
                  { icon: <AlertTriangle size={15} />, text: 'Exhausted tokens not detected until manual check fails' },
                  { icon: <Users2 size={15} />, text: 'Officers spend 80% of their time on verification alone' },
                  { icon: <XCircle size={15} />, text: 'No centralised record — results tracked in spreadsheets' },
                  { icon: <AlertTriangle size={15} />, text: 'Repeated communication with candidates over invalid tokens' },
                ].map((item, i) => (
                  <li key={i} className="ba-item bad-item">
                    <span className="ba-item-icon bad">{item.icon}</span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>

            {/* Divider */}
            <div className="ba-divider">
              <div className="ba-divider-line" />
              <div className="ba-divider-icon">
                <ArrowRight size={20} />
              </div>
              <div className="ba-divider-line" />
            </div>

            {/* After */}
            <div className="ba-card ba-after card">
              <div className="ba-header">
                <CheckCircle2 size={18} style={{ color: 'var(--ui-green)' }} />
                <span>After VerifyUI</span>
                <span className="ba-badge good">Automated</span>
              </div>
              <ul className="ba-list">
                {[
                  { icon: <Zap size={15} />, text: 'Applicant self-submits token — verified in under 15 seconds' },
                  { icon: <Timer size={15} />, text: 'Real-time result returned with full subject breakdown' },
                  { icon: <ShieldCheck size={15} />, text: 'Exhausted and invalid tokens flagged automatically' },
                  { icon: <TrendingUp size={15} />, text: 'Officers review dashboard — not individual tokens' },
                  { icon: <Cpu size={15} />, text: 'Centralised database with full audit trail per applicant' },
                  { icon: <CheckCircle2 size={15} />, text: 'Zero manual communication needed for valid submissions' },
                ].map((item, i) => (
                  <li key={i} className="ba-item good-item">
                    <span className="ba-item-icon good">{item.icon}</span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────────────────────────────── */}
      <section id="features" className="features-section">
        <div className="container">
          <div className="section-label">System Capabilities</div>
          <h2 className="section-title">
            Built for scale,<br />
            <span className="glow-text">designed for accuracy</span>
          </h2>
          <div className="features-grid">
            {[
              {
                icon: <Zap size={22} />,
                color: 'cyan',
                title: 'Instant Token Validation',
                desc: 'WAEC and NECO tokens are validated in real-time against the exam body database — results returned in under 15 seconds.',
              },
              {
                icon: <ShieldCheck size={22} />,
                color: 'green',
                title: 'Fraud & Exhaustion Detection',
                desc: 'The system automatically detects exhausted, invalid, or duplicate tokens — eliminating a major source of delays.',
              },
              {
                icon: <TrendingUp size={22} />,
                color: 'blue',
                title: 'Live Officer Dashboard',
                desc: 'Admission officers monitor all verifications in real-time with live charts, status filters, and one-click result inspection.',
              },
              {
                icon: <Clock size={22} />,
                color: 'purple',
                title: 'Full Audit Trail',
                desc: 'Every verification is timestamped, recorded against the applicant, and attributed to the handling officer for accountability.',
              },
            ].map((f, i) => (
              <div key={i} className={`feature-card card fc-${f.color}`}>
                <div className={`feature-icon fi-${f.color}`}>{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How It Works ────────────────────────────────────────────────────── */}
      <section id="how" className="how-section">
        <div className="container">
          <div className="section-label">The Process</div>
          <h2 className="section-title">
            Verified in <span className="glow-text">4 steps</span>
          </h2>
          <div className="steps-timeline">
            {[
              {
                n: '01', color: '#0099ff',
                title: 'Applicant Submits',
                desc: 'The applicant enters their name, application number, exam body (WAEC/NECO), and scratch card token through the portal.',
              },
              {
                n: '02', color: '#00c8ff',
                title: 'Format Validation',
                desc: 'The system validates the token format and structure against WAEC and NECO formatting rules before querying the database.',
              },
              {
                n: '03', color: '#00e5a0',
                title: 'Database Lookup',
                desc: 'The token is cross-referenced against the exam body database. Exhausted or duplicate tokens are immediately flagged.',
              },
              {
                n: '04', color: '#4ade80',
                title: 'Result Confirmed',
                desc: 'All subjects and grades are returned, stored against the applicant record, and the status is updated to Verified.',
              },
            ].map((s, i) => (
              <div key={i} className="step-block">
                <div className="step-block-num" style={{ color: s.color, borderColor: s.color + '33' }}>
                  {s.n}
                </div>
                <div className="step-block-body">
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
                {i < 3 && <div className="step-block-line" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────────────────────────────── */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-glow" />
            <div className="cta-inner">
              <div className="cta-label">Ready to verify?</div>
              <h2>Have your WAEC or NECO<br />scratch card token ready.</h2>
              <p>
                The verification process takes under 15 seconds. Your results will be
                automatically linked to your University of Ibadan application.
              </p>
              <button
                id="cta-verify-btn"
                className="btn btn-primary btn-lg"
                onClick={() => navigate('/verify')}
              >
                Start Verification <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ──────────────────────────────────────────────────────────── */}
      <footer className="landing-footer">
        <div className="container">
          <div className="footer-inner">
            <div className="flex items-center gap-2">
              <div className="logo-mark" style={{ width: 28, height: 28 }}>
                <ShieldCheck size={14} />
              </div>
              <div>
                <div className="logo-text" style={{ fontSize: '0.875rem' }}>VerifyUI</div>
                <div className="logo-sub">University of Ibadan</div>
              </div>
            </div>
            <p className="footer-copy">
              © 2025 University of Ibadan · Admissions Office ·{' '}
              <span className="gold-text">VerifyUI System</span>
            </p>
            <p className="text-muted text-xs" style={{ marginTop: '0.25rem' }}>
              All data handled in compliance with UI data governance policy.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
