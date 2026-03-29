import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Pagination from '../components/Pagination.jsx';

function getStatus(expiryDate) {
  const days = Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring_soon';
  return 'active';
}

export default function Warranties() {
  const [data, setData] = useState({ warranties: [], total: 0, pages: 1 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchWarranties = async (s = search, st = status, p = page) => {
    setLoading(true);
    try {
      const r = await api.get('/api/admin/warranties', { params: { search: s, status: st, page: p, limit: 15 } });
      setData(r.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchWarranties(); }, [page, status]);

  const handleSearch = e => {
    e.preventDefault();
    setPage(1);
    fetchWarranties(search, status, 1);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this warranty?')) return;
    try {
      await api.delete(`/api/admin/warranties/${id}`);
      toast.success('Deleted');
      fetchWarranties();
    } catch {
      toast.error('Failed');
    }
  };

  const FILTERS = ['all', 'active', 'expiring_soon', 'expired'];

  return (
    <div className="page">
      <div className="page-header">
        <h1>Warranties <span className="count-badge">{data.total}</span></h1>
      </div>

      <div className="toolbar">
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            className="search-input"
            placeholder="Search by product name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button className="btn-primary" type="submit">Search</button>
        </form>
        <div className="filter-btns">
          {FILTERS.map(f => (
            <button
              key={f}
              className={`filter-btn ${status === f ? 'active' : ''}`}
              onClick={() => { setStatus(f); setPage(1); }}
            >
              {f === 'all' ? 'All' : f === 'expiring_soon' ? 'Expiring Soon' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading
        ? <div className="page-loading"><span className="spinner-lg" /></div>
        : data.warranties.length === 0
          ? <div className="empty-state"><p>No warranties found</p></div>
          : <>
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Brand</th>
                      <th>User</th>
                      <th>Purchase Date</th>
                      <th>Expiry Date</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.warranties.map(w => (
                      <tr key={w._id}>
                        <td>{w.productName}</td>
                        <td className="muted">{w.brand || '-'}</td>
                        <td>
                          <div>{w.user?.name || '-'}</div>
                          <div className="muted small">{w.user?.email}</div>
                        </td>
                        <td className="muted">{new Date(w.purchaseDate).toLocaleDateString()}</td>
                        <td className="muted">{new Date(w.expiryDate).toLocaleDateString()}</td>
                        <td><StatusBadge status={getStatus(w.expiryDate)} /></td>
                        <td>
                          <button className="btn-sm btn-danger" onClick={() => handleDelete(w._id)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={page} pages={data.pages} onChange={setPage} />
            </>}
    </div>
  );
}
