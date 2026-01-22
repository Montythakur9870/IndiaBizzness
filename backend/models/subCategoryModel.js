const db = require('../config/db');

class SubCategory {
  static async getAll(page = 1, limit = 20, search = '', parentId = '') {
    const offset = (page - 1) * limit;
    let params = [];
    
    let query = `
        SELECT s.*, c.name as parent_category_name 
        FROM subcategories s 
        LEFT JOIN categories c ON s.category_id = c.id 
        WHERE 1=1
    `;

    if (search) {
        query += ` AND (s.name LIKE ? OR c.name LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`);
    }
    if (parentId) {
        query += ` AND s.category_id = ?`;
        params.push(parentId);
    }

    query += ` ORDER BY s.id DESC LIMIT ? OFFSET ?`;
    params.push(Number(limit), Number(offset));

    const [rows] = await db.query(query, params);
    const [countResult] = await db.query('SELECT COUNT(*) as total FROM subcategories');
    
    return { subcategories: rows, total: countResult[0].total };
  }

  static async getById(id) {
    const [rows] = await db.query('SELECT * FROM subcategories WHERE id = ?', [id]);
    return rows[0];
  }

  static async getBySlug(slug) {
    const [rows] = await db.query('SELECT * FROM subcategories WHERE slug = ?', [slug]);
    return rows[0];
  }

  // --- CREATE (Updated with is_premium_only) ---
  static async create(data) {
    const { 
        category_id, name, subtitle, description, slug, image, banner, 
        home_index, is_active, show_on_home, is_frequently_searched, is_main_20, 
        is_premium_only // <--- New Field
    } = data;

    return db.query(
      `INSERT INTO subcategories 
      (category_id, name, subtitle, description, slug, image, banner, home_index, is_active, show_on_home, is_frequently_searched, is_main_20, is_premium_only) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [category_id, name, subtitle, description, slug, image, banner, home_index, is_active, show_on_home, is_frequently_searched, is_main_20, is_premium_only]
    );
  }

  // --- UPDATE (Updated with is_premium_only) ---
  static async update(id, data) {
    const { 
        category_id, name, subtitle, description, slug, image, banner, 
        home_index, is_active, show_on_home, is_frequently_searched, is_main_20, 
        is_premium_only // <--- New Field
    } = data;

    return db.query(
      `UPDATE subcategories SET 
      category_id=?, name=?, subtitle=?, description=?, slug=?, image=?, banner=?, 
      home_index=?, is_active=?, show_on_home=?, is_frequently_searched=?, is_main_20=?, is_premium_only=? 
      WHERE id=?`,
      [category_id, name, subtitle, description, slug, image, banner, home_index, is_active, show_on_home, is_frequently_searched, is_main_20, is_premium_only, id]
    );
  }

  static async delete(id) {
    return db.query('DELETE FROM subcategories WHERE id = ?', [id]);
  }
}

module.exports = SubCategory;