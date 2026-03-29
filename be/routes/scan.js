import express from 'express';
import multer from 'multer';
import Tesseract from 'tesseract.js';
import protect from '../middleware/auth.js';
import { parseReceiptText } from '../utils/parseReceipt.js';

const router = express.Router();
const memStorage = multer({ storage: multer.memoryStorage() });

router.post('/scan', protect, memStorage.single('receipt'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image provided' });

    const { data: { text } } = await Tesseract.recognize(req.file.buffer, 'eng', {
      logger: () => {},
    });

    const parsed = parseReceiptText(text);
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
