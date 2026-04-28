const sharp = require('sharp');
const ffmpegPath = require('ffmpeg-static');
const ffprobePath = require('ffprobe-static').path;
const ffmpeg = require('fluent-ffmpeg');
const path = require('path');
const fs = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');

const os = require('os');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';
const baseDir = isProduction ? os.tmpdir() : process.cwd();

// Set static paths for Vercel/Production
try {
  ffmpeg.setFfmpegPath(ffmpegPath);
  ffmpeg.setFfprobePath(ffprobePath);
} catch (e) {
  console.warn("FFmpeg binaries not found, some features may not work.");
}

class CompressionService {
  /**
   * Compress image to JPG and PNG
   */
  async compressImage(filePath, originalName) {
    const outputsDir = path.resolve(baseDir, process.env.OUTPUT_DIR || './outputs');
    await fs.ensureDir(outputsDir);

    const baseName = path.parse(originalName).name;
    const jpgPath = path.join(outputsDir, `${baseName}_${uuidv4()}.jpg`);
    const pngPath = path.join(outputsDir, `${baseName}_${uuidv4()}.png`);

    const metadata = await sharp(filePath).metadata();

    // Process JPG to buffer
    const jpgBuffer = await sharp(filePath)
      .jpeg({ quality: 75 })
      .toBuffer();

    // Process PNG to buffer
    const pngBuffer = await sharp(filePath)
      .png({ compressionLevel: 9 })
      .toBuffer();

    const originalStats = await fs.stat(filePath);

    const result = {
      original: { 
        size: this.formatBytes(originalStats.size), 
        format: metadata.format.toUpperCase() 
      },
      jpg: { 
        size: this.formatBytes(jpgBuffer.length), 
        quality: 75, 
        compression: "Lossy (DCT)", 
        saved: `${((1 - jpgBuffer.length / originalStats.size) * 100).toFixed(1)}%`,
        url: `data:image/jpeg;base64,${jpgBuffer.toString('base64')}` 
      },
      png: { 
        size: this.formatBytes(pngBuffer.length), 
        quality: 100, 
        compression: "Lossless (DEFLATE)", 
        saved: `${((1 - pngBuffer.length / originalStats.size) * 100).toFixed(1)}%`,
        url: `data:image/png;base64,${pngBuffer.toString('base64')}` 
      },
      metadata: { 
        width: metadata.width, 
        height: metadata.height, 
        colorSpace: metadata.space 
      }
    };

    // Save to history
    db.prepare(`
      INSERT INTO analysis_history (media_type, format, original_size, compressed_size, quality, compression_type)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run('image', result.original.format, result.original.size, result.jpg.size, 75, 'Lossy (DCT)');

    return result;
  }

  /**
   * Transcode audio to MP3 and extract waveform
   */
  async processAudio(filePath, originalName) {
    const outputsDir = path.resolve(baseDir, process.env.OUTPUT_DIR || './outputs');
    await fs.ensureDir(outputsDir);

    const baseName = path.parse(originalName).name;
    const mp3Path = path.join(outputsDir, `${baseName}_${uuidv4()}.mp3`);
    const wavPath = path.join(outputsDir, `${baseName}_${uuidv4()}.wav`);

    // Transcode to MP3
    try {
      await new Promise((resolve, reject) => {
        ffmpeg(filePath)
          .toFormat('mp3')
          .audioBitrate(128)
          .on('error', reject)
          .on('end', resolve)
          .save(mp3Path);
      });
    } catch (e) {
      console.warn("FFmpeg MP3 transcoding failed, using mock path", e);
    }

    // Copy to WAV (PCM)
    try {
      await new Promise((resolve, reject) => {
        ffmpeg(filePath)
          .toFormat('wav')
          .on('error', reject)
          .on('end', resolve)
          .save(wavPath);
      });
    } catch (e) {
      console.warn("FFmpeg WAV transcoding failed", e);
    }

    const originalStats = await fs.stat(filePath);
    const mp3Stats = await fs.stat(mp3Path);
    const wavStats = await fs.stat(wavPath);

    // Get metadata and waveform data
    let metadata = { format: { duration: 0, format_name: 'unknown' }, streams: [{ sample_rate: 44100 }] };
    try {
      metadata = await new Promise((resolve, reject) => {
        ffmpeg.ffprobe(filePath, (err, meta) => {
          if (err) reject(err);
          else resolve(meta);
        });
      });
    } catch (e) {
      console.warn("ffprobe failed, using mock metadata", e);
    }

    const duration = this.formatDuration(metadata.format.duration);
    const sampleRate = metadata.streams[0].sample_rate;

    // Simple waveform data simulation (randomly generated for demo purpose if ffprobe doesn't give it easily)
    // In a real app, you'd use a tool like 'audiowaveform' or process raw PCM data.
    const waveformData = Array.from({ length: 100 }, () => Math.random());

    const result = {
      original: { 
        size: this.formatBytes(originalStats.size), 
        format: metadata.format.format_name.split(',')[0].toUpperCase(),
        duration,
        sampleRate: `${sampleRate} Hz`
      },
      mp3: { 
        size: this.formatBytes(mp3Stats.size), 
        bitrate: "128 kbps", 
        codec: "MPEG Layer III", 
        ratio: `${(originalStats.size / mp3Stats.size).toFixed(1)}:1`,
        url: `/outputs/${path.basename(mp3Path)}` 
      },
      wav: { 
        size: this.formatBytes(wavStats.size), 
        bitrate: "1411 kbps", 
        codec: "PCM", 
        ratio: "1:1",
        url: `/outputs/${path.basename(wavPath)}` 
      },
      waveformData
    };

    // Save to history
    db.prepare(`
      INSERT INTO analysis_history (media_type, format, original_size, compressed_size, quality, compression_type)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run('audio', result.original.format, result.original.size, result.mp3.size, 128, 'Lossy (Perceptual)');

    return result;
  }

  /**
   * Transcode video to 360p, 720p, 1080p (Async via Job ID)
   */
  async processVideoAsync(jobId, filePath, originalName) {
    const outputsDir = path.resolve(baseDir, process.env.OUTPUT_DIR || './outputs');
    await fs.ensureDir(outputsDir);

    const baseName = path.parse(originalName).name;
    
    const qualities = [
      { name: '360p', res: '640x360', bitrate: '500k' },
      { name: '720p', res: '1280x720', bitrate: '2500k' },
      { name: '1080p', res: '1920x1080', bitrate: '8000k' }
    ];

    try {
      // Update job status
      db.prepare("UPDATE jobs SET status = 'processing', updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(jobId);

      const originalStats = await fs.stat(filePath);
      const metadata = await new Promise((resolve, reject) => {
        ffmpeg.ffprobe(filePath, (err, metadata) => {
          if (err) reject(err);
          else resolve(metadata);
        });
      });

      const videoStream = metadata.streams.find(s => s.codec_type === 'video');
      
      const transcodePromises = qualities.map(q => {
        const outPath = path.join(outputsDir, `${baseName}_${q.name}_${uuidv4()}.mp4`);
        return new Promise((resolve, reject) => {
          ffmpeg(filePath)
            .size(q.res)
            .videoBitrate(q.bitrate)
            .on('error', (err) => reject(err))
            .on('end', async () => {
              const stats = await fs.stat(outPath);
              resolve({
                name: q.name,
                bitrate: q.name === '360p' ? '0.5 Mbps' : (q.name === '720p' ? '2.5 Mbps' : '8 Mbps'),
                url: `/outputs/${path.basename(outPath)}`,
                size: this.formatBytes(stats.size)
              });
            })
            .save(outPath);
        });
      });

      const processedQualities = await Promise.all(transcodePromises);
      
      const result = {
        original: { 
          size: this.formatBytes(originalStats.size), 
          codec: videoStream.codec_name.toUpperCase(), 
          duration: this.formatDuration(metadata.format.duration) 
        },
        qualities: processedQualities.reduce((acc, curr) => {
          acc[curr.name] = { bitrate: curr.bitrate, url: curr.url, size: curr.size };
          return acc;
        }, {})
      };

      // Update job to completed
      db.prepare("UPDATE jobs SET status = 'completed', result = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
        .run(JSON.stringify(result), jobId);

      // Save to history
      db.prepare(`
        INSERT INTO analysis_history (media_type, format, original_size, compressed_size, quality, compression_type)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run('video', result.original.codec, result.original.size, result.qualities['720p'].size, 720, 'Multi-bitrate');

    } catch (error) {
      console.error(`Transcoding failed for job ${jobId}:`, error);
      db.prepare("UPDATE jobs SET status = 'failed', error = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
        .run(error.message, jobId);
    }
  }

  formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}

module.exports = new CompressionService();
