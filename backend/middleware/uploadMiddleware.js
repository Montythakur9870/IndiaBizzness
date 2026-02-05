const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Helper function to ensure folder exists
const ensureFolderExists = (dir) => {
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir, { recursive: true });
    }
};

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        let uploadPath = 'uploads/';

        switch (file.fieldname) {
    case 'bannerImage': // Correct
        uploadPath += 'homebanner/';
        break;

            case 'categoryImage':
            case 'categoryBanner':
            case 'banner': 
            case 'icon': 
                uploadPath += 'categoryimages/';
                break;

            case 'image':
                if (req.originalUrl.includes('reviews')) {
                    uploadPath += 'reviews/';
                } else {
                    uploadPath += 'categoryimages/';
                }
                break;

            case 'userImage':
                uploadPath += 'users/';
                break;

            case 'cityImage':
                uploadPath += 'cities/';
                break;

            case 'images': 
                uploadPath += 'product/';
                break;

            case 'brochure':
                uploadPath += 'brochures/';
                break;
            
            // Default
            default:
                uploadPath += 'others/';
                break;
        }

        // Folder ensure karein aur path set karein
        ensureFolderExists(path.join(__dirname, '..', uploadPath));
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        // Unique Filename: Timestamp + Random Number + Extension
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

// File Validation
const fileFilter = (req, file, cb) => {
    if (file.fieldname === 'brochure') {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Error: Brochure must be a PDF file!'));
        }
    } else {
        const filetypes = /jpeg|jpg|png|webp|gif/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (mimetype && extname) {
            cb(null, true);
        } else {
            cb(new Error('Error: Images Only! (jpeg, jpg, png, webp, gif)'));
        }
    }
};

const upload = multer({
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 2 }, // 🔥 Limit: 2MB (Strictly enforced here)
    fileFilter: fileFilter
});

module.exports = upload;