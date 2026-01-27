const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware'); // Login Check
const upload = require('../middleware/uploadMiddleware'); 

const productUploads = upload.fields([
    { name: 'images', maxCount: 10 },
    { name: 'brochure', maxCount: 1 }
]);

// --- API ROUTES ---

// 1. Seller Routes (Protected)
// Isse sabse upar rakhein taki '/:slug' isse conflict na kare
router.get('/my-products', protect, productController.getMyProducts); 
router.post('/add', protect, productUploads, productController.addProduct);
router.put('/update/:id', protect, productUploads, productController.updateProduct);
router.delete('/delete/:id', protect, productController.deleteProduct);

// 2. Admin Routes
router.get('/admin/list', productController.getAllProductsAdmin);

// 3. Public Routes
router.get('/all', productController.getAllProducts);
router.get('/:slug', productController.getProductBySlug);

module.exports = router;