const SubCategory = require('../models/subCategoryModel');
const fs = require('fs');
const path = require('path');

const deleteLocalFile = (relativePath) => {
    if (!relativePath) return;
    const filePath = path.join(__dirname, '..', relativePath);
    try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (err) { console.error(err); }
};

const generateSlug = (text) => text.toString().toLowerCase().replace(/\s+/g, '-').replace(/[^\w\-]+/g, '').replace(/\-\-+/g, '-').replace(/^-+/, '').replace(/-+$/, '');

// --- 1. GET ALL ---
exports.getAllSubCategories = async (req, res) => {
    try {
        let { page, search, parentId, limit } = req.query;

        // Default logic
        page = parseInt(page) || 1;
        
        // Agar limit 'all' hai to waisa hi rahne do, nahi to number me convert karo
        if (limit !== 'all') {
            limit = parseInt(limit) || 20;
        }

        // Model function call
        const result = await SubCategory.getAll(page, limit, search, parentId);

        res.status(200).json({
            success: true,
            subcategories: result.data,
            pagination: {
                currentPage: page,
                // Agar 'all' hai to total pages 1 hi hoga
                totalPages: limit === 'all' ? 1 : Math.ceil(result.total / limit),
                totalRecords: result.total
            }
        });

    } catch (error) {
        console.error("Error fetching subcategories:", error);
        res.status(500).json({ success: false, message: "Server Error" });
    }
};
// --- 2. GET BY ID ---
exports.getSubCategoryById = async (req, res) => {
    try {
        const item = await SubCategory.getById(req.params.id);
        if (!item) return res.status(404).json({ message: "Not Found" });
        res.json({ success: true, subCategory: item });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

// --- 3. CREATE ---
exports.createSubCategory = async (req, res) => {
    try {
        const { category_id, name, subtitle, description, slug, home_index, isActive, showOnHome, freqSearch, main20, isPremiumOnly } = req.body;
        
        let imagePath = req.files?.['image']?.[0]?.path.replace(/\\/g, '/') || null;
        let bannerPath = req.files?.['banner']?.[0]?.path.replace(/\\/g, '/') || null;
        let finalSlug = slug ? generateSlug(slug) : generateSlug(name);

        await SubCategory.create({
            parent_id: category_id,
            name, subtitle, description, slug: finalSlug, image: imagePath, banner: bannerPath,
            home_index: Number(home_index) || 0,
            display_flag: (isActive === 'true' || isActive === '1') ? 1 : 0,
            show_on_home: (showOnHome === 'true' || showOnHome === '1') ? 1 : 0,
            is_frequently_searched: (freqSearch === 'true' || freqSearch === '1') ? 1 : 0,
            is_main_20: (main20 === 'true' || main20 === '1') ? 1 : 0,
            is_premium_only: (isPremiumOnly === 'true' || isPremiumOnly === '1') ? 1 : 0
        });

        res.status(201).json({ success: true, message: "SubCategory Created" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};


const toBoolInt = (val) => {
    if (val === 'true' || val === '1' || val === true || val === 1) return 1;
    return 0;
};



// --- 4. UPDATE ---
exports.updateSubCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            category_id, name, subtitle, description, slug, home_index, 
            isActive, showOnHome, freqSearch, main20, isPremiumOnly 
        } = req.body;

        const oldItem = await SubCategory.getById(id);
        if (!oldItem) return res.status(404).json({ message: "Not found" });

        // ... (Image handling code same) ...
        let imagePath = oldItem.image;
        let bannerPath = oldItem.banner;
        // ... (File delete/replace logic) ...

        let finalSlug = slug ? generateSlug(slug) : (name ? generateSlug(name) : oldItem.slug);

        await SubCategory.update(id, {
            parent_id: category_id || oldItem.parent_id,
            name: name || oldItem.name,
            subtitle: subtitle !== undefined ? subtitle : oldItem.subtitle,
            description: description !== undefined ? description : oldItem.description,
            slug: finalSlug, 
            image: imagePath, 
            banner: bannerPath,
            home_index: home_index !== undefined ? Number(home_index) : oldItem.home_index,
            
            // ✅ Updated: Map isActive -> is_active
            isActive: isActive !== undefined ? toBoolInt(isActive) : oldItem.is_active,
            
            showOnHome: showOnHome !== undefined ? toBoolInt(showOnHome) : oldItem.show_on_home,
            freqSearch: freqSearch !== undefined ? toBoolInt(freqSearch) : oldItem.is_frequently_searched,
            main20: main20 !== undefined ? toBoolInt(main20) : oldItem.is_main_20,
            isPremiumOnly: isPremiumOnly !== undefined ? toBoolInt(isPremiumOnly) : oldItem.is_premium_only
        });

        res.json({ success: true, message: "SubCategory Updated" });
    } catch (error) {
        console.error("Update Error:", error);
        res.status(500).json({ success: false, error: error.message });
    }
};

// ... (delete logic same) ...
// --- 5. DELETE ---
exports.deleteSubCategory = async (req, res) => {
    try {
        const item = await SubCategory.getById(req.params.id);
        if (!item) return res.status(404).json({ message: "Not found" });
        if (item.image) deleteLocalFile(item.image);
        if (item.banner) deleteLocalFile(item.banner);
        await SubCategory.delete(req.params.id);
        res.json({ success: true, message: "SubCategory Deleted" });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};