const express = require('express');
const router = express.Router();
const planController = require('../controllers/planController');
const { protect } = require('../middleware/authMiddleware'); 

// Public
router.get('/active', planController.getPublicPlans); 

// Admin (Should add admin check middleware in real app)
router.get('/admin/all', protect, planController.getAllPlansAdmin);
router.get('/get/:id', protect, planController.getPlanById);
router.post('/add', protect, planController.createPlan);
router.put('/update/:id', protect, planController.updatePlan);
router.delete('/delete/:id', protect, planController.deletePlan);

module.exports = router;