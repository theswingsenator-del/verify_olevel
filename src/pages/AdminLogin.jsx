import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldCheck, BarChart3, Zap, Flag, AlertTriangle, ArrowRight } from 'lucide-react';
import sealMark from '../assets/seal-mark.svg';
import './AdminLogin.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [officers, setOfficers] = useState([]);
  const [selectedOfficer, setSelectedOfficer] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/officers').then((r) => r.json()).then(setOfficers).catch(() => setOfficers([]));
  }, []);

  const officer = officers.find((o) => o.id === selectedOfficer);

  async function handleLogin(e) {
    e.preventDefault();
    if (!selectedOfficer || !password) { setError('Please select an officer and enter the password.'); return; }
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ officerId: selectedOfficer, password }),
      });
      if (res.ok) {
        navigate('/admin/dashboard');
      } else {
        const body = await res.json().catch(() => ({}));
        setLoading(false);
        setError(body.message || 'Incorrect password. Please try again.');
      }
    } catch {
      setLoading(false);
      setError('Could not reach the server. Please try again.');
    }
  }

  return (
    <div className="theme-dark admin-login-wrapper">
      <div className="login-left">
        <div className="login-brand">
          <img src={sealMark} alt="" style={{ width: 40, height: 40 }} />
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1.125rem' }}>VerifyUI</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-dash-text-muted)' }}>Admission Office Portal</div>
          </div>
        </div>

        <div className="login-hero-text">
          <h1>Admission Officer<br /><span className="gold-text">Secure Access</span></h1>
          <p>
            Authorised admission handlers only. All login activities are
            logged and monitored in compliance with University of Ibadan data governance policy.
          </p>
        </div>

        <div className="login-features">
          {[
            { Icon: ShieldCheck, text: 'Role-based access per officer' },
            { Icon: BarChart3, text: 'Live verification dashboard' },
            { Icon: Zap, text: 'Batch WAEC/NECO processing' },
            { Icon: Flag, text: 'Automated fraud flagging' },
          ].map(({ Icon, text }, i) => (
            <div key={i} className="login-feature-item">
              <span className="login-feature-icon"><Icon size={16} /></span>
              <span>{text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="login-right">
        <div className="login-card card">
          <div className="login-card-header">
            <h2>Officer Sign In</h2>
            <p className="text-muted text-small">University of Ibadan · Admissions System</p>
          </div>

          <form className="login-form" onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Select Officer</label>
              <select
                id="officer-select"
                className="form-select"
                value={selectedOfficer}
                onChange={e => { setSelectedOfficer(e.target.value); setError(''); }}
              >
                <option value="">— Choose your profile —</option>
                {officers.map(o => (
                  <option key={o.id} value={o.id}>{o.name} · {o.role}</option>
                ))}
              </select>
              {officer && (
                <div className="officer-preview">
                  <div className="officer-avatar">{officer.avatar}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{officer.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-dash-text-muted)' }}>{officer.role} · {officer.id}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="password-wrap">
                <input
                  id="officer-password"
                  className="form-input"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                />
                <button type="button" className="password-toggle" onClick={() => setShowPass(s => !s)}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="alert alert-error">
                <AlertTriangle size={16} />
                <span>{error}</span>
              </div>
            )}

            <button
              id="login-submit"
              type="submit"
              className="btn btn-primary w-full"
              disabled={loading}
              style={{ justifyContent: 'center', height: '3rem' }}
            >
              {loading
                ? <><div className="spinner" style={{ width: 18, height: 18 }} /> Authenticating...</>
                : <><LogIn size={18} /> Sign In to Dashboard</>
              }
            </button>
          </form>

          <div className="divider" />
          <p className="text-xs text-muted" style={{ textAlign: 'center' }}>
            Not an officer?{' '}
            <button
              style={{ color: 'var(--color-gold)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem' }}
              onClick={() => navigate('/verify')}
            >
              Verify your results here <ArrowRight size={12} style={{ display: 'inline', verticalAlign: '-1px' }} />
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
