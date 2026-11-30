import { Server, Network, HardDrive, Archive, ShieldHalf, Split, KeyRound, Zap } from 'lucide-react';

const ICONS = {
  ec2: Server,
  vpc: Network,
  ebs: HardDrive,
  s3: Archive,
  sg: ShieldHalf,
  alb: Split,
  iam: KeyRound,
  lambda: Zap,
};

export default function InventoryCard({ item }) {
  const Icon = ICONS[item.key] ?? Server;
  return (
    <div className="card inv-card">
      <span className="inv-icon" style={{ color: item.color, background: `${item.color}14` }}>
        <Icon size={18} />
      </span>
      <div className="inv-count">{item.count.toLocaleString()}</div>
      <div className="inv-label">{item.label}</div>
    </div>
  );
}
