import { LayoutDashboard, ShieldCheck, Cloud } from 'lucide-react';

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'governance', label: 'Governance & Automation', icon: ShieldCheck },
];

export default function Sidebar({ page, onNavigate, account }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-mark"><Cloud size={20} /></span>
        <span className="brand-name">CloudGuard</span>
      </div>

      <nav className="nav" aria-label="Main">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`nav-item ${page === id ? 'active' : ''}`}
            onClick={() => onNavigate(id)}
            aria-current={page === id ? 'page' : undefined}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-foot">
        <span className="demo-pill">CloudGaurd</span>
        <div className="acct-name">{account.name}</div>
        <div className="acct-meta">{account.id} · {account.region}</div>
      </div>
    </aside>
  );
}
