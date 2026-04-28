# Multimedia Compression & Streaming Analyzer Backend

A robust Node.js backend for analyzing and processing multimedia files (images, audio, video). Powering deep analytics into compression formats, bitrates, and streaming behavior.

## 🚀 Features

- **Image Compression**: Transcode JPG/PNG with quality metrics and size analysis.
- **Audio Processing**: MP3/WAV transcoding with waveform data generation.
- **Video Streaming**: 360p, 720p, and 1080p parallel transcoding with ABR (Adaptive Bitrate) simulation.
- **Streaming Support**: Full HTTP Range Request support for seekable audio and video.
- **Analysis History**: SQLite-backed history of all processing operations.
- **Automated Cleanup**: Temporary upload files are automatically purged.

## 🛠️ Tech Stack

- **Runtime**: Node.js (Express)
- **Image Engine**: `sharp`
- **Video/Audio Engine**: `ffmpeg` (via `fluent-ffmpeg`)
- **Database**: SQLite (`better-sqlite3`)
- **Security**: `helmet`, rate-limiting, and path sanitization.

## 📋 Prerequisites

- **Node.js**: v16+
- **FFmpeg**: Must be installed and available in your system PATH.
  - **Windows**: `choco install ffmpeg` or download from [ffmpeg.org](https://ffmpeg.org/download.html).
  - **macOS**: `brew install ffmpeg`
  - **Linux**: `sudo apt install ffmpeg`

## ⚙️ Installation

1. Clone the repository.
2. Navigate to the `backend/` directory.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
5. Start the server:
   ```bash
   npm start
   ```

## 🔌 API Reference

### Images
- `POST /api/image/compress` - Upload and compress image.
- `GET /api/image/formats` - Get supported formats.

### Audio
- `POST /api/audio/compress` - Transcode audio and get waveform.
- `GET /api/audio/stream/:filename` - Stream audio with range support.

### Video
- `POST /api/video/upload` - Start async transcoding job for 3 resolutions.
- `GET /api/video/stream/:quality/:filename` - Stream video with quality selection.
- `GET /api/video/abr-recommend` - Get quality recommendation based on network speed.

### Jobs & Analysis
- `GET /api/job/:id` - Poll status of async transcoding jobs.
- `GET /api/analysis/history` - View past operations.

## 📄 License

MIT
