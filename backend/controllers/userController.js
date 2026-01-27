const User = require('../models/userModel');
const Plan = require('../models/planModel'); // Ensure Plan model exists if upgrading

// --- 1. GET ALL USERS (Admin) ---
exports.getAllUsers = async (req, res) => {
    try {
        const { page = 1, search = '', role = '', limit = 10 } = req.query;
        const { users, total } = await User.getAllUsers(page, limit, search, role);

        res.status(200).json({
            success: true,
            users,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(total / limit),
                totalItems: total,
                limit: Number(limit)
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// --- 2. GET MY PROFILE ---
exports.getMyProfile = async (req, res) => {
    try {
        // Model ka findById 'registration_id' accept karta hai jo req.user.id me hai
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Model already fields ko alias (id, phone) kar chuka hai, sensitive data removed hai
        res.json({ success: true, user });
    } catch (error) {
        console.error("Get Profile Error:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// --- 3. UPDATE PROFILE ---
exports.updateUserProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const body = req.body;

        // Frontend body data ko DB format me convert karne ke liye object banayein
        const dbData = {
            name: body.fullName,
            phone: body.mobileNumber,
            company_name: body.companyName,
            gst_number: body.gstNumber,
            website: body.website,
            description: body.description,
            country: body.country,
            state: body.state,
            city: body.city,
            pincode: body.pinCode,
            address: body.address, 
        };

        await User.updateProfile(userId, dbData);
        
        const updatedUser = await User.findById(userId);
        res.json({ success: true, message: "Profile Updated", user: updatedUser });

    } catch (error) {
        console.error("Update Profile Error:", error);
        res.status(500).json({ success: false, message: "Update Failed" });
    }
};

// --- 4. DELETE USER ---
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await User.delete(id);
        res.json({ success: true, message: "User Deleted Successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Delete Failed" });
    }
};

// --- 5. UPGRADE MEMBERSHIP ---
exports.upgradeMembership = async (req, res) => {
    try {
        const userId = req.user.id; 
        const { planId } = req.body; 

        await User.assignPlan(userId, planId);
        const updatedUser = await User.findById(userId);

        res.json({ 
            success: true, 
            message: `Membership upgraded`,
            user: updatedUser 
        });

    } catch (error) {
        console.error("Upgrade Error:", error);
        res.status(500).json({ success: false, message: "Upgrade Failed" });
    }
};