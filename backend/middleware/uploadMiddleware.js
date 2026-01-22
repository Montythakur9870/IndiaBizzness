const multer = require('multer');
const path = require('path');
const fs = require('fs');

// --- Helper to ensure folder exists ---
const ensureFolderExists = (dir) => {
    // Check if directory exists, if not create it (recursive handles nested folders)
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir, { recursive: true });
    }
};

// --- Storage Configuration ---
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        let uploadPath = 'uploads/';

        // --- FOLDER SELECTION LOGIC ---
        switch (file.fieldname) {
            case 'categoryImage':
                uploadPath += 'category/';       // For Category Main Icon
                break;
            case 'categoryBanner':
                uploadPath += 'categorybanner/'; // For Category Banner
                break;
            case 'image':
                uploadPath += 'subcategory/';    // For SubCategory Main Icon
                break;
            case 'banner':
                uploadPath += 'subcategorybanner/'; // For SubCategory Banner
                break;
            case 'userImage':
                uploadPath += 'users/';          // For User Profile Pictures
                break;

            default:
                uploadPath += 'others/';         // Fallback folder
                break;
        }

        // Create the specific folder if it doesn't exist
        // Note: '..' moves up from 'middleware' folder to root
        ensureFolderExists(path.join(__dirname, '..', uploadPath));
        
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        // Unique Filename: Timestamp + Random Number + Extension
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// --- File Validation (Images Only) ---
const fileFilter = (req, file, cb) => {
    // Allowed extensions
    const filetypes = /jpeg|jpg|png|webp|gif/;
    // Check extension
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    // Check mime type
    const mimetype = filetypes.test(file.mimetype);

    if (mimetype && extname) {
        return cb(null, true);
    } else {
        cb(new Error('Error: Images Only! (jpeg, jpg, png, webp, gif)'));
    }
};

// --- Initialize Multer ---
const upload = multer({
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 5 }, // 5MB Limit per file
    fileFilter: fileFilter
});

module.exports = upload;