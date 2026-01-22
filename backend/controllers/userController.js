const User = require('../models/userModel');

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

// --- 2. UPDATE PROFILE (User Dashboard) ---
// This handles the form from UserProfile.jsx
exports.updateUserProfile = async (req, res) => {
    try {
        const userId = req.user.id; // From Middleware
        const body = req.body;
        let userImage = null;

        // Handle Image Upload
        if (req.files && req.files['userImage']) {
            userImage = req.files['userImage'][0].path.replace(/\\/g, '/');
        }

        // Mapping Frontend (camelCase) to DB (snake_case)
        const dbData = {
            // Personal
            name: body.fullName,
            phone: body.mobileNumber,
            alt_phone: body.alternativeNumber,
            alt_email: body.alternateEmailId,
            
            // Business
            company_name: body.companyName,
            gst_number: body.gstNumber,
            business_category: body.businessCategory,
            other_business_type: body.otherBusinessType,
            website: body.website,
            description: body.description,
            main_products: body.mainProducts,
            company_details: body.companyDetails,

            // Addresses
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

        if (userImage) {
            dbData.user_image = userImage;
        }

        await User.updateProfile(userId, dbData);
        
        // Fetch updated user to return to frontend context
        const updatedUser = await User.findById(userId);
        delete updatedUser.password;
        delete updatedUser.otp;

        res.json({ success: true, message: "Profile Updated", user: updatedUser });

    } catch (error) {
        console.error("Update Profile Error:", error);
        res.status(500).json({ success: false, message: "Update Failed" });
    }
};

// --- 3. DELETE USER (Admin) ---
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await User.delete(id);
        res.json({ success: true, message: "User Deleted Successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Delete Failed" });
    }
};