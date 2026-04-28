const compressionService = require('../services/compressionService');
const streamingService = require('../services/streamingService');
const path = require('path');
const fs = require('fs-extra');

exports.compressAudio = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: true, message: "No file uploaded" });
    }

    const result = await compressionService.processAudio(req.file.path, req.file.originalname);
    
    // Auto-clean upload folder
    setTimeout(() => {
      fs.remove(req.file.path).catch(err => console.error("Cleanup error:", err));
    }, 30 * 60 * 1000);

    res.json(result);
  } catch (error) {
    console.error("Audio processing error:", error);
    res.status(500).json({ error: true, message: "Failed to process audio" });
  }
};

exports.streamAudio = (req, res) => {
  const filename = req.params.filename;
  const outputsDir = path.resolve(process.cwd(), process.env.OUTPUT_DIR);
  const filePath = path.join(outputsDir, filename);
  
  streamingService.streamFile(req, res, filePath);
};
