const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Middleware to check Admin (assuming you have one, else remove middleware for now)
// const { protect, admin } = require('../middleware/authMiddleware');

// Route: /api/users/all
router.get('/all', userController.getAllUsers); 
router.put('/update/:id', userController.updateUserByAdmin);
router.delete('/delete/:id', userController.deleteUser);

module.exports = router;