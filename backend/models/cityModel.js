const db = require('../config/db');

class City {
    // 1. Normal
    static async getByState(stateId) {
        const sql = 'SELECT * FROM cities WHERE state_id = ? ORDER BY name ASC';
        const [rows] = await db.query(sql, [stateId]);
        return rows;
    }

    // 🔥 2. UPDATED: Returns Cities Sorted by Product Volume (Highest First)
    static async getAllSimple() {
        // Query heavy hai isliye Controller me Cache lagaya hai
        const sql = `
            SELECT c.id, c.name
            FROM cities c
            INNER JOIN products p ON p.city = c.id
            WHERE p.is_active = 1 AND p.status = 'ok'
            GROUP BY c.id, c.name
            ORDER BY COUNT(p.id) DESC, c.name ASC
        `;
        const [rows] = await db.query(sql);
        return rows;
    }

    // 3. Featured
    static async getFeatured() {
        const sql = `SELECT * FROM cities WHERE is_featured = 1 ORDER BY priority DESC, name ASC`;
        const [rows] = await db.query(sql);
        return rows;
    }

    // 4. Find by Slug
    static async findBySlug(slug) {
        const sql = `SELECT * FROM cities WHERE slug = ?`;
        const [rows] = await db.query(sql, [slug]);
        return rows[0];
    }

    // 5. Find by ID
    static async findById(id) {
        const sql = `SELECT * FROM cities WHERE id = ?`;
        const [rows] = await db.query(sql, [id]);
        return rows[0];
    }

    // 6. Update City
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
    
    // 7. Search
    static async search(term) {
        const sql = `SELECT * FROM cities WHERE name LIKE ? LIMIT 20`;
        const [rows] = await db.query(sql, [`%${term}%`]);
        return rows;
    }
}

module.exports = City;