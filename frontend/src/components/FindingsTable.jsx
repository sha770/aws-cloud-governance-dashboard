import { useMemo, useState } from 'react';
import { Search, SearchX } from 'lucide-react';
import Badge from './Badge.jsx';
import { SEVERITIES, FINDING_STATUSES } from '../data/mockData.js';
import { formatDateTime } from '../utils/governance.js';

export default function FindingsTable({ findings }) {
  const [query, setQuery] = useState('');
  const [severity, setSeverity] = useState('All');
  const [status, setStatus] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return findings.filter((f) => {
      const matchesText =
        !q || [f.title, f.id, f.category, f.recommendation].some((t) => t.toLowerCase().includes(q));
      return matchesText && (severity === 'All' || f.severity === severity) && (status === 'All' || f.status === status);
    });
  }, [findings, query, severity, status]);

  const hasFilters = query || severity !== 'All' || status !== 'All';
  const clear = () => { setQuery(''); setSeverity('All'); setStatus('All'); };

  return (
    <div className="card">
      <div className="card-head">
        <div>
          <h2>Governance findings</h2>
          <p className="muted small">Showing {filtered.length} of {findings.length} checks · demo data</p>
        </div>
        <div className="filters">
          <label className="search">
            <Search size={16} />
            <input
              type="search"
              placeholder="Search findings"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search findings"
            />
          </label>
          <select value={severity} onChange={(e) => setSeverity(e.target.value)} aria-label="Filter by severity">
            <option value="All">All severities</option>
            {SEVERITIES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="All">All statuses</option>
            {FINDING_STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <div className="table-scroll">
        <table className="table findings">
          <thead>
            <tr>
              <th>Check</th>
              <th>Severity</th>
              <th className="num">Affected</th>
              <th>Status</th>
              <th>Remediation</th>
              <th>Recommendation</th>
              <th>Last checked</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((f) => (
              <tr key={f.id}>
                <td>
                  <div className="cell-title">{f.title}</div>
                  <div className="muted small">{f.id} · {f.category}</div>
                </td>
                <td><Badge kind="sev" value={f.severity} /></td>
                <td className="num strong">{f.affectedCount}</td>
                <td><Badge kind="status" value={f.status} /></td>
                <td>
                  {/* Phase 2 slot: when f.remediationAvailable && f.status === 'Open',
                      render an approval-gated remediation action here. In Phase 1 the
                      column is read-only and reflects f.remediationStatus. */}
                  <Badge kind="rem" value={f.remediationStatus} />
                </td>
                <td className="rec">{f.recommendation}</td>
                <td className="nowrap muted">{formatDateTime(f.lastChecked)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="empty">
            <SearchX size={28} />
            <p>No findings match your filters.</p>
            {hasFilters && <button className="btn btn-ghost" onClick={clear}>Clear filters</button>}
          </div>
        )}
      </div>
    </div>
  );
}
