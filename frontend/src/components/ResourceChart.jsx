import { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

function ChartTip({ active, payload, total }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="chart-tip">
      <div className="chart-tip-title">
        <span className="dot" style={{ background: p.color }} />
        {p.label}
      </div>
      <div>{p.count} resources · {((p.count / total) * 100).toFixed(1)}% of total</div>
    </div>
  );
}

export default function ResourceChart({ inventory }) {
  const [active, setActive] = useState(null);
  const total = inventory.reduce((s, i) => s + i.count, 0);

  return (
    <div className="chart-wrap">
      <div className="chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={inventory}
              dataKey="count"
              nameKey="label"
              innerRadius="62%"
              outerRadius="92%"
              paddingAngle={2}
              stroke="none"
              onMouseEnter={(_, i) => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              {inventory.map((item, i) => (
                <Cell key={item.key} fill={item.color} opacity={active === null || active === i ? 1 : 0.3} />
              ))}
            </Pie>
            <Tooltip content={<ChartTip total={total} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="chart-center">
          <strong>{total.toLocaleString()}</strong>
          <span>resources</span>
        </div>
      </div>

      <ul className="legend">
        {inventory.map((item, i) => (
          <li
            key={item.key}
            className={active === i ? 'hl' : ''}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
          >
            <span className="dot" style={{ background: item.color }} />
            <span className="legend-label">{item.label}</span>
            <span className="legend-val">{item.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
