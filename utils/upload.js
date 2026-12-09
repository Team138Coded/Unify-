const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { uploadToCloudinary } = require('./cloudinary');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp/;
  const extOk = allowed.test(path.extname(file.originalname).toLowerCase());
  const mimeOk = allowed.test(file.mimetype);
  if (extOk && mimeOk) cb(null, true);
  else cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'), false);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 5 * 1024 * 1024 } });

// Cloudinary when keys are configured, otherwise a locally served /uploads URL.
const toImageUrls = async (files = []) => {
  const urls = [];
  for (const file of files) {
    if (process.env.CLOUDINARY_CLOUD_NAME) {
      try {
        urls.push(await uploadToCloudinary(file.path));
        continue;
      } catch {
        // fall through to the local path when Cloudinary rejects the upload
      }
    }
    urls.push(`/uploads/${file.filename}`);
  }
  return urls;
};

module.exports = { UPLOAD_DIR, upload, toImageUrls };