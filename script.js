/* ═══════════════════════════════════════════════════════
   MULTIMEDIA COMPRESSION & STREAMING ANALYZER
   script.js — Frontend interactivity
   ═══════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────────
   DATA DEFINITIONS
───────────────────────────────────────────── */
const IMAGE_DATA = {
  jpg: {
    src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=70',
    format: 'JPG',
    originalSize: '2.4 MB',
    compressedSize: '340 KB',
    compression: 'Lossy (DCT)',
    quality: 78,
    saved: '85.8%',
    analysisTag: 'IMAGE · LOSSY',
    analysisTagColor: '#6366f1',
    heading: 'JPEG (DCT Lossy Compression)',
    text: 'JPEG uses Discrete Cosine Transform (DCT) to discard high-frequency visual data imperceptible to the human eye. The encoder divides the image into 8×8 pixel blocks, applies DCT, quantizes coefficients, and stores only the most visually significant data.',
    metrics: ['DCT blocks: 8×8', 'Chroma subsampling: 4:2:0', 'Huffman coded', 'Q-factor: 75'],
    tableRow: {
      type: 'Image', color: '#6366f1', format: 'JPEG',
      original: '2.4 MB', compressed: '340 KB',
      quality: '★★★★☆', compression: 'Lossy'
    }
  },
  png: {
    src: 'https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=600&q=80',
    format: 'PNG',
    originalSize: '2.4 MB',
    compressedSize: '1.1 MB',
    compression: 'Lossless (DEFLATE)',
    quality: 100,
    saved: '54.2%',
    analysisTag: 'IMAGE · LOSSLESS',
    analysisTagColor: '#10b981',
    heading: 'PNG (DEFLATE Lossless Compression)',
    text: 'PNG applies the DEFLATE algorithm — a combination of LZ77 and Huffman coding — to compress image data without any loss. Every pixel is preserved perfectly. PNG applies pre-filtering on each row (Sub, Up, Average, Paeth) to improve compression ratio before encoding.',
    metrics: ['DEFLATE codec', 'Filter: Paeth', 'Alpha channel: Yes', 'Lossless: 100%'],
    tableRow: {
      type: 'Image', color: '#6366f1', format: 'PNG',
      original: '2.4 MB', compressed: '1.1 MB',
      quality: '★★★★★', compression: 'Lossless'
    }
  }
};

const AUDIO_DATA = {
  mp3: {
    format: 'MP3',
    bitrate: '128 kbps',
    codec: 'MPEG Layer III',
    channels: 'Stereo',
    ratio: '11:1',
    efficiency: 55,
    duration: '3:45',
    waveColor: '#10b981',
    analysisTag: 'AUDIO · LOSSY',
    analysisTagColor: '#10b981',
    heading: 'MP3 — Psychoacoustic Lossy Compression',
    text: 'MP3 uses psychoacoustic modeling to discard audio frequencies that human hearing cannot perceive clearly — particularly sounds masked by louder nearby frequencies. The MDCT (Modified Discrete Cosine Transform) splits audio into sub-bands; less important ones get fewer bits.',
    metrics: ['MDCT sub-bands: 576', 'Bit reservoir: active', 'Joint stereo: yes', 'Compression: 11:1'],
    tableRow: {
      type: 'Audio', color: '#10b981', format: 'MP3',
      original: '35 MB', compressed: '3.2 MB',
      quality: '★★★★☆', compression: 'Lossy'
    }
  },
  wav: {
    format: 'WAV (PCM)',
    bitrate: '1,411 kbps',
    codec: 'PCM (Uncompressed)',
    channels: 'Stereo',
    ratio: '1:1',
    efficiency: 100,
    duration: '3:45',
    waveColor: '#6ee7b7',
    analysisTag: 'AUDIO · LOSSLESS',
    analysisTagColor: '#22d3ee',
    heading: 'WAV PCM — Uncompressed Audio',
    text: 'WAV PCM stores raw, uncompressed pulse-code modulated audio. Each sample is a direct amplitude measurement — no encoding loss whatsoever. A CD-quality stereo WAV uses 44,100 samples/second × 16 bits × 2 channels = 1,411.2 kbps. Maximum fidelity, maximum file size.',
    metrics: ['Sample rate: 44.1 kHz', 'Bit depth: 16-bit', 'Channels: 2', 'No compression'],
    tableRow: {
      type: 'Audio', color: '#10b981', format: 'WAV/PCM',
      original: '35 MB', compressed: '35 MB',
      quality: '★★★★★', compression: 'None'
    }
  }
};

