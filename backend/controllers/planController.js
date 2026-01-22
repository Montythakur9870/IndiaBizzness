const Plan = require('../models/planModel');

// --- PUBLIC / USER API ---
exports.getPlans = async (req, res) => {
    try {
        const plans = await Plan.getAllActive();
        res.json({ success: true, plans });
    } catch (error) {
        res.status(500).json({ message: "Error fetching plans" });
    }
};

// --- ADMIN APIs ---
exports.createPlan = async (req, res) => {
    try {
        // req.body se data lo
        await Plan.create(req.body);
        res.status(201).json({ success: true, message: "Plan Created Successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error creating plan" });
    }
};

exports.updatePlan = async (req, res) => {
    try {
        await Plan.update(req.params.id, req.body);
        res.json({ success: true, message: "Plan Updated" });
    } catch (error) {
        res.status(500).json({ message: "Error updating plan" });
    }
};

exports.deletePlan = async (req, res) => {
    try {
        await Plan.delete(req.params.id);
        res.json({ success: true, message: "Plan Deleted" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting plan" });
    }
};