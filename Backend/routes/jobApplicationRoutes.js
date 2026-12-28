const express = require('express');
const router = express.Router();
const multer = require('multer');
const { authenticateAdmin } = require('../middleware/authMiddleware');
const {
  submitApplication,
  getAllApplications,
  deleteApplication,
} = require('../controllers/jobApplicationController');

// Match the existing application form; never spool a résumé to Render disk.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => cb(null, /\.(pdf|docx?)$/i.test(file.originalname)),
});

// Routes
router.post('/', upload.single('resume'), submitApplication);
router.get('/', authenticateAdmin, getAllApplications);
router.delete('/:id', authenticateAdmin, deleteApplication);
router.use((err, req, res, next) => {
  if (!(err instanceof multer.MulterError)) return next(err);
  res.status(400).json({ message: 'Upload one résumé, up to 5 MB.' });
});

module.exports = router;
