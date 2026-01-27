const db = require('../config/db');

class ParentCategory {
    // 1. GET ALL (With Filters)
    static async getAll(mainCategoryId = null, search = '') {
        let sql = 'SELECT * FROM parent_categories WHERE display_flag = 1';
        let params = [];

        if (mainCategoryId) {
            sql += ' AND main_category_id = ?';
            params.push(mainCategoryId);
        }
        if (search) {
            sql += ' AND name LIKE ?';
            params.push(`%${search}%`);
        }

        sql += ' ORDER BY name ASC';
        const [rows] = await db.execute(sql, params);
        return rows;
    }

    // 2. GET BY ID
    static async getById(id) {
        const sql = 'SELECT * FROM parent_categories WHERE id = ?';
        const [rows] = await db.execute(sql, [id]);
        return rows[0];
    }

    // 3. CREATE
    static async create(data) {
        const { 
            main_category_id, name, slug, image, icon, description, 
            service_category, display_flag, topmenu 
        } = data;

        const sql = `
            INSERT INTO parent_categories 
            (main_category_id, name, slug, image, icon, description, service_category, display_flag, topmenu) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        return db.execute(sql, [
            main_category_id || null, name, slug, image, icon, description, 
            service_category || '0', display_flag || 1, topmenu || 0
        ]);
    }

    // 4. UPDATE
    static async update(id, data) {
        const fields = [];
        const values = [];
        
        if(data.main_category_id !== undefined) { fields.push('main_category_id=?'); values.push(data.main_category_id || null); }
        if(data.name) { fields.push('name=?'); values.push(data.name); }
        if(data.slug) { fields.push('slug=?'); values.push(data.slug); }
        if(data.image) { fields.push('image=?'); values.push(data.image); }
        if(data.icon) { fields.push('icon=?'); values.push(data.icon); } // DB column is icon
        if(data.description) { fields.push('description=?'); values.push(data.description); }
        if(data.display_flag !== undefined) { fields.push('display_flag=?'); values.push(data.display_flag); }
        if(data.topmenu !== undefined) { fields.push('topmenu=?'); values.push(data.topmenu); }
        
        if(fields.length === 0) return;
        values.push(id);

        return db.execute(`UPDATE parent_categories SET ${fields.join(', ')} WHERE id=?`, values);
    }

    // 5. DELETE
    static async delete(id) {
        return db.execute('DELETE FROM parent_categories WHERE id = ?', [id]);
    }
}

module.exports = ParentCategory;