import express from 'express';
import User from '../models/User.js';
import Warranty from '../models/Warranty.js';
import Notification from '../models/Notification.js';
import protect from '../middleware/auth.js';
import adminOnly from '../middleware/admin.js';

const router = express.Router();
router.use(protect, adminOnly);

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ isAdmin: false });
    const totalWarranties = await Warranty.countDocuments();
    const now = new Date();
    const in30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const active = await Warranty.countDocuments({ expiryDate: { $gt: in30 } });
    const expiringSoon = await Warranty.countDocuments({ expiryDate: { $gt: now, $lte: in30 } });
    const expired = await Warranty.countDocuments({ expiryDate: { $lte: now } });

    // New users last 7 days
    const since7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const newUsers = await User.countDocuments({ isAdmin: false, createdAt: { $gte: since7 } });

    // Warranties by category
    const byCategory = await Warranty.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Warranties added per month (last 6 months)
    const since6m = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const byMonth = await Warranty.aggregate([
      { $match: { createdAt: { $gte: since6m } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({ totalUsers, totalWarranties, active, expiringSoon, expired, newUsers, byCategory, byMonth });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  try {
    const { search = '', page = 1, limit = 20 } = req.query;
    const query = search
      ? { isAdmin: { $ne: true }, $or: [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }] }
      : { isAdmin: { $ne: true } };
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    // Attach warranty count per user
    const ids = users.map(u => u._id);
    const counts = await Warranty.aggregate([
      { $match: { user: { $in: ids } } },
      { $group: { _id: '$user', count: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map(c => [c._id.toString(), c.count]));
    const result = users.map(u => ({ ...u.toObject(), warrantyCount: countMap[u._id.toString()] || 0 }));

    res.json({ users: result, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/users/:id
router.get('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    const warranties = await Warranty.find({ user: req.params.id }).sort({ expiryDate: 1 });
    res.json({ user, warranties });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isAdmin) return res.status(400).json({ message: 'Cannot delete admin' });
    await Warranty.deleteMany({ user: req.params.id });
    await Notification.deleteMany({ user: req.params.id });
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User and all their data deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/warranties
router.get('/warranties', async (req, res) => {
  try {
    const { search = '', status = 'all', page = 1, limit = 20 } = req.query;
    const now = new Date();
    const in30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    let dateFilter = {};
    if (status === 'active') dateFilter = { expiryDate: { $gt: in30 } };
    else if (status === 'expiring_soon') dateFilter = { expiryDate: { $gt: now, $lte: in30 } };
    else if (status === 'expired') dateFilter = { expiryDate: { $lte: now } };

    const searchFilter = search ? { productName: new RegExp(search, 'i') } : {};
    const query = { ...dateFilter, ...searchFilter };

    const total = await Warranty.countDocuments(query);
    const warranties = await Warranty.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ warranties, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/admin/warranties/:id
router.delete('/warranties/:id', async (req, res) => {
  try {
    const w = await Warranty.findByIdAndDelete(req.params.id);
    if (!w) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/admin/make-admin/:id
router.post('/make-admin/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isAdmin: true }, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/admin/suspend/:id
router.post('/suspend/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isAdmin) return res.status(400).json({ message: 'Cannot suspend admin' });
    user.isSuspended = !user.isSuspended;
    await user.save();
    res.json({ isSuspended: user.isSuspended });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/admin/broadcast
router.post('/broadcast', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message?.trim()) return res.status(400).json({ message: 'Message required' });
    const users = await User.find({ isAdmin: { $ne: true } }).select('_id');
    await Notification.insertMany(users.map(u => ({
      user: u._id,
      type: '30_days',
      message: message.trim(),
      productName: 'Admin Announcement',
      read: false,
    })));
    res.json({ sent: users.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/admin/activity
router.get('/activity', async (req, res) => {
  try {
    const [recentUsers, recentWarranties] = await Promise.all([
      User.find({ isAdmin: { $ne: true } }).select('name email createdAt').sort({ createdAt: -1 }).limit(5),
      Warranty.find().populate('user', 'name').select('productName createdAt user').sort({ createdAt: -1 }).limit(5),
    ]);
    res.json({ recentUsers, recentWarranties });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
