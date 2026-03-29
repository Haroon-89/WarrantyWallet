export default function StatCard({ title, value, sub, color }) {
  return (
    <div className="stat-card" style={{ borderTop: `3px solid ${color}` }}>
      <span className="stat-value" style={{ color }}>{value}</span>
      <span className="stat-title">{title}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  );
}
