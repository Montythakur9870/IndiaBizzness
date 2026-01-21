const db = require('../config/db');
const fs = require('fs');
const path = require('path');

// Helper function to delete file from local storage
const deleteLocalFile = (relativePath) => {
  if (!relativePath) return;
  // Go up one level from 'controllers' to root, then join path
  const filePath = path.join(__dirname, '..', relativePath);
  
  try {
      if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          console.log("File deleted:", relativePath);
      }
  } catch (err) {
      console.error("Error deleting file:", err);
  }
};

// --- Helper to Generate Slug ---
const generateSlug = (text) => {
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')           // Replace spaces with -
        .replace(/[^\w\-]+/g, '')       // Remove all non-word chars
        .replace(/\-\-+/g, '-')         // Replace multiple - with single -
        .replace(/^-+/, '')             // Trim - from start
        .replace(/-+$/, '');            // Trim - from end
};

// --- 1. GET ALL CATEGORIES ---
exports.getAllCategories = async (req, res) => {
  try {
    const { 
        page = 1, 
        search = '', 
        type = '', 
        isActive = '', 
        showOnHome = '', 
        limit = 20 
    } = req.query;

    const offset = (Number(page) - 1) * Number(limit);

    let query = 'SELECT * FROM categories WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM categories WHERE 1=1';
    let params = [];

    if (search) {
      query += ' AND name LIKE ?';
      countQuery += ' AND name LIKE ?';
      params.push(`%${search}%`);
    }

    if (type) {
      query += ' AND type = ?';
      countQuery += ' AND type = ?';
      params.push(type);
    }

    if (isActive !== '') {
        query += ' AND is_active = ?';
        countQuery += ' AND is_active = ?';
        params.push(isActive === 'true' || isActive === '1' ? 1 : 0);
    }

    if (showOnHome !== '') {
        query += ' AND show_on_home = ?';
        countQuery += ' AND show_on_home = ?';
        params.push(showOnHome === 'true' || showOnHome === '1' ? 1 : 0);
    }

    query += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const [categories] = await db.query(query, params);
    const [countResult] = await db.query(countQuery, params.slice(0, params.length - 2));
    
    const totalItems = countResult[0].total;
    const totalPages = Math.ceil(totalItems / limit);

    res.status(200).json({
      success: true,
      categories,
      pagination: {
        currentPage: Number(page),
        totalPages,
        totalItems,
        limit: Number(limit)
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// --- 2. GET SINGLE CATEGORY ---
exports.getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }

    res.status(200).json({
      success: true,
      category: rows[0],
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// --- 3. ADD CATEGORY ---
exports.addCategory = async (req, res) => {
  try {
    const { name, subtitle, description, slug, type, isActive, showOnHome } = req.body;
    
    // Handle Files
    let imagePath = null;
    let bannerPath = null;

    if (req.files) {
        if (req.files['categoryImage']) {
            imagePath = req.files['categoryImage'][0].path.replace(/\\/g, '/');
        }
        if (req.files['categoryBanner']) {
            bannerPath = req.files['categoryBanner'][0].path.replace(/\\/g, '/');
        }
    }

    const isActiveVal = (isActive === 'true' || isActive === '1' || isActive === true) ? 1 : 0;
    const showOnHomeVal = (showOnHome === 'true' || showOnHome === '1' || showOnHome === true) ? 1 : 0;
    
    // Slug Logic
    let finalSlug = slug ? generateSlug(slug) : generateSlug(name);

    await db.query(
      `INSERT INTO categories 
      (name, subtitle, description, slug, type, image, banner, is_active, show_on_home) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, subtitle, description, finalSlug, type || 'product', imagePath, bannerPath, isActiveVal, showOnHomeVal]
    );

    res.status(201).json({ success: true, message: "Category added successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// --- 4. UPDATE CATEGORY ---
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, subtitle, description, slug, type, isActive, showOnHome } = req.body;

    // A. Get Old Data
    const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    const oldCategory = rows[0];

    // B. Handle Images (Delete old if new uploaded)
    let imagePath = oldCategory.image;
    if (req.files && req.files['categoryImage']) {
        deleteLocalFile(oldCategory.image);
        imagePath = req.files['categoryImage'][0].path.replace(/\\/g, '/');
    }

    let bannerPath = oldCategory.banner;
    if (req.files && req.files['categoryBanner']) {
        deleteLocalFile(oldCategory.banner);
        bannerPath = req.files['categoryBanner'][0].path.replace(/\\/g, '/');
    }
    
    // C. Slug Logic
    let newSlug = oldCategory.slug;
    if (slug) {
        newSlug = generateSlug(slug); 
    } else if (name && !oldCategory.slug) {
        newSlug = generateSlug(name); 
    }

    // D. Boolean Logic
    const isActiveVal = isActive !== undefined 
        ? ((isActive === 'true' || isActive === '1' || isActive === true) ? 1 : 0) 
        : oldCategory.is_active;

    const showOnHomeVal = showOnHome !== undefined 
        ? ((showOnHome === 'true' || showOnHome === '1' || showOnHome === true) ? 1 : 0) 
        : oldCategory.show_on_home;

    // E. Database Update
    await db.query(
      `UPDATE categories SET 
       name=?, subtitle=?, description=?, slug=?, type=?, image=?, banner=?, is_active=?, show_on_home=? 
       WHERE id=?`,
      [name || oldCategory.name, 
       subtitle !== undefined ? subtitle : oldCategory.subtitle,
       description !== undefined ? description : oldCategory.description,
       newSlug, type || oldCategory.type, imagePath, bannerPath, isActiveVal, showOnHomeVal, id]
    );

    const [updatedRows] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      category: updatedRows[0],
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// --- 5. DELETE CATEGORY ---
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.query('SELECT image, banner FROM categories WHERE id = ?', [id]);
    if (rows.length === 0) return res.status(404).json({ message: "Category not found" });

    // Delete both files
    if (rows[0].image) deleteLocalFile(rows[0].image);
    if (rows[0].banner) deleteLocalFile(rows[0].banner);

    await db.query('DELETE FROM categories WHERE id = ?', [id]);

    res.status(200).json({ success: true, message: "Category deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
};