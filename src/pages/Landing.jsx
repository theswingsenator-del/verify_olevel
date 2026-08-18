import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight, CheckCircle2, Clock,
  TrendingUp, Zap, XCircle, AlertTriangle, FileWarning,
  Timer, Users2, ShieldCheck
} from 'lucide-react';
import sealMark from '../assets/seal-mark.svg';
import heroBg from '../assets/hero-bg.webp';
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
      const ease = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(ease * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration, start]);
  return count;
}

// ─── Certificate Preview Card ─────────────────────────────────────────────────
const PREVIEW_GRADES = [
  { sub: 'ENG', g: 'A1' }, { sub: 'MTH', g: 'A1' }, { sub: 'PHY', g: 'A1' },
  { sub: 'CHE', g: 'B2' }, { sub: 'BIO', g: 'A1' }, { sub: 'CSC', g: 'A1' },
];

function CertificateCard() {
  return (
    <div className="cert-card-wrap">
      <div className="cert-card">
        <div className="cert-topbar">
          <span className="cert-status-dot" />
          <span className="cert-status-text">Verification Complete</span>
          <span className="cert-timing mono">12.3s</span>
        </div>
        <div className="cert-divider" />
        <div className="cert-name">Biodun Oladele</div>
        <div className="cert-meta">
          <span className="cert-badge">WAEC</span>
          <span className="text-muted">2024 · 202412345672FA</span>
        </div>
        <div className="cert-grades-grid">
          {PREVIEW_GRADES.map((g) => (
            <div key={g.sub} className="cert-grade-pill">
              <span className="cgp-sub">{g.sub}</span>
              <span className="cgp-grade">{g.g}</span>
            </div>
          ))}
        </div>
        <div className="cert-footer">
          <div className="cert-credits">
            <CheckCircle2 size={13} />
            <span>7 Credits &amp; Above</span>
          </div>
          <span className="text-muted text-small">9 Subjects</span>
        </div>
      </div>
      <div className="cert-float-badge b1"><ShieldCheck size={11} /> Verified</div>
      <div className="cert-float-badge b2"><Timer size={11} /> 12.3s</div>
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
    <div ref={ref} className="stat-counter-card">
      <div className="scc-value">{count.toLocaleString()}{suffix}</div>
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
      <div className="paper-grain" />

      <header className="landing-header">
        <div className="container">
          <div className="flex items-center gap-2">
            <img src={sealMark} alt="" className="logo-mark" />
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
          <div className="wip-badge">
            <span className="wip-badge-dot" />
            <span className="wip-badge-text">
              <strong>Project In Progress</strong>
              <span className="wip-badge-sub">Oladele Emmanuel Biodun</span>
            </span>
          </div>
        </div>
      </header>

      <section className={`hero-split ${mounted ? 'visible' : ''}`} style={{ backgroundImage: `linear-gradient(180deg, rgba(248,243,231,0.55), rgba(248,243,231,0.94)), url(${heroBg})` }}>
        <div className="container hero-inner">
          <div className="hero-left">
            <div className="hero-season-badge">
              <span className="badge-dot" />
              Admissions Office · Post-UTME Screening, 2025/2026 Session
            </div>
            <h1 className="hero-headline">
              O&rsquo;Level Results<br />
              Verification, for the<br />
              <span className="gold-text">Admissions Office.</span>
            </h1>
            <p className="hero-sub">
              Every candidate screened at the University of Ibadan has their WAEC or NECO
              result checked against the examination body before a file is considered
              complete. This is the system that does that checking.
            </p>
            <div className="hero-cta-row">
              <button id="verify-now-btn" className="btn btn-primary btn-lg" onClick={() => navigate('/verify')}>
                Verify My Results <ArrowRight size={18} />
              </button>
              <a href="#how" className="btn btn-secondary btn-lg">See How It Works</a>
            </div>
            <button className="status-link" onClick={() => navigate('/status')}>
              Already submitted? Check your status →
            </button>
            <div className="hero-trust-row">
              <div className="trust-item"><CheckCircle2 size={14} /> WAEC Integrated</div>
              <div className="trust-item"><CheckCircle2 size={14} /> NECO Integrated</div>
              <div className="trust-item"><CheckCircle2 size={14} /> Fraud Detection</div>
            </div>
          </div>

          <div className="hero-right">
            <CertificateCard />
          </div>
        </div>
      </section>

      <section className="stats-band">
        <div className="container">
          <div className="stats-band-grid">
            <StatCounter value={5437} suffix="+" label="Applicants Per Session" />
            <StatCounter value={987} suffix="" label="Tokens Verified Today" />
            <StatCounter value={98} suffix=".7%" label="Verification Accuracy" />
            <StatCounter value={0} suffix="" label="Manual Lookups Required" />
          </div>
          <p className="stats-note">
            Compared to an average of <strong>3–5 days</strong> under manual verification —
            the system now processes each application in <strong>under 15 seconds.</strong>
          </p>
        </div>
      </section>

      <section id="problem" className="problem-section">
        <div className="container">
          <div className="section-label">The Problem We Solved</div>
          <h2 className="section-title">
            Manual verification was<br />
            <span className="gold-text">breaking the admissions process</span>
          </h2>
          <p className="section-sub">
            With over 5,437 applicants per session, admission officers individually verified
            WAEC scratch cards and NECO tokens one by one — a process riddled with delays,
            fraud, and administrative overload.
          </p>

          <div className="before-after">
            <div className="ba-card ba-before">
              <div className="ba-header">
                <XCircle size={18} />
                <span>The Old Way</span>
                <span className="ba-badge bad">Staff-Driven</span>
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

            <div className="ba-divider">
              <div className="ba-divider-line" />
              <div className="ba-divider-icon"><ArrowRight size={20} /></div>
              <div className="ba-divider-line" />
            </div>

            <div className="ba-card ba-after">
              <div className="ba-header">
                <CheckCircle2 size={18} />
                <span>With This System</span>
                <span className="ba-badge good">Self-Service</span>
              </div>
              <ul className="ba-list">
                {[
                  { icon: <Zap size={15} />, text: 'Applicant self-submits token — verified in under 15 seconds' },
                  { icon: <Timer size={15} />, text: 'Real-time result returned with full subject breakdown' },
                  { icon: <ShieldCheck size={15} />, text: 'Exhausted and invalid tokens flagged automatically' },
                  { icon: <TrendingUp size={15} />, text: 'Officers review dashboard — not individual tokens' },
                  { icon: <Users2 size={15} />, text: 'Centralised database with full audit trail per applicant' },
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

      <section id="features" className="features-section">
        <div className="container">
          <div className="section-label">System Capabilities</div>
          <h2 className="section-title">
            Built for scale,<br />
            <span className="gold-text">designed for accuracy</span>
          </h2>
          <div className="features-grid">
            {[
              { icon: <Zap size={22} />, title: 'Instant Token Validation', desc: 'WAEC and NECO tokens are validated in real-time against the exam body database — results returned in under 15 seconds.' },
              { icon: <ShieldCheck size={22} />, title: 'Fraud & Exhaustion Detection', desc: 'The system automatically detects exhausted, invalid, or duplicate tokens — eliminating a major source of delays.' },
              { icon: <TrendingUp size={22} />, title: 'Live Officer Dashboard', desc: 'Admission officers monitor all verifications in real-time with live charts, status filters, and one-click result inspection.' },
              { icon: <Clock size={22} />, title: 'Full Audit Trail', desc: 'Every verification is timestamped, recorded against the applicant, and attributed to the handling officer for accountability.' },
            ].map((f, i) => (
              <div key={i} className="feature-card">
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="how-section">
        <div className="container">
          <div className="section-label">The Process</div>
          <h2 className="section-title">Verified in <span className="gold-text">4 steps</span></h2>
          <div className="steps-timeline">
            {[
              { n: '01', title: 'Applicant Submits', desc: 'The applicant enters their name, JAMB registration number, exam body (WAEC/NECO), and scratch card token through the portal.' },
              { n: '02', title: 'Format Validation', desc: "The system validates the token format and structure against WAEC and NECO formatting rules before querying the database." },
              { n: '03', title: 'Database Lookup', desc: 'The token is cross-referenced against the exam body database. Exhausted or duplicate tokens are immediately flagged.' },
              { n: '04', title: 'Result Confirmed', desc: 'All subjects and grades are returned, stored against the applicant record, and the status is updated to Verified.' },
            ].map((s, i) => (
              <div key={i} className="step-block">
                <div className="step-block-num">{s.n}</div>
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

      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="gold-rule" style={{ margin: '0 auto 1.25rem' }} />
            <div className="cta-inner">
              <div className="cta-label">Before You Start</div>
              <h2>Have your WAEC or NECO<br />scratch card token ready.</h2>
              <p>
                Submission takes under a minute, and results come back in under 15 seconds.
                Your result will be attached directly to your admission file.
              </p>
              <button id="cta-verify-btn" className="btn btn-primary btn-lg" onClick={() => navigate('/verify')}>
                Start Verification <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="container">
          <div className="footer-inner">
            <div className="flex items-center gap-2">
              <img src={sealMark} alt="" style={{ width: 24, height: 24 }} />
              <div className="logo-text" style={{ fontSize: '0.875rem' }}>VerifyUI</div>
            </div>
            <p className="footer-copy">
              © 2026 University of Ibadan · Admissions Office ·{' '}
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
