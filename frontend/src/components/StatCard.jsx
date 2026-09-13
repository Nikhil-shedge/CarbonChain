export function StatCard({ label, value, helper }) {
  return (
    <div className="stat-card">
      <div className="text-muted small">{label}</div>
      <div className="stat-value">{value}</div>
      {helper && <div className="small text-muted">{helper}</div>}
    </div>
  );
}
