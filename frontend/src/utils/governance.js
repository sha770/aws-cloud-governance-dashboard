// Project-defined scoring. This is NOT an AWS compliance certification.
export const SEVERITY_WEIGHT = { Critical: 15, High: 10, Medium: 5, Low: 2 };

export function computeScore(findings) {
  const open = findings.filter((f) => f.status === 'Open');
  const penalty = open.reduce((sum, f) => sum + SEVERITY_WEIGHT[f.severity], 0);
  const score = Math.max(0, 100 - penalty);
  return {
    score,
    total: findings.length,
    passed: findings.length - open.length,
    failed: open.length,
    label: score >= 85 ? 'Good' : score >= 70 ? 'Fair' : 'Needs attention',
    tone: score >= 85 ? 'good' : score >= 70 ? 'warn' : 'bad',
  };
}

export function summarise(data) {
  const open = data.findings.filter((f) => f.status === 'Open');
  return {
    totalResources: data.inventory.reduce((s, i) => s + i.count, 0),
    findings: open.reduce((s, f) => s + f.affectedCount, 0),
    critical: open
      .filter((f) => f.severity === 'Critical')
      .reduce((s, f) => s + f.affectedCount, 0),
    score: computeScore(data.findings),
  };
}

const dateTime = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

export const formatDateTime = (iso) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '-' : dateTime.format(d);
};


export function timeAgo(iso) {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return '-';
  const diff = Math.round((t - Date.now()) / 60000);
  const abs = Math.abs(diff);
  const text = abs < 1 ? 'just now' : abs < 60 ? `${abs} min` : `${Math.round(abs / 60)} h`;
  if (abs < 1) return text;
  return diff < 0 ? `${text} ago` : `in ${text}`;
}
