const User = require('../models/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto'); // Legacy MD5 check ke liye
const sendEmail = require('../utils/sendEmail');

const generateOTP = () => Math.floor(1000 + Math.random() * 9000).toString();

// --- 1. REGISTER ---
exports.registerUser = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    let user = await User.findByEmail(email);

    if (user && user.is_verified === 1) {
      return res.status(400).json({ message: 'User already exists. Please Login.' });
    }

    // New Registration hamesha Bcrypt use karega (Secure)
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

// --- 2. LOGIN (Hybrid: MD5 + Bcrypt) ---
exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 1. User find karo
    const user = await User.findByEmail(email);

    if (!user) return res.status(400).json({ message: "User not found" });
    // Note: Old users ka 'is_verified' null ho sakta hai, isliye check skip kar sakte hain ya default 1 maan sakte hain DB update karke
    // if (user.is_verified === 0) return res.status(403).json({ message: "Email not verified." });

    // 2. PASSWORD CHECK (Old vs New)
    // DB Column name is 'passwd' (from User Model)
    let isMatch = false;
    let needsUpgrade = false;
    const dbPass = user.passwd || '';

    // A. Bcrypt Check (New Users)
    if (dbPass.startsWith('$2a$') || dbPass.startsWith('$2b$')) {
        isMatch = await bcrypt.compare(password, dbPass);
    } 
    // B. MD5 Check (Legacy Users)
    else {
        const inputMd5 = crypto.createHash('md5').update(password).digest("hex");
        if (inputMd5 === dbPass) {
            isMatch = true;
            needsUpgrade = true; // Baad me secure karenge
        }
    }

    if (!isMatch) return res.status(400).json({ message: "Invalid Password" });

    // 3. Auto-Upgrade Security (Legacy user ko secure karo)
    if (needsUpgrade) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        // ID mapping: registration_id
        await User.updatePassword(user.registration_id, hashedPassword);
    }

    // 4. Token & Response
    // ID mapping: registration_id -> id
    const token = jwt.sign({ id: user.registration_id, role: user.role || 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

    // Sensitive data hatao response se
    const userResponse = { ...user };
    delete userResponse.passwd;
    delete userResponse.otp;
    delete userResponse.otp_expires;
    
    // Frontend ko 'id' standard format me chahiye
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

// --- 3. VERIFY OTP ---
exports.verifyEmailAndRegister = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await User.findByEmail(email);

        if (!user) return res.status(400).json({ message: "User not found" });
        
        if (user.otp !== otp || new Date() > new Date(user.otp_expires)) {
            return res.status(400).json({ message: "Invalid or Expired OTP" });
        }

        await User.verifyUser(email);
        const token = jwt.sign({ id: user.registration_id, role: user.role || 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

        const userResponse = { ...user };
        delete userResponse.passwd;
        delete userResponse.otp;
        userResponse.id = user.registration_id;

        res.json({
            message: "Verified & Logged In!",
            token,
            user: userResponse
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Verification Error' });
    }
};

// --- 4. RESEND OTP ---
exports.resendOtp = async (req, res) => {
    try {
        const { email, type } = req.body; 
        const user = await User.findByEmail(email);
        
        if (!user) return res.status(404).json({ message: "User not found" });

        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
        
        await User.updateOtp(email, otp, otpExpires);
        await sendEmail(email, 'Your OTP Code', otp, 'verification');

        res.json({ message: "OTP Resent Successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error resending OTP" });
    }
};

// --- 5. FORGOT PASSWORD ---
// backend/controllers/authController.js

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        console.log("Forgot Password Request for:", email); // 1. Check Email aya ya nahi

        const user = await User.findByEmail(email);
        if (!user) {
             console.log("User not found in DB");
             return res.status(404).json({ message: "User not found" });
        }

        const otp = generateOTP();
        const otpExpires = new Date(Date.now() + 10 * 60 * 1000);
        
        console.log("Generated OTP:", otp);

        // 2. Yahan Error aane ke chance hain (DB Column Missing)
        console.log("Saving OTP to Database...");
        await User.updateOtp(email, otp, otpExpires);
        console.log("OTP Saved to DB");

        // 3. Yahan Error aane ke chance hain (Nodemailer Config Wrong)
        console.log("Sending Email...");
        await sendEmail(email, 'Reset Password OTP', otp, 'reset');
        console.log("Email Sent Successfully");

        res.json({ message: "OTP sent to your email" });
    } catch (error) {
        // 4. Ye Error Terminal me dekhein
        console.error("❌ Forgot Password Error:", error); 
        res.status(500).json({ message: "Error sending OTP (Check Console)" });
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
        
        // Yahan 'email' pass kar rahe hain identifier ke roop me
        await User.updatePassword(email, hashedPassword);
        res.json({ message: "Password updated! Please login." });
    } catch (error) {
        res.status(500).json({ message: "Error updating password" });
    }
};

// --- 8. IMPERSONATE USER (Login as User - Admin Only) ---
exports.impersonateUser = async (req, res) => {
    try {
        const { id } = req.params; // Target User ID jiske account me ghusna hai
        
        // 1. User dhundo
        // Note: Aapka User model 'findById' use karta hai jo 'registration_id' se dhundta hai
        const user = await User.findById(id); 

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // 2. Token Generate karo (Password check ki zarurat nahi hai kyunki Admin request kar raha hai)
        const token = jwt.sign(
            { id: user.id, role: user.role || 'user' }, 
            process.env.JWT_SECRET, 
            { expiresIn: '1d' } // 1 din ke liye valid
        );

        // 3. Sensitive data hatao
        if(user.passwd) delete user.passwd;
        if(user.otp) delete user.otp;

        res.status(200).json({
            success: true,
            message: `Logged in as ${user.name}`,
            token,
            user
        });

    } catch (error) {
        console.error("Impersonation Error:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};