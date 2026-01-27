const db = require('../config/db');

class SubCategory {
    static async getAll(page = 1, limit = 50, search = '', parentId = null) {
        try {
            // 1. सबसे पहले params को खाली एरे के रूप में डिफाइन करें
            let params = []; 
            let sql = `
                SELECT s.*, 
                c.name as parent_category_name 
                FROM sub_categories s
                LEFT JOIN parent_categories c ON s.parent_id = c.id
                WHERE 1=1
            `;

            // 2. फ़िल्टर जोड़ें और params में वैल्यू भरें
            if (parentId && parentId !== 'undefined' && parentId !== 'null' && parentId !== '') {
                sql += ` AND s.parent_id = ?`;
                params.push(parentId);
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

            // अब query चलाएं
            const [rows] = await db.query(sql, params);
            
            // --- Count Query ---
            let countSql = `SELECT COUNT(*) as total FROM sub_categories s WHERE 1=1`;
            let countParams = [];

            if (parentId && parentId !== 'undefined' && parentId !== 'null' && parentId !== '') {
                countSql += ` AND s.parent_id = ?`;
                countParams.push(parentId);
            }
            if (search) {
                countSql += ` AND s.name LIKE ?`;
                countParams.push(`%${search}%`);
            }

            const [countResult] = await db.query(countSql, countParams);

            return { data: rows, total: countResult[0]?.total || 0 };

        } catch (error) {
            console.error("Database Error:", error.message);
            throw error;
        }
    }

    static async getById(id) {
        const sql = 'SELECT * FROM sub_categories WHERE id = ?';
        const [rows] = await db.query(sql, [id]);
        return rows[0];
    }

    static async create(data) {
        const { 
            category_id, name, subtitle, description, slug, image, banner, 
            home_index, isActive, showOnHome, freqSearch, main20, isPremiumOnly 
        } = data;

        const sql = `
            INSERT INTO sub_categories 
            (parent_id, name, subtitle, description, slug, image, banner, 
            home_index, is_active, show_on_home, is_frequently_searched, is_main_20, is_premium_only, created_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
        `;
        
        return db.query(sql, [
            category_id, name, subtitle, description, slug, image, banner, 
            home_index || 0, isActive ? 1 : 0, showOnHome ? 1 : 0, freqSearch ? 1 : 0, main20 ? 1 : 0, isPremiumOnly ? 1 : 0
        ]);
    }

    static async update(id, data) {
        const fields = [];
        const values = [];

        if(data.category_id) { fields.push('parent_id=?'); values.push(data.category_id); }
        if(data.name) { fields.push('name=?'); values.push(data.name); }
        if(data.subtitle !== undefined) { fields.push('subtitle=?'); values.push(data.subtitle); }
        if(data.description !== undefined) { fields.push('description=?'); values.push(data.description); }
        if(data.slug) { fields.push('slug=?'); values.push(data.slug); }
        if(data.image) { fields.push('image=?'); values.push(data.image); }
        if(data.banner) { fields.push('banner=?'); values.push(data.banner); }
        if(data.home_index !== undefined) { fields.push('home_index=?'); values.push(data.home_index); }
        if(data.isActive !== undefined) { fields.push('is_active=?'); values.push(data.isActive ? 1 : 0); }
        if(data.showOnHome !== undefined) { fields.push('show_on_home=?'); values.push(data.showOnHome ? 1 : 0); }
        if(data.freqSearch !== undefined) { fields.push('is_frequently_searched=?'); values.push(data.freqSearch ? 1 : 0); }
        if(data.main20 !== undefined) { fields.push('is_main_20=?'); values.push(data.main20 ? 1 : 0); }
        if(data.isPremiumOnly !== undefined) { fields.push('is_premium_only=?'); values.push(data.isPremiumOnly ? 1 : 0); }

        if(fields.length === 0) return;
        values.push(id);
        
        return db.query(`UPDATE sub_categories SET ${fields.join(', ')} WHERE id=?`, values);
    }

    static async delete(id) {
        return db.query('DELETE FROM sub_categories WHERE id = ?', [id]);
    }
}

module.exports = SubCategory;