const express = require('express');
const router = express.Router();
const imageController = require('../controllers/imageController');
const upload = require('../middleware/upload');

router.post('/compress', upload.single('file'), imageController.compressImage);
router.get('/formats', imageController.getFormats);

module.exports = router;