const VIDEO_DATA = {
  '360p': {
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    bitrate: '0.5 Mbps',
    codec: 'H.264 AVC',
    buffer: '15s',
    color: '#f59e0b',
    fps: '30 fps',
    analysisTag: 'VIDEO · 360p',
    heading: '360p — Low-bandwidth Stream',
    text: 'At 360p, H.264 AVC encodes frames at roughly 640×360px. Inter-frame compression (P-frames and B-frames) references previous/future frames to store only differences. Ideal for slow networks — low bitrate minimizes buffering at the cost of visible blocking artifacts.',
    metrics: ['Resolution: 640×360', 'GOP length: 30', 'B-frames: 2', 'Bitrate: 500 kbps'],
  },
  '720p': {
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    bitrate: '2.5 Mbps',
    codec: 'H.264 AVC',
    buffer: '8s',
    color: '#fb923c',
    fps: '60 fps',
    analysisTag: 'VIDEO · 720p',
    heading: '720p HD — Balanced Quality Stream',
    text: 'HD 720p delivers a sharp, comfortable viewing experience at 1280×720px. H.264\'s adaptive quantization allocates more bits to complex motion areas. This quality level suits most broadband connections — a sweet spot between visual fidelity and bandwidth demand.',
    metrics: ['Resolution: 1280×720', 'GOP length: 60', 'B-frames: 3', 'Bitrate: 2.5 Mbps'],
  },
  '1080p': {
    src: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    bitrate: '8 Mbps',
    codec: 'H.264 AVC',
    buffer: '4s',
    color: '#ef4444',
    fps: '60 fps',
    analysisTag: 'VIDEO · 1080p',
    heading: '1080p Full HD — Maximum Quality',
    text: '1080p Full HD at 1920×1080px provides cinematic detail. H.264 High Profile enables CABAC entropy coding for maximum efficiency. The encoder maintains quality through rate control, but requires a fast network — insufficient bandwidth causes the ABR player to downgrade automatically.',
    metrics: ['Resolution: 1920×1080', 'GOP length: 60', 'CABAC entropy', 'Bitrate: 8 Mbps'],
  }
};

const NETWORK_DATA = {
  slow:     { label: 'Slow (< 1 Mbps)', recommended: '360p',  icon: '▂▁▁' },
  moderate: { label: 'Moderate (3 Mbps)', recommended: '720p', icon: '▂▄▃' },
  fast:     { label: 'Fast (> 10 Mbps)', recommended: '1080p', icon: '▂▄█' }
};

const TOOLTIP_DATA = {
  bitrate:  { title: 'Bitrate', body: 'The amount of data encoded per second of audio or video. Measured in kbps (kilobits/sec) or Mbps. Higher bitrate → higher quality but larger file size and more bandwidth required for streaming.' },
  lossy:    { title: 'Lossy Compression', body: 'Permanently discards data that human perception cannot notice — masked frequencies in audio, high-frequency DCT coefficients in images. Files are much smaller but the original data cannot be perfectly reconstructed.' },
  lossless: { title: 'Lossless Compression', body: 'Reduces file size using mathematical encoding (DEFLATE, FLAC, ZIP) while keeping every bit of original data intact. The decoded output is bit-for-bit identical to the source. Files are larger than lossy equivalents.' },
  abr:      { title: 'Adaptive Bitrate (ABR)', body: 'A streaming technique where the player continuously monitors network speed and buffer levels, automatically switching between multiple pre-encoded quality levels (360p/720p/1080p) to prevent buffering and maintain smooth playback.' }
};

/* ─────────────────────────────────────────────
   STATE
───────────────────────────────────────────── */
const state = {
  currentImage:    null,
  currentAudio:    null,
  audioPlaying:    false,
  audioProgress:   0,
  audioInterval:   null,
  currentVideo:    null,
  currentNetwork:  null,
  videoProgress:   0,
  videoInterval:   null,
  tableRows:       {},
  statCompressed:  0,
  apiBase:         '/api'
};

async function syncHistory() {
  try {
    const response = await fetch(`${state.apiBase}/analysis/history`);
    const history = await response.json();
    
    if (Array.isArray(history)) {
      // Populate table with history
      history.forEach((item, index) => {
        addTableRow(`hist-${item.id}`, {
          type: item.media_type.charAt(0).toUpperCase() + item.media_type.slice(1),
          color: item.media_type === 'image' ? '#6366f1' : (item.media_type === 'audio' ? '#10b981' : '#f59e0b'),
          format: item.format,
          original: item.original_size,
          compressed: item.compressed_size,
          quality: item.quality > 90 ? '★★★★★' : '★★★★☆',
          compression: item.compression_type
        });
      });
      
      // Update total compressed stat (rough estimate)
      let totalKB = 0;
      history.forEach(item => {
        const val = parseFloat(item.compressed_size);
        const unit = item.compressed_size.split(' ')[1];
        if (unit === 'MB') totalKB += val * 1024;
        else if (unit === 'KB') totalKB += val;
      });
      state.statCompressed = totalKB;
      updateStatDisplay();
    }
  } catch (err) {
    console.error("Failed to sync history:", err);
  }
}

function updateStatDisplay() {
  const display = state.statCompressed >= 1024
    ? (state.statCompressed / 1024).toFixed(1) + ' MB'
    : Math.round(state.statCompressed) + ' KB';
  document.getElementById('stat-compressed').textContent = display;
}

