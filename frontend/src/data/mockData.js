// ---------------------------------------------------------------------------
// DEMO DATA ONLY. Nothing here is read from a real AWS account.
// Shapes are kept close to what a Flask + boto3 API would return so this module
// can later be replaced by fetch() calls without touching the components.
// ---------------------------------------------------------------------------

const minutesAgo = (m) => new Date(Date.now() - m * 60000).toISOString();
const minutesAhead = (m) => new Date(Date.now() + m * 60000).toISOString();

export const SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
export const FINDING_STATUSES = ['Open', 'Resolved'];
// Phase 2 will move findings through these states. Phase 1 only uses "Not Available".
export const REMEDIATION_STATUSES = [
  'Not Available',
  'Available',
  'Pending Approval',
  'In Progress',
  'Failed',
  'Completed',
];

const baseInventory = [
  { key: 'ec2', label: 'EC2 Instances', count: 48, color: '#2563eb' },
  { key: 'vpc', label: 'VPCs', count: 4, color: '#7c3aed' },
  { key: 'ebs', label: 'EBS Volumes', count: 126, color: '#0891b2' },
  { key: 's3', label: 'S3 Buckets', count: 27, color: '#16a34a' },
  { key: 'sg', label: 'Security Groups', count: 61, color: '#ea580c' },
  { key: 'alb', label: 'ALBs', count: 6, color: '#db2777' },
  { key: 'iam', label: 'IAM Roles', count: 84, color: '#ca8a04' },
  { key: 'lambda', label: 'Lambda Functions', count: 39, color: '#475569' },
];

const baseFindings = [
  {
    id: 'GC-001',
    checkId: 'stopped-ec2',
    title: 'Stopped EC2 Instances',
    category: 'Cost',
    severity: 'Medium',
    affectedCount: 6,
    status: 'Open',
    recommendation:
      'Terminate instances that are no longer needed, or snapshot and remove them. Attached EBS volumes keep incurring cost.',
    resources: ['i-0a12bc34 (demo)', 'i-0d98ef76 (demo)', 'i-04c1aa09 (demo)'],
    remediationAvailable: false,
    remediationStatus: 'Not Available',
  },
  {
    id: 'GC-002',
    checkId: 'unattached-ebs',
    title: 'Unattached EBS Volumes',
    category: 'Cost',
    severity: 'Medium',
    affectedCount: 9,
    status: 'Open',
    recommendation:
      'Snapshot volumes you may need, then delete unattached volumes to stop paying for idle storage.',
    resources: ['vol-0f31a2 (demo)', 'vol-07bb90 (demo)'],
    remediationAvailable: false,
    remediationStatus: 'Not Available',
  },
  {
    id: 'GC-003',
    checkId: 'public-s3',
    title: 'Public S3 Buckets / Public Access Configuration',
    category: 'Security',
    severity: 'Critical',
    affectedCount: 3,
    status: 'Open',
    recommendation:
      'Enable S3 Block Public Access at account and bucket level and review bucket policies and ACLs.',
    resources: ['demo-marketing-assets', 'demo-public-exports', 'demo-legacy-uploads'],
    remediationAvailable: false,
    remediationStatus: 'Not Available',
  },
  {
    id: 'GC-004',
    checkId: 'unused-sg',
    title: 'Unused Security Groups',
    category: 'Security',
    severity: 'Low',
    affectedCount: 14,
    status: 'Open',
    recommendation:
      'Delete security groups that are not attached to any network interface to reduce attack surface and clutter.',
    resources: ['sg-0a11c2 (demo)', 'sg-0b22d3 (demo)'],
    remediationAvailable: false,
    remediationStatus: 'Not Available',
  },
  {
    id: 'GC-005',
    checkId: 'ec2-no-alarms',
    title: 'EC2 Instances Without CloudWatch Alarms',
    category: 'Operations',
    severity: 'High',
    affectedCount: 11,
    status: 'Open',
    recommendation:
      'Create CloudWatch alarms for CPU, status checks and disk so failures are detected before users notice.',
    resources: ['i-0b77aa10 (demo)', 'i-0c55de21 (demo)'],
    remediationAvailable: false,
    remediationStatus: 'Not Available',
  },
  {
    id: 'GC-006',
    checkId: 'orphaned-eip',
    title: 'Orphaned Elastic IPs',
    category: 'Cost',
    severity: 'Low',
    affectedCount: 0,
    status: 'Resolved',
    recommendation:
      'No action needed. Release any Elastic IP that is not associated with an instance or network interface.',
    resources: [],
    remediationAvailable: false,
    remediationStatus: 'Not Available',
  },
];

