const express = require('express');
const router = express.Router();
const planController = require('../controllers/planController');
// Admin middleware import karein agar admin protection chahiye
// const { protect, admin } = require('../middleware/authMiddleware');

// Public Route (Pricing Page ke liye)
router.get('/all', planController.getPlans); 

// Admin Routes (Create/Update/Delete) - Isme 'protect' middleware jaroor lagayein baad me
router.post('/add', planController.createPlan);
router.put('/update/:id', planController.updatePlan);
router.delete('/delete/:id', planController.deletePlan);

module.exports = router;