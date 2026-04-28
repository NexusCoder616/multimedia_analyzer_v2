const express = require('express');
const router = express.Router();
const audioController = require('../controllers/audioController');
const upload = require('../middleware/upload');

router.post('/compress', upload.single('file'), audioController.compressAudio);
router.get('/stream/:filename', audioController.streamAudio);

module.exports = router;
