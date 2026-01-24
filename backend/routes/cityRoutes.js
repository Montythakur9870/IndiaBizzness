const express = require('express');
const router = express.Router();
const cityController = require('../controllers/cityController');
const upload = require('../middleware/uploadMiddleware'); // Multer config
const { protect } = require('../middleware/authMiddleware'); // Agar admin check lagana hai

// 1. Get All Cities (Homepage ke liye public)
router.get('/', cityController.getAllCities);
router.get('/:id', cityController.getCityById);
router.post('/add', protect, upload.single('cityImage'), cityController.addCity);
router.put('/update/:id', protect, upload.single('cityImage'), cityController.updateCity);
router.delete('/delete/:id', protect, cityController.deleteCity);

module.exports = router;