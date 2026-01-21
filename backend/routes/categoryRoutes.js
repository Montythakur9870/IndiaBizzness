const express = require('express');
const router = express.Router();

// --- IMPORT MIDDLEWARE ---
const upload = require('../middleware/uploadMiddleware'); 

const {
  getAllCategories,
  addCategory,
  updateCategory,
  deleteCategory,
  getCategoryById
} = require('../controllers/categoryController');

// --- ROUTES ---
router.get('/all', getAllCategories);
router.get("/get-category/:id", getCategoryById);

// Middleware Configuration for Multiple Files
const catUpload = upload.fields([
    { name: 'categoryImage', maxCount: 1 }, 
    { name: 'categoryBanner', maxCount: 1 }
]);

// Routes with Middleware
router.post('/add', catUpload, addCategory);
router.put('/update/:id', catUpload, updateCategory);

router.delete('/delete/:id', deleteCategory);

module.exports = router;