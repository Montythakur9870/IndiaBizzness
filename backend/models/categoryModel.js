const db = require('../config/db');

class ParentCategory {
    // 1. Get All
    static async getAll(page = 1, limit = 20, search = '', status = 'all') {
        try {
            let params = [];
            let sql = `SELECT * FROM categories WHERE 1=1`;

            if (search) {
                sql += ' AND name LIKE ?';
                params.push(`%${search}%`);
            }
            if (status === 'active') {
                sql += ' AND is_active = 1';
            }

            // 🔥 FIX: Sorting by home_sort_index ASC (Priority) then id DESC (Newest)
            sql += ' ORDER BY home_sort_index ASC, id DESC';

            if (limit !== 'all') {
                const limitNum = parseInt(limit) || 20;
                const offset = (page - 1) * limitNum;
                sql += ' LIMIT ? OFFSET ?';
                params.push(limitNum, Number(offset));
            }

            const [rows] = await db.query(sql, params);
            
            let countSql = `SELECT COUNT(id) as total FROM categories WHERE 1=1`;
            let countParams = [];

            if (search) { countSql += ' AND name LIKE ?'; countParams.push(`%${search}%`); }
            if (status === 'active') { countSql += ' AND is_active = 1'; }

            const [countResult] = await db.query(countSql, countParams);

            return { categories: rows, total: countResult[0]?.total || 0 };
        } catch (error) { throw error; }
    }

    // 2. Get By Slug
    static async getBySlug(slug) {
        const sql = 'SELECT * FROM categories WHERE slug = ? AND is_active = 1'; 
        const [rows] = await db.query(sql, [slug]);
        return rows[0];
    }

    // 3. Get By ID
    static async getById(id) {
        const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);
        return rows[0];
    }

    // 4. CREATE
    static async create(data) {
        const { 
            name, slug, image, icon, description, 
            type, is_active, show_on_home, home_sort_index
        } = data;
        
        // 🔥 FIX: Added home_sort_index
        const sql = `
            INSERT INTO categories 
            (name, slug, image, icon, description, type, is_active, show_on_home, home_sort_index, created_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `;
        
        return db.execute(sql, [
            name, 
            slug, 
            image || null, 
            icon || null, 
            description || null, 
            type || 'product', 
            is_active ? 1 : 0, 
            show_on_home ? 1 : 0,
            home_sort_index !== undefined ? home_sort_index : 999 // Default to 999
        ]);
    }

    // 5. UPDATE
    static async update(id, data) {
        const fields = [];
        const values = [];

        if (data.name) { fields.push('name=?'); values.push(data.name); }
        if (data.slug) { fields.push('slug=?'); values.push(data.slug); }
        
        if (data.description !== undefined) { 
            fields.push('description=?'); 
            values.push(data.description || null); 
        }

        if (data.image !== undefined) { fields.push('image=?'); values.push(data.image || null); }
        if (data.icon !== undefined) { fields.push('icon=?'); values.push(data.icon || null); }
        
        if (data.type) { fields.push('type=?'); values.push(data.type); }
        
        if (data.is_active !== undefined) { fields.push('is_active=?'); values.push(data.is_active); }
        if (data.show_on_home !== undefined) { fields.push('show_on_home=?'); values.push(data.show_on_home); }
        
        // 🔥 FIX: Added home_sort_index Update Logic
        if (data.home_sort_index !== undefined) { 
            fields.push('home_sort_index=?'); 
            values.push(data.home_sort_index); 
        }

        if (fields.length === 0) return;

        values.push(id);
        const sql = `UPDATE categories SET ${fields.join(', ')} WHERE id=?`;
        return db.execute(sql, values);
    }

    // 6. DELETE
    static async delete(id) {
        return db.execute('DELETE FROM categories WHERE id = ?', [id]);
    }
}

module.exports = ParentCategory;