const Complaint = require('../models/complaintModel');

exports.createComplaint = async (req, res) => {
    try {
        console.log("Received Complaint Body:", req.body); // सर्वर कंसोल में चेक करें
        await Complaint.create(req.body);
        res.status(201).json({ success: true, message: "Registered!" });
    } catch (error) {
        console.error("Backend Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.getComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.getAll();
        res.json({ success: true, data: complaints });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.deleteComplaint = async (req, res) => {
    try {
        await Complaint.delete(req.params.id);
        res.json({ success: true, message: "Complaint deleted." });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};