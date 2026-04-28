const compressionService = require('../services/compressionService');
const fs = require('fs-extra');

exports.compressImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: true, message: "No file uploaded" });
    }

    const result = await compressionService.compressImage(req.file.path, req.file.originalname);
    
    // Auto-clean upload folder (asynchronous)
    setTimeout(() => {
      fs.remove(req.file.path).catch(err => console.error("Cleanup error:", err));
    }, 30 * 60 * 1000); // 30 minutes

    res.json(result);
  } catch (error) {
    console.error("Image compression error:", error);
    res.status(500).json({ error: true, message: "Failed to compress image" });
  }
};

exports.getFormats = (req, res) => {
  res.json({
    supported: [
      { format: "JPG", compression: "Lossy (DCT)", usage: "Web photos, fast loading" },
      { format: "PNG", compression: "Lossless (DEFLATE)", usage: "Graphics, transparency" },
      { format: "WebP", compression: "Hybrid", usage: "Modern web standard" }
    ]
  });
};
