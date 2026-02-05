const db = require('../config/db');

class SubCategory {
    // ✅ 1. Get All (Fix: Added parent_category_slug)
    static async getAll(page = 1, limit = 50, search = '', categoryId = null) {
        try {
            let params = []; 
            
            // 🔥 YAHAN CHANGE HAI: 'c.slug as parent_category_slug' add kiya hai
            let sql = `
                SELECT s.*, 
                c.name as parent_category_name,
                c.slug as parent_category_slug 
                FROM subcategories s
                LEFT JOIN categories c ON s.category_id = c.id
                WHERE 1=1
            `;

            if (categoryId && categoryId !== 'undefined' && categoryId !== '') {
                sql += ` AND s.category_id = ?`;
                params.push(categoryId);
            }

            if (search) {
                sql += ` AND s.name LIKE ?`;
                params.push(`%${search}%`);
            }

            sql += ` ORDER BY s.id DESC`;

            if (limit !== 'all') {
                const offset = (page - 1) * limit;
                sql += ` LIMIT ? OFFSET ?`;
                params.push(Number(limit), Number(offset));
            }

            const [rows] = await db.query(sql, params);
            
            // Count Query
            let countSql = `SELECT COUNT(*) as total FROM subcategories s WHERE 1=1`;
            let countParams = [];

            if (categoryId && categoryId !== 'undefined' && categoryId !== '') {
                countSql += ` AND s.category_id = ?`;
                countParams.push(categoryId);
            }
            if (search) {
                countSql += ` AND s.name LIKE ?`;
                countParams.push(`%${search}%`);
            }

            const [countResult] = await db.query(countSql, countParams);
            return { data: rows, total: countResult[0]?.total || 0 };

        } catch (error) { throw error; }
    }

    // ... Baaki functions (getById, getBySlug, create, etc.) same rahenge ...
    static async getById(id) {
        const sql = 'SELECT * FROM subcategories WHERE id = ?';
        const [rows] = await db.query(sql, [id]);
        return rows[0];
    }
    // ... (Paste rest of your existing functions here)
    static async getBySlug(slug) {
        const sql = `SELECT s.*, c.name as parent_category_name, c.slug as parent_category_slug FROM subcategories s LEFT JOIN categories c ON s.category_id = c.id WHERE s.slug = ?`;
        const [rows] = await db.query(sql, [slug]);
        return rows[0];
    }
    static async create(data) {
        const { category_id, name, subtitle, description, slug, image, banner, sort_order, is_active, show_on_home, is_featured, is_top, is_premium } = data;
        const sql = `INSERT INTO subcategories (category_id, name, subtitle, description, slug, image, banner, sort_order, is_active, show_on_home, is_featured, is_top, is_premium, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`;
        return db.query(sql, [category_id, name, subtitle, description, slug, image, banner, sort_order || 0, is_active ? 1 : 0, show_on_home ? 1 : 0, is_featured ? 1 : 0, is_top ? 1 : 0, is_premium ? 1 : 0]);
    }
    static async update(id, data) {
        const fields = [];
        const values = [];
        if(data.category_id) { fields.push('category_id=?'); values.push(data.category_id); }
        if(data.name) { fields.push('name=?'); values.push(data.name); }
        if(data.subtitle !== undefined) { fields.push('subtitle=?'); values.push(data.subtitle); }
        if(data.description !== undefined) { fields.push('description=?'); values.push(data.description); }
        if(data.slug) { fields.push('slug=?'); values.push(data.slug); }
        if(data.image) { fields.push('image=?'); values.push(data.image); }
        if(data.banner) { fields.push('banner=?'); values.push(data.banner); }
        if(data.sort_order !== undefined) { fields.push('sort_order=?'); values.push(data.sort_order); }
        if(data.is_active !== undefined) { fields.push('is_active=?'); values.push(data.is_active ? 1 : 0); }
        if(data.show_on_home !== undefined) { fields.push('show_on_home=?'); values.push(data.show_on_home ? 1 : 0); }
        if(data.is_featured !== undefined) { fields.push('is_featured=?'); values.push(data.is_featured ? 1 : 0); }
        if(data.is_top !== undefined) { fields.push('is_top=?'); values.push(data.is_top ? 1 : 0); }
        if(data.is_premium !== undefined) { fields.push('is_premium=?'); values.push(data.is_premium ? 1 : 0); }
        if(fields.length === 0) return;
        values.push(id);
        return db.query(`UPDATE subcategories SET ${fields.join(', ')} WHERE id=?`, values);
    }
    static async delete(id) {
        return db.query('DELETE FROM subcategories WHERE id = ?', [id]);
    }
}

module.exports = SubCategory;