const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto'); // Legacy MD5 support
const sendEmail = require('../utils/sendEmail');
const sendSMS = require('../utils/sendSMS'); // Aapka custom SMS API

const generateOTP = () => Math.floor(1000 + Math.random() * 9000).toString();

// --- 1. REGISTER (Dual OTP) ---
exports.registerUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // Check if Email exists
    let userByEmail = await User.findByEmail(email);
    // Check if Phone exists
    let userByPhone = await User.findByPhone(phone);

    // Agar fully verified user pehle se hai
    if ((userByEmail && userByEmail.is_verified === 1) || (userByPhone && userByPhone.is_mobile_verified === 1)) {
      return res.status(400).json({ message: 'User with this Email or Phone already exists. Please Login.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const emailOtp = generateOTP();
    const mobileOtp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 Minutes

    const userData = {
        name, email, phone, password: hashedPassword, 
        emailOtp, mobileOtp, otpExpires
    };

    // Agar user unverified state me hai, to update karo, nahi to create karo
    if (userByEmail) {
      await User.updateForReRegister(email, userData);
    } else {
      await User.create(userData);
    }

    // Send Notifications (Non-blocking)
    sendEmail(email, 'Verify Account OTP', emailOtp, 'verification');
    sendSMS(phone, mobileOtp);

    res.status(201).json({ 
        success: true, 
        message: `OTPs sent to Email and Mobile` 
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error during Registration' });
  }
};

// --- 2. LOGIN ---
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findByEmail(email);

    if (!user) return res.status(400).json({ message: "User not found" });

    // MD5 vs Bcrypt check logic
    let isMatch = false;
    let needsUpgrade = false;
    const dbPass = user.passwd || '';

    if (dbPass.startsWith('$2a$') || dbPass.startsWith('$2b$')) {
        isMatch = await bcrypt.compare(password, dbPass);
    } 
    else {
        const inputMd5 = crypto.createHash('md5').update(password).digest("hex");
        if (inputMd5 === dbPass) {
            isMatch = true;
            needsUpgrade = true; 
        }
    }

    if (!isMatch) return res.status(400).json({ message: "Invalid Password" });

    if (needsUpgrade) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        await User.updatePassword(user.registration_id, hashedPassword);
    }

    const token = jwt.sign({ id: user.registration_id, role: user.role || 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

    // Remove sensitive data
    const userResponse = { ...user };
    delete userResponse.passwd;
    delete userResponse.otp;
    delete userResponse.mobile_otp;
    delete userResponse.otp_expires;
    delete userResponse.mobile_otp_expires;
    
    userResponse.id = user.registration_id;

    res.json({ 
        token, 
        user: userResponse
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// --- 3. VERIFY EMAIL OTP ---
exports.verifyEmailOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await User.findByEmail(email);

        if (!user) return res.status(400).json({ message: "User not found" });
        
        if (user.otp !== otp) {
            return res.status(400).json({ message: "Invalid or Expired Email OTP" });
        }

        await User.verifyEmail(email);
        
        // Auto Login Token
        const token = jwt.sign({ id: user.registration_id, role: user.role || 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            message: "Email Verified!",
            token
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Verification Error' });
    }
};

// --- 4. VERIFY MOBILE OTP ---
exports.verifyMobileOtp = async (req, res) => {
    try {
        const { phone, otp } = req.body;
        const user = await User.findByPhone(phone);

        if (!user) return res.status(400).json({ message: "User not found" });
        
        if (user.mobile_otp !== otp) {
            return res.status(400).json({ message: "Invalid or Expired Mobile OTP" });
        }

        await User.verifyMobile(phone);
        
        // Auto Login Token
        const token = jwt.sign({ id: user.registration_id, role: user.role || 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true,
            message: "Mobile Verified!",
            token
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Verification Error' });
    }
};

// --- 5. RESEND OTP (Handles both types) ---
exports.resendOtp = async (req, res) => {
    try {
        const { email, type } = req.body; 
        const user = await User.findByEmail(email);
        
        if (!user) return res.status(404).json({ message: "User not found" });

        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
        
        if (type === 'mobile') {
            await User.updateOtp(user.phno, otp, otpExpires, 'mobile');
            await sendSMS(user.phno, otp);
        } else {
            await User.updateOtp(email, otp, otpExpires, 'email');
            await sendEmail(email, 'Your OTP Code', otp, 'verification');
        }

        res.json({ message: `${type === 'mobile' ? 'Mobile' : 'Email'} OTP Resent Successfully` });
    } catch (error) {
        res.status(500).json({ message: "Error resending OTP" });
    }
};

// --- 6. FORGOT PASSWORD ---
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findByEmail(email);
        if (!user) return res.status(404).json({ message: "User not found" });

        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
        
        await User.updateOtp(email, otp, otpExpires, 'email');
        await sendEmail(email, 'Reset Password OTP', otp, 'reset');

        res.json({ message: "OTP sent to your email" });
    } catch (error) {
        res.status(500).json({ message: "Error sending OTP" });
    }
};

exports.verifyForgotOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await User.findByEmail(email);
        
        if (!user || user.otp !== otp) return res.status(400).json({ message: "Invalid OTP" });
        
        res.json({ message: "OTP Verified", success: true });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { email, newPassword } = req.body;
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        
        await User.updatePassword(email, hashedPassword);
        res.json({ message: "Password updated! Please login." });
    } catch (error) {
        res.status(500).json({ message: "Error updating password" });
    }
};

// --- 7. IMPERSONATE (Admin) ---
exports.impersonateUser = async (req, res) => {
    try {
        const { id } = req.params; 
        const user = await User.findById(id); 

        if (!user) return res.status(404).json({ success: false, message: "User not found" });

        const token = jwt.sign(
            { id: user.id, role: user.role || 'user' }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1d' } 
        );

        if(user.passwd) delete user.passwd;
        if(user.otp) delete user.otp;

        res.status(200).json({
            success: true,
            message: `Logged in as ${user.name}`,
            token,
            user
        });

    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};