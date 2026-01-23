const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware'); 

// --- ADMIN ROUTES ---
router.get('/all', userController.getAllUsers); 
router.delete('/delete/:id', userController.deleteUser);

// --- USER DASHBOARD ROUTES ---

// 1. Get Profile (Data fetch karne ke liye)
router.get('/profile', protect, userController.getMyProfile);

// 2. Update Profile (Data save karne ke liye)
router.put(
    '/update-profile', 
    protect, 
    upload.fields([{ name: 'userImage', maxCount: 1 }]), 
    userController.updateUserProfile
);

// 3. Upgrade Plan (Membership khareedne ke liye)
router.post('/upgrade-plan', protect, userController.upgradeMembership);

module.exports = router;