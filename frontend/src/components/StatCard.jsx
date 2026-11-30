export default function StatCard({ icon: Icon, label, value, hint, tone = 'neutral' }) {
  return (
    <div className={`card stat-card tone-${tone}`}>
      <span className="stat-icon"><Icon size={20} /></span>
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {hint && <div className="stat-hint">{hint}</div>}
      </div>
    </div>
  );
}
