import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api.js';

const CATEGORIES = ['Electronics', 'Appliances', 'Furniture', 'Vehicles', 'Clothing', 'Tools', 'Other'];
const WARRANTY_PERIODS = [3, 6, 12, 24, 36, 60];

function calcExpiry(purchaseDate, months) {
  if (!purchaseDate || !months) return '';
  const d = new Date(purchaseDate);
  d.setMonth(d.getMonth() + parseInt(months));
  return d.toISOString().split('T')[0];
}

function toDateInput(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toISOString().split('T')[0];
}

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    productName: '', brand: '', price: '', purchaseDate: '',
    warrantyMonths: '12', category: '', storeName: '', notes: '',
  });
  const [receiptFile, setReceiptFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    api.get(`/api/warranties/${id}`).then(r => {
      const w = r.data;
      setForm({
        productName: w.productName || '',
        brand: w.brand || '',
        price: w.price || '',
        purchaseDate: toDateInput(w.purchaseDate),
        warrantyMonths: w.warrantyMonths || '12',
        category: w.category || '',
        storeName: w.storeName || '',
        notes: w.notes || '',
      });
    }).catch(() => toast.error('Failed to load warranty'))
      .finally(() => setFetching(false));
  }, [id]);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const expiryDate = calcExpiry(form.purchaseDate, form.warrantyMonths);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      fd.append('expiryDate', expiryDate);
      if (receiptFile) fd.append('receiptImage', receiptFile);

      await api.put(`/api/warranties/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Product updated!');
      navigate('/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="page-loading"><span className="spinner-lg" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Edit Product</h1>
      </div>

      <form onSubmit={handleSubmit} className="product-form">
        <div className="form-section">
          <h2 className="section-title">📝 Product Details</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Product Name *</label>
              <input name="productName" value={form.productName} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Brand</label>
              <input name="brand" value={form.brand} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Price (₹)</label>
              <input name="price" type="number" value={form.price} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Purchase Date *</label>
              <input name="purchaseDate" type="date" value={form.purchaseDate} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Warranty Period</label>
              <select name="warrantyMonths" value={form.warrantyMonths} onChange={handleChange}>
                {WARRANTY_PERIODS.map(m => <option key={m} value={m}>{m} months</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Store Name</label>
              <input name="storeName" value={form.storeName} onChange={handleChange} />
            </div>
            <div className="form-group form-group-full">
              <label>Notes</label>
              <textarea name="notes" value={form.notes} onChange={handleChange} rows={3} />
            </div>
          </div>
          <div className="form-group">
            <label>Replace Receipt Image</label>
            <input type="file" accept="image/*,application/pdf" onChange={e => setReceiptFile(e.target.files[0])} />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/products')}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
