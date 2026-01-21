const express = require('express');
const router = express.Router();
const { trackVisit, getAnalytics } = require('../controllers/analyticsController');

// 1. Visit Track karne ke liye (Frontend App.jsx se call hoga)
router.post('/track', trackVisit);

// 2. Dashboard Data lene ke liye (AdminOverview.jsx se call hoga)
router.get('/stats', getAnalytics);

module.exports = router;