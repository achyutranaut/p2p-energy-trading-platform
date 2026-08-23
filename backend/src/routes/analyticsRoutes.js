const express = require('express');
const {
  getSummary,
  getVolume,
  getPriceHistory,
  getRecommendations,
  getTelemetryData,
} = require('../controllers/analyticsController');

const router = express.Router();

router.get('/summary', getSummary);
router.get('/volume', getVolume);
router.get('/price-history', getPriceHistory);
router.get('/recommendations', getRecommendations);
router.get('/iot-telemetry', getTelemetryData);

module.exports = router;
