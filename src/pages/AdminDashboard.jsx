import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, CheckCircle2, Clock, AlertTriangle,
  XCircle, LogOut, Search, Download, RefreshCw,
  ChevronDown, ChevronUp, ChevronLeft, ChevronRight, Flag, BarChart2,
  TrendingUp, Eye, Activity, ThumbsUp, ThumbsDown, UserCog, GraduationCap, Pencil
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import sealMark from '../assets/seal-mark.svg';
import './AdminDashboard.css';

const STATUS_META = {
  verified: { label: 'Verified', cls: 'badge-verified', icon: <CheckCircle2 size={11} /> },
  pending:  { label: 'Pending',  cls: 'badge-pending',  icon: <Clock size={11} /> },
  failed:   { label: 'Failed',   cls: 'badge-failed',   icon: <XCircle size={11} /> },
  flagged:  { label: 'Flagged',  cls: 'badge-flagged',  icon: <AlertTriangle size={11} /> },
  approved: { label: 'Approved', cls: 'badge-verified', icon: <CheckCircle2 size={11} /> },
  rejected: { label: 'Rejected', cls: 'badge-failed',   icon: <XCircle size={11} /> },
};

const OFFICER_ROLES = ['Junior Admissions Officer', 'Admissions Officer', 'Senior Admissions Officer', 'Admissions Supervisor'];

const FAIL_REASONS = {
  INVALID_TOKEN: 'Invalid Token',
  EXHAUSTED_TOKEN: 'Token Already Used',
};

const PIE_COLORS = { WAEC: '#c9a96e', NECO: '#5b6478' };
const CHART_GRID = 'rgba(201, 169, 110, 0.1)';
const CHART_TICK = { fill: '#98a0b4', fontSize: 11 };
const CHART_TOOLTIP = { background: '#0e1420', border: '1px solid rgba(201,169,110,0.25)', borderRadius: 8, color: '#f3efe4', fontSize: 12 };

function SortIcon({ field, sortField, sortDir }) {
  if (sortField !== field) return null;
  return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
}

