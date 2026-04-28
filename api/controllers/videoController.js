const compressionService = require('../services/compressionService');
const streamingService = require('../services/streamingService');
const db = require('../db/database');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs-extra');

exports.uploadVideo = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: true, message: "No file uploaded" });
    }

    const jobId = uuidv4();
    
    // Create job in DB
    db.prepare("INSERT INTO jobs (id, status, type) VALUES (?, ?, ?)")
      .run(jobId, 'pending', 'video');

    // Trigger async processing
    compressionService.processVideoAsync(jobId, req.file.path, req.file.originalname)
      .then(() => {
        // Auto-clean upload folder after some time
        setTimeout(() => {
          fs.remove(req.file.path).catch(err => console.error("Cleanup error:", err));
        }, 30 * 60 * 1000);
      });

    res.json({ 
      message: "Video upload successful. Processing started.", 
      jobId: jobId 
    });
  } catch (error) {
    console.error("Video upload error:", error);
    res.status(500).json({ error: true, message: "Failed to upload video" });
  }
};

exports.streamVideo = (req, res) => {
  const { quality, filename } = req.params;
  const network = req.query.network; // slow | moderate | fast

  const outputsDir = path.resolve(process.cwd(), process.env.OUTPUT_DIR);
  
  // ABR Switching Logic: If network param is provided, we might redirect or serve different quality
  // For this simulation, we'll just log and serve the requested one, 
  // or simulate a redirect if the network doesn't match the requested quality.
  
  if (network) {
    const recommendation = streamingService.getABRRecommendation(network);
    if (recommendation.resolution !== quality) {
      console.log(`ABR: Recommending ${recommendation.resolution} for ${network} network instead of ${quality}`);
      // In a real HLS/DASH setup, the manifest handles this. 
      // Here we could redirect to the recommended quality if it was available in the URL.
    }
  }

  const filePath = path.join(outputsDir, filename);
  streamingService.streamFile(req, res, filePath);
};

exports.getRecommendation = (req, res) => {
  const network = req.query.network || 'fast';
  const recommendation = streamingService.getABRRecommendation(network);
  res.json(recommendation);
};
