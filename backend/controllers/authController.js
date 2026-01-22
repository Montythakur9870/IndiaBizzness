const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

const generateOTP = () => Math.floor(1000 + Math.random() * 9000).toString();

// --- 1. REGISTER (Simplified) ---
exports.registerUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    let user = await User.findByEmail(email);

    if (user && user.is_verified === 1) {
      return res.status(400).json({ message: 'User already exists & verified. Please Login.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); 

    const userData = {
        name, email, phone, password: hashedPassword, otp, otpExpires
    };

    if (user && user.is_verified === 0) {
      await User.updateForReRegister(email, userData);
    } else {
      await User.create(userData);
    }

    await sendEmail(email, 'Verify Account OTP', otp, 'verification');
    res.status(201).json({ message: `OTP sent to ${email}` });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// --- 2. RESEND OTP ---
exports.resendOtp = async (req, res) => {
    try {
        const { email, type } = req.body; 
        const user = await User.findByEmail(email);
        
        if (!user) return res.status(404).json({ message: "User not found" });

        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
        
        await User.updateOtp(email, otp, otpExpires);
        await sendEmail(email, `${type === 'register' ? 'Verify Account' : 'Reset Password'} OTP`, otp, type === 'register' ? 'verification' : 'reset');

        res.json({ message: "OTP Resent Successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error resending OTP" });
    }
};

// --- 3. VERIFY OTP & REGISTER ---
exports.verifyEmailAndRegister = async (req, res) => {
    try {
        const { email, otp } = req.body;
        // 1. Database se Pura User Data nikalo
        const user = await User.findByEmail(email);

        if (!user) return res.status(400).json({ message: "User not found" });
        
        // OTP Check
        if (user.otp !== otp || new Date() > new Date(user.otp_expires)) {
            return res.status(400).json({ message: "Invalid or Expired OTP" });
        }

        // Verify User
        await User.verifyUser(email);
        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

        // --- FIX: SENSITIVE DATA HATAO ---
        delete user.password;
        delete user.otp;
        delete user.otp_expires;

        // --- FIX: PURA USER OBJECT BHEJO ---
        res.json({
            message: "Verified & Logged In!",
            token,
            user // Ab isme company_name, phone, address sab jayega
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Verification Error' });
    }
};

// --- 4. LOGIN ---
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    // 1. Database se Pura User Data nikalo
    const user = await User.findByEmail(email);

    if (!user) return res.status(400).json({ message: "User not found" });
    if (user.is_verified === 0) return res.status(403).json({ message: "Email not verified." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid Password" });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

    // --- FIX: SENSITIVE DATA HATAO ---
    delete user.password;
    delete user.otp;
    delete user.otp_expires;

    // --- FIX: PURA USER OBJECT BHEJO ---
    res.json({ 
        token, 
        user // Pehle hum yaha manually { id, name, email } bhej rahe the, isliye data nahi aa raha tha
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server Error' });
  }
};



// --- 5. FORGOT PASSWORD ---
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findByEmail(email);
        if (!user) return res.status(404).json({ message: "User not found" });

        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
        await User.updateOtp(email, otp, otpExpires);
        await sendEmail(email, 'Reset Password OTP', otp, 'reset');

        res.json({ message: "OTP sent to your email" });
    } catch (error) {
        res.status(500).json({ message: "Error sending OTP" });
    }
};

// --- 6. VERIFY FORGOT OTP ---
exports.verifyForgotOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await User.findByEmail(email);
        
        if (!user || user.otp !== otp || new Date() > new Date(user.otp_expires)) {
            return res.status(400).json({ message: "Invalid OTP" });
        }
        res.json({ message: "OTP Verified", success: true });
    } catch (error) {
        res.status(500).json({ message: "Server Error" });
    }
};

// --- 7. RESET PASSWORD ---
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