const express = require('express');
const router = express.Router();
const locationController = require('../controllers/locationController');
const upload = require('../middleware/uploadMiddleware'); // Multer config

// 1. Dropdowns ke liye (Public)
router.get('/countries', locationController.getCountries);
router.get('/states/:countryId', locationController.getStates);
router.get('/cities/:stateId', locationController.getCities);

// 🔥 NEW: Header Search Bar ke liye "All Cities" route
router.get('/all-cities', locationController.getAllCities);

// 2. Homepage Featured Cities ke liye (Public)
router.get('/featured-cities', locationController.getFeaturedCities);
router.get('/city/:slug', locationController.getCityBySlug);

// 3. Admin Panel (City ko Edit/Feature karne ke liye)
router.get('/search-city', locationController.searchCities);
router.put('/city/update/:id', upload.single('image'), locationController.updateCity);

module.exports = router;