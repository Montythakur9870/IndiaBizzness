const multer = require('multer');
const path = require('path');
const fs = require('fs');

const ensureFolderExists = (dir) => {
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir, { recursive: true });
    }
};

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        let uploadPath = 'uploads/';

        switch (file.fieldname) {
            case 'categoryImage':
                uploadPath += 'category/';
                break;
            case 'categoryBanner':
                uploadPath += 'categorybanner/';
                break;
            
            // ✅ Updated Logic for Image Field
            case 'image':
                // Agar URL me 'reviews' hai to reviews folder me dalo
                if (req.originalUrl.includes('reviews')) {
                    uploadPath += 'reviews/';
                } else {
                    uploadPath += 'subcategory/';
                }
                break;

            case 'banner':
                uploadPath += 'subcategorybanner/';
                break;
            case 'userImage':
                uploadPath += 'users/';
                break;
            case 'cityImage':
                uploadPath += 'cities/';
                break;
            case 'images':
                uploadPath += 'products/';
                break;
            case 'brochure':
                uploadPath += 'brochures/';
                break;
            default:
                uploadPath += 'others/';
                break;
        }

        ensureFolderExists(path.join(__dirname, '..', uploadPath));
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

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
    limits: { fileSize: 1024 * 1024 * 10 },
    fileFilter: fileFilter
});

module.exports = upload;