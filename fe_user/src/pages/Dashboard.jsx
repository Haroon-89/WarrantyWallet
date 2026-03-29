import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import api from '../api.js';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

ChartJS.register(ArcElement, Tooltip, Legend);

function getDays(expiryDate) {
  return Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
}
function getStatus(days) {
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring_soon';
  return 'active';
}

export default function Dashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/warranties').then(r => setWarranties(r.data)).finally(() => setLoading(false));
  }, []);

  const stats = warranties.reduce((acc, w) => {
    const s = getStatus(getDays(w.expiryDate));
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  const active = stats.active || 0;
  const expiring = stats.expiring_soon || 0;
  const expired = stats.expired || 0;
  const recent = [...warranties].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  const chartData = {
    labels: ['Active', 'Expiring Soon', 'Expired'],
    datasets: [{
      data: [active, expiring, expired],
      backgroundColor: ['#2ecc71', '#f39c12', '#e74c3c'],
      borderWidth: 0,
    }],
  };

  if (loading) return <div className="page-loading"><span className="spinner-lg" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Welcome back, {user.name?.split(' ')[0]}</h1>
          <p className="page-sub">Here's your warranty overview</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/products/add')}>+ Add Product</button>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Products" value={warranties.length} color="#c9a84c" icon="" />
        <StatCard title="Active Warranties" value={active} color="#2ecc71" icon="" />
        <StatCard title="Expiring Soon" value={expiring} color="#f39c12" icon="" />
        <StatCard title="Expired" value={expired} color="#e74c3c" icon="" />
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <h2 className="card-title">Warranty Status</h2>
          {warranties.length === 0
            ? <p className="empty-text">No warranties yet</p>
            : <div className="chart-wrap"><Pie data={chartData} options={{ plugins: { legend: { position: 'bottom' } } }} /></div>}
        </div>

        <div className="card">
          <h2 className="card-title">Recent Products</h2>
          {recent.length === 0
            ? <div className="empty-state">
                <p>No products added yet</p>
                <button className="btn-primary" onClick={() => navigate('/products/add')}>Add Your First Product</button>
              </div>
            : <ul className="recent-list">
                {recent.map(w => (
                  <li key={w._id} className="recent-item" onClick={() => navigate(`/products/${w._id}`)}>
                    <div>
                      <p className="recent-name">{w.productName}</p>
                      <p className="recent-meta">{new Date(w.expiryDate).toLocaleDateString()}</p>
                    </div>
                    <StatusBadge status={getStatus(getDays(w.expiryDate))} />
                  </li>
                ))}
              </ul>}
        </div>
      </div>
    </div>
  );
}
