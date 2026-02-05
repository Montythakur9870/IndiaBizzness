const Plan = require('../models/planModel');

// Public: Get Active Plans
exports.getPublicPlans = async (req, res) => {
    try {
        // मॉडल के फंक्शन को कॉल करें, सीधे db.query न करें
        const plans = await Plan.getAllActive(); 
        res.json({ success: true, plans });
    } catch (error) {
        console.error("Public Plan Error:", error);
        res.status(500).json({ success: false, message: "Error fetching plans" });
    }
};

// Admin: Get All Plans
exports.getAllPlansAdmin = async (req, res) => {
    try {
        const plans = await Plan.getAllAdmin();
        res.json({ success: true, plans });
    } catch (error) {
        console.error("Admin Plan Error:", error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// Admin: Create Plan
exports.createPlan = async (req, res) => {
    try {
        // Frontend CamelCase (durationDays) भेज रहा है, मॉडल उसे हैंडल करेगा
        await Plan.create(req.body);
        res.status(201).json({ success: true, message: "Plan Created Successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Error creating plan" });
    }
};

// Admin: Update Plan
exports.updatePlan = async (req, res) => {
    try {
        await Plan.update(req.params.id, req.body);
        res.json({ success: true, message: "Plan Updated Successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error updating plan" });
    }
};

// Admin: Delete Plan
exports.deletePlan = async (req, res) => {
    try {
        await Plan.delete(req.params.id);
        res.json({ success: true, message: "Plan Deleted Successfully" });
    } catch (error) {
        res.status(500).json({ success: false, message: "Error deleting plan" });
    }
};

// Admin: Get Single Plan
exports.getPlanById = async (req, res) => {
    try {
        const plan = await Plan.findById(req.params.id);
        if (!plan) return res.status(404).json({ message: "Plan not found" });
        res.json({ success: true, plan });
    } catch (error) {
        res.status(500).json({ success: false, message: "Server Error" });
    }
};