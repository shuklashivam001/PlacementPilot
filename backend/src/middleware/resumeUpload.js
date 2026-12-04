import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 1, parts: 2 },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype !== 'application/pdf' || !file.originalname.toLowerCase().endsWith('.pdf')) {
      return callback(new ApiError(415, 'Upload a PDF resume'));
    }
    return callback(null, true);
  },
});

export const resumeUpload = (req, res, next) => upload.single('resume')(req, res, (error) => {
  if (!error) return next();
  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE'
      ? 'PDF must be 5 MB or smaller'
      : 'Upload one PDF resume and a job description';
    return next(new ApiError(400, message));
  }
  return next(error);
});
