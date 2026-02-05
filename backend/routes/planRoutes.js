const express = require('express');
const router = express.Router();
const planController = require('../controllers/planController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public
router.get('/active', planController.getPublicPlans); 

// Admin
router.get('/admin/all', protect, admin, planController.getAllPlansAdmin);
router.get('/get/:id', protect, admin, planController.getPlanById);
router.post('/add', protect, admin, planController.createPlan);
router.put('/update/:id', protect, admin, planController.updatePlan);
router.delete('/delete/:id', protect, admin, planController.deletePlan);

module.exports = router;