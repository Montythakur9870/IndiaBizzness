const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const upload = require('../middleware/uploadMiddleware');

// 1. Create Blog (Image field name: 'blogImage')
router.post('/add', upload.single('blogImage'), blogController.addBlog);

// 2. Get All Blogs
router.get('/all', blogController.getAllBlogs);

router.get('/slug/:slug', blogController.getBlogBySlug);

// 3. Get Single Blog by ID
router.get('/:id', blogController.getBlogById);

// 4. Update Blog
router.put('/update/:id', upload.single('blogImage'), blogController.updateBlog);

// 5. Delete Blog
router.delete('/delete/:id', blogController.deleteBlog);

module.exports = router;