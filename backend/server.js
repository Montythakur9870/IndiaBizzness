const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const compression = require('compression'); 
require('dotenv').config();

// --- Route Imports ---
const authRoutes = require('./routes/authRoutes');
const analyticRoutes = require('./routes/analyticsRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const subCategoryRoutes = require('./routes/subCategoryRoutes');
const userRoutes = require('./routes/userRoutes');
const planRoutes = require('./routes/planRoutes');
const cityRoutes = require('./routes/locationRoutes');
const productRoutes = require('./routes/productRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const channelPartnerRoutes = require('./routes/channelPartnerRoutes');
const requirementRoutes = require('./routes/requirementRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const bannerRoutes = require('./routes/bannerRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes'); 
const blogRoutes = require('./routes/blogRoutes');

const app = express();

// --- Middleware ---
app.use(compression());
app.use(express.json());
app.use(cors());

// --- Static Files (Images) ---
const uploadDir = path.join(__dirname, 'uploads');

// Ensure uploads folder exists
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Cache options for images
const staticOptions = {
    maxAge: '1y', 
    etag: false
};

// Access images via: http://localhost:5000/uploads/product/filename.jpg
app.use('/uploads', express.static(uploadDir, staticOptions));

// --- API Routes ---
app.use('/api/auth', authRoutes);
app.use('/api/analytics', analyticRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/subcategories', subCategoryRoutes);
app.use('/api/users', userRoutes);
app.use('/api/plans', planRoutes);
app.use('/api/location', cityRoutes);
app.use('/api/products', productRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/channel-partners', channelPartnerRoutes);
app.use('/api/requirements', requirementRoutes);
app.use('/api/feedbacks', feedbackRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/contact', enquiryRoutes); 
app.use('/api/blogs', blogRoutes);

// Test Route
app.get('/', (req, res) => {
  res.send("API is running...");
});

// --- Server Start ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});