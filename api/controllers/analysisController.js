const db = require('../db/database');

exports.getHistory = (req, res) => {
  try {
    const history = db.prepare("SELECT * FROM analysis_history ORDER BY timestamp DESC LIMIT 50").all();
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: true, message: "Failed to fetch history" });
  }
};

exports.compareMedia = (req, res) => {
  const { mediaType, format, fileSize, quality } = req.body;

  // Static analysis logic as requested
  const analysis = {
    compressionType: quality < 90 ? "Lossy" : "Lossless",
    algorithm: format === "JPG" ? "DCT" : "DEFLATE",
    tradeoff: "High compression, minor quality loss",
    recommendation: "Use for web delivery where bandwidth matters",
    qualityIndex: quality || 75,
    explanation: `${format} uses advanced mathematical transforms to reduce data size while maintaining perceptual quality.`
  };

  res.json(analysis);
};
