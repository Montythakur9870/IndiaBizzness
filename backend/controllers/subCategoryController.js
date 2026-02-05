const SubCategory = require('../models/subCategoryModel');
const fs = require('fs');
const path = require('path');

// Helper to delete local files
const deleteLocalFile = (relativePath) => {
    if (!relativePath) return;
    const filePath = path.join(__dirname, '..', relativePath);
    try { 
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath); 
    } catch (err) { 
        console.error("File deletion error:", err); 
    }
};

// Slug Generator
const generateSlug = (text) => 
    text.toString().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');

const toBoolInt = (val) => (val === 'true' || val === '1' || val === true || val === 1 ? 1 : 0);

// --- 1. GET ALL ---
exports.getAllSubCategories = async (req, res) => {
    try {
        let { page, search, categoryId, limit } = req.query;
        page = parseInt(page) || 1;
        let limitVal = limit === 'all' ? 'all' : (parseInt(limit) || 20);

        const result = await SubCategory.getAll(page, limitVal, search, categoryId);

        res.status(200).json({
            success: true,
            subcategories: result.data,
            pagination: {
                currentPage: page,
                totalPages: limitVal === 'all' ? 1 : Math.ceil(result.total / limitVal),
                totalRecords: result.total
            }
        });
    } catch (error) {
        console.error("Controller Error:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};

// --- 2. GET BY ID ---
exports.getSubCategoryById = async (req, res) => {
    try {
        const item = await SubCategory.getById(req.params.id);
        if (!item) return res.status(404).json({ success: false, message: "Not Found" });
        res.json({ success: true, subCategory: item });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 3. GET BY SLUG ---
exports.getSubCategoryBySlug = async (req, res) => {
    try {
        const subCategory = await SubCategory.getBySlug(req.params.slug);
        if (!subCategory) return res.status(404).json({ success: false, message: "Not Found" });
        res.status(200).json({ success: true, subCategory });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 4. CREATE ---
exports.createSubCategory = async (req, res) => {
    try {
        const { 
            category_id, name, subtitle, description, slug, 
            sort_order, isActive, showOnHome, freqSearch, main20, isPremiumOnly 
        } = req.body;
        
        let imagePath = req.files?.['image']?.[0]?.path.replace(/\\/g, '/') || null;
        let bannerPath = req.files?.['banner']?.[0]?.path.replace(/\\/g, '/') || null;
        let finalSlug = slug ? generateSlug(slug) : generateSlug(name);

        await SubCategory.create({
            category_id,
            name, 
            subtitle, 
            description, 
            slug: finalSlug, 
            image: imagePath, 
            banner: bannerPath,
            sort_order: Number(sort_order) || 0,
            is_active: toBoolInt(isActive),
            show_on_home: toBoolInt(showOnHome),
            is_featured: toBoolInt(freqSearch),
            is_top: toBoolInt(main20),
            is_premium: toBoolInt(isPremiumOnly)
        });

        res.status(201).json({ success: true, message: "SubCategory Created" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 5. UPDATE ---
exports.updateSubCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            category_id, name, subtitle, description, slug, 
            sort_order, isActive, showOnHome, freqSearch, main20, isPremiumOnly 
        } = req.body;

        const oldItem = await SubCategory.getById(id);
        if (!oldItem) return res.status(404).json({ message: "Not found" });

        let imagePath = oldItem.image;
        let bannerPath = oldItem.banner;

        if (req.files?.['image']) {
            if (oldItem.image) deleteLocalFile(oldItem.image);
            imagePath = req.files['image'][0].path.replace(/\\/g, '/');
        }
        if (req.files?.['banner']) {
            if (oldItem.banner) deleteLocalFile(oldItem.banner);
            bannerPath = req.files['banner'][0].path.replace(/\\/g, '/');
        }

        let finalSlug = slug ? generateSlug(slug) : (name ? generateSlug(name) : oldItem.slug);

        await SubCategory.update(id, {
            category_id: category_id || oldItem.category_id,
            name: name || oldItem.name,
            subtitle: subtitle !== undefined ? subtitle : oldItem.subtitle,
            description: description !== undefined ? description : oldItem.description,
            slug: finalSlug, 
            image: imagePath, 
            banner: bannerPath,
            sort_order: sort_order !== undefined ? Number(sort_order) : oldItem.sort_order,
            is_active: isActive !== undefined ? toBoolInt(isActive) : oldItem.is_active,
            show_on_home: showOnHome !== undefined ? toBoolInt(showOnHome) : oldItem.show_on_home,
            is_featured: freqSearch !== undefined ? toBoolInt(freqSearch) : oldItem.is_featured,
            is_top: main20 !== undefined ? toBoolInt(main20) : oldItem.is_top,
            is_premium: isPremiumOnly !== undefined ? toBoolInt(isPremiumOnly) : oldItem.is_premium
        });

        res.json({ success: true, message: "Updated Successfully" });
    } catch (error) {
        console.error("Update Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 6. DELETE ---
exports.deleteSubCategory = async (req, res) => {
    try {
        const item = await SubCategory.getById(req.params.id);
        if (!item) return res.status(404).json({ message: "Not found" });

        if (item.image) deleteLocalFile(item.image);
        if (item.banner) deleteLocalFile(item.banner);

        await SubCategory.delete(req.params.id);
        res.json({ success: true, message: "Deleted Successfully" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};