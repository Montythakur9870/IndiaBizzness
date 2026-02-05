const express = require('express');
const router = express.Router();
const { 
    registerUser, 
    loginUser, 
    verifyEmailOtp, 
    verifyMobileOtp,
    forgotPassword, 
    resetPassword,
    resendOtp,        
    verifyForgotOtp,
    impersonateUser  
} = require('../controllers/authController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/verify-email', verifyEmailOtp);   
router.post('/verify-mobile', verifyMobileOtp); 
router.post('/login', loginUser);
router.post('/resend-otp', resendOtp);
router.post('/forgot-password', forgotPassword);
router.post('/verify-forgot-otp', verifyForgotOtp);
router.post('/reset-password', resetPassword);
router.post('/impersonate/:id', protect, admin, impersonateUser);

module.exports = router;