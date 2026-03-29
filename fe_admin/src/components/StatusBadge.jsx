export default function StatusBadge({ status }) {
  const map = {
    active: { label: 'Active', cls: 'badge-active' },
    expiring_soon: { label: 'Expiring Soon', cls: 'badge-expiring' },
    expired: { label: 'Expired', cls: 'badge-expired' },
  };
  const { label, cls } = map[status] || { label: status, cls: 'badge-active' };
  return <span className={`badge ${cls}`}>{label}</span>;
}
