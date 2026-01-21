const express = require('express');
const router = express.Router();
const { 
    registerUser, 
    loginUser, 
    verifyEmailAndRegister, 
    forgotPassword, 
    resetPassword,
    resendOtp,        
    verifyForgotOtp   
} = require('../controllers/authController');
router.post('/register', registerUser);
router.post('/verify-otp', verifyEmailAndRegister);
router.post('/login', loginUser);
router.post('/resend-otp', resendOtp);
router.post('/forgot-password', forgotPassword);
router.post('/verify-forgot-otp', verifyForgotOtp);
router.post('/reset-password', resetPassword);

module.exports = router;