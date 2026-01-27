const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const controller = require('../controllers/subCategoryController');

// --- MULTER CONFIG ---
const cpUpload = upload.fields([
    { name: 'image', maxCount: 1 }, 
    { name: 'banner', maxCount: 1 }
]);

// --- ROUTES ---
router.get('/all', controller.getAllSubCategories);
router.get('/get/:id', controller.getSubCategoryById);
// router.get('/slug/:slug', controller.getSubCategoryBySlug); // Agar controller me slug function hai to uncomment karein

router.post('/add', cpUpload, controller.createSubCategory);
router.put('/update/:id', cpUpload, controller.updateSubCategory);
router.delete('/delete/:id', controller.deleteSubCategory);

module.exports = router;