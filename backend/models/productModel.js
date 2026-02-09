const db = require("../config/db");

class Product {
  // ✅ 1. GET ALL (Public with filters - Optimized for Homepage)
  static async getAll(page = 1, limit = 20, filters = {}) {
    try {
      const offset = (page - 1) * limit;
      let params = [];
      let whereClauses = ["p.is_active = 1", "p.status = 'ok'"];
      let orderBy = "ORDER BY p.id DESC";
      let term = "";

      let indexHint = "";
      if (filters.is_top_deal) {
        indexHint = "USE INDEX (idx_only_top_deals)";
      }

      let sql = `
        SELECT 
          p.id, p.name, p.price, p.image, 
          c.name as city_name, 
          p.slug, p.company_name, p.is_verified, 
          p.is_top_deal, p.created_date,
          sc.name as sub_category_name 
        FROM products p ${indexHint} 
        LEFT JOIN cities c ON p.city = c.id 
        LEFT JOIN subcategories sc ON p.subcategory_id = sc.id 
      `;

      if (filters.search) {
        term = filters.search.trim();
        if (term.length > 0) {
          const cleanTerm = term.replace(/[+\-><()~*"]/g, "");
          if (cleanTerm.length < 3) {
            whereClauses.push(`(p.name LIKE ? OR sc.name LIKE ?)`);
            params.push(`${cleanTerm}%`, `${cleanTerm}%`);
            orderBy = `ORDER BY p.name ASC`;
          } else {
            const booleanModeQuery = `+${cleanTerm}*`;
            whereClauses.push(
              `(MATCH(p.name, p.company_name) AGAINST(? IN BOOLEAN MODE) OR MATCH(sc.name) AGAINST(? IN BOOLEAN MODE))`,
            );
            params.push(booleanModeQuery, booleanModeQuery);
            orderBy = `ORDER BY ((CASE WHEN sc.name LIKE ? THEN 100 ELSE 0 END) + (CASE WHEN p.name LIKE ? THEN 50 ELSE 0 END) + MATCH(p.name, p.company_name) AGAINST(? IN BOOLEAN MODE)) DESC`;
            params.push(`%${cleanTerm}%`, `${cleanTerm}%`, booleanModeQuery);
          }
        }
      }

      if (filters.subcategory && !isNaN(filters.subcategory)) {
        whereClauses.push(`p.subcategory_id = ?`);
        params.push(filters.subcategory);
      }
      if (filters.category) {
        whereClauses.push(`p.category_id = ?`);
        params.push(filters.category);
      }
      if (filters.city) {
        whereClauses.push(`c.name = ?`);
        params.push(filters.city);
      }
      if (filters.minPrice) {
        whereClauses.push(`p.price >= ?`);
        params.push(Number(filters.minPrice));
      }
      if (filters.maxPrice) {
        whereClauses.push(`p.price <= ?`);
        params.push(Number(filters.maxPrice));
      }
      if (filters.isVerified) {
        whereClauses.push(`p.is_verified = 1`);
      }

      if (filters.is_top_deal) {
        whereClauses.push(`p.is_top_deal = 1`);
      }

      const whereSQL =
        whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

      sql += ` ${whereSQL} ${orderBy} LIMIT ? OFFSET ?`;
      params.push(Number(limit), Number(offset));

      const [rows] = await db.query(sql, params);

      let countSql = `
        SELECT COUNT(p.id) as total 
        FROM products p ${indexHint} 
        LEFT JOIN cities c ON p.city = c.id
        LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
        ${whereSQL}
      `;

      let countParams = [...params];
      countParams.splice(countParams.length - 2, 2);
      if (filters.search && term.length >= 3) {
        countParams.splice(countParams.length - 3, 3);
      }

      const [countResult] = await db.query(countSql, countParams);

      return { products: rows, total: countResult[0]?.total || 0 };
    } catch (error) {
      throw error;
    }
  }

  // ✅ 2. FIND BY SLUG OR ID
  static async findBySlugOrId(identifier) {
    try {
      let sql = `SELECT p.*, c.name as city_name, sc.name as sub_category_name FROM products p LEFT JOIN cities c ON p.city = c.id LEFT JOIN subcategories sc ON p.subcategory_id = sc.id WHERE p.slug = ? LIMIT 1`;
      let params = [identifier];
      if (!isNaN(identifier)) {
        sql = `SELECT p.*, c.name as city_name, sc.name as sub_category_name FROM products p LEFT JOIN cities c ON p.city = c.id LEFT JOIN subcategories sc ON p.subcategory_id = sc.id WHERE p.slug = ? OR p.id = ? LIMIT 1`;
        params.push(identifier);
      }
      const [rows] = await db.query(sql, params);
      return rows[0];
    } catch (error) {
      throw error;
    }
  }

  // ✅ 3. GET SELLER PRODUCTS (OPTIMIZED WITH INDEXED QUERY)
  static async getMyProducts(userId, page = 1, limit = 10, search = "") {
    try {
      const offset = (page - 1) * limit;
      let params = [userId];

      // 🔥 Selecting ONLY required fields to reduce load
      // 🔥 No joins here to keep it ultra-fast
      let sql = `
        SELECT id, name, price, p_unit, image, quantity, status, slug, views, is_verified, created_date 
        FROM products 
        WHERE user_id = ?
      `;

      if (search) {
        sql += ` AND name LIKE ?`;
        params.push(`%${search}%`);
      }

      sql += ` ORDER BY id DESC LIMIT ? OFFSET ?`;
      params.push(Number(limit), Number(offset));

      const [rows] = await db.query(sql, params);

      let countSql = `SELECT COUNT(id) as total FROM products WHERE user_id = ?`;
      let countParams = [userId];
      if (search) {
        countSql += ` AND name LIKE ?`;
        countParams.push(`%${search}%`);
      }
      const [count] = await db.query(countSql, countParams);

      return { products: rows, total: count[0]?.total || 0 };
    } catch (error) {
      throw error;
    }
  }

  // ✅ 4. GET ADMIN ALL
  static async getAdminAll(page, limit, search, status, sortOrder = "desc") {
    const offset = (page - 1) * limit;
    let sql = `SELECT p.*, p.name as seller_name, p.company_name, p.user_id as seller_id, c.name as city_name FROM products p LEFT JOIN cities c ON p.city = c.id WHERE 1=1`;
    let params = [];
    if (search) {
      sql += ` AND (p.name LIKE ? OR p.company_name LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }
    if (status === "active") sql += ` AND p.status = 'ok'`;
    else if (status === "inactive") sql += ` AND p.status != 'ok'`;
    const sortDirection = sortOrder === "asc" ? "ASC" : "DESC";
    sql += ` ORDER BY p.id ${sortDirection} LIMIT ? OFFSET ?`;
    params.push(Number(limit), Number(offset));
    const [rows] = await db.query(sql, params);
    let countSql = `SELECT COUNT(*) as total FROM products p WHERE 1=1`;
    let countParams = [];
    if (search) {
      countSql += ` AND (p.name LIKE ? OR p.company_name LIKE ?)`;
      countParams.push(`%${search}%`);
    }
    if (status === "active") countSql += ` AND p.status = 'ok'`;
    else if (status === "inactive") countSql += ` AND p.status != 'ok'`;
    const [count] = await db.query(countSql, countParams);
    return { products: rows, total: count[0]?.total || 0 };
  }

  // ✅ 5. CREATE
  static async create(data) {
    const {
      user_id,
      category_id,
      subcategory_id,
      name,
      slug,
      price,
      image,
      gallery_images,
      company_name,
      mobile,
      email,
      city,
      state,
      country,
      description,
      feature,
      quantity,
      quantity_unit,
      price_unit,
      brochure_path,
      video_url,
      website_url,
      social_links,
    } = data;
    const sql = `INSERT INTO products (user_id, subcategory_id, category_id, name, category_slug, price, image, gallery_images, company_name, mobile, email, city, state, country, description, feature, quantity, qnt_unit, p_unit, brochure_path, video_url, website_url, social_links, slug, is_verified, is_top_deal, is_active, status, created_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 1, 'ok', NOW())`;
    return db.query(sql, [
      user_id,
      subcategory_id,
      category_id,
      name,
      null,
      price || 0,
      image,
      JSON.stringify(gallery_images),
      company_name,
      mobile,
      email,
      city,
      state,
      country || "India",
      description,
      feature,
      quantity || 0,
      quantity_unit,
      price_unit,
      brochure_path,
      video_url,
      website_url,
      JSON.stringify(social_links),
      slug,
    ]);
  }

  // ✅ 6. UPDATE
  static async update(id, data, oldProductData) {
    const fields = [];
    const values = [];
    if (data.name) {
      fields.push("name=?");
      values.push(data.name);
    }
    if (data.slug) {
      fields.push("slug=?");
      values.push(data.slug);
    }
    if (data.company_name) {
      fields.push("company_name=?");
      values.push(data.company_name);
    }
    if (data.mobile) {
      fields.push("mobile=?");
      values.push(data.mobile);
    }
    if (data.email) {
      fields.push("email=?");
      values.push(data.email);
    }
    if (data.category_id) {
      fields.push("category_id=?");
      values.push(data.category_id);
    }
    if (data.subcategory_id) {
      fields.push("subcategory_id=?");
      values.push(data.subcategory_id);
    }
    if (data.price) {
      fields.push("price=?");
      values.push(data.price);
    }
    if (data.quantity) {
      fields.push("quantity=?");
      values.push(data.quantity);
    }
    if (data.quantity_unit) {
      fields.push("qnt_unit=?");
      values.push(data.quantity_unit);
    }
    if (data.price_unit) {
      fields.push("p_unit=?");
      values.push(data.price_unit);
    }
    if (data.description) {
      fields.push("description=?");
      values.push(data.description);
    }
    if (data.feature) {
      fields.push("feature=?");
      values.push(data.feature);
    }
    if (data.city) {
      fields.push("city=?");
      values.push(data.city);
    }
    if (data.state) {
      fields.push("state=?");
      values.push(data.state);
    }
    if (data.country) {
      fields.push("country=?");
      values.push(data.country);
    }
    if (data.image !== undefined) {
      fields.push("image=?");
      values.push(data.image);
    }
    if (data.gallery_images !== undefined) {
      fields.push("gallery_images=?");
      values.push(data.gallery_images);
    }
    if (data.brochure_path) {
      fields.push("brochure_path=?");
      values.push(data.brochure_path);
    }
    if (data.social_links) {
      fields.push("social_links=?");
      values.push(data.social_links);
    }
    if (data.video_url) {
      fields.push("video_url=?");
      values.push(data.video_url);
    }
    if (data.website_url) {
      fields.push("website_url=?");
      values.push(data.website_url);
    }
    if (data.is_active !== undefined) {
      fields.push("is_active=?");
      values.push(data.is_active);
    }
    if (data.status !== undefined) {
      fields.push("status=?");
      values.push(data.status);
    }
    if (data.is_top_deal !== undefined) {
      fields.push("is_top_deal=?");
      values.push(data.is_top_deal);
    }
    if (data.is_verified !== undefined) {
      fields.push("is_verified=?");
      values.push(data.is_verified);
    }
    if (fields.length === 0) return;
    values.push(id);
    return db.query(
      `UPDATE products SET ${fields.join(", ")} WHERE id=?`,
      values,
    );
  }

  // ✅ 7. DELETE
  static async delete(id) {
    return db.query("DELETE FROM products WHERE id=?", [id]);
  }

  // ✅ 8. GET TOP DEALS
  static async getTopDeals(limit = 10) {
    try {
      const sql = `
        SELECT 
          p.id, p.name, p.price, p.image, 
          p.slug, p.company_name, p.is_top_deal,
          c.name as city_name,
          sc.slug as sub_category_slug, 
          sc.name as sub_category_name
        FROM products p
        LEFT JOIN cities c ON p.city = c.id
        LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
        WHERE p.is_top_deal = 1 
          AND p.is_active = 1 
          AND p.status = 'ok'
        ORDER BY p.id DESC 
        LIMIT ?
      `;

      const [rows] = await db.query(sql, [Number(limit)]);
      return rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Product;
