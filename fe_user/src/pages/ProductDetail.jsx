import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

function getDays(expiryDate) {
  return Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
}
function getStatus(days) {
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring_soon';
  return 'active';
}
function getProgress(purchaseDate, expiryDate) {
  const start = new Date(purchaseDate).getTime();
  const end = new Date(expiryDate).getTime();
  const now = Date.now();
  const pct = ((now - start) / (end - start)) * 100;
  return Math.min(Math.max(pct, 0), 100);
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [warranty, setWarranty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgOpen, setImgOpen] = useState(false);

  useEffect(() => {
    api.get(`/api/warranties/${id}`).then(r => setWarranty(r.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!confirm('Delete this warranty?')) return;
    try {
      await api.delete(`/api/warranties/${id}`);
      toast.success('Deleted');
      navigate('/products');
    } catch {
      toast.error('Delete failed');
    }
  };

  if (loading) return <div className="page-loading"><span className="spinner-lg" /></div>;
  if (!warranty) return <div className="page"><p>Warranty not found.</p></div>;

  const days = getDays(warranty.expiryDate);
  const status = getStatus(days);
  const progress = getProgress(warranty.purchaseDate, warranty.expiryDate);
  const barColor = status === 'active' ? '#2ecc71' : status === 'expiring_soon' ? '#f39c12' : '#e74c3c';

  return (
    <div className="page">
      <div className="page-header">
        <button className="btn-secondary" onClick={() => navigate('/products')}>← Back</button>
        <div className="page-header-actions">
          <button className="btn-secondary" onClick={() => navigate(`/products/edit/${id}`)}>Edit</button>
          <button className="btn-danger" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      <div className="detail-grid">
        <div className="card detail-card">
          <div className="detail-header">
            <div>
              <h1>{warranty.productName}</h1>
              {warranty.brand && <p className="product-meta">{warranty.brand} {warranty.category ? `· ${warranty.category}` : ''}</p>}
            </div>
            <StatusBadge status={status} />
          </div>

          <div className="detail-info-grid">
            <div className="detail-info-item">
              <span className="detail-label">Purchase Date</span>
              <span>{new Date(warranty.purchaseDate).toLocaleDateString()}</span>
            </div>
            <div className="detail-info-item">
              <span className="detail-label">Expiry Date</span>
              <span>{new Date(warranty.expiryDate).toLocaleDateString()}</span>
            </div>
            {warranty.storeName && <div className="detail-info-item">
              <span className="detail-label">Store</span>
              <span>{warranty.storeName}</span>
            </div>}
            {warranty.price && <div className="detail-info-item">
              <span className="detail-label">Price</span>
              <span>₹{warranty.price}</span>
            </div>}
          </div>

          {warranty.notes && <div className="detail-notes">
            <span className="detail-label">Notes</span>
            <p>{warranty.notes}</p>
          </div>}

          {/* Warranty Timeline */}
          <div className="timeline-section">
            <h3>Warranty Timeline</h3>
            <div className="timeline-bar-wrap">
              <div className="timeline-bar-bg">
                <div className="timeline-bar-fill" style={{ width: `${progress}%`, background: barColor }} />
                <div className="timeline-marker" style={{ left: `${progress}%` }} title="Today" />
              </div>
              <div className="timeline-labels">
                <span>{new Date(warranty.purchaseDate).toLocaleDateString()}</span>
                <span style={{ color: barColor, fontWeight: 600 }}>
                  {days < 0 ? `Expired ${Math.abs(days)}d ago` : `${days} days left`}
                </span>
                <span>{new Date(warranty.expiryDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Receipt Image */}
        {warranty.receiptImage && (
          <div className="card">
            <h2 className="card-title">Receipt</h2>
            <img
              src={warranty.receiptImage}
              alt="receipt"
              className="receipt-thumb"
              onClick={() => setImgOpen(true)}
              style={{ cursor: 'pointer' }}
            />
            <p className="dropzone-hint">Click to view full size</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {imgOpen && (
        <div className="lightbox" onClick={() => setImgOpen(false)}>
          <img src={warranty.receiptImage} alt="receipt full" />
        </div>
      )}
    </div>
  );
}
