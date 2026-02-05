const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware'); 

const {
  getAllCategories,
  getCategoryById,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');

// ✅ FIX: Names must match exactly what Frontend sends ('image' & 'icon')
const catUpload = upload.fields([
    { name: 'image', maxCount: 1 }, 
    { name: 'icon', maxCount: 1 }
]);

router.get('/all', getAllCategories);
router.get("/get-category/:id", getCategoryById);
router.get("/slug/:slug", getCategoryBySlug);

// ✅ Add Middleware Here
router.post('/add', catUpload, createCategory);
router.put('/update/:id', catUpload, updateCategory);
router.delete('/delete/:id', deleteCategory);

module.exports = router;