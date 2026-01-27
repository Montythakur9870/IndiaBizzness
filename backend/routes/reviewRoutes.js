const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
// ✅ Centralized middleware import karein
const upload = require('../middleware/uploadMiddleware'); 

// --- PUBLIC ROUTES ---
// upload.single('image') use karein kyunki frontend se 'image' key bhej rhe hain
router.post('/', upload.single('image'), reviewController.createReview);
router.get('/public', reviewController.getPublicReviews);

// --- ADMIN ROUTES ---
router.get('/admin', reviewController.getAdminReviews);
router.patch('/:id/status', reviewController.toggleReviewStatus);
router.delete('/:id', reviewController.deleteReview);

module.exports = router;