/* ─────────────────────────────────────────────
   STARFIELD BACKGROUND
───────────────────────────────────────────── */
(function initStarfield() {
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let stars = [];
  let nebulae = [];
  let W, H, raf;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
    buildStars();
    buildNebulae();
  }

  function buildStars() {
    stars = Array.from({ length: 220 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.2 + 0.2,
      alpha: Math.random() * 0.7 + 0.1,
      twinkle: Math.random() * Math.PI * 2,
      speed: Math.random() * 0.02 + 0.005,
    }));
  }

  function buildNebulae() {
    nebulae = [
      { x: W * 0.8, y: H * 0.2, r: 280, color: '99,102,241' },
      { x: W * 0.1, y: H * 0.7, r: 200, color: '16,185,129' },
      { x: W * 0.5, y: H * 0.9, r: 240, color: '245,158,11' },
    ];
  }

  function draw(t) {
    ctx.clearRect(0, 0, W, H);

    // Nebulae
    nebulae.forEach(n => {
      const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
      grad.addColorStop(0, `rgba(${n.color}, 0.04)`);
      grad.addColorStop(1, `rgba(${n.color}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Stars
    stars.forEach(s => {
      s.twinkle += s.speed;
      const a = s.alpha * (0.5 + 0.5 * Math.sin(s.twinkle));
      ctx.globalAlpha = a;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', resize);
  resize();
  draw(0);
})();

/* ─────────────────────────────────────────────
   CLOCK
───────────────────────────────────────────── */
function updateClock() {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  document.getElementById('clock').textContent =
    `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}
setInterval(updateClock, 1000);
updateClock();

/* ─────────────────────────────────────────────
   WAVEFORM CANVAS
───────────────────────────────────────────── */
let waveformInterval = null;
let wavePhase = 0;

function drawWaveform(color = '#10b981', active = false) {
  const canvas = document.getElementById('waveform-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width = canvas.offsetWidth || 400;
  const H = canvas.height = 80;
  const bars = 60;
  const barW = W / bars - 1;

  ctx.clearRect(0, 0, W, H);

  for (let i = 0; i < bars; i++) {
    const seed = Math.sin(i * 0.4 + wavePhase) * 0.5 + 0.5;
    const height = active
      ? (seed * 0.7 + 0.1) * H * (0.5 + 0.5 * Math.abs(Math.sin(i * 0.2)))
      : (0.15 + 0.1 * Math.abs(Math.sin(i * 0.5))) * H;
    const x = i * (barW + 1);
    const y = (H - height) / 2;

    const alpha = active ? 0.7 + 0.3 * seed : 0.2;
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, height, 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function startWaveform(color) {
  if (waveformInterval) clearInterval(waveformInterval);
  waveformInterval = setInterval(() => {
    wavePhase += 0.1;
    drawWaveform(color, state.audioPlaying);
    // Move playhead
    if (state.audioPlaying) {
      const playhead = document.getElementById('playhead');
      playhead.style.left = state.audioProgress + '%';
    }
  }, 60);
}

// Draw initial idle waveform
setTimeout(() => drawWaveform('#10b981', false), 100);

/* ─────────────────────────────────────────────
   IMAGE MODULE
───────────────────────────────────────────── */
function loadImage(type) {
  const data = IMAGE_DATA[type];
  if (!data) return;

  state.currentImage = type;

  // UI updates
  const display = document.getElementById('img-display');
  const placeholder = document.querySelector('.img-placeholder');
  const badge = document.getElementById('img-status-badge');

  badge.textContent = 'LOADING';
  badge.className = 'card-status';

  display.style.opacity = '0';
  display.src = data.src;
  display.onload = () => {
    placeholder.classList.add('hidden');
    display.classList.remove('hidden');
    display.style.transition = 'opacity 0.4s ease';
    display.style.opacity = '1';
    badge.textContent = 'ACTIVE';
    badge.classList.add('active');
  };

  document.getElementById('img-format-label').textContent = data.format;
  document.getElementById('img-size').textContent = data.compressedSize;
  document.getElementById('img-compression').textContent = data.compression.split(' ')[0];
  document.getElementById('img-quality').textContent = data.quality + '%';
  document.getElementById('img-saved').textContent = data.saved;

  // Quality bar
  animateBar('img-quality-bar', 'img-quality-pct', data.quality);

  // Stats bar
  document.getElementById('stat-codec').textContent = data.format;
  document.getElementById('stat-quality').textContent = data.quality + '%';

  // Analysis
  updateAnalysis({
    tag: data.analysisTag,
    tagColor: data.analysisTagColor,
    heading: data.heading,
    text: data.text,
    metrics: data.metrics,
  });

  // Table
  addTableRow('img-' + type, data.tableRow);
  
  // Update Global Stats
  state.statCompressed += parseFloat(data.compressedSize) || 0;
  updateStatDisplay();
}

/* ─────────────────────────────────────────────
   AUDIO MODULE — real <audio> element wiring
───────────────────────────────────────────── */

// Cache audio element references
const _audioEls = {};
function getAudioEl(type) {
  if (!_audioEls[type]) {
    _audioEls[type] = document.getElementById('audio-el-' + type);
  }
  return _audioEls[type];
}

function loadAudio(type) {
  const data = AUDIO_DATA[type];
  if (!data) return;

  // Stop previous real audio
  stopAudio();
  state.currentAudio = type;
  state.audioProgress = 0;

  // Badge
  const badge = document.getElementById('audio-status-badge');
  badge.textContent = 'ACTIVE';
  badge.classList.add('active');

  document.getElementById('audio-format-label').textContent = data.format;
  document.getElementById('audio-bitrate').textContent = data.bitrate;
  document.getElementById('audio-codec').textContent = data.codec.split(' ')[0];
  document.getElementById('audio-channels').textContent = data.channels;
  document.getElementById('audio-ratio').textContent = data.ratio;
  document.getElementById('audio-duration').textContent = data.duration;
  document.getElementById('audio-current').textContent = '0:00';
  document.getElementById('audio-toggle').textContent = '▶';

  // Quality bar
  animateBar('audio-quality-bar', 'audio-quality-pct', data.efficiency);

  // Stats bar
  document.getElementById('stat-codec').textContent = data.format;
  document.getElementById('stat-quality').textContent = data.efficiency + '%';

  // Start waveform
  startWaveform(data.waveColor);

  // Bind real audio events
  const el = getAudioEl(type);
  el.currentTime = 0;

  el.ontimeupdate = () => {
    const dur = el.duration || 1;
    const pct = (el.currentTime / dur) * 100;
    state.audioProgress = pct;
    document.getElementById('player-progress').style.width = pct + '%';
    document.getElementById('player-thumb').style.left = pct + '%';
    const m = Math.floor(el.currentTime / 60);
    const s = Math.floor(el.currentTime % 60);
    document.getElementById('audio-current').textContent = `${m}:${String(s).padStart(2, '0')}`;
  };

  el.onended = () => {
    state.audioPlaying = false;
    document.getElementById('audio-toggle').textContent = '▶';
  };

  el.ondurationchange = () => {
    const dur = el.duration;
    if (isFinite(dur)) {
      const m = Math.floor(dur / 60);
      const s = Math.floor(dur % 60);
      document.getElementById('audio-duration').textContent = `${m}:${String(s).padStart(2, '0')}`;
    }
  };

  // Analysis
  updateAnalysis({
    tag: data.analysisTag,
    tagColor: data.analysisTagColor,
    heading: data.heading,
    text: data.text,
    metrics: data.metrics,
  });

  // Table
  addTableRow('audio-' + type, data.tableRow);
  
  // Update Global Stats
  state.statCompressed += parseFloat(data.compressedSize) || 0;
  updateStatDisplay();

  // Auto-play
  playAudio();
}

function playAudio() {
  if (!state.currentAudio) return;
  const el = getAudioEl(state.currentAudio);
  el.play().then(() => {
    state.audioPlaying = true;
    document.getElementById('audio-toggle').textContent = '⏸';
  }).catch(() => {
    // Autoplay blocked — user must click manually; UI stays at ▶
    state.audioPlaying = false;
  });
}

function stopAudio() {
  if (state.currentAudio) {
    const el = getAudioEl(state.currentAudio);
    el.pause();
    el.currentTime = 0;
  }
  if (state.audioInterval) {
    clearInterval(state.audioInterval);
    state.audioInterval = null;
  }
  state.audioPlaying = false;
  const toggleBtn = document.getElementById('audio-toggle');
  if (toggleBtn) toggleBtn.textContent = '▶';
}

function toggleAudio() {
  if (!state.currentAudio) return;
  const el = getAudioEl(state.currentAudio);
  if (state.audioPlaying) {
    el.pause();
    state.audioPlaying = false;
    document.getElementById('audio-toggle').textContent = '▶';
  } else {
    el.play().then(() => {
      state.audioPlaying = true;
      document.getElementById('audio-toggle').textContent = '⏸';
    });
  }
}

function seekAudio(e) {
  if (!state.currentAudio) return;
  const el = getAudioEl(state.currentAudio);
  const track = document.getElementById('player-track');
  const rect = track.getBoundingClientRect();
  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  if (isFinite(el.duration)) {
    el.currentTime = pct * el.duration;
  }
}

/* ─────────────────────────────────────────────
   VIDEO MODULE
───────────────────────────────────────────── */
function selectVideoQuality(btn, resolution) {
  // Active state
  document.querySelectorAll('.quality-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  state.currentVideo = resolution;

  const data = VIDEO_DATA[resolution];
  if (!data) return;

  // Show loading
  showVideoLoading(resolution);
}

function selectNetwork(btn, speed) {
  document.querySelectorAll('.net-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  state.currentNetwork = speed;

  const net = NETWORK_DATA[speed];
  document.getElementById('stat-network').textContent = net.label;

  updateVideoStatusMsg(speed);
}

function showVideoLoading(resolution) {
  const data = VIDEO_DATA[resolution];
  const loading = document.getElementById('video-loading');
  const content = document.getElementById('video-content');
  const placeholder = document.getElementById('video-placeholder');
  const videoEl = document.getElementById('video-el');
  const badge = document.getElementById('video-status-badge');
  const statusDot = document.querySelector('.status-dot');

  placeholder.classList.add('hidden');
  content.classList.add('hidden');
  videoEl.classList.add('hidden');
  loading.classList.remove('hidden');
  document.getElementById('loading-text').textContent = `Switching to ${resolution}…`;
  badge.textContent = 'BUFFERING';
  badge.className = 'card-status';
  statusDot.classList.add('active');

  // Stop previous video
  videoEl.pause();
  if (state.videoInterval) clearInterval(state.videoInterval);
  state.videoProgress = 0;
  document.getElementById('video-progress-fill').style.width = '0%';

  setTimeout(() => {
    loading.classList.add('hidden');

    // Load and play real video
    videoEl.src = data.src;
    videoEl.load();
    videoEl.play().catch(() => {});
    videoEl.classList.remove('hidden');
    content.classList.remove('hidden');

    badge.textContent = 'STREAMING';
    badge.classList.add('active');

    document.getElementById('video-res-label').textContent = resolution;
    document.getElementById('video-fps-label').textContent = data.fps;
    document.getElementById('video-res').textContent = resolution;
    document.getElementById('video-bitrate').textContent = data.bitrate;
    document.getElementById('video-codec').textContent = data.codec;
    document.getElementById('video-buffer').textContent = data.buffer;

    // Stats
    document.getElementById('stat-codec').textContent = data.codec;
    document.getElementById('stat-quality').textContent = resolution;

    // Sync progress bar to real video time
    startVideoProgress();

    // Analysis
    updateAnalysis({
      tag: data.analysisTag,
      tagColor: data.color,
      heading: data.heading,
      text: data.text,
      metrics: data.metrics,
    });

    // Table
    addTableRow('video-' + resolution, {
      type: 'Video', color: data.color, format: `H.264 ${resolution}`,
      original: '1.8 GB', compressed: data.bitrate + ' stream',
      quality: resolution === '360p' ? '★★★☆☆' : resolution === '720p' ? '★★★★☆' : '★★★★★',
      compression: 'Lossy'
    });

    updateVideoStatusMsg(state.currentNetwork);
  }, 1800);
}

function startVideoProgress() {
  if (state.videoInterval) clearInterval(state.videoInterval);
  const fill = document.getElementById('video-progress-fill');
  const videoEl = document.getElementById('video-el');

  state.videoInterval = setInterval(() => {
    const dur = videoEl.duration;
    if (isFinite(dur) && dur > 0) {
      const pct = (videoEl.currentTime / dur) * 100;
      fill.style.width = pct + '%';
    } else {
      // Fallback animated sweep
      state.videoProgress = (state.videoProgress + 0.12) % 100;
      fill.style.width = state.videoProgress + '%';
    }
  }, 80);
}

function updateVideoStatusMsg(speed) {
  const msgEl = document.getElementById('video-msg-text');
  const statusDot = document.querySelector('.status-dot');

  if (!state.currentVideo || !speed) {
    msgEl.textContent = 'Select resolution and network speed to begin streaming simulation.';
    return;
  }

  const net = NETWORK_DATA[speed];
  const vid = VIDEO_DATA[state.currentVideo];

  if (net && vid) {
    const isDowngrade = (speed === 'slow' && state.currentVideo !== '360p') ||
                        (speed === 'moderate' && state.currentVideo === '1080p');

    if (isDowngrade) {
      msgEl.textContent = `⚠ Network insufficient for ${state.currentVideo}. Switching quality based on network… Recommended: ${net.recommended}`;
      statusDot.style.background = '#ef4444';
    } else {
      msgEl.textContent = `✓ ${state.currentVideo} streaming stable at ${net.label} network. Buffer: ${vid.buffer} ahead.`;
      statusDot.style.background = '#10b981';
    }
  }
}

/* ─────────────────────────────────────────────
   ANALYSIS PANEL
───────────────────────────────────────────── */
function updateAnalysis({ tag, tagColor, heading, text, metrics }) {
  const body = document.getElementById('analysis-body');
  const badge = document.getElementById('analysis-status-badge');
  badge.textContent = 'ACTIVE';
  badge.classList.add('active');

  body.innerHTML = `
    <div class="analysis-entry">
      <div class="analysis-tag" style="background: ${tagColor}1a; color: ${tagColor}; border: 0.5px solid ${tagColor}44;">
        ${tag}
      </div>
      <div class="analysis-heading">${heading}</div>
      <div class="analysis-text">${text}</div>
      <div class="analysis-metrics">
        ${metrics.map(m => `<span class="analysis-metric">${m}</span>`).join('')}
      </div>
    </div>
  `;
}

/* ─────────────────────────────────────────────
   COMPARISON TABLE
───────────────────────────────────────────── */
function addTableRow(key, data) {
  state.tableRows[key] = data;
  renderTable();
}

function renderTable() {
  const tbody = document.getElementById('table-body');
  const rows = Object.values(state.tableRows);

  if (rows.length === 0) {
    tbody.innerHTML = `
      <tr class="table-placeholder-row">
        <td colspan="8">
          <span class="table-placeholder-text">No data yet — interact with a module above to populate this table</span>
        </td>
      </tr>`;
    return;
  }

  // Fade out existing rows, then re-render
  const existingRows = tbody.querySelectorAll('tr:not(.table-placeholder-row)');
  if (existingRows.length > 0) {
    existingRows.forEach(r => { r.style.transition = 'opacity 0.2s'; r.style.opacity = '0'; });
    setTimeout(() => _renderTableRows(tbody, rows), 220);
  } else {
    _renderTableRows(tbody, rows);
  }
}

function _renderTableRows(tbody, rows) {
  tbody.innerHTML = rows.map(r => `
    <tr class="row-new">
      <td>
        <span class="cell-type">
          <span class="cell-dot" style="background: ${r.color};"></span>
          ${r.type}
        </span>
      </td>
      <td style="color: var(--text-primary); font-weight: 500;">${r.format}</td>
      <td>${r.original}</td>
      <td style="color: var(--cyan);">${r.compressed}</td>
      <td><span class="quality-stars">${r.quality}</span></td>
      <td>
        <span class="cell-badge ${r.compression === 'Lossless' ? 'badge-lossless' : r.compression === 'None' ? 'badge-lossless' : 'badge-lossy'}">
          ${r.compression}
        </span>
      </td>
      <td style="color: var(--text-secondary);">${getRatio(r.original, r.compressed)}</td>
      <td>
        <span class="cell-badge" style="color:var(--teal-text);border-color:var(--teal-border);background:var(--teal-dim);">Active</span>
      </td>
    </tr>
  `).join('');
}

function getRatio(orig, comp) {
  // Simplified ratio display
  const map = {
    '2.4 MB_340 KB': '7.2:1',
    '2.4 MB_1.1 MB': '2.2:1',
    '35 MB_3.2 MB': '10.9:1',
    '35 MB_35 MB': '1:1',
    '1.8 GB_0.5 Mbps stream': 'Adaptive',
    '1.8 GB_2.5 Mbps stream': 'Adaptive',
    '1.8 GB_8 Mbps stream': 'Adaptive',
  };
  return map[`${orig}_${comp}`] || '—';
}

/* ─────────────────────────────────────────────
   TOOLTIPS
───────────────────────────────────────────── */
function showTip(term) {
  const data = TOOLTIP_DATA[term];
  if (!data) return;

  document.getElementById('tooltip-title').textContent = data.title;
  document.getElementById('tooltip-body').textContent = data.body;
  document.getElementById('tooltip-popup').classList.remove('hidden');
}

function closeTip() {
  document.getElementById('tooltip-popup').classList.add('hidden');
}

/* ─────────────────────────────────────────────
   UTILITY: animate quality bar
───────────────────────────────────────────── */
function animateBar(barId, pctId, targetPct) {
  const bar = document.getElementById(barId);
  const pctEl = document.getElementById(pctId);
  let current = 0;
  const step = targetPct / 30;
  const interval = setInterval(() => {
    current = Math.min(current + step, targetPct);
    bar.style.width = current.toFixed(1) + '%';
    pctEl.textContent = Math.round(current) + '%';
    if (current >= targetPct) clearInterval(interval);
  }, 20);
}

/* ─────────────────────────────────────────────
   UTILITY: update stats bar compressed total
───────────────────────────────────────────── */
const SIZE_MAP = {
  '340 KB': 340, '1.1 MB': 1100, '3.2 MB': 3200, '35 MB': 35000
};

function updateStat(sizeStr) {
  const kb = SIZE_MAP[sizeStr] || 0;
  state.statCompressed += kb;
  const display = state.statCompressed >= 1000
    ? (state.statCompressed / 1000).toFixed(1) + ' MB'
    : state.statCompressed + ' KB';
  document.getElementById('stat-compressed').textContent = display;
}

/* ─────────────────────────────────────────────
   INIT
───────────────────────────────────────────── */

/* ─────────────────────────────────────────────
   FILE UPLOAD — AUDIO & VIDEO
───────────────────────────────────────────── */

// Format bytes to human-readable
function fmtBytes(bytes) {
  if (bytes < 1024)        return bytes + ' B';
  if (bytes < 1048576)     return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1073741824)  return (bytes / 1048576).toFixed(1) + ' MB';
  return (bytes / 1073741824).toFixed(2) + ' GB';
}

// Detect codec label from MIME type
function guessCodec(mimeType, fileName) {
  const m = mimeType.toLowerCase();
  const ext = fileName.split('.').pop().toLowerCase();
  if (m.includes('mp3')  || ext === 'mp3')  return { codec: 'MPEG Layer III', format: 'MP3',      type: 'lossy',    efficiency: 55 };
  if (m.includes('wav')  || ext === 'wav')  return { codec: 'PCM',           format: 'WAV/PCM',  type: 'lossless', efficiency: 100 };
  if (m.includes('ogg')  || ext === 'ogg')  return { codec: 'Vorbis',        format: 'OGG',      type: 'lossy',    efficiency: 60 };
  if (m.includes('aac')  || ext === 'aac')  return { codec: 'AAC-LC',        format: 'AAC',      type: 'lossy',    efficiency: 65 };
  if (m.includes('flac') || ext === 'flac') return { codec: 'FLAC',          format: 'FLAC',     type: 'lossless', efficiency: 85 };
  if (m.includes('webm') || ext === 'webm') return { codec: 'Opus/Vorbis',   format: 'WebM',     type: 'lossy',    efficiency: 62 };
  return { codec: 'Unknown', format: ext.toUpperCase(), type: 'lossy', efficiency: 50 };
}

function guessVideoCodec(mimeType, fileName) {
  const m = mimeType.toLowerCase();
  const ext = fileName.split('.').pop().toLowerCase();
  if (m.includes('mp4')  || ext === 'mp4')  return { codec: 'H.264 AVC',  format: 'MP4',  compression: 'Lossy' };
  if (m.includes('webm') || ext === 'webm') return { codec: 'VP9/AV1',    format: 'WebM', compression: 'Lossy' };
  if (m.includes('ogg')  || ext === 'ogv')  return { codec: 'Theora',     format: 'OGV',  compression: 'Lossy' };
  if (ext === 'mov')                         return { codec: 'H.264/HEVC', format: 'MOV',  compression: 'Lossy' };
  if (ext === 'avi')                         return { codec: 'DivX/Xvid',  format: 'AVI',  compression: 'Lossy' };
  return { codec: 'H.264 AVC', format: ext.toUpperCase(), compression: 'Lossy' };
}

// Drag & Drop handlers
function handleDragOver(e) {
  e.preventDefault();
  e.stopPropagation();
  const zone = e.currentTarget;
  zone.classList.add('drag-over');
}

function handleDragLeave(e, zoneId) {
  document.getElementById(zoneId).classList.remove('drag-over');
}

function handleDrop(e, type) {
  e.preventDefault();
  e.stopPropagation();
  const zoneId = type + '-upload-zone';
  document.getElementById(zoneId).classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (!file) return;
  processUploadedFile(file, type);
}

function handleFileSelect(e, type) {
  const file = e.target.files[0];
  if (!file) return;
  processUploadedFile(file, type);
}

// Main processor — called for both drag-drop and file-picker
function processUploadedFile(file, type) {
  if (type === 'image') {
    processImageFile(file);
  } else if (type === 'audio') {
    processAudioFile(file);
  } else if (type === 'video') {
    processVideoFile(file);
  }
}

/* ── IMAGE UPLOAD PROCESSOR ── */
async function processImageFile(file) {
  const zone = document.getElementById('image-upload-zone');
  const badge = document.getElementById('img-status-badge');
  
  zone.classList.add('has-file');
  badge.textContent = 'UPLOADING';
  badge.classList.add('active');

  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(`${state.apiBase}/image/compress`, {
      method: 'POST',
      body: formData
    });
    const data = await response.json();

    if (data.error) throw new Error(data.message);

    // Update IMAGE_DATA with real results
    IMAGE_DATA['jpg'] = {
      ...IMAGE_DATA['jpg'],
      src: data.jpg.url,
      compressedSize: data.jpg.size,
      saved: data.jpg.saved,
      tableRow: { ...IMAGE_DATA['jpg'].tableRow, original: data.original.size, compressed: data.jpg.size }
    };
    IMAGE_DATA['png'] = {
      ...IMAGE_DATA['png'],
      src: data.png.url,
      compressedSize: data.png.size,
      saved: data.png.saved,
      tableRow: { ...IMAGE_DATA['png'].tableRow, original: data.original.size, compressed: data.png.size }
    };

    // Enable buttons
    document.getElementById('btn-show-jpg').disabled = false;
    document.getElementById('btn-show-png').disabled = false;
    
    // Hide upload zone and show preview
    zone.classList.add('hidden');
    document.getElementById('img-preview').classList.remove('hidden');

    // Load JPG by default
    loadImage('jpg');

  } catch (err) {
    console.error("Image upload failed:", err);
    badge.textContent = 'FAILED';
    badge.classList.remove('active');
    alert("Image processing failed. Make sure the backend is running.");
  }
}

/* ── AUDIO UPLOAD PROCESSOR ── */
async function processAudioFile(file) {
  const zone = document.getElementById('audio-upload-zone');
  const badge = document.getElementById('audio-status-badge');
  
  zone.classList.add('has-file');
  document.getElementById('audio-file-info').classList.remove('hidden');
  document.getElementById('audio-filename').textContent = file.name;
  document.getElementById('audio-filesize').textContent = fmtBytes(file.size);
  
  badge.textContent = 'UPLOADING';
  badge.classList.add('active');

  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(`${state.apiBase}/audio/compress`, {
      method: 'POST',
      body: formData
    });
    const data = await response.json();

    if (data.error) throw new Error(data.message);

    // Inject into AUDIO_DATA
    AUDIO_DATA['custom'] = {
      format: data.original.format,
      bitrate: data.mp3.bitrate,
      codec: data.mp3.codec,
      channels: 'Stereo',
      ratio: data.mp3.ratio,
      efficiency: 85,
      duration: data.original.duration,
      waveColor: '#10b981',
      analysisTag: 'AUDIO · PROCESSED',
      analysisTagColor: '#10b981',
      heading: `${data.original.format} — Analyzed Sample`,
      text: `Deep analysis of your uploaded file. Original: ${data.original.size} (${data.original.sampleRate}). Compressed to MP3 ${data.mp3.bitrate}.`,
      metrics: [`Original: ${data.original.size}`, `MP3: ${data.mp3.size}`, `Duration: ${data.original.duration}`],
      tableRow: {
        type: 'Audio', color: '#10b981', format: 'MP3',
        original: data.original.size, compressed: data.mp3.size,
        quality: '★★★★☆', compression: 'Lossy'
      }
    };

    // Store the real audio element or URL
    const customEl = document.getElementById('audio-el-mp3');
    customEl.src = data.mp3.url;
    _audioEls['custom'] = customEl;

    loadAudio('custom');

  } catch (err) {
    console.error("Audio upload failed:", err);
    badge.textContent = 'FAILED';
    alert("Audio processing failed.");
  }
}

function buildAudioAnalysisText(info, size) {
  const map = {
    'MP3':     'Your uploaded MP3 uses MPEG Layer III psychoacoustic compression. The encoder applies Modified DCT across 576 sub-bands, discarding frequencies masked by louder tones. This results in significantly smaller file sizes with minimal perceptible quality loss.',
    'WAV/PCM': 'Your uploaded WAV file stores raw PCM audio — every sample is a direct amplitude measurement with zero encoding loss. CD-quality stereo PCM uses 44,100 Hz × 16-bit × 2 ch = 1,411.2 kbps. This is the highest fidelity format at maximum file size.',
    'OGG':     'Your uploaded OGG file uses Xiph.org\'s Vorbis codec — a fully open-source lossy format comparable to MP3. Vorbis applies MDCT with psychoacoustic noise-shaping, typically achieving slightly better quality-to-size ratios than MP3 at the same bitrate.',
    'AAC':     'Your uploaded AAC file uses the Advanced Audio Coding codec — the successor to MP3. AAC-LC applies improved frequency analysis and better stereo coding, delivering superior quality at the same bitrate. It\'s the standard format for iTunes, YouTube, and streaming services.',
    'FLAC':    'Your uploaded FLAC file uses Free Lossless Audio Codec — a lossless algorithm that predicts and residual-encodes each sample without discarding any data. FLAC typically achieves 40–60% compression versus raw PCM while remaining perfectly bit-for-bit identical on decode.',
    'WebM':    'Your uploaded WebM file uses Opus or Vorbis audio coding — a modern, open-source lossy format optimized for streaming. Opus in particular achieves state-of-the-art compression at low bitrates, outperforming MP3 and AAC for real-time communication use cases.',
  };
  return map[info.format] || `Your uploaded ${info.format} audio file has been loaded. The analyzer detected ${info.codec} encoding. File size: ${fmtBytes(size)}.`;
}

function buildAudioMetrics(info, size) {
  return [
    `File: ${fmtBytes(size)}`,
    `Codec: ${info.codec}`,
    `Type: ${info.type === 'lossless' ? 'Lossless' : 'Lossy'}`,
    `Efficiency: ${info.efficiency}%`,
  ];
}

/* ── VIDEO UPLOAD PROCESSOR ── */
async function processVideoFile(file) {
  const zone = document.getElementById('video-upload-zone');
  const badge = document.getElementById('video-status-badge');
  
  zone.classList.add('has-file');
  document.getElementById('video-file-info').classList.remove('hidden');
  document.getElementById('video-filename').textContent = file.name;
  document.getElementById('video-filesize').textContent = fmtBytes(file.size);
  
  badge.textContent = 'UPLOADING';
  badge.classList.add('active');

  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(`${state.apiBase}/video/upload`, {
      method: 'POST',
      body: formData
    });
    const data = await response.json();

    if (data.error) throw new Error(data.message);

    // Start polling for this jobId
    pollVideoJob(data.jobId);

  } catch (err) {
    console.error("Video upload failed:", err);
    badge.textContent = 'FAILED';
    alert("Video upload failed.");
  }
}

async function pollVideoJob(jobId) {
  const badge = document.getElementById('video-status-badge');
  const msgEl = document.getElementById('video-msg-text');
  
  badge.textContent = 'PROCESSING';
  msgEl.textContent = "Server is transcoding video into 360p, 720p, and 1080p…";

  const interval = setInterval(async () => {
    try {
      const response = await fetch(`${state.apiBase}/job/${jobId}`);
      const data = await response.json();

      if (data.status === 'completed') {
        clearInterval(interval);
        handleVideoJobComplete(data.result);
      } else if (data.status === 'failed') {
        clearInterval(interval);
        badge.textContent = 'FAILED';
        msgEl.textContent = "Transcoding failed on server.";
      }
    } catch (err) {
      console.error("Polling error:", err);
    }
  }, 3000);
}

function handleVideoJobComplete(result) {
  const badge = document.getElementById('video-status-badge');
  badge.textContent = 'COMPLETED';
  badge.classList.add('active');

  // Update VIDEO_DATA
  VIDEO_DATA['360p'] = { ...VIDEO_DATA['360p'], src: result.qualities['360p'].url, bitrate: result.qualities['360p'].bitrate };
  VIDEO_DATA['720p'] = { ...VIDEO_DATA['720p'], src: result.qualities['720p'].url, bitrate: result.qualities['720p'].bitrate };
  VIDEO_DATA['1080p'] = { ...VIDEO_DATA['1080p'], src: result.qualities['1080p'].url, bitrate: result.qualities['1080p'].bitrate };

  document.getElementById('video-msg-text').textContent = "✓ Transcoding complete! Select a resolution below to stream.";
  
  // Show first quality
  selectVideoQuality(document.querySelector('[data-res="720"]'), '720p');
}

function buildVideoAnalysisText(info, size) {
  const map = {
    'MP4':  'Your uploaded MP4 container carries H.264 (AVC) or H.265 (HEVC) encoded video. H.264 uses inter-frame compression — I-frames store full keyframes; P and B frames encode only the difference from neighboring frames. This achieves extremely high compression ratios while maintaining excellent visual quality.',
    'WebM': 'Your uploaded WebM file uses VP9 or AV1 video coding — fully open-source codecs developed as royalty-free alternatives to H.264. VP9 and AV1 achieve superior compression ratios, especially at 4K resolutions, making them the preferred format for YouTube and web delivery.',
    'MOV':  'Your uploaded QuickTime MOV container typically carries H.264 or ProRes encoding. Apple ProRes is a high-bandwidth intermediate codec designed for professional editing — it prioritizes decode speed and quality over compression ratio, preserving color fidelity for post-production workflows.',
    'AVI':  'Your uploaded AVI container uses legacy DivX or Xvid (MPEG-4 Part 2) encoding. While outdated compared to H.264, MPEG-4 Part 2 still applies I/P/B frame inter-frame compression. AVI containers lack modern features like adaptive streaming or efficient audio muxing.',
  };
  return map[info.format] || `Your uploaded ${info.format} video file (${fmtBytes(size)}) is playing locally. The analyzer detected ${info.codec} encoding with ${info.compression.toLowerCase()} compression.`;
}

/* ─────────────────────────────────────────────
   INIT
───────────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', () => {
  // Initial idle waveform
  drawWaveform('#10b981', false);

  // Set stats bar default
  const netStat = document.getElementById('stat-network');
  if (netStat) netStat.textContent = 'Idle';

  // Sync with backend
  syncHistory();
});
