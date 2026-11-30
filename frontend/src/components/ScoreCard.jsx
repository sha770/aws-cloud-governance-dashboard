import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { CheckCircle2, XCircle, Info } from 'lucide-react';

const TONE_COLOR = { good: '#16a34a', warn: '#d97706', bad: '#dc2626' };

function Tip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return <div className="chart-tip">{p.name}: <strong>{p.value}</strong></div>;
}

export default function ScoreCard({ result }) {
  const color = TONE_COLOR[result.tone];
  const data = [
    { name: 'Score', value: result.score, fill: color },
    { name: 'Points lost', value: 100 - result.score, fill: '#e6ebf2' },
  ];

  return (
    <div className="card score-card">
      <div className="card-head">
        <h2>Governance score</h2>
        <span className="demo-pill dark">Illustrative</span>
      </div>

      <div className="score-body">
        <div className="score-ring">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={data} dataKey="value" innerRadius="74%" outerRadius="100%" startAngle={90} endAngle={-270} stroke="none">
                {data.map((d) => <Cell key={d.name} fill={d.fill} />)}
              </Pie>
              <Tooltip content={<Tip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="score-center">
            <strong style={{ color }}>{result.score}</strong>
            <span>out of 100</span>
          </div>
        </div>

        <div className="score-side">
          <div className="score-label" style={{ color }}>{result.label}</div>
          <div className="score-row good"><CheckCircle2 size={16} /> {result.passed} passed checks</div>
          <div className="score-row bad"><XCircle size={16} /> {result.failed} failed checks</div>
          <div className="muted small">{result.total} governance checks in total</div>
        </div>
      </div>

      <p className="disclaimer">
        <Info size={15} />
        <span>
          This is a project-defined score for demonstration. Each open finding deducts points by severity
          (Critical 15, High 10, Medium 5, Low 2). It is <strong>not</strong> an AWS compliance certification
          or an audit result.
        </span>
      </p>
    </div>
  );
}
