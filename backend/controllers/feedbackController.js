const db = require('../config/db'); // आपका mysql2 connection pool

// 1. POST - Create Feedback
exports.createFeedback = async (req, res) => {
    const { name, companyName, mobile, email, place, message } = req.body;
    const sql = "INSERT INTO feedbacks (name, companyName, mobile, email, place, message) VALUES (?, ?, ?, ?, ?, ?)";
    
    try {
        const [result] = await db.query(sql, [name, companyName, mobile, email, place, message]);
        res.status(201).json({ success: true, message: "Feedback submitted", id: result.insertId });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// 2. GET ALL - Get All Feedbacks
exports.getAllFeedbacks = async (req, res) => {
    const sql = "SELECT * FROM feedbacks ORDER BY created_at DESC";
    try {
        const [rows] = await db.query(sql);
        res.status(200).json({ success: true, count: rows.length, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// 3. GET BY ID - Single Feedback
exports.getFeedbackById = async (req, res) => {
    const sql = "SELECT * FROM feedbacks WHERE id = ?";
    try {
        const [rows] = await db.query(sql, [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ success: false, message: "Not found" });
        res.status(200).json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// 4. PUT - Update Feedback
exports.updateFeedback = async (req, res) => {
    const { id } = req.params;
    const { name, companyName, mobile, email, place, message } = req.body;
    const sql = "UPDATE feedbacks SET name=?, companyName=?, mobile=?, email=?, place=?, message=? WHERE id=?";
    
    try {
        const [result] = await db.query(sql, [name, companyName, mobile, email, place, message, id]);
        if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Not found" });
        res.status(200).json({ success: true, message: "Feedback updated" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// 5. DELETE - Remove Feedback
exports.deleteFeedback = async (req, res) => {
    const sql = "DELETE FROM feedbacks WHERE id = ?";
    try {
        const [result] = await db.query(sql, [req.params.id]);
        if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Not found" });
        res.status(200).json({ success: true, message: "Feedback deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};