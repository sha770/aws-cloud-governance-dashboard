import { Boxes, AlertTriangle, ShieldAlert, Gauge } from 'lucide-react';
import StatCard from '../components/StatCard.jsx';
import InventoryCard from '../components/InventoryCard.jsx';
import ResourceChart from '../components/ResourceChart.jsx';
import ScanInfo from '../components/ScanInfo.jsx';
import { summarise } from '../utils/governance.js';

export default function Overview({ data }) {
  const s = summarise(data);
  return (
    <div className="page">
      <section className="grid-4">
        <StatCard icon={Boxes} label="Total AWS resources" value={s.totalResources.toLocaleString()} hint="Across 8 resource types" />
        <StatCard icon={AlertTriangle} label="Governance findings" value={s.findings} hint="Affected resources in open findings" tone="warn" />
        <StatCard icon={ShieldAlert} label="Critical findings" value={s.critical} hint="Needs immediate review" tone="bad" />
        <StatCard icon={Gauge} label="Governance score" value={`${s.score.score}/100`} hint={`${s.score.label} · project-defined`} tone={s.score.tone} />
      </section>

      <section>
        <h2 className="section-title">Resource inventory</h2>
        <div className="grid-8">
          {data.inventory.map((item) => <InventoryCard key={item.key} item={item} />)}
        </div>
      </section>

      <section className="grid-2-1">
        <div className="card">
          <div className="card-head">
            <div>
              <h2>Resource distribution</h2>
              <p className="muted small">Hover a segment or legend entry for details</p>
            </div>
          </div>
          <ResourceChart inventory={data.inventory} />
        </div>
        <div className="card">
          <div className="card-head">
            <h2>Recent scan</h2>
          </div>
          <ScanInfo scan={data.scanInfo} />
        </div>
      </section>
    </div>
  );
}
