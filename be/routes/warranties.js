import express from 'express';
import Warranty from '../models/Warranty.js';
import protect from '../middleware/auth.js';
import { upload, uploadToCloudinary } from '../middleware/upload.js';

const router = express.Router();
router.use(protect);

const handleFiles = async (req) => {
  const urls = {};
  if (req.files?.receiptImage)
    urls.receiptImage = await uploadToCloudinary(req.files.receiptImage[0].buffer);
  if (req.files?.warrantyCardImage)
    urls.warrantyCardImage = await uploadToCloudinary(req.files.warrantyCardImage[0].buffer);
  return urls;
};

// GET /api/warranties
router.get('/', async (req, res) => {
  try {
    const warranties = await Warranty.find({ user: req.user._id }).sort({ expiryDate: 1 });
    res.json(warranties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/warranties/:id
router.get('/:id', async (req, res) => {
  try {
    const warranty = await Warranty.findOne({ _id: req.params.id, user: req.user._id });
    if (!warranty) return res.status(404).json({ message: 'Not found' });
    res.json(warranty);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/warranties
router.post('/', upload.fields([{ name: 'receiptImage' }, { name: 'warrantyCardImage' }]), async (req, res) => {
  try {
    const fileUrls = await handleFiles(req);
    const warranty = await Warranty.create({ ...req.body, user: req.user._id, ...fileUrls });
    res.status(201).json(warranty);
  } catch (err) {
    console.error('POST /warranties error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/warranties/:id
router.put('/:id', upload.fields([{ name: 'receiptImage' }, { name: 'warrantyCardImage' }]), async (req, res) => {
  try {
    const warranty = await Warranty.findOne({ _id: req.params.id, user: req.user._id });
    if (!warranty) return res.status(404).json({ message: 'Not found' });
    const fileUrls = await handleFiles(req);
    Object.assign(warranty, req.body, fileUrls);
    await warranty.save();
    res.json(warranty);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/warranties/:id
router.delete('/:id', async (req, res) => {
  try {
    const warranty = await Warranty.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!warranty) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
