import { Zap, CalendarClock } from 'lucide-react';
import { formatDateTime, timeAgo } from '../utils/governance.js';

function Row({ label, children }) {
  return (
    <div className="kv">
      <span>{label}</span>
      <span>{children}</span>
    </div>
  );
}

export default function AutomationPanel({ automation }) {
  const { lambda, eventBridge } = automation;
  return (
    <div className="card">
      <div className="card-head">
        <div>
          <h2>Automation</h2>
          <p className="muted small">Simulated demo status. No AWS services are connected.</p>
        </div>
        <span className="demo-pill dark">Simulated</span>
      </div>

      <div className="auto-grid">
        <section className="auto-item">
          <header>
            <span className="auto-icon"><Zap size={18} /></span>
            <div>
              <h3>AWS Lambda Governance Scanner</h3>
              <span className="muted small">{lambda.name}</span>
            </div>
            <span className="status-dot ok">{lambda.status}</span>
          </header>
          <Row label="Last execution">{formatDateTime(lambda.lastExecution)} ({timeAgo(lambda.lastExecution)})</Row>
          <Row label="Last result"><strong className="good-text">{lambda.lastResult}</strong></Row>
          <Row label="Duration">{lambda.durationSec} s</Row>
          <Row label="Runtime">{lambda.runtime}</Row>
          <Row label="Invocations (24 h)">{lambda.invocations24h}</Row>
        </section>

        <section className="auto-item">
          <header>
            <span className="auto-icon"><CalendarClock size={18} /></span>
            <div>
              <h3>EventBridge Scheduler</h3>
              <span className="muted small">{eventBridge.ruleName}</span>
            </div>
            <span className="status-dot ok">{eventBridge.status}</span>
          </header>
          <Row label="Schedule"><code>{eventBridge.schedule}</code></Row>
          <Row label="Last triggered">{formatDateTime(eventBridge.lastTriggered)} ({timeAgo(eventBridge.lastTriggered)})</Row>
          <Row label="Next run">{formatDateTime(eventBridge.nextRun)} ({timeAgo(eventBridge.nextRun)})</Row>
          <Row label="Target">{lambda.name}</Row>
        </section>
      </div>
    </div>
  );
}
