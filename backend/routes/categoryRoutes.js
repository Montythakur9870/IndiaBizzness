const express = require('express');
const router = express.Router();
const upload = require('../middleware/uploadMiddleware'); 

const {
  getAllCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  getCategoryById
} = require('../controllers/categoryController');

// --- MULTER CONFIG ---
const catUpload = upload.fields([
    { name: 'categoryImage', maxCount: 1 }, 
    { name: 'categoryBanner', maxCount: 1 }
]);

// --- ROUTES ---
router.get('/all', getAllCategories);
router.get("/get-category/:id", getCategoryById); // Same as your old route

router.post('/add', catUpload, addCategory);
router.put('/update/:id', catUpload, updateCategory);
router.delete('/delete/:id', deleteCategory);

module.exports = router;