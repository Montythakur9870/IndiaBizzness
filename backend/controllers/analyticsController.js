// ✅ Make sure path points correctly to 'models' folder
const Analytics = require('../models/visitModel'); 

exports.trackWebsiteVisit = async (req, res) => {
    try {
        const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
        await Analytics.trackVisit(ip);
        res.status(200).json({ success: true });
    } catch (error) {
        console.error("Tracking Error:", error); // Log error for debugging
        res.status(500).json({ success: false });
    }
};

exports.getDashboardStats = async (req, res) => {
    try {
        const { period } = req.query; // 'day', 'week', 'month', 'year'
        // Default to 'week' if undefined
        const stats = await Analytics.getStats(period || 'week');
        res.status(200).json({ success: true, ...stats });
    } catch (error) {
        console.error("Stats Error:", error);
        res.status(500).json({ success: false, message: "Error fetching stats" });
    }
};