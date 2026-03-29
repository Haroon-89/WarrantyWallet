import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

await mongoose.connect(process.env.MONGO_URI);

const existing = await User.findOne({ email: 'admin@warrantywallet.com' });
if (existing) {
  existing.isAdmin = true;
  await existing.save({ validateBeforeSave: false });
  console.log('Existing user promoted to admin');
} else {
  await User.create({ name: 'Admin', email: 'admin@warrantywallet.com', password: 'admin123', isAdmin: true });
  console.log('Admin created: admin@warrantywallet.com / admin123');
}

await mongoose.disconnect();
process.exit(0);
