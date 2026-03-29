import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['30_days', '7_days', '1_day', 'expired'], required: true },
  message: { type: String, required: true },
  productName: { type: String },
  warranty: { type: mongoose.Schema.Types.ObjectId, ref: 'Warranty' },
  read: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Notification', notificationSchema);
