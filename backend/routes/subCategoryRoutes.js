const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware');
const controller = require('../controllers/subCategoryController');

// --- READ ROUTES ---
router.get('/all', controller.getAllSubCategories);
router.get('/get/:id', controller.getSubCategoryById);
router.get('/slug/:slug', controller.getSubCategoryBySlug);

// --- FILE UPLOAD CONFIG ---
// Allow uploading 'image' (Icon) and 'banner' in the same request
const cpUpload = upload.fields([
    { name: 'image', maxCount: 1 }, 
    { name: 'banner', maxCount: 1 }
]);

// --- WRITE ROUTES ---
router.post('/add', cpUpload, controller.createSubCategory);
router.put('/update/:id', cpUpload, controller.updateSubCategory);
router.delete('/delete/:id', controller.deleteSubCategory);

module.exports = router;