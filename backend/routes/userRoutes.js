const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware'); 

// Admin
router.get('/all', protect, userController.getAllUsers); 
router.delete('/delete/:id', protect, userController.deleteUser);

// User Profile
router.get('/profile', protect, userController.getMyProfile);

// Admin Route to view specific user details
// Make sure to add 'protect' middleware if you want it secured
router.get('/:id', userController.getUserById);
router.put(
    '/update-profile', 
    protect, 
    upload.fields([{ name: 'userImage', maxCount: 1 }]), // Matches frontend key
    userController.updateUserProfile
);

router.post('/upgrade-plan', protect, userController.upgradeMembership);

module.exports = router;