// backend/server.js
const express = require('express');
const cors = require('cors');
// In your server.js or app.js
const path = require('path');


require('dotenv').config();
// --- DEBUGGING LOGS (Is code ko connection ke upar paste karein) ---
console.log("-------------------------------------");
console.log("Testing Database Credentials:");
console.log("DB_HOST:", process.env.DB_HOST);
console.log("DB_USER:", process.env.DB_USER);
console.log("DB_PASS:", process.env.DB_PASS ? "Yes (Loaded)" : "NO (Missing/Undefined)");
console.log("DB_NAME:", process.env.DB_NAME);
console.log("-------------------------------------");

// Routes import karein
const authRoutes = require('./routes/authRoutes');
const analyticRoutes = require('./routes/analyticsRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const subCategoryRoutes = require('./routes/subCategoryRoutes');
const userRoutes = require('./routes/userRoutes');
const planRoutes = require('./routes/planRoutes');

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

const fs = require('fs');
const uploadDir = path.join(__dirname, 'uploads');

// Folder nahi hai to bana lo
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

app.use('/uploads', express.static(uploadDir));

// Routes use karein
app.use('/api/auth', authRoutes);
app.use('/api/analytics', analyticRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/subcategories', subCategoryRoutes);
app.use('/api/users', userRoutes);
app.use('/api/plans', planRoutes);

// Test Route
app.get('/', (req, res) => {
  res.send("API is running...");
});

// Server Start
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});