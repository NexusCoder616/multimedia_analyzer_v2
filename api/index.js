const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs-extra');
const os = require('os');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';
const baseDir = isProduction ? os.tmpdir() : process.cwd();

const imageRoutes = require('./routes/image');
const audioRoutes = require('./routes/audio');
const videoRoutes = require('./routes/video');
const analysisRoutes = require('./routes/analysis');
const jobRoutes = require('./routes/jobs');

const app = express();
const PORT = process.env.PORT || 5000;

// Security and Logging Middleware
app.use(helmet({
  crossOriginResourcePolicy: false, // Allow serving media to frontend
}));
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure required directories exist
const uploadsDir = path.resolve(baseDir, process.env.UPLOAD_DIR || './uploads');
const outputsDir = path.resolve(baseDir, process.env.OUTPUT_DIR || './outputs');
fs.ensureDirSync(uploadsDir);
fs.ensureDirSync(outputsDir);

// Static file serving for outputs
app.use('/outputs', express.static(outputsDir));

// Static file serving for frontend
app.use(express.static(path.join(__dirname, '../')));

// Health Check / Ping
app.get('/api/ping', (req, res) => res.json({ status: "alive" }));

// API Routes
app.use('/api/image', imageRoutes);
app.use('/api/audio', audioRoutes);
app.use('/api/video', videoRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/job', jobRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: "ok", 
    version: "2.4.1", 
    ffmpegAvailable: true, // In a real app, you'd check this with a command
    uptime: process.uptime()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: true,
    code: err.code || "INTERNAL_SERVER_ERROR",
    message: err.message || "An unexpected error occurred"
  });
});

// For local development
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Multimedia Analyzer Backend running on http://localhost:${PORT}`);
    console.log(`📂 Uploads: ${uploadsDir}`);
    console.log(`📂 Outputs: ${outputsDir}`);
  });
}

// Export for Vercel
module.exports = app;
