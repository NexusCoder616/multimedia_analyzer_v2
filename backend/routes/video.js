const express = require('express');
const router = express.Router();
const videoController = require('../controllers/videoController');
const upload = require('../middleware/upload');

router.post('/upload', upload.single('file'), videoController.uploadVideo);
router.get('/stream/:quality/:filename', videoController.streamVideo);
router.get('/abr-recommend', videoController.getRecommendation);

module.exports = router;
