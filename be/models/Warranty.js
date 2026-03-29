import mongoose from 'mongoose';

const warrantySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  productName: { type: String, required: true, trim: true },
  brand: { type: String, trim: true },
  purchaseDate: { type: Date, required: true },
  expiryDate: { type: Date, required: true },
  category: { type: String, trim: true },
  storeName: { type: String, trim: true },
  price: { type: Number },
  notes: { type: String, trim: true },
  receiptImage: { type: String },       // Cloudinary URL
  warrantyCardImage: { type: String },  // Cloudinary URL
}, { timestamps: true });

export default mongoose.model('Warranty', warrantySchema);
