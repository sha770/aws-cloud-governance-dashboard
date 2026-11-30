import ScoreCard from '../components/ScoreCard.jsx';
import AutomationPanel from '../components/AutomationPanel.jsx';
import FindingsTable from '../components/FindingsTable.jsx';
import SecurityGroupPanel from '../components/SecurityGroupPanel.jsx';
import { computeScore } from '../utils/governance.js';

export default function Governance({ data }) {
  const result = computeScore(data.findings);
  return (
    <div className="page">
      <section className="grid-1-2">
        <ScoreCard result={result} />
        <AutomationPanel automation={data.automation} />
      </section>
      <FindingsTable findings={data.findings} />
      <SecurityGroupPanel data={data.securityGroups} />
    </div>
  );
}
