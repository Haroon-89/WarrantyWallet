import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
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

export default function AddProduct() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    productName: '', brand: '', price: '', purchaseDate: '',
    warrantyMonths: '12', category: '', storeName: '', notes: '',
  });
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [docFiles, setDocFiles] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [ocrRaw, setOcrRaw] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(f => {
      const updated = { ...f, [name]: value };
      return updated;
    });
  };

  const onDropReceipt = useCallback(async accepted => {
    if (!accepted.length) return;
    const file = accepted[0];
    setReceiptFile(file);
    setReceiptPreview(URL.createObjectURL(file));
    setScanning(true);
    try {
      const fd = new FormData();
      fd.append('receipt', file);
      const { data } = await api.post('/api/scan', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setOcrRaw(data.rawText || '');
      setForm(f => ({
        ...f,
        productName: data.productName || f.productName,
        brand:       data.brand       || f.brand,
        price:       data.price       || f.price,
        purchaseDate: data.purchaseDate || f.purchaseDate,
        storeName:   data.storeName   || f.storeName,
        notes:       data.notes       || f.notes,
      }));
      toast.success('Receipt scanned, review the fields below');
    } catch {
      toast.error('Could not extract text from image');
    } finally {
      setScanning(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: onDropReceipt,
    accept: { 'image/*': [], 'application/pdf': [] },
    maxFiles: 1,
  });

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const expiryDate = calcExpiry(form.purchaseDate, form.warrantyMonths);
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => v && fd.append(k, v));
      fd.append('expiryDate', expiryDate);
      if (receiptFile) fd.append('receiptImage', receiptFile);
      docFiles.forEach(f => fd.append('warrantyCardImage', f));

      await api.post('/api/warranties', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Product added!');
      navigate('/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Add Product</h1>
      </div>

      <form onSubmit={handleSubmit} className="product-form">
        {/* Section A: Receipt Upload */}
        <div className="form-section">
          <h2 className="section-title">Upload Receipt</h2>
          <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
            <input {...getInputProps()} />
            {receiptPreview
              ? <img src={receiptPreview} alt="receipt preview" className="receipt-preview" />
              : <div className="dropzone-content">
                  <p>{isDragActive ? 'Drop it here...' : 'Drag & drop receipt here, or click to select'}</p>
                  <p className="dropzone-hint">JPG, PNG, PDF supported</p>
                </div>}
          </div>
          {scanning && <p className="scanning-text"><span className="spinner" /> Scanning receipt...</p>}
          {ocrRaw && (
            <details className="ocr-raw">
              <summary>Raw extracted text</summary>
              <pre>{ocrRaw}</pre>
            </details>
          )}
        </div>

        {/* Section B: Product Form */}
        <div className="form-section">
          <h2 className="section-title">Product Details</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Product Name *</label>
              <input name="productName" value={form.productName} onChange={handleChange} placeholder="e.g. Samsung TV" required />
            </div>
            <div className="form-group">
              <label>Brand</label>
              <input name="brand" value={form.brand} onChange={handleChange} placeholder="e.g. Samsung" />
            </div>
            <div className="form-group">
              <label>Price (₹)</label>
              <input name="price" type="number" value={form.price} onChange={handleChange} placeholder="e.g. 45000" />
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
              <input name="storeName" value={form.storeName} onChange={handleChange} placeholder="e.g. Croma" />
            </div>
            <div className="form-group form-group-full">
              <label>Notes</label>
              <textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Any additional notes..." rows={3} />
            </div>
          </div>

          <div className="form-group">
            <label>Additional Documents</label>
            <input type="file" multiple accept="image/*,application/pdf"
              onChange={e => setDocFiles(Array.from(e.target.files))} />
            {docFiles.length > 0 && <p className="file-count">{docFiles.length} file(s) selected</p>}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/products')}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <span className="spinner" /> : 'Add Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
