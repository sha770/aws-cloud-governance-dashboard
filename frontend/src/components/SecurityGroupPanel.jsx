import { ShieldAlert, Terminal, MonitorX } from 'lucide-react';
import Badge from './Badge.jsx';

const isExposed = (r) => r.direction === 'Inbound' && r.source === '0.0.0.0/0' && (r.port === '22' || r.port === '3389');

export default function SecurityGroupPanel({ data }) {
  const { totals, rules } = data;
  const tiles = [
    { label: 'Inbound rules', value: totals.inbound },
    { label: 'Outbound rules', value: totals.outbound },
    { label: 'Risky inbound rules', value: totals.riskyInbound, tone: 'warn' },
    { label: 'Open to 0.0.0.0/0', value: totals.openToWorld, tone: 'bad' },
  ];

  return (
    <div className="card">
      <div className="card-head">
        <div>
          <h2>Security group overview</h2>
          <p className="muted small">Demo rule counts across 61 security groups</p>
        </div>
      </div>

      <div className="tiles">
        {tiles.map((t) => (
          <div key={t.label} className={`tile ${t.tone ? `tile-${t.tone}` : ''}`}>
            <div className="tile-value">{t.value}</div>
            <div className="tile-label">{t.label}</div>
          </div>
        ))}
      </div>

      <div className="exposure">
        <div className="exposure-item">
          <Terminal size={18} />
          <div>
            <strong>SSH (22) exposed to the internet</strong>
            <span>{totals.ssh} rules allow 0.0.0.0/0</span>
          </div>
        </div>
        <div className="exposure-item">
          <MonitorX size={18} />
          <div>
            <strong>RDP (3389) exposed to the internet</strong>
            <span>{totals.rdp} rule allows 0.0.0.0/0</span>
          </div>
        </div>
        <div className="exposure-note"><ShieldAlert size={14} /> Restrict admin ports to known IP ranges or use AWS Systems Manager Session Manager.</div>
      </div>

      <div className="table-scroll">
        <table className="table">
          <caption className="table-caption">Sample rules (demo)</caption>
          <thead>
            <tr>
              <th>Security group</th>
              <th>Direction</th>
              <th>Protocol</th>
              <th>Port</th>
              <th>Source / destination</th>
              <th>Risk</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((r) => (
              <tr key={r.id} className={isExposed(r) ? 'row-alert' : ''}>
                <td>
                  <div className="cell-title">{r.groupName}</div>
                  <div className="muted small">{r.groupId}</div>
                </td>
                <td>{r.direction}</td>
                <td>{r.protocol}</td>
                <td className="strong">
                  {r.port}
                  {r.port === '22' && <span className="port-tag">SSH</span>}
                  {r.port === '3389' && <span className="port-tag">RDP</span>}
                </td>
                <td className={r.source === '0.0.0.0/0' ? 'strong bad-text' : ''}>{r.source}</td>
                <td><Badge kind="risk" value={r.risk} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
