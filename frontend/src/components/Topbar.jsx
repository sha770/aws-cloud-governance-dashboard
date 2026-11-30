import { RefreshCw } from 'lucide-react';
import { timeAgo } from '../utils/governance.js';

export default function Topbar({ title, subtitle, lastScan, refreshing, onRefresh }) {
  return (
    <header className="topbar">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="topbar-actions">
        <span className="muted small">Last scan {timeAgo(lastScan)}</span>
        <button className="btn btn-primary" onClick={onRefresh} disabled={refreshing}>
          <RefreshCw size={16} className={refreshing ? 'spin' : ''} />
          {refreshing ? 'Scanning…' : 'Refresh demo scan'}
        </button>
      </div>
    </header>
  );
}
