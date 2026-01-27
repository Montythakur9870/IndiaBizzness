const Review = require('../models/reviewModel');
const fs = require('fs');
const path = require('path');

// Helper to delete local file
const deleteLocalFile = (relativePath) => {
    if (!relativePath) return;
    const filePath = path.join(__dirname, '..', relativePath);
    try { 
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath); 
    } catch (err) { 
        console.error("File deletion error:", err); 
    }
};

// --- 1. CREATE REVIEW ---
exports.createReview = async (req, res) => {
    try {
        const { name, rating, message, city } = req.body; // ✅ Extract city from body
        let imagePath = req.file ? req.file.path.replace(/\\/g, '/') : '';

        await Review.create({
            name,
            rating: Number(rating),
            message,
            city, // ✅ Pass city to model
            image: imagePath
        });

        res.status(201).json({ 
            success: true, 
            message: "Review submitted! Waiting for approval." 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 2. GET PUBLIC REVIEWS ---
exports.getPublicReviews = async (req, res) => {
    try {
        const reviews = await Review.getPublic();
        res.json({ success: true, reviews });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 3. GET ADMIN REVIEWS ---
exports.getAdminReviews = async (req, res) => {
    try {
        const reviews = await Review.getAllAdmin();
        res.json({ success: true, reviews });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 4. TOGGLE APPROVAL STATUS ---
exports.toggleReviewStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const review = await Review.getById(id);
        if (!review) return res.status(404).json({ message: "Review not found" });

        await Review.toggleStatus(id, review.is_approved);
        res.json({ success: true, message: "Status updated successfully" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 5. DELETE REVIEW ---
exports.deleteReview = async (req, res) => {
    try {
        const { id } = req.params;
        const review = await Review.getById(id);
        if (!review) return res.status(404).json({ message: "Review not found" });

        if (review.image) deleteLocalFile(review.image);
        await Review.delete(id);

        res.json({ success: true, message: "Review deleted successfully" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};