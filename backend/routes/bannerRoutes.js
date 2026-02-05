const express = require('express');
const router = express.Router();
const bannerController = require('../controllers/bannerController');
const upload = require('../middleware/uploadMiddleware'); 

router.post('/add', upload.single('bannerImage'), bannerController.addBanner); // Correct
router.get('/all', bannerController.getAllBanners);
router.get('/:id', bannerController.getBannerById);
router.put('/update/:id', upload.single('bannerImage'), bannerController.updateBanner);
router.delete('/delete/:id', bannerController.deleteBanner);

module.exports = router;