const securityGroups = {
  totals: { inbound: 142, outbound: 64, riskyInbound: 9, openToWorld: 7, ssh: 3, rdp: 1 },
  rules: [
    { id: 'sgr-01', groupId: 'sg-0a1f22', groupName: 'web-public-demo', direction: 'Inbound', protocol: 'TCP', port: '443', source: '0.0.0.0/0', risk: 'Low' },
    { id: 'sgr-02', groupId: 'sg-0b3c91', groupName: 'bastion-demo', direction: 'Inbound', protocol: 'TCP', port: '22', source: '0.0.0.0/0', risk: 'Critical' },
    { id: 'sgr-03', groupId: 'sg-0c4d12', groupName: 'legacy-app-demo', direction: 'Inbound', protocol: 'TCP', port: '3389', source: '0.0.0.0/0', risk: 'Critical' },
    { id: 'sgr-04', groupId: 'sg-0d5e33', groupName: 'jump-host-demo', direction: 'Inbound', protocol: 'TCP', port: '22', source: '0.0.0.0/0', risk: 'Critical' },
    { id: 'sgr-05', groupId: 'sg-0e6f44', groupName: 'db-internal-demo', direction: 'Inbound', protocol: 'TCP', port: '5432', source: '10.0.0.0/16', risk: 'Low' },
    { id: 'sgr-06', groupId: 'sg-0f7a55', groupName: 'dev-sandbox-demo', direction: 'Inbound', protocol: 'TCP', port: '0-65535', source: '0.0.0.0/0', risk: 'High' },
    { id: 'sgr-07', groupId: 'sg-1a8b66', groupName: 'office-vpn-demo', direction: 'Inbound', protocol: 'TCP', port: '22', source: '203.0.113.0/24', risk: 'Medium' },
    { id: 'sgr-08', groupId: 'sg-1b9c77', groupName: 'app-egress-demo', direction: 'Outbound', protocol: 'All', port: 'All', source: '0.0.0.0/0', risk: 'Low' },
  ],
};

const baseAutomation = {
  lambda: {
    name: 'cloudguard-governance-scanner',
    runtime: 'Python 3.12',
    status: 'Active',
    lastExecution: minutesAgo(12),
    lastResult: 'Success',
    durationSec: 48,
    invocations24h: 24,
  },
  eventBridge: {
    ruleName: 'cloudguard-hourly-scan',
    status: 'Enabled',
    schedule: 'rate(1 hour)',
    lastTriggered: minutesAgo(12),
    nextRun: minutesAhead(48),
  },
};

export function getDemoSnapshot() {
  const inventory = baseInventory.map((i) => ({ ...i }));
  return {
    isDemo: true,
    account: { name: 'demo-production', id: '123456789012', region: 'ap-south-1' },
    scanInfo: {
      lastScan: minutesAgo(12),
      status: 'Completed',
      resourcesScanned: inventory.reduce((s, i) => s + i.count, 0),
      durationSec: 48,
    },
    inventory,
    findings: baseFindings.map((f) => ({ ...f, lastChecked: minutesAgo(12) })),
    securityGroups,
    automation: baseAutomation,
  };
}

// Simulates a new scan: fresh timestamps and a little drift in inventory counts.
export function refreshDemoSnapshot(prev) {
  const drift = { ec2: 2, ebs: 3, lambda: 1, iam: 1 };
  const inventory = prev.inventory.map((i) => {
    const max = drift[i.key];
    if (!max) return i;
    const next = Math.max(1, i.count + Math.floor(Math.random() * (max * 2 + 1)) - max);
    return { ...i, count: next };
  });
  const now = new Date().toISOString();
  return {
    ...prev,
    inventory,
    scanInfo: {
      ...prev.scanInfo,
      lastScan: now,
      status: 'Completed',
      resourcesScanned: inventory.reduce((s, i) => s + i.count, 0),
      durationSec: 40 + Math.floor(Math.random() * 20),
    },
    findings: prev.findings.map((f) => ({ ...f, lastChecked: now })),
    automation: {
      lambda: { ...prev.automation.lambda, lastExecution: now, lastResult: 'Success', invocations24h: prev.automation.lambda.invocations24h + 1 },
      eventBridge: { ...prev.automation.eventBridge, lastTriggered: now, nextRun: new Date(Date.now() + 60 * 60000).toISOString() },
    },
  };
}
