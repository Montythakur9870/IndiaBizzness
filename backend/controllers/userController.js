const User = require('../models/userModel');
const Plan = require('../models/planModel'); // Ensure Plan model exists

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

// --- 2. GET MY PROFILE (Logged In User) ---
exports.getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        // Sensitive data remove karein
        delete user.password;
        delete user.otp;
        delete user.otp_expires;

        res.json({ success: true, user });
    } catch (error) {
        console.error("Get Profile Error:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// --- 3. UPDATE PROFILE (User Dashboard) ---
exports.updateUserProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const body = req.body;
        let userImage = null;

        if (req.files && req.files['userImage']) {
            userImage = req.files['userImage'][0].path.replace(/\\/g, '/');
        }

        const dbData = {
            name: body.fullName,
            phone: body.mobileNumber,
            alt_phone: body.alternativeNumber,
            alt_email: body.alternateEmailId,
            
            company_name: body.companyName,
            gst_number: body.gstNumber,
            business_category: body.businessCategory,
            other_business_type: body.otherBusinessType,
            website: body.website,
            description: body.description,
            main_products: body.mainProducts,
            company_details: body.companyDetails,

            country: body.country,
            state: body.state,
            city: body.city,
            pincode: body.pinCode,
            street: body.address, 

            office_state: body.officeState,
            office_city: body.officeCity,
            office_pincode: body.officePinCode,
            office_address: body.officeAddress
        };

        if (userImage) dbData.user_image = userImage;

        await User.updateProfile(userId, dbData);
        
        const updatedUser = await User.findById(userId);
        delete updatedUser.password;
        delete updatedUser.otp;

        res.json({ success: true, message: "Profile Updated", user: updatedUser });

    } catch (error) {
        console.error("Update Profile Error:", error);
        res.status(500).json({ success: false, message: "Update Failed" });
    }
};


// --- 4. DELETE USER (Admin) ---
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await User.delete(id);
        res.json({ success: true, message: "User Deleted Successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Delete Failed" });
    }
};



// --- UPGRADE MEMBERSHIP (FIXED) ---
exports.upgradeMembership = async (req, res) => {
    try {
        const userId = req.user.id; 
        const { planId } = req.body; 

        // 1. Validate Plan
        const plan = await Plan.findById(planId);
        if (!plan) return res.status(404).json({ success: false, message: "Plan not found" });

        // 2. Perform Update
        await User.assignPlan(userId, plan.id, plan.duration_days);

        // 3. CRITICAL: Fetch FRESH user data (Joined with Plan details)
        const updatedUser = await User.findById(userId);

        // Remove sensitive data
        if(updatedUser) {
            delete updatedUser.password;
            delete updatedUser.otp;
        }

        // 4. Send back the UPDATED user object
        res.json({ 
            success: true, 
            message: `Membership upgraded to ${plan.tier}`,
            user: updatedUser // This is what the frontend needs
        });

    } catch (error) {
        console.error("Upgrade Error:", error);
        res.status(500).json({ success: false, message: "Upgrade Failed" });
    }
};