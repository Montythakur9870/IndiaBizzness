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

// --- 2. UPDATE USER DETAILS (Admin) ---
exports.updateUserByAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body; 
        // e.g. { membershipType: 'gold', credits: 50, isPremium: 1 }

        await User.updateUser(id, updates);
        
        // Fetch updated user to return
        const updatedUser = await User.findById(id);
        res.json({ success: true, message: "User Updated Successfully", user: updatedUser });
    } catch (error) {
        res.status(500).json({ success: false, message: "Update Failed" });
    }
};

// --- 3. DELETE USER ---
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await User.delete(id);
        res.json({ success: true, message: "User Deleted Successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Delete Failed" });
    }
};