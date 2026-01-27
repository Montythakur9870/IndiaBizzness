const db = require('../config/db');

class City {
    // 1. Normal: State ID se cities nikalo (Dropdown ke liye)
    static async getByState(stateId) {
        const sql = 'SELECT * FROM cities WHERE state_id = ? ORDER BY name ASC';
        const [rows] = await db.query(sql, [stateId]);
        return rows;
    }

    // 2. Featured: Homepage par dikhane ke liye (Priority wise sorted)
    static async getFeatured() {
        const sql = `
            SELECT * FROM cities 
            WHERE is_featured = 1 
            ORDER BY priority DESC, name ASC
        `;
        const [rows] = await db.query(sql);
        return rows;
    }

    // 3. Slug se find karo (Single City Page ke liye)
    static async findBySlug(slug) {
        const sql = `SELECT * FROM cities WHERE slug = ?`;
        const [rows] = await db.query(sql, [slug]);
        return rows[0];
    }

    // 4. ID se find karo (Admin edit ke liye)
    static async findById(id) {
        const sql = `SELECT * FROM cities WHERE id = ?`;
        const [rows] = await db.query(sql, [id]);
        return rows[0];
    }

    // 5. Update City (Admin: Image, Priority, Featured set karne ke liye)
    static async update(id, data) {
        let fields = [];
        let values = [];

        if (data.name) { fields.push('name = ?'); values.push(data.name); }
        if (data.slug) { fields.push('slug = ?'); values.push(data.slug); }
        if (data.image) { fields.push('image = ?'); values.push(data.image); }
        if (data.priority !== undefined) { fields.push('priority = ?'); values.push(data.priority); }
        if (data.is_featured !== undefined) { fields.push('is_featured = ?'); values.push(data.is_featured); }
        if (data.description) { fields.push('description = ?'); values.push(data.description); }

        if (fields.length === 0) return null;

        values.push(id);
        const sql = `UPDATE cities SET ${fields.join(', ')} WHERE id = ?`;
        
        return db.query(sql, values);
    }
    
    // 6. Search (Admin Panel Dropdown ke liye)
    static async search(term) {
        const sql = `SELECT * FROM cities WHERE name LIKE ? LIMIT 20`;
        const [rows] = await db.query(sql, [`%${term}%`]);
        return rows;
    }
}

module.exports = City;