import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api.js';
import ProductCard from '../components/ProductCard.jsx';

function getDays(expiryDate) {
  return Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
}
function getStatus(days) {
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring_soon';
  return 'active';
}

export default function Products() {
  const navigate = useNavigate();
  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    api.get('/api/warranties').then(r => setWarranties(r.data)).finally(() => setLoading(false));
  }, []);

  const handleDelete = id => setWarranties(w => w.filter(x => x._id !== id));

  const filtered = warranties.filter(w => {
    const matchSearch = w.productName.toLowerCase().includes(search.toLowerCase()) ||
      (w.brand || '').toLowerCase().includes(search.toLowerCase());
    const status = getStatus(getDays(w.expiryDate));
    const matchFilter = filter === 'all' || status === filter;
    return matchSearch && matchFilter;
  });

  if (loading) return <div className="page-loading"><span className="spinner-lg" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Products</h1>
        <button className="btn-primary" onClick={() => navigate('/products/add')}>+ Add Product</button>
      </div>

      <div className="products-toolbar">
        <input
          className="search-input"
          placeholder="Search by name or brand..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="filter-btns">
          {['all', 'active', 'expiring_soon', 'expired'].map(f => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All' : f === 'expiring_soon' ? 'Expiring Soon' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0
        ? <div className="empty-state">
            <p>{warranties.length === 0 ? 'No products yet. Add your first warranty!' : 'No products match your search.'}</p>
            {warranties.length === 0 && <button className="btn-primary" onClick={() => navigate('/products/add')}>Add Product</button>}
          </div>
        : <div className="products-grid">
            {filtered.map(w => <ProductCard key={w._id} warranty={w} onDelete={handleDelete} />)}
          </div>}
    </div>
  );
}
