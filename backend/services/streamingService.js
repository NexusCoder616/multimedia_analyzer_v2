const fs = require('fs');
const path = require('path');

class StreamingService {
  /**
   * Handle HTTP Range Requests for media streaming
   */
  streamFile(req, res, filePath) {
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: true, message: "File not found" });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, "").split("-");
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (start >= fileSize) {
        res.status(416).send('Requested range not satisfiable\n' + start + ' >= ' + fileSize);
        return;
      }

      const chunksize = (end - start) + 1;
      const file = fs.createReadStream(filePath, { start, end });
      const head = {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunksize,
        'Content-Type': this.getMimetype(filePath),
      };

      res.writeHead(206, head);
      file.pipe(res);
    } else {
      const head = {
        'Content-Length': fileSize,
        'Content-Type': this.getMimetype(filePath),
      };
      res.writeHead(200, head);
      fs.createReadStream(filePath).pipe(res);
    }
  }

  /**
   * Adaptive Bitrate Logic - Recommend quality based on network param
   */
  getABRRecommendation(network) {
    switch (network) {
      case 'slow':
        return { resolution: '360p', bitrate: '0.5 Mbps' };
      case 'moderate':
        return { resolution: '720p', bitrate: '2.5 Mbps' };
      case 'fast':
      default:
        return { resolution: '1080p', bitrate: '8 Mbps' };
    }
  }

  getMimetype(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    switch (ext) {
      case '.mp4': return 'video/mp4';
      case '.mp3': return 'audio/mpeg';
      case '.wav': return 'audio/wav';
      case '.jpg':
      case '.jpeg': return 'image/jpeg';
      case '.png': return 'image/png';
      default: return 'application/octet-stream';
    }
  }
}

module.exports = new StreamingService();
