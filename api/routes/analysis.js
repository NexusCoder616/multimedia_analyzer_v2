const express = require('express');
const router = express.Router();
const analysisController = require('../controllers/analysisController');

router.post('/compare', analysisController.compareMedia);
router.get('/history', analysisController.getHistory);

module.exports = router;
