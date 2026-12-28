const express = require('express');
const frontendCors = require('./middleware/frontendCors');
const helmet = require('helmet');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const { apiLimiter, sanitizeInputs, suspiciousInputDetector } = require('./middleware/security');

dotenv.config();


const app = express();


// ✅ Check MONGO_URI
if (!process.env.MONGO_URI) {
  console.error('❌ MONGO_URI not defined in .env');
  process.exit(1);
}

// ✅ Connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

// ✅ Middleware
app.use(frontendCors(process.env.FRONTEND_URL));
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false, // handled by frontend
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(express.text({ type: 'text/plain' })); // for sendBeacon fallback
app.use(...sanitizeInputs);
app.use(suspiciousInputDetector);
app.use('/api', apiLimiter);

const { authenticateAdmin } = require('./middleware/authMiddleware');
const resumes = require('./controllers/resumeStorage');
app.get('/uploads/resumes/:name', authenticateAdmin, resumes.download);
// Prevent encoded or normalized paths from reaching private files via static serving.
app.use('/uploads', (req, res, next) => {
  let pathname;
  try { pathname = decodeURIComponent(req.path); } catch { return res.sendStatus(400); }
  const segments = pathname.split(/[/\\]/);
  if (segments.some(part => part === '..' || /^resumes[. ]*$/i.test(part))) return res.sendStatus(404);
  next();
}, express.static(path.join(__dirname, 'uploads')));

// ✅ Auto-create upload folders
const uploadDirs = [
  'uploads/about',
  'uploads/resumes', // for job applications
];
uploadDirs.forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

// ✅ Centralized API Entry Point
app.use('/api', require('./api')); // <-- only change you need in future is in /api/index.js

// ✅ Health Check
app.get('/', (req, res) => {
  res.send('✅ LMS API is running');
});

// ✅ Global Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.stack);
  res.status(500).json({ message: 'Internal Server Error' });
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server running on port ${PORT}`);
});
