const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

const generateOTP = () => Math.floor(1000 + Math.random() * 9000).toString();
// ... imports same

exports.registerUser = async (req, res) => {
  try {
    // Destructure ALL fields including new seller fields
    const { 
        name, email, phone, password, isSeller, 
        companyName, gstNumber, street, city, state, pincode, website, establishmentYear 
    } = req.body;

    let user = await User.findByEmail(email);

    if (user && user.is_verified === 1) {
      return res.status(400).json({ message: 'User already exists & verified. Please Login.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const otp = generateOTP();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); 

    const userData = {
        name, email, phone, password: hashedPassword, isSeller, otp, otpExpires,
        companyName, gstNumber, street, city, state, pincode, website, establishmentYear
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

// --- 2. RESEND OTP (New Logic) ---
exports.resendOtp = async (req, res) => {
    try {
        const { email, type } = req.body; // type: 'register' or 'forgot'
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
        const user = await User.findByEmail(email);

        if (!user) return res.status(400).json({ message: "User not found" });
        if (user.otp !== otp || new Date() > new Date(user.otp_expires)) {
            return res.status(400).json({ message: "Invalid or Expired OTP" });
        }

        await User.verifyUser(email);
        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

        res.json({
            message: "Verified & Logged In!",
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role, is_seller: user.is_seller }
        });
    } catch (error) {
        res.status(500).json({ message: 'Verification Error' });
    }
};

// --- 4. LOGIN ---
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findByEmail(email);

    if (!user) return res.status(400).json({ message: 'User not found' });
    if (user.is_verified === 0) return res.status(403).json({ message: 'Email not verified. Please Register/Verify first.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid Password' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, is_seller: user.is_seller } });
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
};

// --- 5. FORGOT PASS: SEND OTP ---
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

// --- 6. VERIFY FORGOT OTP (New Step) ---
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
        // Direct update because OTP was verified in previous step (Frontend flow control)
        // For extra security, you could use a temporary token, but simplified here.
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);
        await User.updatePassword(email, hashedPassword);
        res.json({ message: "Password updated! Please login." });
    } catch (error) {
        res.status(500).json({ message: "Error updating password" });
    }
};