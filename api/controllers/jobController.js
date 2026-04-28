const db = require('../db/database');

exports.getJobStatus = (req, res) => {
  const { id } = req.params;
  
  try {
    const job = db.prepare("SELECT * FROM jobs WHERE id = ?").get(id);
    
    if (!job) {
      return res.status(404).json({ error: true, message: "Job not found" });
    }

    // Parse JSON result if it exists and is a string
    if (job.result && typeof job.result === 'string') {
      job.result = JSON.parse(job.result);
    }

    res.json(job);
  } catch (error) {
    res.status(500).json({ error: true, message: "Failed to fetch job status" });
  }
};
