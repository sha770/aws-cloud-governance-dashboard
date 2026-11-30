import { CheckCircle2, Clock, Layers, Timer } from 'lucide-react';
import { formatDateTime } from '../utils/governance.js';

export default function ScanInfo({ scan }) {
  const rows = [
    { icon: Clock, label: 'Last scan', value: formatDateTime(scan.lastScan) },
    { icon: CheckCircle2, label: 'Scan status', value: scan.status, good: scan.status === 'Completed' },
    { icon: Layers, label: 'Resources scanned', value: scan.resourcesScanned.toLocaleString() },
    { icon: Timer, label: 'Duration', value: `${scan.durationSec} s` },
  ];
  return (
    <ul className="info-list">
      {rows.map(({ icon: Icon, label, value, good }) => (
        <li key={label}>
          <span className="info-icon"><Icon size={16} /></span>
          <span className="info-label">{label}</span>
          <span className={`info-value ${good ? 'good' : ''}`}>{value}</span>
        </li>
      ))}
    </ul>
  );
}
