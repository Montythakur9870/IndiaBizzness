const express = require('express');
const router = express.Router();
const requirementController = require('../controllers/requirementController');
const { protect, admin } = require('../middleware/authMiddleware');

// --- 1. POST REQUIREMENT (Public) ---
router.post('/add', requirementController.postRequirement);

// --- 2. GET MY LEADS (Seller Dashboard) ---
// Yahan ensure karein ki 'protect' middleware sahi hai
router.get('/my-leads', protect, requirementController.getMyLeads);

// --- 3. GET ALL LEADS (Admin Dashboard) ---
router.get('/admin/all', protect, admin, requirementController.getAllLeadsAdmin); // ✅ Ensure getAllLeadsAdmin exists

// --- 4. GET LEAD DISTRIBUTION DETAILS (Admin) ---
// ⚠️ Yahi line error de rahi thi kyunki 'getLeadDetailsAdmin' controller me shayad missing/undefined tha
router.get('/admin/distribution/:id', protect, admin, requirementController.getLeadDetailsAdmin); 

module.exports = router;