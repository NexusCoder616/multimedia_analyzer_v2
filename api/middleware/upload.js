const multer = require('multer');
const path = require('path');
const fs = require('fs-extra');
const os = require('os');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';
const baseDir = isProduction ? os.tmpdir() : process.cwd();
const uploadDir = path.resolve(baseDir, process.env.UPLOAD_DIR || './uploads');
fs.ensureDirSync(uploadDir);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = {
    'image': ['image/jpeg', 'image/png', 'image/webp'],
    'audio': ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/x-wav'],
    'video': ['video/mp4', 'video/x-matroska', 'video/quicktime']
  };

  const isAllowed = Object.values(allowedTypes).flat().includes(file.mimetype);

  if (isAllowed) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file type'), false);
  }
};

const limits = {
  fileSize: parseInt(process.env.MAX_VIDEO_SIZE) || 2 * 1024 * 1024 * 1024 // Default 2GB for videos
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: limits
});

module.exports = upload;
