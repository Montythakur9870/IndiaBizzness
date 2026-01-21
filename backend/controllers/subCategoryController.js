const SubCategory = require('../models/subCategoryModel');
const fs = require('fs');
const path = require('path');

// --- HELPER: Delete Local File ---
// Handles full paths like 'uploads/subcategory/image.jpg'
const deleteLocalFile = (relativePath) => {
    if (!relativePath) return;
    
    // Go up one level from 'controllers' to root, then join the relative path from DB
    const filePath = path.join(__dirname, '..', relativePath);
    
    try {
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`Deleted file: ${filePath}`);
        }
    } catch (err) {
        console.error(`Error deleting file: ${filePath}`, err);
    }
};

// --- HELPER: Generate Slug ---
const generateSlug = (text) => {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-')         // Replace multiple - with single -
        .replace(/^-+/, '')             // Trim - from start
        .replace(/-+$/, '');            // Trim - from end
};

// ==========================================
//              API CONTROLLERS
// ==========================================

// --- 1. GET ALL SUB-CATEGORIES ---
exports.getAllSubCategories = async (req, res) => {
    try {
        const { page = 1, search = '', parentId = '' } = req.query;
        
        // Pass limit as 20 (or make it dynamic if needed)
        const { subcategories, total } = await SubCategory.getAll(page, 20, search, parentId);
        
        res.status(200).json({
            success: true,
            subcategories,
            pagination: {
                currentPage: Number(page),
                totalPages: Math.ceil(total / 20),
                totalItems: total
            }
        });
    } catch (error) {
        console.error("Get All Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 2. GET BY ID ---
exports.getSubCategoryById = async (req, res) => {
    try {
        const item = await SubCategory.getById(req.params.id);
        if (!item) return res.status(404).json({ message: "SubCategory not found" });
        res.json({ success: true, subCategory: item });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 3. GET BY SLUG ---
exports.getSubCategoryBySlug = async (req, res) => {
    try {
        const item = await SubCategory.getBySlug(req.params.slug);
        if (!item) return res.status(404).json({ message: "SubCategory not found" });
        res.json({ success: true, subCategory: item });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 4. ADD SUB-CATEGORY ---
exports.createSubCategory = async (req, res) => {
    try {
        // 1. Destructure all fields (including new ones)
        const { 
            category_id, name, subtitle, description, slug, 
            home_index, isActive, showOnHome, freqSearch, main20 
        } = req.body;
        
        // 2. Handle Files (Image & Banner)
        // Multer with .fields() puts files in req.files['fieldname'] array
        let imagePath = null;
        let bannerPath = null;

        if (req.files) {
            if (req.files['image']) {
                // Save path like: uploads/subcategory/123-file.jpg
                imagePath = req.files['image'][0].path.replace(/\\/g, '/');
            }
            if (req.files['banner']) {
                // Save path like: uploads/subcategorybanner/123-file.jpg
                bannerPath = req.files['banner'][0].path.replace(/\\/g, '/');
            }
        }

        // 3. Generate Slug
        let finalSlug = slug ? generateSlug(slug) : generateSlug(name);

        // 4. Convert Strings to Boolean/Int (FormData sends everything as strings)
        const is_active = (isActive === 'true' || isActive === '1') ? 1 : 0;
        const show_on_home = (showOnHome === 'true' || showOnHome === '1') ? 1 : 0;
        const is_freq = (freqSearch === 'true' || freqSearch === '1') ? 1 : 0;
        const is_main = (main20 === 'true' || main20 === '1') ? 1 : 0;

        // 5. Save to Database
        await SubCategory.create({
            category_id, 
            name, 
            subtitle, 
            description, 
            slug: finalSlug, 
            image: imagePath, 
            banner: bannerPath, 
            home_index: Number(home_index) || 0,
            is_active, 
            show_on_home, 
            is_frequently_searched: is_freq, 
            is_main_20: is_main
        });

        res.status(201).json({ success: true, message: "SubCategory Created Successfully" });

    } catch (error) {
        console.error("Create Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 5. UPDATE SUB-CATEGORY ---
exports.updateSubCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            category_id, name, subtitle, description, slug, 
            home_index, isActive, showOnHome, freqSearch, main20 
        } = req.body;

        // 1. Check if exists
        const oldItem = await SubCategory.getById(id);
        if (!oldItem) return res.status(404).json({ message: "SubCategory not found" });

        // 2. Handle Image Update
        let imagePath = oldItem.image;
        if (req.files && req.files['image']) {
            deleteLocalFile(oldItem.image); // Delete old file
            imagePath = req.files['image'][0].path.replace(/\\/g, '/'); // Set new path
        }

        // 3. Handle Banner Update
        let bannerPath = oldItem.banner;
        if (req.files && req.files['banner']) {
            deleteLocalFile(oldItem.banner); // Delete old file
            bannerPath = req.files['banner'][0].path.replace(/\\/g, '/'); // Set new path
        }

        // 4. Handle Slug Logic
        let finalSlug = oldItem.slug;
        if (slug) {
            finalSlug = generateSlug(slug); // If user provided new slug
        } else if (name && name !== oldItem.name) {
            // Optional: If name changed but slug wasn't provided, should we auto-update slug?
            // Usually keeping old slug is safer for SEO, but here we update it if explicit slug is empty.
            // finalSlug = generateSlug(name); 
        }

        // 5. Handle Boolean/Int Logic (Check for undefined to allow unchecking)
        const is_active = isActive !== undefined ? (isActive === 'true' || isActive === '1' ? 1 : 0) : oldItem.is_active;
        const show_on_home = showOnHome !== undefined ? (showOnHome === 'true' || showOnHome === '1' ? 1 : 0) : oldItem.show_on_home;
        const is_freq = freqSearch !== undefined ? (freqSearch === 'true' || freqSearch === '1' ? 1 : 0) : oldItem.is_frequently_searched;
        const is_main = main20 !== undefined ? (main20 === 'true' || main20 === '1' ? 1 : 0) : oldItem.is_main_20;

        // 6. Update Database
        await SubCategory.update(id, {
            category_id: category_id || oldItem.category_id,
            name: name || oldItem.name,
            subtitle: subtitle !== undefined ? subtitle : oldItem.subtitle,
            description: description !== undefined ? description : oldItem.description,
            slug: finalSlug,
            image: imagePath,
            banner: bannerPath,
            home_index: home_index || oldItem.home_index,
            is_active, 
            show_on_home, 
            is_frequently_searched: is_freq, 
            is_main_20: is_main
        });

        res.json({ success: true, message: "SubCategory Updated Successfully" });

    } catch (error) {
        console.error("Update Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 6. DELETE SUB-CATEGORY ---
exports.deleteSubCategory = async (req, res) => {
    try {
        const item = await SubCategory.getById(req.params.id);
        if (!item) return res.status(404).json({ message: "SubCategory not found" });

        // Delete both files if they exist
        if (item.image) deleteLocalFile(item.image);
        if (item.banner) deleteLocalFile(item.banner);
        
        await SubCategory.delete(req.params.id);
        
        res.json({ success: true, message: "Deleted Successfully" });
    } catch (error) {
        console.error("Delete Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};