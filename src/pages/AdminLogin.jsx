import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Eye, EyeOff, LogIn, ChevronDown } from 'lucide-react';
import { mockOfficers } from '../data/mockData';
import './AdminLogin.css';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [selectedOfficer, setSelectedOfficer] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const officer = mockOfficers.find(o => o.id === selectedOfficer);

  async function handleLogin(e) {
    e.preventDefault();
    if (!selectedOfficer || !password) { setError('Please select an officer and enter the password.'); return; }
    setLoading(true); setError('');
    await new Promise(r => setTimeout(r, 1200));
    if (password === officer?.password) {
      sessionStorage.setItem('officer', JSON.stringify(officer));
      navigate('/admin/dashboard');
    } else {
      setLoading(false);
      setError('Incorrect password. Please try again.');
    }
  }

  return (
    <div className="admin-login-wrapper">
      <div className="mesh-bg" />
      <div className="login-bg-orb orb-l" />
      <div className="login-bg-orb orb-r" />

      <div className="login-left">
        <div className="login-brand">
          <div className="login-logo">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.125rem', letterSpacing: '-0.02em' }}>VerifyUI</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Admission Office Portal</div>
          </div>
        </div>

        <div className="login-hero-text">
          <h1>Admission Officer<br /><span className="glow-text">Secure Access</span></h1>
          <p>
            Authorised admission handlers only. All login activities are
            logged and monitored in compliance with University of Ibadan data governance policy.
          </p>
        </div>

        <div className="login-features">
          {[
            { icon: '🔒', text: 'Role-based access per officer' },
            { icon: '📊', text: 'Live verification dashboard' },
            { icon: '⚡', text: 'Batch WAEC/NECO processing' },
            { icon: '🚩', text: 'Automated fraud flagging' },
          ].map((f, i) => (
            <div key={i} className="login-feature-item">
              <span>{f.icon}</span>
              <span>{f.text}</span>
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
              <div className="officer-select-wrap">
                <select
                  id="officer-select"
                  className="form-select"
                  value={selectedOfficer}
                  onChange={e => { setSelectedOfficer(e.target.value); setError(''); }}
                >
                  <option value="">— Choose your profile —</option>
                  {mockOfficers.map(o => (
                    <option key={o.id} value={o.id}>{o.name} · {o.role}</option>
                  ))}
                </select>
              </div>
              {officer && (
                <div className="officer-preview">
                  <div className="officer-avatar">{officer.avatar}</div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{officer.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{officer.role} · {officer.id}</div>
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
              <p className="text-xs text-muted" style={{ marginTop: '0.375rem' }}>
                Demo password for all officers: <span className="mono" style={{ color: 'var(--ui-cyan)' }}>officer123</span>
              </p>
            </div>

            {error && (
              <div className="alert alert-error">
                <span>⚠</span>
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
              style={{ color: 'var(--ui-cyan)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.75rem' }}
              onClick={() => navigate('/verify')}
            >
              Verify your results here →
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