// Mirrors api/_lib/rbac.js's getOfficerTier — display-only, real enforcement is server-side.
function officerTier(role) {
  if (!role) return 'officer';
  if (/junior/i.test(role)) return 'junior';
  if (/supervisor/i.test(role)) return 'supervisor';
  return 'officer';
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [officer, setOfficer] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [recent, setRecent] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 25;
  const [stats, setStats] = useState({ total: 0, verified: 0, pending: 0, failed: 0, flagged: 0 });
  const [examSplit, setExamSplit] = useState({ WAEC: 0, NECO: 0 });
  const [trendData, setTrendData] = useState([]);
  const [activity, setActivity] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterExam, setFilterExam] = useState('all');
  const [expandedRow, setExpandedRow] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [sortField, setSortField] = useState('submittedAt');
  const [sortDir, setSortDir] = useState('desc');
  const [loading, setLoading] = useState(true);

  const isSupervisor = !!officer && officerTier(officer.role) === 'supervisor';
  const isScoped = !!officer && !isSupervisor; // officers only see applicants assigned to them
  const [officers, setOfficers] = useState([]);
  const [newOfficer, setNewOfficer] = useState({ name: '', role: OFFICER_ROLES[1], password: '' });
  const [officerMsg, setOfficerMsg] = useState('');

  const [requirements, setRequirements] = useState([]);
  const [newRequirement, setNewRequirement] = useState({
    courseName: '', compulsorySubjects: '', optionalSubjects: '', optionalCount: 0, minCredits: 5,
  });
  const [requirementMsg, setRequirementMsg] = useState('');
  const [editingRequirement, setEditingRequirement] = useState(null); // id of the row being edited
  const [editDraft, setEditDraft] = useState(null);

  useEffect(() => {
    fetch('/api/auth/me').then((r) => r.ok ? r.json() : null).then(setOfficer);
  }, []);

  const applicantsQuery = useCallback(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterStatus !== 'all') params.set('status', filterStatus);
    if (filterExam !== 'all') params.set('exam', filterExam);
    params.set('page', String(page));
    params.set('pageSize', String(pageSize));
    params.set('sortField', sortField);
    params.set('sortDir', sortDir);
    return params;
  }, [search, filterStatus, filterExam, page, sortField, sortDir]);

  const loadApplicants = useCallback(async () => {
    const res = await fetch(`/api/applicants?${applicantsQuery()}`);
    if (res.ok) {
      const body = await res.json();
      setApplicants(body.data);
      setTotal(body.total);
      setTotalPages(body.totalPages);
    }
  }, [applicantsQuery]);

  const loadStats = useCallback(async () => {
    const res = await fetch('/api/stats');
    if (res.ok) {
      const body = await res.json();
      setStats(body.stats);
      setExamSplit(body.examSplit);
      setTrendData(body.trendData);
      setRecent(body.recent);
    }
  }, []);

  const loadActivity = useCallback(async () => {
    const res = await fetch('/api/activity');
    if (res.ok) setActivity(await res.json());
  }, []);

  useEffect(() => {
    const query = applicantsQuery();
    Promise.all([
      fetch(`/api/applicants?${query}`).then((r) => (r.ok ? r.json() : null)).then((body) => {
        if (body) { setApplicants(body.data); setTotal(body.total); setTotalPages(body.totalPages); }
      }),
      fetch('/api/stats').then((r) => (r.ok ? r.json() : null)).then((body) => {
        if (body) { setStats(body.stats); setExamSplit(body.examSplit); setTrendData(body.trendData); setRecent(body.recent); }
      }),
    ]).finally(() => setLoading(false));
  }, [applicantsQuery]);

  const loadOfficers = useCallback(async () => {
    const res = await fetch('/api/officers?manage=1');
    if (res.ok) setOfficers(await res.json());
  }, []);

  useEffect(() => {
    if (activeTab !== 'officers' || !isSupervisor) return;
    fetch('/api/officers?manage=1').then((r) => (r.ok ? r.json() : [])).then(setOfficers);
  }, [activeTab, isSupervisor]);

  const loadRequirements = useCallback(async () => {
    const res = await fetch('/api/course-requirements?manage=1');
    if (res.ok) setRequirements(await res.json());
  }, []);

  useEffect(() => {
    if (activeTab !== 'requirements' || !isSupervisor) return;
    fetch('/api/course-requirements?manage=1').then((r) => (r.ok ? r.json() : [])).then(setRequirements);
  }, [activeTab, isSupervisor]);

  useEffect(() => {
    if (activeTab !== 'activity') return;
    fetch('/api/activity').then((r) => (r.ok ? r.json() : [])).then(setActivity);
  }, [activeTab]);

  function sort(field) {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
    setPage(1);
  }

  function updateSearch(value) { setSearch(value); setPage(1); }
  function updateFilterStatus(value) { setFilterStatus(value); setPage(1); }
  function updateFilterExam(value) { setFilterExam(value); setPage(1); }

  function toggleRow(id) {
    setExpandedRow(r => r === id ? null : id);
  }

  async function reviewApplicant(id, action) {
    const res = await fetch(`/api/applicants/${id}/review`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      const status = { flag: 'flagged', approve: 'approved', reject: 'rejected' }[action];
      setApplicants(prev => prev.map(a => a.id === id ? { ...a, status } : a));
      loadStats();
    }
  }

  async function addOfficer(e) {
    e.preventDefault();
    setOfficerMsg('');
    const res = await fetch('/api/officers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newOfficer),
    });
    if (res.ok) {
      setNewOfficer({ name: '', role: OFFICER_ROLES[1], password: '' });
      setOfficerMsg('Officer added.');
      loadOfficers();
    } else {
      const body = await res.json().catch(() => ({}));
      setOfficerMsg(body.message || 'Could not add officer.');
    }
  }

  async function setOfficerActive(id, active) {
    setOfficerMsg('');
    const res = await fetch('/api/officers', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, active }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setOfficerMsg(body.message || 'Could not update officer.');
    }
    loadOfficers();
  }

  function splitSubjects(text) {
    return text.split(',').map((s) => s.trim()).filter(Boolean);
  }

  async function addRequirement(e) {
    e.preventDefault();
    setRequirementMsg('');
    const res = await fetch('/api/course-requirements', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseName: newRequirement.courseName,
        compulsorySubjects: splitSubjects(newRequirement.compulsorySubjects),
        optionalSubjects: splitSubjects(newRequirement.optionalSubjects),
        optionalCount: Number(newRequirement.optionalCount) || 0,
        minCredits: Number(newRequirement.minCredits) || 5,
      }),
    });
    if (res.ok) {
      setNewRequirement({ courseName: '', compulsorySubjects: '', optionalSubjects: '', optionalCount: 0, minCredits: 5 });
      setRequirementMsg('Course requirement added.');
      loadRequirements();
    } else {
      const body = await res.json().catch(() => ({}));
      setRequirementMsg(body.message || 'Could not add that course requirement.');
    }
  }

  function startEditRequirement(r) {
    setEditingRequirement(r.id);
    setEditDraft({
      compulsorySubjects: r.compulsorySubjects.join(', '),
      optionalSubjects: r.optionalSubjects.join(', '),
      optionalCount: r.optionalCount,
      minCredits: r.minCredits,
    });
  }

  async function saveRequirementEdit(id) {
    const res = await fetch('/api/course-requirements', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id,
        compulsorySubjects: splitSubjects(editDraft.compulsorySubjects),
        optionalSubjects: splitSubjects(editDraft.optionalSubjects),
        optionalCount: Number(editDraft.optionalCount) || 0,
        minCredits: Number(editDraft.minCredits) || 5,
      }),
    });
    if (res.ok) {
      setEditingRequirement(null);
      loadRequirements();
    } else {
      const body = await res.json().catch(() => ({}));
      setRequirementMsg(body.message || 'Could not save that edit.');
    }
  }

  async function setRequirementActive(id, active) {
    const res = await fetch('/api/course-requirements', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, active }),
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      setRequirementMsg(body.message || 'Could not update that course requirement.');
    }
    loadRequirements();
  }

  async function exportCSV() {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterStatus !== 'all') params.set('status', filterStatus);
    if (filterExam !== 'all') params.set('exam', filterExam);
    const res = await fetch(`/api/export?${params}`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'applicants.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    navigate('/admin');
  }

  return (
    <div className="theme-dark dashboard">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <img src={sealMark} alt="" className="sidebar-logo-icon" style={{ padding: 4 }} />
          <div>
            <div className="sidebar-logo-text">VerifyUI</div>
            <div className="sidebar-logo-sub">Admission Portal</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {[
            { key: 'overview', icon: <LayoutDashboard size={18} />, label: 'Overview' },
            { key: 'applicants', icon: <Users size={18} />, label: isScoped ? 'My Applicants' : 'Applicants' },
            { key: 'analytics', icon: <BarChart2 size={18} />, label: 'Analytics' },
            { key: 'activity', icon: <Activity size={18} />, label: 'Activity' },
            ...(isSupervisor ? [
              { key: 'officers', icon: <UserCog size={18} />, label: 'Officers' },
              { key: 'requirements', icon: <GraduationCap size={18} />, label: 'Course Requirements' },
            ] : []),
          ].map(item => (
            <button
              key={item.key}
              id={`sidebar-${item.key}`}
              className={`sidebar-link ${activeTab === item.key ? 'active' : ''}`}
              onClick={() => setActiveTab(item.key)}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          {officer && (
            <div className="officer-chip">
              <div className="officer-avatar" style={{ width: 34, height: 34, fontSize: '0.8rem' }}>
                {officer.avatar}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{officer.name}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--color-dash-text-muted)' }}>{officer.id}</div>
              </div>
            </div>
          )}
          <button className="btn btn-secondary btn-sm" id="logout-btn" onClick={logout}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      <main className="dash-main">
        <div className="topbar">
          <div>
            <h2 className="topbar-title">
              {activeTab === 'overview' && 'Dashboard Overview'}
              {activeTab === 'applicants' && (isScoped ? 'My Applicant Records' : 'Applicant Records')}
              {activeTab === 'analytics' && 'Analytics & Reports'}
              {activeTab === 'activity' && 'Verification Activity'}
              {activeTab === 'officers' && 'Manage Officers'}
              {activeTab === 'requirements' && 'Course Requirements'}
            </h2>
            <p className="topbar-sub">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}{officer ? `, ${officer.name?.split(' ')[0]}` : ''} &nbsp;·&nbsp; {new Date().toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
            </p>
          </div>
          <div className="topbar-actions">
            <button className="btn btn-secondary btn-sm" onClick={() => { loadApplicants(); loadStats(); if (activeTab === 'activity') loadActivity(); }}>
              <RefreshCw size={14} /> Refresh
            </button>
            <button className="btn btn-secondary btn-sm" id="export-btn" onClick={exportCSV}>
              <Download size={14} /> Export CSV
            </button>
            <div className="live-indicator">
              <span className="badge-dot" />
              Live
            </div>
          </div>
        </div>

        {activeTab === 'overview' && (
          <div className="page-enter">
            <div className="stats-row">
              {[
                { label: 'Total Applicants', value: stats.total,  icon: <Users size={20} />,         color: 'blue',   sub: '2025/26 Session' },
                { label: 'Verified',         value: stats.verified, icon: <CheckCircle2 size={20} />, color: 'green',  sub: `${stats.total ? Math.round(stats.verified/stats.total*100) : 0}% success rate` },
                { label: 'Pending Review',   value: stats.pending,  icon: <Clock size={20} />,        color: 'yellow', sub: 'Awaiting processing' },
                { label: 'Failed / Flagged', value: stats.failed + stats.flagged, icon: <AlertTriangle size={20} />, color: 'red', sub: 'Needs attention' },
              ].map((s, i) => (
                <div key={i} className={`stat-box card stat-${s.color}`}>
                  <div className="stat-box-top">
                    <div className={`stat-icon stat-icon-${s.color}`}>{s.icon}</div>
                    <span className="stat-pct">{s.sub}</span>
                  </div>
                  <div className="stat-box-value">{s.value}</div>
                  <div className="stat-box-label">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="charts-row">
              <div className="card chart-card">
                <div className="chart-title">
                  <TrendingUp size={16} className="chart-icon" /> Verification Trend (7 Days)
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={trendData} margin={{ top: 5, right: 10, left: -30, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradVerified" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#34c77f" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#34c77f" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradFailed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#e5534b" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#e5534b" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradFlagged" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#e8823d" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#e8823d" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={CHART_GRID} strokeDasharray="3 6" vertical={false} />
                    <XAxis dataKey="date" tick={CHART_TICK} axisLine={false} tickLine={false} />
                    <YAxis tick={CHART_TICK} axisLine={false} tickLine={false} width={28} />
                    <Tooltip contentStyle={CHART_TOOLTIP} cursor={{ stroke: 'rgba(201,169,110,0.25)', strokeWidth: 1 }} />
                    <Legend wrapperStyle={{ fontSize: 11, color: '#98a0b4' }} iconType="circle" iconSize={8} />
                    <Area type="monotone" dataKey="verified" stroke="#34c77f" strokeWidth={2.5} fill="url(#gradVerified)" dot={false} activeDot={{ r: 4, strokeWidth: 0 }} name="Verified" />
                    <Area type="monotone" dataKey="failed"   stroke="#e5534b" strokeWidth={2.5} fill="url(#gradFailed)" dot={false} activeDot={{ r: 4, strokeWidth: 0 }} name="Failed" />
                    <Area type="monotone" dataKey="flagged"  stroke="#e8823d" strokeWidth={2.5} fill="url(#gradFlagged)" dot={false} activeDot={{ r: 4, strokeWidth: 0 }} name="Flagged" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="card chart-card chart-sm">
                <div className="chart-title">Exam Body Split</div>
                <div className="donut-wrap">
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={[{ name: 'WAEC', value: examSplit.WAEC }, { name: 'NECO', value: examSplit.NECO }]} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={4} dataKey="value" stroke="none">
                      {['WAEC', 'NECO'].map((k) => <Cell key={k} fill={PIE_COLORS[k]} />)}
                    </Pie>
                    <Tooltip contentStyle={CHART_TOOLTIP} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center">
                  <div className="donut-center-value">{(examSplit.WAEC + examSplit.NECO).toLocaleString()}</div>
                  <div className="donut-center-label">Total</div>
                </div>
                </div>
                <div className="pie-legend">
                  {['WAEC', 'NECO'].map((k) => (
                    <div key={k} className="pie-legend-item">
                      <div className="pie-dot" style={{ background: PIE_COLORS[k] }} />
                      <span>{k}: <strong>{examSplit[k]}</strong></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="card" style={{ marginTop: '1.5rem' }}>
              <div className="chart-title" style={{ marginBottom: '1rem' }}>Recent Verifications</div>
              <div className="recent-list">
                {recent.map(a => (
                  <div key={a.id} className="recent-item">
                    <div className="recent-avatar">{a.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
                    <div className="recent-info">
                      <div className="recent-name">{a.name}</div>
                      <div className="recent-sub">{a.appNumber} · {a.examType} {a.year}</div>
                    </div>
                    <div className={`badge ${STATUS_META[a.status].cls}`}>
                      <span className="badge-dot" />
                      {STATUS_META[a.status].label}
                    </div>
                    <div className="recent-time text-xs text-muted">
                      {new Date(a.submittedAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                ))}
                {!loading && recent.length === 0 && <p className="text-muted text-small">No applicants yet.</p>}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'applicants' && (
          <div className="page-enter">
            <div className="filter-bar card">
              <div className="search-wrap">
                <Search size={16} className="search-icon" />
                <input
                  id="search-input"
                  className="search-input"
                  placeholder="Search by name, JAMB reg. no. or ID..."
                  value={search}
                  onChange={e => updateSearch(e.target.value)}
                />
              </div>
              <div className="filter-chips">
                <select id="filter-status" className="form-select" style={{ width: 'auto', padding: '0.5rem 2rem 0.5rem 0.875rem' }} value={filterStatus} onChange={e => updateFilterStatus(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="verified">Verified</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                  <option value="flagged">Flagged</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
                <select id="filter-exam" className="form-select" style={{ width: 'auto', padding: '0.5rem 2rem 0.5rem 0.875rem' }} value={filterExam} onChange={e => updateFilterExam(e.target.value)}>
                  <option value="all">All Exams</option>
                  <option value="WAEC">WAEC</option>
                  <option value="NECO">NECO</option>
                </select>
                <span className="text-muted text-small">{total.toLocaleString()} records</span>
              </div>
            </div>

            <div className="card table-card" style={{ padding: 0, marginTop: '1rem', overflow: 'hidden' }}>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th className="sortable" onClick={() => sort('name')}>Name <SortIcon field="name" sortField={sortField} sortDir={sortDir} /></th>
                      <th>JAMB Reg. No.</th>
                      <th>Faculty</th>
                      <th>Exam</th>
                      <th className="sortable" onClick={() => sort('status')}>Status <SortIcon field="status" sortField={sortField} sortDir={sortDir} /></th>
                      <th className="sortable" onClick={() => sort('submittedAt')}>Submitted <SortIcon field="submittedAt" sortField={sortField} sortDir={sortDir} /></th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applicants.map((a) => (
                      <React.Fragment key={a.id}>
                        <tr
                          id={`row-${a.id}`}
                          onClick={() => toggleRow(a.id)}
                          className={expandedRow === a.id ? 'row-expanded' : ''}
                        >
                          <td className="text-muted text-xs mono">{a.id.length > 14 ? `${a.id.slice(0, 12)}…` : a.id}</td>
                          <td>
                            <div className="flex items-center gap-1">
                              <div className="table-avatar">{a.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
                              <strong>{a.name}</strong>
                            </div>
                          </td>
                          <td className="mono text-small">{a.appNumber}</td>
                          <td className="text-muted text-small">{a.faculty || '—'}</td>
                          <td>
                            <span className={`badge ${a.examType === 'WAEC' ? 'badge-verified' : 'badge-pending'}`} style={{ fontSize: '0.7rem' }}>
                              {a.examType}
                            </span>
                          </td>
                          <td>
                            <div className={`badge ${STATUS_META[a.status].cls}`}>
                              <span className="badge-dot" /> {STATUS_META[a.status].label}
                            </div>
                            {a.failReason && (
                              <div className="text-xs text-muted" style={{ marginTop: 4 }}>{FAIL_REASONS[a.failReason]}</div>
                            )}
                          </td>
                          <td className="text-small text-muted">
                            {new Date(a.submittedAt).toLocaleDateString('en-GB')}
                          </td>
                          <td>
                            <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                              <button
                                className="btn btn-secondary btn-sm"
                                title="View details"
                                onClick={() => toggleRow(a.id)}
                              >
                                <Eye size={13} />
                              </button>
                              {!['flagged', 'verified', 'approved', 'rejected'].includes(a.status) && (
                                <button
                                  className="btn btn-danger btn-sm"
                                  title="Flag applicant"
                                  onClick={() => reviewApplicant(a.id, 'flag')}
                                >
                                  <Flag size={13} />
                                </button>
                              )}
                              {isSupervisor && a.status === 'flagged' && (
                                <>
                                  <button
                                    className="btn btn-secondary btn-sm"
                                    title="Approve flagged case"
                                    onClick={() => reviewApplicant(a.id, 'approve')}
                                  >
                                    <ThumbsUp size={13} />
                                  </button>
                                  <button
                                    className="btn btn-danger btn-sm"
                                    title="Reject flagged case"
                                    onClick={() => reviewApplicant(a.id, 'reject')}
                                  >
                                    <ThumbsDown size={13} />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>

                        {expandedRow === a.id && (
                          <tr className="expanded-content-row">
                            <td colSpan={8}>
                              <div className="expanded-panel">
                                {a.results && a.results.length > 0 ? (
                                  <>
                                    <div className="expanded-header">
                                      <CheckCircle2 size={16} style={{ color: 'var(--color-verified-bright)' }} />
                                      <strong>Verified O&rsquo;Level Results</strong>
                                      <span className="badge badge-verified badge-sm">{a.examType} {a.year}</span>
                                    </div>
                                    <div className="result-mini-grid">
                                      {a.results.map((r, i) => (
                                        <div key={i} className="result-mini-card"
                                          style={{ '--gc': r.grade.startsWith('A') ? 'var(--color-verified-bright)' : r.grade.startsWith('B') || r.grade === 'B' ? 'var(--color-gold)' : r.grade.startsWith('C') || r.grade === 'C' ? 'var(--color-pending-bright)' : 'var(--color-failed-bright)' }}>
                                          <div className="rmc-subject">{r.subject}</div>
                                          <div className="rmc-grade">{r.grade}</div>
                                        </div>
                                      ))}
                                    </div>
                                    {a.courseRequirementId && (
                                      <div className={`alert ${a.meetsRequirement ? 'alert-success' : 'alert-warning'}`} style={{ marginTop: '0.75rem' }}>
                                        {a.meetsRequirement ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                                        <span>
                                          {a.meetsRequirement ? 'Meets' : 'Does not meet'} the O&rsquo;Level requirement for <strong>{a.department}</strong>.
                                          {' '}A genuine, unused token does not by itself mean the candidate qualifies for the course applied to.
                                        </span>
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <div className="alert alert-warning">
                                    <AlertTriangle size={14} />
                                    <span>No results available — {FAIL_REASONS[a.failReason] || 'Verification pending'}. Token: <span className="mono">{a.token}</span></span>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="pagination-bar">
                <span className="text-muted text-small">
                  Page {page} of {totalPages} · {total.toLocaleString()} total
                </span>
                <div className="flex gap-1">
                  <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => setPage(p => p - 1)}>
                    <ChevronLeft size={14} /> Prev
                  </button>
                  <button className="btn btn-secondary btn-sm" disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="page-enter">
            <div className="analytics-grid">
              <div className="card chart-card-lg">
                <div className="chart-title" style={{ marginBottom: '1.5rem' }}>
                  <BarChart2 size={16} className="chart-icon" /> Daily Verification Volume
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={trendData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid stroke={CHART_GRID} strokeDasharray="4 4" />
                    <XAxis dataKey="date" tick={CHART_TICK} />
                    <YAxis tick={CHART_TICK} />
                    <Tooltip contentStyle={CHART_TOOLTIP} />
                    <Legend wrapperStyle={{ fontSize: 11, color: '#98a0b4' }} />
                    <Bar dataKey="verified" fill="#c9a96e" name="Verified" radius={[4,4,0,0]} />
                    <Bar dataKey="failed"   fill="#e5534b" name="Failed"   radius={[4,4,0,0]} />
                    <Bar dataKey="flagged"  fill="#e8823d" name="Flagged"  radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="analytics-right">
                <div className="card" style={{ padding: '1.5rem' }}>
                  <div className="chart-title" style={{ marginBottom: '1rem' }}>Session Summary</div>
                  {[
                    { label: 'Total Submitted', value: stats.total, color: 'var(--color-dash-text)' },
                    { label: 'Successfully Verified', value: stats.verified, color: 'var(--color-verified-bright)' },
                    { label: 'Pending Processing', value: stats.pending, color: 'var(--color-pending-bright)' },
                    { label: 'Invalid Tokens', value: stats.failed, color: 'var(--color-failed-bright)' },
                    { label: 'Flagged for Review', value: stats.flagged, color: 'var(--color-flagged-bright)' },
                    { label: 'Verification Rate', value: `${stats.total ? Math.round(stats.verified/stats.total*100) : 0}%`, color: 'var(--color-gold)' },
                  ].map((m, i) => (
                    <div key={i} className="metric-row">
                      <span className="metric-label">{m.label}</span>
                      <span className="metric-value" style={{ color: m.color }}>{m.value}</span>
                    </div>
                  ))}
                </div>

                <div className="card" style={{ padding: '1.5rem', marginTop: '1rem' }}>
                  <div className="chart-title" style={{ marginBottom: '1rem' }}>Exam Body Distribution</div>
                  <ResponsiveContainer width="100%" height={140}>
                    <PieChart>
                      <Pie data={[{ name: 'WAEC', value: examSplit.WAEC }, { name: 'NECO', value: examSplit.NECO }]} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={4} dataKey="value" label={({name, value}) => `${name}: ${value}`} labelLine={false} fontSize={11} fill="#98a0b4">
                        {['WAEC', 'NECO'].map((k) => <Cell key={k} fill={PIE_COLORS[k]} />)}
                      </Pie>
                      <Tooltip contentStyle={CHART_TOOLTIP} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'activity' && (
          <div className="page-enter">
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Action</th>
                      <th>Applicant</th>
                      <th>Token</th>
                      <th>Result</th>
                      <th>Reason</th>
                      <th>By</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activity.map((log) => (
                      <tr key={log.id} style={{ cursor: 'default' }}>
                        <td className="text-small text-muted mono">{new Date(log.createdAt).toLocaleString('en-GB')}</td>
                        <td className="text-small" style={{ textTransform: 'capitalize' }}>{log.action}</td>
                        <td className="text-small">{log.applicant ? `${log.applicant.name} (${log.applicant.appNumber})` : '—'}</td>
                        <td className="mono text-small">{log.token}</td>
                        <td>
                          <div className={`badge ${STATUS_META[log.result]?.cls || 'badge-pending'}`}>{log.result}</div>
                        </td>
                        <td className="text-small text-muted">{log.reason ? (FAIL_REASONS[log.reason] || log.reason) : '—'}</td>
                        <td className="text-small text-muted">{log.actingOfficer ? log.actingOfficer.name : (log.ip ? `Candidate (${log.ip})` : '—')}</td>
                      </tr>
                    ))}
                    {activity.length === 0 && (
                      <tr><td colSpan={7} className="text-muted text-small" style={{ padding: '1.5rem', textAlign: 'center' }}>No activity recorded yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'officers' && isSupervisor && (
          <div className="page-enter">
            <form className="card" onSubmit={addOfficer} style={{ padding: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ flex: '1 1 200px' }}>
                <label className="form-label" htmlFor="new-officer-name">Full name</label>
                <input id="new-officer-name" className="form-input" value={newOfficer.name} onChange={e => setNewOfficer(o => ({ ...o, name: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ flex: '1 1 200px' }}>
                <label className="form-label" htmlFor="new-officer-role">Role</label>
                <select id="new-officer-role" className="form-select" value={newOfficer.role} onChange={e => setNewOfficer(o => ({ ...o, role: e.target.value }))}>
                  {OFFICER_ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ flex: '1 1 180px' }}>
                <label className="form-label" htmlFor="new-officer-password">Password (8+ characters)</label>
                <input id="new-officer-password" type="password" className="form-input" minLength={8} value={newOfficer.password} onChange={e => setNewOfficer(o => ({ ...o, password: e.target.value }))} required />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">Add officer</button>
              {officerMsg && <span className="text-small text-muted" style={{ flexBasis: '100%' }}>{officerMsg}</span>}
            </form>

            <div className="card" style={{ padding: 0, overflow: 'hidden', marginTop: '1rem' }}>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>ID</th><th>Name</th><th>Role</th><th>Assigned</th><th>Status</th><th></th></tr>
                  </thead>
                  <tbody>
                    {officers.map((o) => (
                      <tr key={o.id} style={{ cursor: 'default' }}>
                        <td className="mono text-small">{o.id}</td>
                        <td><strong>{o.name}</strong></td>
                        <td className="text-small text-muted">{o.role}</td>
                        <td className="text-small">{o._count?.applicants ?? 0}</td>
                        <td>
                          <div className={`badge ${o.active ? 'badge-verified' : 'badge-failed'}`}>{o.active ? 'Active' : 'Deactivated'}</div>
                        </td>
                        <td>
                          {o.id !== officer?.id && (
                            <button className="btn btn-secondary btn-sm" onClick={() => setOfficerActive(o.id, !o.active)}>
                              {o.active ? 'Deactivate' : 'Reactivate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'requirements' && isSupervisor && (
          <div className="page-enter">
            <div className="alert alert-info" style={{ marginBottom: '1rem' }}>
              <GraduationCap size={14} />
              A candidate who picks a course on the portal is checked against its requirement here: every
              compulsory subject at credit level, enough credits from the optional list, and the overall
              minimum credit count. Subject names must match how they appear on a WAEC/NECO transcript
              (e.g. &ldquo;English Language&rdquo;, not &ldquo;English&rdquo;).
            </div>

            <form className="card" onSubmit={addRequirement} style={{ padding: '1.25rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ flex: '1 1 220px' }}>
                <label className="form-label" htmlFor="new-req-name">Course name</label>
                <input id="new-req-name" className="form-input" value={newRequirement.courseName} onChange={e => setNewRequirement(r => ({ ...r, courseName: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ flex: '2 1 320px' }}>
                <label className="form-label" htmlFor="new-req-compulsory">Compulsory subjects (comma-separated)</label>
                <input id="new-req-compulsory" className="form-input" placeholder="English Language, Mathematics, Physics, Chemistry" value={newRequirement.compulsorySubjects} onChange={e => setNewRequirement(r => ({ ...r, compulsorySubjects: e.target.value }))} required />
              </div>
              <div className="form-group" style={{ flex: '2 1 280px' }}>
                <label className="form-label" htmlFor="new-req-optional">Optional subject pool (comma-separated)</label>
                <input id="new-req-optional" className="form-input" placeholder="Biology, Agricultural Science, Economics" value={newRequirement.optionalSubjects} onChange={e => setNewRequirement(r => ({ ...r, optionalSubjects: e.target.value }))} />
              </div>
              <div className="form-group" style={{ flex: '0 1 140px' }}>
                <label className="form-label" htmlFor="new-req-optional-count">Credits needed from pool</label>
                <input id="new-req-optional-count" type="number" min="0" max="12" className="form-input" value={newRequirement.optionalCount} onChange={e => setNewRequirement(r => ({ ...r, optionalCount: e.target.value }))} />
              </div>
              <div className="form-group" style={{ flex: '0 1 140px' }}>
                <label className="form-label" htmlFor="new-req-min-credits">Minimum credits overall</label>
                <input id="new-req-min-credits" type="number" min="1" max="9" className="form-input" value={newRequirement.minCredits} onChange={e => setNewRequirement(r => ({ ...r, minCredits: e.target.value }))} />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">Add course requirement</button>
              {requirementMsg && <span className="text-small text-muted" style={{ flexBasis: '100%' }}>{requirementMsg}</span>}
            </form>

            <div className="card" style={{ padding: 0, overflow: 'hidden', marginTop: '1rem' }}>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Course</th><th>Compulsory</th><th>Optional pool</th><th>Min. credits</th><th>Status</th><th></th></tr>
                  </thead>
                  <tbody>
                    {requirements.map((r) => (
                      <tr key={r.id}>
                        <td><strong>{r.courseName}</strong></td>
                        {editingRequirement === r.id ? (
                          <>
                            <td><input className="form-input" style={{ minWidth: 220 }} value={editDraft.compulsorySubjects} onChange={e => setEditDraft(d => ({ ...d, compulsorySubjects: e.target.value }))} /></td>
                            <td>
                              <input className="form-input" style={{ minWidth: 200, marginBottom: 4 }} value={editDraft.optionalSubjects} onChange={e => setEditDraft(d => ({ ...d, optionalSubjects: e.target.value }))} />
                              <input type="number" min="0" max="12" className="form-input" style={{ width: 70 }} value={editDraft.optionalCount} onChange={e => setEditDraft(d => ({ ...d, optionalCount: e.target.value }))} />
                            </td>
                            <td><input type="number" min="1" max="9" className="form-input" style={{ width: 70 }} value={editDraft.minCredits} onChange={e => setEditDraft(d => ({ ...d, minCredits: e.target.value }))} /></td>
                            <td><div className={`badge ${r.active ? 'badge-verified' : 'badge-failed'}`}>{r.active ? 'Active' : 'Deactivated'}</div></td>
                            <td style={{ display: 'flex', gap: 6 }}>
                              <button className="btn btn-primary btn-sm" onClick={() => saveRequirementEdit(r.id)}>Save</button>
                              <button className="btn btn-secondary btn-sm" onClick={() => setEditingRequirement(null)}>Cancel</button>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="text-small text-muted">{r.compulsorySubjects.join(', ')}</td>
                            <td className="text-small text-muted">
                              {r.optionalSubjects.length ? `${r.optionalCount} of: ${r.optionalSubjects.join(', ')}` : '—'}
                            </td>
                            <td className="text-small">{r.minCredits}</td>
                            <td><div className={`badge ${r.active ? 'badge-verified' : 'badge-failed'}`}>{r.active ? 'Active' : 'Deactivated'}</div></td>
                            <td style={{ display: 'flex', gap: 6 }}>
                              <button className="btn btn-secondary btn-sm" onClick={() => startEditRequirement(r)}><Pencil size={12} /></button>
                              <button className="btn btn-secondary btn-sm" onClick={() => setRequirementActive(r.id, !r.active)}>
                                {r.active ? 'Deactivate' : 'Reactivate'}
                              </button>
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
