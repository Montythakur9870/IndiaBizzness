const User = require('../models/userModel');
const db = require('../config/db');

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

exports.getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ success: false, message: "User not found" });
        res.json({ success: true, user });
    } catch (error) { console.error(error); res.status(500).json({ success: false, message: "Server Error" }); }
};

// ✅ UPDATE PROFILE (Updated Mapping)
exports.updateUserProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const body = req.body;

        const dbData = {
            name: body.fullName,
            phone: body.mobileNumber,
            alt_phone: body.alternativeNumber,
            alt_email: body.alternateEmailId,
            
            company_name: body.companyName,
            gst_number: body.gstNumber,
            business_category: body.businessCategory,
            website: body.website,
            main_products: body.mainProducts,
            
            description: body.description, // ✅ Now maps to 'description' column
            // date: body.date,            // Include if you want to update 'record_date'
            
            address: body.address,
            city: body.city,     
            state: body.state,   
            country: body.country,
            pincode: body.pinCode,

            office_address: body.officeAddress,
            office_city: body.officeCity,
            office_state: body.officeState,
            office_pincode: body.officePinCode
        };

        if (req.files && req.files['userImage']) {
            dbData.image = req.files['userImage'][0].path.replace(/\\/g, "/"); 
        }

        await User.updateProfile(userId, dbData);
        const updatedUser = await User.findById(userId);
        res.json({ success: true, message: "Profile Updated Successfully", user: updatedUser });

    } catch (error) {
        console.error("Update Profile Error:", error);
        res.status(500).json({ success: false, message: "Update Failed" });
    }
};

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
        const [planRows] = await db.query('SELECT * FROM plans WHERE id = ?', [planId]);
        
        if (planRows.length === 0) {
            return res.status(404).json({ success: false, message: "Plan not found" });
        }
        
        const plan = planRows[0];
        const durationDays = plan.duration_days || 30;
        const expiryDate = new Date();
        expiryDate.setDate(expiryDate.getDate() + durationDays);
        await User.assignPlan(userId, planId, expiryDate);
        
        const updatedUser = await User.findById(userId);

        res.json({ 
            success: true, 
            message: `Membership upgraded to ${plan.tier}`,
            user: updatedUser 
        });

    } catch (error) {
        console.error("Upgrade Error:", error);
        res.status(500).json({ success: false, message: "Upgrade Failed" });
    }
};

// ✅ GET SINGLE USER BY ID (Admin)
// ✅ GET SINGLE USER BY ID (For Admin to view Seller Details)
exports.getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        const user = await User.findById(id); // This uses your existing model method

        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        res.status(200).json({ success: true, user });
    } catch (error) {
        console.error("Get User Error:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};