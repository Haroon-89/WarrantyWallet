import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import api from '../api.js';
import toast from 'react-hot-toast';

function getDaysRemaining(expiryDate) {
  return Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
}

function getStatus(days) {
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring_soon';
  return 'active';
}

export default function ProductCard({ warranty, onDelete }) {
  const navigate = useNavigate();
  const days = getDaysRemaining(warranty.expiryDate);
  const status = getStatus(days);
  const daysColor = status === 'active' ? '#2ecc71' : status === 'expiring_soon' ? '#f39c12' : '#e74c3c';

  const handleDelete = async () => {
    if (!confirm('Delete this warranty?')) return;
    try {
      await api.delete(`/api/warranties/${warranty._id}`);
      toast.success('Warranty deleted');
      onDelete(warranty._id);
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="product-card">
      <div className="product-card-img">
        {warranty.receiptImage
          ? <img src={warranty.receiptImage} alt="receipt" />
          : <div className="product-card-icon">No Image</div>}
      </div>
      <div className="product-card-body">
        <div className="product-card-header">
          <h3>{warranty.productName}</h3>
          <StatusBadge status={status} />
        </div>
        {warranty.brand && <p className="product-meta">{warranty.brand} {warranty.category ? `· ${warranty.category}` : ''}</p>}
        <div className="product-dates">
          <span>{new Date(warranty.purchaseDate).toLocaleDateString()}</span>
          <span>{new Date(warranty.expiryDate).toLocaleDateString()}</span>
        </div>
        <p className="days-remaining" style={{ color: daysColor }}>
          {days < 0 ? `Expired ${Math.abs(days)} days ago` : `${days} days remaining`}
        </p>
        <div className="product-card-actions">
          <button className="btn-secondary" onClick={() => navigate(`/products/${warranty._id}`)}>View</button>
          <button className="btn-secondary" onClick={() => navigate(`/products/edit/${warranty._id}`)}>Edit</button>
          <button className="btn-danger" onClick={handleDelete}>Delete</button>
        </div>
      </div>
    </div>
  );
}
