const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware'); // Multer middleware

// --- ADMIN ROUTES ---
router.get('/all', userController.getAllUsers); 
router.delete('/delete/:id', userController.deleteUser);

// --- USER DASHBOARD ROUTES ---
router.put(
    '/update-profile', 
    protect, // Checks JWT Token
    upload.fields([{ name: 'userImage', maxCount: 1 }]), // Handles Image
    userController.updateUserProfile
);

module.exports = router;