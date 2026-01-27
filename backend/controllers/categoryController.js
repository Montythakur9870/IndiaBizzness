const ParentCategory = require('../models/categoryModel');
const fs = require('fs');
const path = require('path');

// Helper: Delete File
const deleteLocalFile = (relativePath) => {
    if (!relativePath) return;
    const filePath = path.join(__dirname, '..', relativePath);
    try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (err) { console.error(err); }
};

// Helper: Generate Slug
const generateSlug = (text) => text.toString().toLowerCase().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '');

// --- 1. GET ALL ---
exports.getAllCategories = async (req, res) => {
    try {
        const { mainCategoryId, search } = req.query;
        const categories = await ParentCategory.getAll(mainCategoryId, search);
        res.status(200).json({ success: true, count: categories.length, categories });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 2. GET BY ID ---
exports.getCategoryById = async (req, res) => {
    try {
        const category = await ParentCategory.getById(req.params.id);
        if (!category) return res.status(404).json({ message: "Category Not Found" });
        res.status(200).json({ success: true, category });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 3. CREATE ---
exports.addCategory = async (req, res) => {
    try {
        const { mainCategoryId, name, description, slug, isActive, topmenu } = req.body;
        
        let imagePath = req.files?.['categoryImage']?.[0]?.path.replace(/\\/g, '/') || null;
        let bannerPath = req.files?.['categoryBanner']?.[0]?.path.replace(/\\/g, '/') || null;

        let finalSlug = slug ? generateSlug(slug) : generateSlug(name);
        
        await ParentCategory.create({
            main_category_id: mainCategoryId,
            name, 
            slug: finalSlug, 
            image: imagePath, 
            icon: bannerPath, // Map Banner -> Icon
            description,
            display_flag: (isActive === 'true' || isActive === '1') ? 1 : 0,
            topmenu: (topmenu === 'true' || topmenu === '1') ? 1 : 0
        });

        res.status(201).json({ success: true, message: "Parent Category Created" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 4. UPDATE ---
exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { mainCategoryId, name, description, slug, isActive, topmenu } = req.body;

        const oldCat = await ParentCategory.getById(id);
        if (!oldCat) return res.status(404).json({ message: "Not Found" });

        let imagePath = oldCat.image;
        if (req.files?.['categoryImage']) {
            deleteLocalFile(oldCat.image);
            imagePath = req.files['categoryImage'][0].path.replace(/\\/g, '/');
        }

        let iconPath = oldCat.icon;
        if (req.files?.['categoryBanner']) {
            deleteLocalFile(oldCat.icon);
            iconPath = req.files['categoryBanner'][0].path.replace(/\\/g, '/');
        }

        let newSlug = slug ? generateSlug(slug) : (name ? generateSlug(name) : oldCat.slug);

        await ParentCategory.update(id, {
            main_category_id: mainCategoryId || oldCat.main_category_id,
            name: name || oldCat.name,
            slug: newSlug,
            image: imagePath,
            icon: iconPath,
            description: description || oldCat.description,
            display_flag: isActive !== undefined ? ((isActive === 'true' || isActive === '1') ? 1 : 0) : oldCat.display_flag,
            topmenu: topmenu !== undefined ? ((topmenu === 'true' || topmenu === '1') ? 1 : 0) : oldCat.topmenu
        });

        res.json({ success: true, message: "Parent Category Updated" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 5. DELETE ---
exports.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const oldCat = await ParentCategory.getById(id);
        if (oldCat) {
            deleteLocalFile(oldCat.image);
            deleteLocalFile(oldCat.icon);
        }
        await ParentCategory.delete(id);
        res.json({ success: true, message: "Parent Category Deleted" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};