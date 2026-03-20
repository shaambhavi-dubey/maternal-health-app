const express = require('express');
const router = express.Router();
const {
  getHealthTrends,
  getSymptomAnalysis,
  generateReport
} = require('../controllers/analyticsController');
const { authenticateUser } = require('../middleware/auth');

router.use(authenticateUser);

router.get('/trends', getHealthTrends);
router.get('/symptoms-analysis', getSymptomAnalysis);
router.get('/report', generateReport);

module.exports = router;