import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, XCircle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { gradeLabels, gradeTier } from '../lib/grades';
import sealMark from '../assets/seal-mark.svg';
import './ApplicantPortal.css';
import './StatusLookup.css';

export default function StatusLookup() {
  const navigate = useNavigate();
  const [appNumber, setAppNumber] = useState('');
  const [lastName, setLastName] = useState('');
  const [state, setState] = useState('idle'); // idle | loading | found | not-found | error
  const [result, setResult] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setState('loading');
    try {
      const params = new URLSearchParams({ appNumber: appNumber.trim(), lastName: lastName.trim() });
      const res = await fetch(`/api/status?${params}`);
      const body = await res.json();
      if (!res.ok) { setState('error'); return; }
      if (body.found) { setResult(body); setState('found'); }
      else { setState('not-found'); }
    } catch {
      setState('error');
    }
  }

  return (
    <div className="portal-wrapper">
      <div className="paper-grain" />

      <button className="portal-back" onClick={() => navigate('/')}>
        <ArrowLeft size={16} /> Back to Home
      </button>

      <div className="portal-container">
        <div className="portal-header">
          <img src={sealMark} alt="" className="portal-logo" />
          <div>
            <h2 className="portal-title">Check Submission Status</h2>
            <p className="portal-sub">University of Ibadan · Admissions Office</p>
          </div>
        </div>

        {state !== 'found' && (
          <form className="portal-step page-enter" onSubmit={handleSubmit}>
            <h3 className="step-title">Already Submitted?</h3>
            <p className="step-desc">
              Enter your JAMB registration number and last name to check the status of a
              submission you&rsquo;ve already made — no need to re-enter your token.
            </p>
            <div className="form-group">
              <label className="form-label">JAMB Registration Number</label>
              <input
                id="status-app-number"
                className="form-input"
                placeholder="e.g. 202412345678EG"
                value={appNumber}
                onChange={e => setAppNumber(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input
                id="status-last-name"
                className="form-input"
                placeholder="e.g. Okonkwo"
                value={lastName}
                onChange={e => setLastName(e.target.value)}
              />
            </div>

            {state === 'not-found' && (
              <div className="alert alert-error">
                <XCircle size={16} />
                <span>No matching submission found. Check your JAMB registration number and last name.</span>
              </div>
            )}
            {state === 'error' && (
              <div className="alert alert-error">
                <XCircle size={16} />
                <span>Could not reach the server. Please try again.</span>
              </div>
            )}

            <div className="step-actions">
              <button
                id="status-lookup-submit"
                type="submit"
                className="btn btn-primary w-full"
                disabled={state === 'loading' || !appNumber.trim() || !lastName.trim()}
                style={{ justifyContent: 'center' }}
              >
                {state === 'loading'
                  ? <><div className="spinner" style={{ width: 18, height: 18 }} /> Checking...</>
                  : <><Search size={16} /> Check Status</>
                }
              </button>
            </div>
          </form>
        )}

        {state === 'found' && result && (
          <div className="portal-step page-enter">
            <div className="transcript">
              <div className="transcript-head">
                <img src={sealMark} alt="" className="transcript-seal" />
                <div>
                  <div className="transcript-title">
                    {result.status === 'verified' ? 'Verification Successful' : 'Submission Found'}
                  </div>
                  <div className="transcript-sub">
                    {result.status === 'verified' && 'Your O’Level result has been confirmed and recorded'}
                    {result.status === 'pending' && 'Your submission is still awaiting processing'}
                    {result.status === 'approved' && 'Your submission was reviewed and approved by a supervisor'}
                    {result.status === 'rejected' && 'Your submission was reviewed and rejected by a supervisor'}
                    {(result.status === 'failed' || result.status === 'flagged') && (result.failReason === 'EXHAUSTED_TOKEN' ? 'This token had already been used at time of submission' : 'This token could not be validated')}
                  </div>
                </div>
              </div>

              <div className="transcript-meta">
                <span className="mono text-small">{result.appNumber}</span>
                <span className="text-muted">·</span>
                <span className={`badge ${(result.status === 'verified' || result.status === 'approved') ? 'badge-verified' : result.status === 'pending' ? 'badge-pending' : result.status === 'flagged' ? 'badge-flagged' : 'badge-failed'}`}>
                  {result.examType} {result.year}
                </span>
              </div>

              <div className="transcript-candidate">
                <div className="transcript-name">{result.name}</div>
              </div>

              {result.status === 'verified' && result.results?.length > 0 && (
                <div className="transcript-grid">
                  {result.results.map((r, i) => (
                    <div key={i} className={`transcript-subject tier-${gradeTier(r.grade)}`} style={{ animationDelay: `${i * 0.06}s` }}>
                      <div className="subject-name">{r.subject}</div>
                      <div className="subject-grade">{r.grade}</div>
                      <div className="subject-label">{gradeLabels[r.grade] || 'Unknown'}</div>
                    </div>
                  ))}
                </div>
              )}

              {result.status !== 'verified' && (
                <div className={`alert ${result.status === 'pending' ? 'alert-info' : 'alert-warning'}`} style={{ marginBottom: '1.5rem' }}>
                  <ShieldCheck size={14} />
                  <span>
                    {result.status === 'pending' && 'An officer has not yet reviewed this submission.'}
                    {result.status === 'failed' && 'This submission could not be verified against the exam body database.'}
                    {result.status === 'flagged' && 'This submission has been flagged for manual review.'}
                    {result.status === 'approved' && 'This submission was flagged for review and has since been approved.'}
                    {result.status === 'rejected' && 'This submission was flagged for review and has since been rejected. Please contact the admission office.'}
                  </span>
                </div>
              )}

              <div className="transcript-footer">
                <button className="btn btn-primary" onClick={() => { setState('idle'); setResult(null); setAppNumber(''); setLastName(''); }}>
                  <CheckCircle2 size={16} /> Check Another
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
