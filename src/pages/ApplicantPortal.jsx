import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, User, FileText, ShieldCheck,
  CheckCircle2, XCircle, AlertTriangle, Loader2, ChevronRight
} from 'lucide-react';
import { simulateVerification, gradeColors, gradeLabels } from '../data/mockData';
import './ApplicantPortal.css';

const STEPS = ['Personal Info', 'Exam Details', 'Verification', 'Results'];

const DEMO_TOKENS = [
  { label: 'Valid WAEC Token — 2024', value: 'WAEC-2024-A1B2C3D4E5', type: 'WAEC', hint: 'Verified ✓' },
  { label: 'Valid NECO Token — 2024', value: 'NECO-2024-X1Y2Z3A4B5', type: 'NECO', hint: 'Verified ✓' },
  { label: 'Exhausted Token', value: 'WAEC-2024-EXHAUSTED', type: 'WAEC', hint: 'Already used' },
  { label: 'Invalid Token',   value: 'WAEC-FAKE-000000000', type: 'WAEC', hint: 'Not found' },
];

export default function ApplicantPortal() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    firstName: '', lastName: '', appNumber: '', faculty: '',
    examType: 'WAEC', examYear: '2024', token: '',
  });
  const [verificationState, setVerificationState] = useState('idle'); // idle | loading | success | error
  const [verifyProgress, setVerifyProgress] = useState(0);
  const [verifyMessage, setVerifyMessage] = useState('');
  const [verifyError, setVerifyError]  = useState(null);
  const [results, setResults] = useState(null);

  const update = (k, v) => setFormData(p => ({ ...p, [k]: v }));

  function autofillToken(t) {
    update('token', t.value);
    update('examType', t.type);
  }

  function canStep1() {
    return formData.firstName.trim() && formData.lastName.trim() && formData.appNumber.trim();
  }
  function canStep2() {
    return formData.examType && formData.examYear && formData.token.trim().length > 6;
  }

  async function runVerification() {
    setStep(2);
    setVerificationState('loading');
    setVerifyProgress(0);
    setVerifyError(null);

    const messages = [
      'Connecting to exam body database...',
      `Validating ${formData.examType} token format...`,
      'Querying result server...',
      'Decrypting secured result pack...',
      'Mapping subjects and grades...',
    ];

    let idx = 0;
    setVerifyMessage(messages[idx]);
    const interval = setInterval(() => {
      idx = Math.min(idx + 1, messages.length - 1);
      setVerifyMessage(messages[idx]);
    }, 600);

    const prog = setInterval(() => {
      setVerifyProgress(p => Math.min(p + 4, 90));
    }, 100);

    const res = await simulateVerification(formData.token.trim().toUpperCase(), formData.examType);

    clearInterval(interval);
    clearInterval(prog);
    setVerifyProgress(100);

    setTimeout(() => {
      if (res.success) {
        setVerificationState('success');
        setResults(res.data);
        setTimeout(() => setStep(3), 700);
      } else {
        setVerificationState('error');
        setVerifyError(res);
      }
    }, 400);
  }

  return (
    <div className="portal-wrapper">
      <div className="mesh-bg" />
      <div className="portal-orb" />

      {/* Back */}
      <button className="portal-back" onClick={() => navigate('/')}>
        <ArrowLeft size={16} /> Back to Home
      </button>

      <div className="portal-container">
        {/* Header */}
        <div className="portal-header">
          <div className="logo-mark" style={{ width: 36, height: 36 }}>
            <ShieldCheck size={18} />
          </div>
          <div>
            <h2 className="portal-title">Result Verification</h2>
            <p className="portal-sub">University of Ibadan · Admissions Office</p>
          </div>
        </div>

        {/* Stepper */}
        <div className="stepper">
          {STEPS.map((s, i) => (
            <div key={i} className={`step ${i === step ? 'active' : i < step ? 'done' : ''}`}>
              <div className="step-circle">
                {i < step ? <CheckCircle2 size={14} /> : <span>{i + 1}</span>}
              </div>
              <span className="step-label">{s}</span>
              {i < STEPS.length - 1 && <div className="step-line" />}
            </div>
          ))}
        </div>

        {/* Step 0: Personal Info */}
        {step === 0 && (
          <div className="portal-step page-enter">
            <h3 className="step-title">Your Personal Details</h3>
            <p className="step-desc">Enter your details exactly as they appear on your application form.</p>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">First Name</label>
                <input id="first-name" className="form-input" placeholder="e.g. Chidinma" value={formData.firstName} onChange={e => update('firstName', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Last Name</label>
                <input id="last-name" className="form-input" placeholder="e.g. Okonkwo" value={formData.lastName} onChange={e => update('lastName', e.target.value)} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Application Number</label>
              <input id="app-number" className="form-input" placeholder="e.g. UI/2024/SCI/002" value={formData.appNumber} onChange={e => update('appNumber', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Faculty / Department (optional)</label>
              <input id="faculty" className="form-input" placeholder="e.g. Faculty of Science" value={formData.faculty} onChange={e => update('faculty', e.target.value)} />
            </div>
            <div className="step-actions">
              <button id="step1-next" className="btn btn-primary" disabled={!canStep1()} onClick={() => setStep(1)}>
                Continue <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 1: Exam Details */}
        {step === 1 && (
          <div className="portal-step page-enter">
            <h3 className="step-title">Exam & Token Details</h3>
            <p className="step-desc">Enter the exam body and scratch card / token for your O'Level result.</p>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Examination Body</label>
                <select id="exam-type" className="form-select" value={formData.examType} onChange={e => update('examType', e.target.value)}>
                  <option value="WAEC">WAEC</option>
                  <option value="NECO">NECO</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Exam Year</label>
                <select id="exam-year" className="form-select" value={formData.examYear} onChange={e => update('examYear', e.target.value)}>
                  <option value="2024">2024</option>
                  <option value="2023">2023</option>
                  <option value="2022">2022</option>
                  <option value="2021">2021</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Token / Scratch Card Number</label>
              <input
                id="token-input"
                className="form-input token-input"
                placeholder={formData.examType === 'WAEC' ? 'WAEC-YYYY-XXXXXXXXXX' : 'NECO-YYYY-XXXXXXXXXX'}
                value={formData.token}
                onChange={e => update('token', e.target.value.toUpperCase())}
              />
            </div>

            {/* Demo shortcut — labelled clearly for panel */}
            <div className="demo-tokens">
              <div className="demo-tokens-header">
                <span className="demo-tokens-label">Demo Tokens</span>
                <span className="demo-tokens-sub">Click any to autofill</span>
              </div>
              <div className="demo-token-grid">
                {DEMO_TOKENS.map((t, i) => (
                  <button key={i} className={`demo-token-btn`} onClick={() => autofillToken(t)}>
                    <span className={`dtb-type ${t.type === 'WAEC' ? 'waec' : 'neco'}`}>{t.type}</span>
                    <span className="dtb-label">{t.label}</span>
                    <span className="dtb-hint">{t.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="step-actions">
              <button className="btn btn-secondary" onClick={() => setStep(0)}>
                <ArrowLeft size={16} /> Back
              </button>
              <button id="step2-verify" className="btn btn-primary" disabled={!canStep2()} onClick={runVerification}>
                Verify Now <ShieldCheck size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Verifying */}
        {step === 2 && (
          <div className="portal-step verify-step page-enter">
            {verificationState === 'loading' && (
              <>
                <div className="verify-animation">
                  <div className="verify-rings">
                    <div className="ring r1" /><div className="ring r2" /><div className="ring r3" />
                    <div className="verify-core"><ShieldCheck size={28} /></div>
                  </div>
                </div>
                <h3 className="step-title" style={{ textAlign: 'center' }}>Verifying Token</h3>
                <p className="verify-msg">{verifyMessage}</p>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${verifyProgress}%` }} />
                </div>
                <p className="text-xs text-muted" style={{ textAlign: 'center', marginTop: '0.75rem' }}>
                  Token: <span className="mono" style={{ color: 'var(--ui-cyan)' }}>{formData.token}</span>
                </p>
              </>
            )}

            {verificationState === 'success' && (
              <div className="verify-result success">
                <div className="success-burst">
                  <CheckCircle2 size={40} />
                </div>
                <h3>Token Verified</h3>
                <p className="verify-msg">Loading your results...</p>
              </div>
            )}

            {verificationState === 'error' && (
              <div className="verify-result error">
                {verifyError?.error === 'EXHAUSTED_TOKEN'
                  ? <AlertTriangle size={48} className="result-icon warn" />
                  : <XCircle size={48} className="result-icon" />
                }
                <h3>{verifyError?.error === 'EXHAUSTED_TOKEN' ? 'Token Already Used' : 'Verification Failed'}</h3>
                <div className={`alert ${verifyError?.error === 'EXHAUSTED_TOKEN' ? 'alert-warning' : 'alert-error'}`} style={{ marginTop: '1rem' }}>
                  <AlertTriangle size={16} />
                  <span>{verifyError?.message}</span>
                </div>
                <div className="error-actions">
                  {verifyError?.error === 'EXHAUSTED_TOKEN' && (
                    <p className="text-small text-muted">
                      This token has already been redeemed. Please contact WAEC/NECO for a PIN reset, then resubmit.
                    </p>
                  )}
                  <button className="btn btn-secondary" style={{ marginTop: '1rem' }} onClick={() => { setStep(1); setVerificationState('idle'); }}>
                    <ArrowLeft size={16} /> Try Again
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Results */}
        {step === 3 && results && (
          <div className="portal-step page-enter">
            <div className="results-header">
              <div className="results-success-banner">
                <div className="rsb-icon"><CheckCircle2 size={22} /></div>
                <div>
                  <div className="rsb-title">Verification Successful</div>
                  <div className="rsb-sub">Your O'Level result has been confirmed and recorded</div>
                </div>
              </div>
              <div className="results-meta">
                <span className="mono text-small">{formData.appNumber}</span>
                <span className="text-muted">·</span>
                <span className="badge badge-verified">{results.examType} {results.year}</span>
                <span className="text-muted">·</span>
                <span className="text-small text-muted">Centre: {results.centerNumber}</span>
              </div>
            </div>

            <div className="results-candidate">
              <div className="candidate-name">{results.candidateName}</div>
              <div className="text-muted text-small">as registered with {results.examType}</div>
            </div>

            <div className="results-grid">
              {results.results.map((r, i) => (
                <div
                  key={i}
                  className="result-subject-card"
                  style={{ '--grade-color': gradeColors[r.grade] || '#8899bb', animationDelay: `${i * 0.06}s` }}
                >
                  <div className="subject-name">{r.subject}</div>
                  <div className="subject-grade">{r.grade}</div>
                  <div className="subject-label">{gradeLabels[r.grade] || 'Unknown'}</div>
                </div>
              ))}
            </div>

            <div className="results-footer">
              <div className="results-summary">
                {['A1','B2','B3','C4','C5','C6'].filter(g => results.results.some(r => r.grade === g)).length > 0 && (
                  <span className="badge badge-verified">
                    {results.results.filter(r => ['A1','A','B2','B3','B','C4','C5','C6','C'].includes(r.grade)).length} Credits &amp; Above
                  </span>
                )}
                <span className="badge badge-pending">{results.results.length} Subjects Total</span>
              </div>
              <button className="btn btn-primary" onClick={() => navigate('/')}>
                Done <CheckCircle2 size={16} />
              </button>
            </div>

            <div className="alert alert-info" style={{ marginTop: '1rem', fontSize: '0.8125rem' }}>
              <ShieldCheck size={14} />
              Your results have been automatically recorded against your application number in the University of Ibadan system.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
