import multer from 'multer';
import cloudinary from '../config/cloudinary.js';

export const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    cb(null, ['image/jpeg', 'image/png', 'application/pdf'].includes(file.mimetype));
  },
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const uploadToCloudinary = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream({ folder: 'warrantywallet' }, (err, result) => {
      if (err) reject(err); else resolve(result.secure_url);
    }).end(buffer);
  });

export default upload;
