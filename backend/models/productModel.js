const db = require("../config/db");

class Product {
  static async getAll(page = 1, limit = 20, filters = {}) {
    try {
      const offset = (page - 1) * limit;
      let params = [];
      
      // Base WHERE clause
      let whereClauses = ["p.is_active = 1", "p.status = 'ok'"];
      
      // Default Sort (ID desc is fastest for default)
      let orderBy = "ORDER BY p.id DESC"; 
      let term = "";

      // ✅ Optimized SELECT (Only fetching what is needed)
      let sql = `
        SELECT 
          p.id, 
          p.name, 
          p.price, 
          p.image, 
          c.name as city_name, 
          p.slug, 
          p.company_name, 
          p.is_verified, 
          p.created_date,
          sc.name as sub_category_name 
        FROM products p
        -- Joins will be fast now due to FK indexes
        LEFT JOIN cities c ON p.city = c.id 
        LEFT JOIN subcategories sc ON p.subcategory_id = sc.id 
      `;

      // 🔥 5-MILLION ROW OPTIMIZED SEARCH 🚀
      if (filters.search) {
        term = filters.search.trim();

        if (term.length > 0) {
            // Remove special chars that break boolean mode
            const cleanTerm = term.replace(/[+\-><()~*"]/g, "");
            
            // CASE 1: Short Word (e.g. "TV") -> Use LIKE 'Term%' (Prefix Search)
            // FullText is slow/inaccurate for very short words. Prefix search uses B-Tree index.
            if (cleanTerm.length < 3) {
                 whereClauses.push(`(p.name LIKE ? OR sc.name LIKE ?)`);
                 params.push(`${cleanTerm}%`, `${cleanTerm}%`);
                 orderBy = `ORDER BY p.name ASC`;
            } 
            // CASE 2: Normal Search -> Use FULLTEXT (The Index we created)
            else {
                 // '+word*' means the word MUST be present.
                 const booleanModeQuery = `+${cleanTerm}*`; 

                 // 1. FILTER: Use MATCH against the composite index (name, company_name)
                 // This reduces 5M rows to a few hundred instantly.
                 whereClauses.push(`(
                    MATCH(p.name, p.company_name) AGAINST(? IN BOOLEAN MODE) OR 
                    MATCH(sc.name) AGAINST(? IN BOOLEAN MODE)
                 )`);
                 
                 params.push(booleanModeQuery, booleanModeQuery);

                 // 2. RANKING: 
                 // - Subcategory Match = Highest Priority (100)
                 // - Name Starts With = High Priority (50)
                 // - Fulltext Score = Tie breaker
                 orderBy = `ORDER BY (
                    (CASE WHEN sc.name LIKE ? THEN 100 ELSE 0 END) +
                    (CASE WHEN p.name LIKE ? THEN 50 ELSE 0 END) +
                    MATCH(p.name, p.company_name) AGAINST(? IN BOOLEAN MODE)
                 ) DESC`;

                 // Params for Order By (Subcat Like, Name Like, Fulltext)
                 params.push(`%${cleanTerm}%`, `${cleanTerm}%`, booleanModeQuery);
            }
        }
      }

      // --- FILTERS (Apply these AFTER search narrows down data) ---
      if (filters.subcategory && !isNaN(filters.subcategory)) { 
          whereClauses.push(`p.subcategory_id = ?`); params.push(filters.subcategory); 
      }
      if (filters.category) { whereClauses.push(`p.category_id = ?`); params.push(filters.category); }
      if (filters.city) { whereClauses.push(`c.name = ?`); params.push(filters.city); }
      if (filters.minPrice) { whereClauses.push(`p.price >= ?`); params.push(Number(filters.minPrice)); }
      if (filters.maxPrice) { whereClauses.push(`p.price <= ?`); params.push(Number(filters.maxPrice)); }
      if (filters.isVerified) { whereClauses.push(`p.is_verified = 1`); }

      // Final Query Construction
      const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";
      
      sql += ` ${whereSQL} ${orderBy} LIMIT ? OFFSET ?`;
      params.push(Number(limit), Number(offset));

      const [rows] = await db.query(sql, params);

      // --- Count Query (Simplified for Speed) ---
      // On 5M rows, COUNT(*) with complex WHERE can be slow. 
      // We reuse the exact same where logic but remove joins if possible (kept here for filtering safety)
      let countSql = `
        SELECT COUNT(p.id) as total 
        FROM products p 
        LEFT JOIN cities c ON p.city = c.id
        LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
        ${whereSQL}
      `;
      
      // Handle Params for Count (Remove Limit/Offset/OrderBy params)
      let countParams = [...params]; 
      
      // Remove Limit & Offset (Last 2)
      countParams.splice(countParams.length - 2, 2);

      // If Fulltext Search was used, we added 3 extra params for ORDER BY logic.
      // We must remove them because COUNT query doesn't use ORDER BY.
      if (filters.search && term.length >= 3) {
          countParams.splice(countParams.length - 3, 3);
      }

      const [countResult] = await db.query(countSql, countParams);

      return { products: rows, total: countResult[0]?.total || 0 };

    } catch (error) {
      throw error;
    }
  }

  // --- Single Product Fetch ---
  static async findBySlugOrId(identifier) {
     try {
      let sql = `
        SELECT p.*, c.name as city_name, sc.name as sub_category_name
        FROM products p
        LEFT JOIN cities c ON p.city = c.id
        LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
        WHERE p.slug = ? LIMIT 1
      `;
      let params = [identifier];

      if (!isNaN(identifier)) {
        sql = `
            SELECT p.*, c.name as city_name, sc.name as sub_category_name
            FROM products p
            LEFT JOIN cities c ON p.city = c.id
            LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
            WHERE p.slug = ? OR p.id = ? LIMIT 1
        `;
        params.push(identifier);
      }

      const [rows] = await db.query(sql, params);
      return rows[0]; 
    } catch (error) { throw error; }
  }
  
  // --- Seller Products ---
  static async getMyProducts(userId) {
    const [rows] = await db.query(`SELECT * FROM products WHERE user_id = ? ORDER BY id DESC`, [userId]);
    return rows;
  }

  // --- Admin All ---
  static async getAdminAll(page, limit, search, status) {
      const offset = (page - 1) * limit;
      let sql = `SELECT p.*, p.name as seller_name, p.company_name, p.user_id as seller_id, c.name as city_name FROM products p LEFT JOIN cities c ON p.city = c.id WHERE 1=1`;
      let params = [];
      if(search) { sql += ` AND (p.name LIKE ? OR p.company_name LIKE ?)`; params.push(`%${search}%`, `%${search}%`); }
      if(status === 'active') sql += ` AND p.status = 'ok'`;
      else if(status === 'inactive') sql += ` AND p.status != 'ok'`;
      sql += ` ORDER BY p.id DESC LIMIT ? OFFSET ?`;
      params.push(Number(limit), Number(offset));
      const [rows] = await db.query(sql, params);
      const [count] = await db.query(`SELECT COUNT(*) as total FROM products p WHERE 1=1`, []);
      return { products: rows, total: count[0]?.total || 0 };
  }

  // --- Create ---
  static async create(data) {
    const { user_id, category_id, subcategory_id, name, slug, price, image, gallery_images, company_name, mobile, email, city, state, country, description, feature, quantity, quantity_unit, price_unit, brochure_path, video_url, website_url, social_links } = data;
    // Using 'name' column based on screenshot
    const sql = `INSERT INTO products (user_id, subcategory_id, category_id, name, category_slug, price, image, gallery_images, company_name, mobile, email, city, state, country, description, feature, quantity, qnt_unit, p_unit, brochure_path, video_url, website_url, social_links, slug, is_verified, is_top_deal, is_active, status, created_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 1, 'ok', NOW())`;
    return db.query(sql, [user_id, subcategory_id, category_id, name, null, price || 0, image, JSON.stringify(gallery_images), company_name, mobile, email, city, state, country || "India", description, feature, quantity || 0, quantity_unit, price_unit, brochure_path, video_url, website_url, JSON.stringify(social_links), slug]);
  }

  // --- Update ---
  static async update(id, data, oldProductData) {
      const fields = []; const values = [];
      if (data.name) { fields.push("name=?"); values.push(data.name); } // Used name based on screenshot
      if (data.slug) { fields.push("slug=?"); values.push(data.slug); }
      if (data.company_name) { fields.push("company_name=?"); values.push(data.company_name); }
      if (data.mobile) { fields.push("mobile=?"); values.push(data.mobile); }
      if (data.email) { fields.push("email=?"); values.push(data.email); }
      if (data.category_id) { fields.push("category_id=?"); values.push(data.category_id); }
      if (data.subcategory_id) { fields.push("subcategory_id=?"); values.push(data.subcategory_id); }
      if (data.price) { fields.push("price=?"); values.push(data.price); }
      if (data.quantity) { fields.push("quantity=?"); values.push(data.quantity); }
      if (data.quantity_unit) { fields.push("qnt_unit=?"); values.push(data.quantity_unit); } 
      if (data.price_unit) { fields.push("p_unit=?"); values.push(data.price_unit); } 
      if (data.description) { fields.push("description=?"); values.push(data.description); }
      if (data.feature) { fields.push("feature=?"); values.push(data.feature); }
      if (data.city) { fields.push("city=?"); values.push(data.city); }
      if (data.state) { fields.push("state=?"); values.push(data.state); }
      if (data.country) { fields.push("country=?"); values.push(data.country); }
      if (data.image !== undefined) { fields.push("image=?"); values.push(data.image); }
      if (data.gallery_images !== undefined) { fields.push("gallery_images=?"); values.push(data.gallery_images); }
      if (data.brochure_path) { fields.push("brochure_path=?"); values.push(data.brochure_path); }
      if (data.social_links) { fields.push("social_links=?"); values.push(data.social_links); }
      if (data.video_url) { fields.push("video_url=?"); values.push(data.video_url); }
      if (data.website_url) { fields.push("website_url=?"); values.push(data.website_url); }
      if (data.is_active !== undefined) { fields.push("is_active=?"); values.push(data.is_active); }
      if (data.status !== undefined) { fields.push("status=?"); values.push(data.status); }
      if (fields.length === 0) return;
      values.push(id);
      return db.query(`UPDATE products SET ${fields.join(", ")} WHERE id=?`, values);
  }

  static async delete(id) { return db.query("DELETE FROM products WHERE id=?", [id]); }
}

module.exports = Product;