import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, CheckCircle2, Clock, AlertTriangle,
  XCircle, LogOut, Search, Filter, Download, RefreshCw,
  ChevronDown, ChevronUp, ExternalLink, Flag, BarChart2,
  ShieldCheck, TrendingUp, Eye
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { mockApplicants, getDashboardStats, trendData } from '../data/mockData';
import './AdminDashboard.css';

const STATUS_META = {
  verified: { label: 'Verified', cls: 'badge-verified', icon: <CheckCircle2 size={11} /> },
  pending:  { label: 'Pending',  cls: 'badge-pending',  icon: <Clock size={11} /> },
  failed:   { label: 'Failed',   cls: 'badge-failed',   icon: <XCircle size={11} /> },
  flagged:  { label: 'Flagged',  cls: 'badge-flagged',  icon: <AlertTriangle size={11} /> },
};

const FAIL_REASONS = {
  INVALID_TOKEN: 'Invalid Token',
  EXHAUSTED_TOKEN: 'Token Already Used',
};

const PIE_COLORS = { WAEC: '#0099ff', NECO: '#a855f7' };

export default function AdminDashboard() {
  const navigate = useNavigate();
  const officer = JSON.parse(sessionStorage.getItem('officer') || '{}');
  const [applicants, setApplicants] = useState(mockApplicants);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterExam, setFilterExam] = useState('all');
  const [expandedRow, setExpandedRow] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [sortField, setSortField] = useState('submittedAt');
  const [sortDir, setSortDir] = useState('desc');

  const stats = getDashboardStats(applicants);

  // Derived chart data
  const examSplit = [
    { name: 'WAEC', value: applicants.filter(a => a.examType === 'WAEC').length },
    { name: 'NECO', value: applicants.filter(a => a.examType === 'NECO').length },
  ];

  // Filtered & sorted list
  const filtered = applicants
    .filter(a => {
      const q = search.toLowerCase();
      const matchSearch = !q || a.name.toLowerCase().includes(q) || a.appNumber.toLowerCase().includes(q) || a.id.toLowerCase().includes(q);
      const matchStatus = filterStatus === 'all' || a.status === filterStatus;
      const matchExam   = filterExam === 'all' || a.examType === filterExam;
      return matchSearch && matchStatus && matchExam;
    })
    .sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      if (sortField === 'name') return a.name.localeCompare(b.name) * dir;
      if (sortField === 'submittedAt') return (a.submittedAt > b.submittedAt ? 1 : -1) * dir;
      if (sortField === 'status') return a.status.localeCompare(b.status) * dir;
      return 0;
    });

  function sort(field) {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('desc'); }
  }

  function toggleRow(id) {
    setExpandedRow(r => r === id ? null : id);
  }

  function flagApplicant(id) {
    setApplicants(prev => prev.map(a => a.id === id ? { ...a, status: 'flagged' } : a));
  }

  function exportCSV() {
    const rows = [
      ['ID', 'Name', 'App Number', 'Faculty', 'Exam Type', 'Year', 'Status', 'Submitted At'],
      ...filtered.map(a => [a.id, a.name, a.appNumber, a.faculty, a.examType, a.year, a.status, a.submittedAt]),
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'applicants.csv'; a.click();
  }

  function logout() {
    sessionStorage.removeItem('officer');
    navigate('/admin');
  }

  const SortIcon = ({ field }) => sortField === field
    ? (sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)
    : null;

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-logo-icon">
            <ShieldCheck size={18} />
          </div>
          <div>
            <div className="sidebar-logo-text">VerifyUI</div>
            <div className="sidebar-logo-sub">Admission Portal</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {[
            { key: 'overview', icon: <LayoutDashboard size={18} />, label: 'Overview' },
            { key: 'applicants', icon: <Users size={18} />, label: 'Applicants' },
            { key: 'analytics', icon: <BarChart2 size={18} />, label: 'Analytics' },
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
          <div className="officer-chip">
            <div className="officer-avatar" style={{ width: 34, height: 34, fontSize: '0.8rem' }}>
              {officer.avatar}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{officer.name}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{officer.id}</div>
            </div>
          </div>
          <button className="btn btn-secondary btn-sm" id="logout-btn" onClick={logout}>
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="dash-main">
        {/* Top bar */}
        <div className="topbar">
          <div>
            <h2 className="topbar-title">
              {activeTab === 'overview' && 'Dashboard Overview'}
              {activeTab === 'applicants' && 'Applicant Records'}
              {activeTab === 'analytics' && 'Analytics & Reports'}
            </h2>
            <p className="topbar-sub">
              Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, {officer.name?.split(' ')[0]} &nbsp;·&nbsp; {new Date().toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}
            </p>
          </div>
          <div className="topbar-actions">
            <button className="btn btn-secondary btn-sm" id="export-btn" onClick={exportCSV}>
              <Download size={14} /> Export CSV
            </button>
            <div className="live-indicator">
              <span className="badge-dot" />
              Live
            </div>
          </div>
        </div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <div className="page-enter">
            {/* Stat cards */}
            <div className="stats-row">
              {[
                { label: 'Total Applicants', value: stats.total,  icon: <Users size={20} />,         color: 'blue',   sub: '2025/26 Session' },
                { label: 'Verified',         value: stats.verified, icon: <CheckCircle2 size={20} />, color: 'green',  sub: `${Math.round(stats.verified/stats.total*100)}% success rate` },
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

            {/* Charts row */}
            <div className="charts-row">
              {/* Trend chart */}
              <div className="card chart-card">
                <div className="chart-title">
                  <TrendingUp size={16} className="chart-icon" /> Verification Trend (7 Days)
                </div>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={trendData} margin={{ top: 5, right: 10, left: -30, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(0,140,255,0.07)" strokeDasharray="4 4" />
                    <XAxis dataKey="date" tick={{ fill: '#8899bb', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#8899bb', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: '#0c1220', border: '1px solid rgba(0,140,255,0.2)', borderRadius: 8, color: '#e8f0fe', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11, color: '#8899bb' }} />
                    <Line type="monotone" dataKey="verified" stroke="#00e5a0" strokeWidth={2} dot={false} name="Verified" />
                    <Line type="monotone" dataKey="failed"   stroke="#ff4444" strokeWidth={2} dot={false} name="Failed" />
                    <Line type="monotone" dataKey="flagged"  stroke="#ff8c00" strokeWidth={2} dot={false} name="Flagged" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Pie chart */}
              <div className="card chart-card chart-sm">
                <div className="chart-title">Exam Body Split</div>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={examSplit} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={4} dataKey="value">
                      {examSplit.map((entry) => (
                        <Cell key={entry.name} fill={PIE_COLORS[entry.name]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ background: '#0c1220', border: '1px solid rgba(0,140,255,0.2)', borderRadius: 8, color: '#e8f0fe', fontSize: 12 }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pie-legend">
                  {examSplit.map(e => (
                    <div key={e.name} className="pie-legend-item">
                      <div className="pie-dot" style={{ background: PIE_COLORS[e.name] }} />
                      <span>{e.name}: <strong>{e.value}</strong></span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent activity */}
            <div className="card" style={{ marginTop: '1.5rem' }}>
              <div className="chart-title" style={{ marginBottom: '1rem' }}>Recent Verifications</div>
              <div className="recent-list">
                {applicants.slice(0, 5).map(a => (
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
              </div>
            </div>
          </div>
        )}

        {/* ── APPLICANTS TAB ── */}
        {activeTab === 'applicants' && (
          <div className="page-enter">
            {/* Filters */}
            <div className="filter-bar card">
              <div className="search-wrap">
                <Search size={16} className="search-icon" />
                <input
                  id="search-input"
                  className="search-input"
                  placeholder="Search by name, app number or ID..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <div className="filter-chips">
                <select id="filter-status" className="form-select" style={{ width: 'auto', padding: '0.5rem 2rem 0.5rem 0.875rem' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="verified">Verified</option>
                  <option value="pending">Pending</option>
                  <option value="failed">Failed</option>
                  <option value="flagged">Flagged</option>
                </select>
                <select id="filter-exam" className="form-select" style={{ width: 'auto', padding: '0.5rem 2rem 0.5rem 0.875rem' }} value={filterExam} onChange={e => setFilterExam(e.target.value)}>
                  <option value="all">All Exams</option>
                  <option value="WAEC">WAEC</option>
                  <option value="NECO">NECO</option>
                </select>
                <span className="text-muted text-small">{filtered.length} records</span>
              </div>
            </div>

            {/* Table */}
            <div className="card table-card" style={{ padding: 0, marginTop: '1rem', overflow: 'hidden' }}>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th className="sortable" onClick={() => sort('name')}>Name <SortIcon field="name" /></th>
                      <th>App Number</th>
                      <th>Faculty</th>
                      <th>Exam</th>
                      <th className="sortable" onClick={() => sort('status')}>Status <SortIcon field="status" /></th>
                      <th className="sortable" onClick={() => sort('submittedAt')}>Submitted <SortIcon field="submittedAt" /></th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((a, idx) => (
                      <React.Fragment key={a.id}>
                        <tr
                          id={`row-${a.id}`}
                          onClick={() => toggleRow(a.id)}
                          className={expandedRow === a.id ? 'row-expanded' : ''}
                        >
                          <td className="text-muted text-xs mono">{a.id}</td>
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
                              {a.status !== 'flagged' && a.status !== 'verified' && (
                                <button
                                  className="btn btn-danger btn-sm"
                                  title="Flag applicant"
                                  onClick={() => flagApplicant(a.id)}
                                >
                                  <Flag size={13} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>

                        {/* Expanded row */}
                        {expandedRow === a.id && (
                          <tr className="expanded-content-row">
                            <td colSpan={8}>
                              <div className="expanded-panel">
                                {a.results && a.results.length > 0 ? (
                                  <>
                                    <div className="expanded-header">
                                      <CheckCircle2 size={16} style={{ color: 'var(--ui-green)' }} />
                                      <strong>Verified O'Level Results</strong>
                                      <span className="badge badge-verified badge-sm">{a.examType} {a.year}</span>
                                    </div>
                                    <div className="result-mini-grid">
                                      {a.results.map((r, i) => (
                                        <div key={i} className="result-mini-card"
                                          style={{ '--gc': r.grade.startsWith('A') ? 'var(--ui-green)' : r.grade.startsWith('B') ? '#4ade80' : r.grade.startsWith('C') ? 'var(--ui-yellow)' : r.grade.startsWith('D') ? 'var(--ui-orange)' : 'var(--ui-red)' }}>
                                          <div className="rmc-subject">{r.subject}</div>
                                          <div className="rmc-grade">{r.grade}</div>
                                        </div>
                                      ))}
                                    </div>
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
            </div>
          </div>
        )}

        {/* ── ANALYTICS TAB ── */}
        {activeTab === 'analytics' && (
          <div className="page-enter">
            <div className="analytics-grid">
              {/* Verification trend bar */}
              <div className="card chart-card-lg">
                <div className="chart-title" style={{ marginBottom: '1.5rem' }}>
                  <BarChart2 size={16} className="chart-icon" /> Daily Verification Volume
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={trendData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid stroke="rgba(0,140,255,0.07)" strokeDasharray="4 4" />
                    <XAxis dataKey="date" tick={{ fill: '#8899bb', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#8899bb', fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: '#0c1220', border: '1px solid rgba(0,140,255,0.2)', borderRadius: 8, color: '#e8f0fe', fontSize: 12 }} />
                    <Legend wrapperStyle={{ fontSize: 11, color: '#8899bb' }} />
                    <Bar dataKey="verified" fill="#0099ff" name="Verified" radius={[4,4,0,0]} />
                    <Bar dataKey="failed"   fill="#ff4444" name="Failed"   radius={[4,4,0,0]} />
                    <Bar dataKey="flagged"  fill="#ff8c00" name="Flagged"  radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Summary metrics */}
              <div className="analytics-right">
                <div className="card" style={{ padding: '1.5rem' }}>
                  <div className="chart-title" style={{ marginBottom: '1rem' }}>Session Summary</div>
                  {[
                    { label: 'Total Submitted', value: stats.total, color: 'var(--ui-cyan)' },
                    { label: 'Successfully Verified', value: stats.verified, color: 'var(--ui-green)' },
                    { label: 'Pending Processing', value: stats.pending, color: 'var(--ui-yellow)' },
                    { label: 'Invalid Tokens', value: stats.failed, color: 'var(--ui-red)' },
                    { label: 'Flagged for Review', value: stats.flagged, color: 'var(--ui-orange)' },
                    { label: 'Verification Rate', value: `${Math.round(stats.verified/stats.total*100)}%`, color: 'var(--ui-blue-light)' },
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
                      <Pie data={examSplit} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={4} dataKey="value" label={({name, value}) => `${name}: ${value}`} labelLine={false} fontSize={11} fill="#8899bb">
                        {examSplit.map((entry) => (
                          <Cell key={entry.name} fill={PIE_COLORS[entry.name]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#0c1220', border: '1px solid rgba(0,140,255,0.2)', borderRadius: 8, color: '#e8f0fe', fontSize: 12 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
