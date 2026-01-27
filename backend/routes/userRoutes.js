const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware'); 

// --- ADMIN ROUTES ---
router.get('/all', protect, userController.getAllUsers); 
router.delete('/delete/:id', protect, userController.deleteUser);

// --- USER DASHBOARD ROUTES ---
router.get('/profile', protect, userController.getMyProfile);

router.put(
    '/update-profile', 
    protect, 
    upload.fields([{ name: 'userImage', maxCount: 1 }]), 
    userController.updateUserProfile
);

router.post('/upgrade-plan', protect, userController.upgradeMembership);

module.exports = router;