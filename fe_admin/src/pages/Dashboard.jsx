import { useEffect, useState } from 'react';
import { Pie, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, ArcElement, Tooltip, Legend,
  CategoryScale, LinearScale, BarElement,
} from 'chart.js';
import toast from 'react-hot-toast';
import api from '../api.js';
import StatCard from '../components/StatCard.jsx';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [broadcast, setBroadcast] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    Promise.all([
      api.get('/api/admin/stats'),
      api.get('/api/admin/activity'),
    ]).then(([s, a]) => {
      setStats(s.data);
      setActivity(a.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleBroadcast = async e => {
    e.preventDefault();
    if (!broadcast.trim()) return;
    setSending(true);
    try {
      const r = await api.post('/api/admin/broadcast', { message: broadcast });
      toast.success(`Sent to ${r.data.sent} users`);
      setBroadcast('');
    } catch {
      toast.error('Failed to send');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="page-loading"><span className="spinner-lg" /></div>;

  const pieData = {
    labels: ['Active', 'Expiring Soon', 'Expired'],
    datasets: [{ data: [stats.active, stats.expiringSoon, stats.expired], backgroundColor: ['#2ecc71', '#f39c12', '#e74c3c'], borderWidth: 0 }],
  };

  const barData = {
    labels: stats.byMonth.map(m => `${MONTHS[m._id.month - 1]} ${m._id.year}`),
    datasets: [{
      label: 'Warranties Added',
      data: stats.byMonth.map(m => m.count),
      backgroundColor: '#c9a84c',
      borderRadius: 6,
    }],
  };

  const barOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#8a9bb0' }, grid: { color: '#243447' } },
      y: { ticks: { color: '#8a9bb0' }, grid: { color: '#243447' } },
    },
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Dashboard</h1>
        <span className="page-sub">Overview of all users and warranties</span>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Users" value={stats.totalUsers} sub={`+${stats.newUsers} this week`} color="#c9a84c" />
        <StatCard title="Total Warranties" value={stats.totalWarranties} color="#3498db" />
        <StatCard title="Active" value={stats.active} color="#2ecc71" />
        <StatCard title="Expiring Soon" value={stats.expiringSoon} color="#f39c12" />
        <StatCard title="Expired" value={stats.expired} color="#e74c3c" />
      </div>

      <div className="charts-grid">
        <div className="card">
          <h2 className="card-title">Warranty Status</h2>
          <div className="chart-wrap-sm">
            <Pie data={pieData} options={{ plugins: { legend: { position: 'bottom', labels: { color: '#8a9bb0' } } } }} />
          </div>
        </div>

        <div className="card">
          <h2 className="card-title">Warranties Added (Last 6 Months)</h2>
          {stats.byMonth.length === 0
            ? <p className="empty-text">No data yet</p>
            : <Bar data={barData} options={barOptions} />}
        </div>

        <div className="card">
          <h2 className="card-title">By Category</h2>
          {stats.byCategory.length === 0
            ? <p className="empty-text">No data yet</p>
            : <table className="admin-table">
                <thead><tr><th>Category</th><th>Count</th></tr></thead>
                <tbody>
                  {stats.byCategory.map(c => (
                    <tr key={c._id}>
                      <td>{c._id || 'Uncategorized'}</td>
                      <td>{c.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>}
        </div>
      </div>

      <div className="dashboard-bottom-grid">
        {/* Broadcast */}
        <div className="card">
          <h2 className="card-title">📢 Broadcast to All Users</h2>
          <form onSubmit={handleBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <textarea
              className="broadcast-input"
              placeholder="Write an announcement (e.g. scheduled maintenance, new features...)"
              value={broadcast}
              onChange={e => setBroadcast(e.target.value)}
              rows={3}
            />
            <button className="btn-primary" type="submit" disabled={sending || !broadcast.trim()}>
              {sending ? <span className="spinner" /> : `Send to ${stats.totalUsers} users`}
            </button>
          </form>
        </div>

        {/* Recent Activity */}
        <div className="card">
          <h2 className="card-title">🕐 Recent Activity</h2>
          <div className="activity-section">
            <p className="activity-label">New Signups</p>
            {activity.recentUsers.length === 0
              ? <p className="empty-text">None yet</p>
              : activity.recentUsers.map(u => (
                  <div key={u._id} className="activity-item">
                    <span>{u.name}</span>
                    <span className="muted small">{new Date(u.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
          </div>
          <div className="activity-section" style={{ marginTop: '1.25rem' }}>
            <p className="activity-label">Latest Warranties Added</p>
            {activity.recentWarranties.length === 0
              ? <p className="empty-text">None yet</p>
              : activity.recentWarranties.map(w => (
                  <div key={w._id} className="activity-item">
                    <span>{w.productName} <span className="muted small">by {w.user?.name || '—'}</span></span>
                    <span className="muted small">{new Date(w.createdAt).toLocaleDateString()}</span>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </div>
  );
}
