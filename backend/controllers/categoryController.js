const ParentCategory = require('../models/categoryModel');
const fs = require('fs');
const path = require('path');

// Helpers
const toBoolInt = (val) => (val === 'true' || val === '1' || val === true || val === 1 ? 1 : 0);

const deleteLocalFile = (relativePath) => {
    if (!relativePath) return;
    const filePath = path.join(__dirname, '..', relativePath);
    try { 
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath); 
    } catch (err) { console.error("File deletion error:", err); }
};

const generateSlug = (text) => 
    text.toString().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');

// Get All
exports.getAllCategories = async (req, res) => {
    try {
        let { page, search, status, limit } = req.query;
        page = parseInt(page) || 1;
        let limitVal = limit === 'all' ? 'all' : (parseInt(limit) || 20);

        const result = await ParentCategory.getAll(page, limitVal, search, status);

        res.status(200).json({
            success: true,
            categories: result.categories,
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

// Get By ID
exports.getCategoryById = async (req, res) => {
    try {
        const category = await ParentCategory.getById(req.params.id);
        if (!category) return res.status(404).json({ success: false, message: "Category Not Found" });
        res.status(200).json({ success: true, category });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// Get By Slug
exports.getCategoryBySlug = async (req, res) => {
    try {
        const category = await ParentCategory.getBySlug(req.params.slug);
        if (!category) return res.status(404).json({ success: false, message: "Category Not Found" });
        res.status(200).json({ success: true, category });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// ✅ CREATE CATEGORY
exports.createCategory = async (req, res) => {
    try {
        const { name, slug, description, type, is_active, show_on_home, home_sort_index } = req.body;

        // Files handle karo (agar nahi hai to null)
        let imagePath = req.files?.['image']?.[0]?.path.replace(/\\/g, '/') || null;
        let iconPath = req.files?.['icon']?.[0]?.path.replace(/\\/g, '/') || null;

        let finalSlug = slug ? generateSlug(slug) : generateSlug(name);

        await ParentCategory.create({
            name,
            slug: finalSlug,
            description: description || null,
            type: type || 'product',
            image: imagePath,
            icon: iconPath,
            is_active: toBoolInt(is_active),
            show_on_home: toBoolInt(show_on_home),
            // 🔥 FIX: Passing Sort Index
            home_sort_index: home_sort_index ? parseInt(home_sort_index) : 999 
        });

        res.status(201).json({ success: true, message: "Category Created Successfully" });
    } catch (error) {
        console.error("Create Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// ✅ UPDATE CATEGORY
exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, slug, description, type, is_active, show_on_home, home_sort_index } = req.body;

        const oldCategory = await ParentCategory.getById(id);
        if (!oldCategory) return res.status(404).json({ message: "Category not found" });

        // Update logic for files
        let imagePath = undefined; 
        let iconPath = undefined;

        if (req.files?.['image']) {
            if (oldCategory.image) deleteLocalFile(oldCategory.image);
            imagePath = req.files['image'][0].path.replace(/\\/g, '/');
        }

        if (req.files?.['icon']) {
            if (oldCategory.icon) deleteLocalFile(oldCategory.icon);
            iconPath = req.files['icon'][0].path.replace(/\\/g, '/');
        }

        let finalSlug = slug ? generateSlug(slug) : (name ? generateSlug(name) : oldCategory.slug);

        await ParentCategory.update(id, {
            name: name || oldCategory.name,
            slug: finalSlug,
            description: description !== undefined ? (description || null) : oldCategory.description,
            type: type || oldCategory.type,
            image: imagePath,
            icon: iconPath,
            is_active: is_active !== undefined ? toBoolInt(is_active) : oldCategory.is_active,
            show_on_home: show_on_home !== undefined ? toBoolInt(show_on_home) : oldCategory.show_on_home,
            // 🔥 FIX: Updating Sort Index
            home_sort_index: home_sort_index !== undefined ? parseInt(home_sort_index) : oldCategory.home_sort_index
        });

        res.json({ success: true, message: "Category Updated Successfully" });
    } catch (error) {
        console.error("Update Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// DELETE CATEGORY
exports.deleteCategory = async (req, res) => {
    try {
        const category = await ParentCategory.getById(req.params.id);
        if (!category) return res.status(404).json({ message: "Category not found" });

        if (category.image) deleteLocalFile(category.image);
        if (category.icon) deleteLocalFile(category.icon);

        await ParentCategory.delete(req.params.id);
        res.json({ success: true, message: "Category Deleted Successfully" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};