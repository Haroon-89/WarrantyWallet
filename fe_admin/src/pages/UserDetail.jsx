import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

function getStatus(expiryDate) {
  const days = Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring_soon';
  return 'active';
}

export default function UserDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/api/admin/users/${id}`).then(r => setData(r.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDeleteUser = async () => {
    if (!confirm('Delete this user and all their data?')) return;
    try {
      await api.delete(`/api/admin/users/${id}`);
      toast.success('User deleted');
      navigate('/users');
    } catch {
      toast.error('Failed');
    }
  };

  const handleDeleteWarranty = async (wid) => {
    if (!confirm('Delete this warranty?')) return;
    try {
      await api.delete(`/api/admin/warranties/${wid}`);
      toast.success('Warranty deleted');
      setData(d => ({ ...d, warranties: d.warranties.filter(w => w._id !== wid) }));
    } catch {
      toast.error('Failed');
    }
  };

  if (loading) return <div className="page-loading"><span className="spinner-lg" /></div>;
  if (!data) return <div className="page"><p>User not found.</p></div>;

  const { user, warranties } = data;

  return (
    <div className="page">
      <div className="page-header">
        <button className="btn-secondary" onClick={() => navigate('/users')}>Back</button>
        <button className="btn-danger" onClick={handleDeleteUser}>Delete User</button>
      </div>

      <div className="detail-grid">
        <div className="card">
          <h2 className="card-title">User Info</h2>
          <div className="user-info-grid">
            <div className="info-item"><span className="info-label">Name</span><span>{user.name}</span></div>
            <div className="info-item"><span className="info-label">Email</span><span>{user.email}</span></div>
            <div className="info-item"><span className="info-label">Joined</span><span>{new Date(user.createdAt).toLocaleDateString()}</span></div>
            <div className="info-item"><span className="info-label">Warranties</span><span>{warranties.length}</span></div>
          </div>
        </div>
      </div>

      <div className="section-header">
        <h2>Warranties ({warranties.length})</h2>
      </div>

      {warranties.length === 0
        ? <div className="empty-state"><p>No warranties</p></div>
        : <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Purchase Date</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {warranties.map(w => (
                  <tr key={w._id}>
                    <td>{w.productName}</td>
                    <td className="muted">{w.brand || '-'}</td>
                    <td className="muted">{w.category || '-'}</td>
                    <td className="muted">{new Date(w.purchaseDate).toLocaleDateString()}</td>
                    <td className="muted">{new Date(w.expiryDate).toLocaleDateString()}</td>
                    <td><StatusBadge status={getStatus(w.expiryDate)} /></td>
                    <td>
                      <button className="btn-sm btn-danger" onClick={() => handleDeleteWarranty(w._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>}
    </div>
  );
}
