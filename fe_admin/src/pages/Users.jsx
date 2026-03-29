import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api.js';
import Pagination from '../components/Pagination.jsx';

export default function Users() {
  const navigate = useNavigate();
  const [data, setData] = useState({ users: [], total: 0, pages: 1 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async (s = search, p = page) => {
    setLoading(true);
    try {
      const r = await api.get('/api/admin/users', { params: { search: s, page: p, limit: 15 } });
      setData(r.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [page]);

  const handleSearch = e => {
    e.preventDefault();
    setPage(1);
    fetchUsers(search, 1);
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete user "${name}" and all their data?`)) return;
    try {
      await api.delete(`/api/admin/users/${id}`);
      toast.success('User deleted');
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const handleSuspend = async (id, isSuspended) => {
    try {
      const r = await api.post(`/api/admin/suspend/${id}`);
      toast.success(r.data.isSuspended ? 'User suspended' : 'User unsuspended');
      setData(d => ({ ...d, users: d.users.map(u => u._id === id ? { ...u, isSuspended: r.data.isSuspended } : u) }));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Users <span className="count-badge">{data.total}</span></h1>
      </div>

      <form className="search-bar" onSubmit={handleSearch} style={{ marginBottom: '1.5rem' }}>
        <input className="search-input" placeholder="Search by name or email..." value={search} onChange={e => setSearch(e.target.value)} />
        <button className="btn-primary" type="submit">Search</button>
      </form>

      {loading
        ? <div className="page-loading"><span className="spinner-lg" /></div>
        : data.users.length === 0
          ? <div className="empty-state"><p>No users found</p></div>
          : <>
              <div className="table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Warranties</th>
                      <th>Joined</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.users.map(u => (
                      <tr key={u._id}>
                        <td>
                          <span className="user-name" onClick={() => navigate(`/users/${u._id}`)}>{u.name}</span>
                        </td>
                        <td className="muted">{u.email}</td>
                        <td>{u.warrantyCount}</td>
                        <td className="muted">{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td>
                          {u.isSuspended
                            ? <span className="badge badge-expired">Suspended</span>
                            : <span className="badge badge-active">Active</span>}
                        </td>
                        <td>
                          <div className="row-actions">
                            <button className="btn-sm" onClick={() => navigate(`/users/${u._id}`)}>View</button>
                            <button
                              className={`btn-sm ${u.isSuspended ? 'btn-success' : 'btn-warn'}`}
                              onClick={() => handleSuspend(u._id, u.isSuspended)}
                            >
                              {u.isSuspended ? 'Unsuspend' : 'Suspend'}
                            </button>
                            <button className="btn-sm btn-danger" onClick={() => handleDelete(u._id, u.name)}>Delete</button>
                          </div>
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
