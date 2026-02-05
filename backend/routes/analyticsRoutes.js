const express = require('express');
const router = express.Router();
const { trackWebsiteVisit, getDashboardStats } = require('../controllers/analyticsController');

// POST: Visit Track karne ke liye
router.post('/track', trackWebsiteVisit);

// GET: Dashboard Data ke liye
router.get('/stats', getDashboardStats);

module.exports = router;