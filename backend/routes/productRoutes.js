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
router.get('/my-products', protect, productController.getMyProducts); 
router.post('/add', protect, productUploads, productController.addProduct);
router.put('/update/:id', protect, productUploads, productController.updateProduct);
router.delete('/delete/:id', protect, productController.deleteProduct);

// 2. Admin Routes
router.get('/admin/list', productController.getAllProductsAdmin);
// 🔥 Admin Toggle Route (Top Deal Update)
router.put('/admin/top-deal/:id', protect, productController.toggleTopDeal);
router.put('/admin/verify/:id', protect, productController.verifyProduct); 
router.delete('/admin/delete/:id', protect, productController.deleteProduct);

// 3. Public Routes (Order Matters!)

// ✅ NEW ROUTE: इसे सबसे ऊपर रखें (/:slug से पहले)
// अगर यह नीचे होगा, तो "/:slug" इसे "top-deals" नाम का प्रोडक्ट समझ लेगा और 404 देगा।
router.get('/top-deals', productController.getTopDeals); 

router.get('/all', productController.getAllProducts);

// ⚠️ IMPORTANT: यह Route हमेशा सबसे नीचे होना चाहिए
router.get('/:slug', productController.getProductBySlug);

module.exports = router;