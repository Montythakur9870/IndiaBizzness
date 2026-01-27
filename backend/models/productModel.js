const db = require("../config/db");

class Product {
  static async getAll(page = 1, limit = 20, filters = {}) {
    try {
      const offset = (page - 1) * limit;
      let params = [];
      let sql = `SELECT * FROM sell_prd WHERE 1=1`;

      if (filters.search) {
        sql += ` AND name LIKE ?`;
        params.push(`%${filters.search}%`);
      }
      if (filters.subcategory) {
        sql += ` AND cat = ?`;
        params.push(filters.subcategory);
      }
      if (filters.category) {
        sql += ` AND categ = ?`;
        params.push(filters.category);
      }
      if (filters.city) {
        sql += ` AND location LIKE ?`;
        params.push(`%${filters.city}%`);
      }

      sql += ` ORDER BY id DESC LIMIT ? OFFSET ?`;
      params.push(Number(limit), Number(offset));

      const [rows] = await db.query(sql, params);

      let countSql = `SELECT COUNT(*) as total FROM sell_prd WHERE 1=1`;
      let countParams = [];

      if (filters.search) {
        countSql += ` AND name LIKE ?`;
        countParams.push(`%${filters.search}%`);
      }
      if (filters.subcategory) {
        countSql += ` AND cat = ?`;
        countParams.push(filters.subcategory);
      }
      if (filters.category) {
        countSql += ` AND categ = ?`;
        countParams.push(filters.category);
      }
      if (filters.city) {
        countSql += ` AND location LIKE ?`;
        countParams.push(`%${filters.city}%`);
      }

      const [countResult] = await db.query(countSql, countParams);

      return { products: rows, total: countResult[0]?.total || 0 };
    } catch (error) {
      throw error;
    }
  }

  static async getAdminAll(page = 1, limit = 20, search = '', status = 'all') {
    try {
      const offset = (page - 1) * limit;
      
      let sql = `
          SELECT p.*, 
          p.name as seller_name, 
          p.cmp as company_name,
          p.user_id as seller_id
          FROM sell_prd p
          WHERE 1=1
      `;
      let params = [];

      if (search) {
        sql += ` AND (p.pname LIKE ? OR p.name LIKE ? OR p.cmp LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }

      if (status === 'active') {
        sql += ` AND p.prd_ok = 'ok'`; 
      } else if (status === 'inactive') {
        sql += ` AND p.prd_ok != 'ok'`;
      }

      sql += ` ORDER BY p.id DESC LIMIT ? OFFSET ?`;
      params.push(Number(limit), Number(offset));

      const [rows] = await db.query(sql, params);

      let countSql = `SELECT COUNT(*) as total FROM sell_prd p WHERE 1=1`;
      let countParams = [];

      if (search) {
        countSql += ` AND (p.pname LIKE ? OR p.name LIKE ? OR p.cmp LIKE ?)`;
        countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }
      if (status === 'active') { countSql += ` AND p.prd_ok = 'ok'`; } 
      else if (status === 'inactive') { countSql += ` AND p.prd_ok != 'ok'`; }

      const [countResult] = await db.query(countSql, countParams);

      return { products: rows, total: countResult[0]?.total || 0 };

    } catch (error) {
      throw error;
    }
  }

  static async getMyProducts(userId) {
    try {
      let sql = `SELECT * FROM sell_prd WHERE user_id = ? ORDER BY id DESC`;
      const [rows] = await db.query(sql, [userId]);
      return rows;
    } catch (error) {
      throw error;
    }
  }

  static async findBySlugOrId(identifier) {
    try {
      let sql = `SELECT * FROM sell_prd WHERE slug = ? OR cslug = ?`;
      let params = [identifier, identifier];

      if (!isNaN(identifier)) {
        sql += ` OR id = ?`;
        params.push(identifier);
      }

      const [rows] = await db.query(sql, params);
      return rows[0]; 
    } catch (error) {
      throw error;
    }
  }

  static async create(data) {
    const {
      user_id, category_id, name, slug, price, image, gallery_images, company_name,
      phone, email, city, state, country, description, details,
      quantity, quantity_unit, price_unit, brochure_path, video_url, website_url, social_links,
    } = data;

    const sql = `
        INSERT INTO sell_prd 
        (user_id, cat, pname, cslug, price, image, gallery_images, cmp, 
         ph1, mail, city, state, country, feature, det, 
         qnt, qnt_unit, p_unit, brochure_path, video_url, website_url, social_links,
         is_verified, is_top_deal, is_active, prd_ok, created_date) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 1, 'ok', NOW())
    `;

    return db.query(sql, [
      user_id, category_id, name, slug, price || 0, image, JSON.stringify(gallery_images), company_name,
      phone, email, city, state, country || "India", description, details,
      quantity, quantity_unit, price_unit, brochure_path, video_url, website_url, JSON.stringify(social_links),
    ]);
  }

  static async update(id, data) {
    const fields = [];
    const values = [];

    if (data.name) { fields.push("pname=?"); values.push(data.name); }
    if (data.category_id) { fields.push("cat=?"); values.push(data.category_id); }
    if (data.price) { fields.push("price=?"); values.push(data.price); }
    if (data.company_name) { fields.push("cmp=?"); values.push(data.company_name); }
    if (data.description) { fields.push("feature=?"); values.push(data.description); }
    if (data.details) { fields.push("det=?"); values.push(data.details); }
    if (data.city) { fields.push("city=?"); values.push(data.city); }
    if (data.image) { fields.push("image=?"); values.push(data.image); }

    if (data.is_active !== undefined) { fields.push("is_active=?"); values.push(data.is_active); }
    if (data.is_verified !== undefined) { fields.push("is_verified=?"); values.push(data.is_verified); }
    if (data.is_top_deal !== undefined) { fields.push("is_top_deal=?"); values.push(data.is_top_deal); }

    if (fields.length === 0) return;
    values.push(id);

    return db.query(`UPDATE sell_prd SET ${fields.join(", ")} WHERE id=?`, values);
  }

  static async delete(id) {
    return db.query("DELETE FROM sell_prd WHERE id=?", [id]);
  }
}

module.exports = Product;