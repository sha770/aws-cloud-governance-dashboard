const slug = (s) => String(s ?? 'Unknown').toLowerCase().replace(/\s+/g, '-');

// kind: "sev" | "status" | "rem" | "risk"
export default function Badge({ kind, value }) {
  return <span className={`badge badge-${kind}-${slug(value)}`}>{value ?? '-'}</span>;
}
