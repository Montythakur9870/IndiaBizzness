const db = require('../config/db');

class Banner {
    
    // 1. Create (Updated with Status)
    static async create(image, priority, status) {
        const sql = 'INSERT INTO banners (image, priority, status) VALUES (?, ?, ?)';
        return db.execute(sql, [image, priority, status]);
    }

    // 2. Get All (Sorted by Priority)
    static async getAll() {
        const sql = 'SELECT * FROM banners ORDER BY priority ASC'; 
        const [rows] = await db.execute(sql);
        return rows;
    }

    // 3. Get By ID
    static async getById(id) {
        const sql = 'SELECT * FROM banners WHERE id = ?';
        const [rows] = await db.execute(sql, [id]);
        return rows[0];
    }

    // 4. Update (Updated with Status)
    static async update(id, image, priority, status) {
        const sql = 'UPDATE banners SET image = ?, priority = ?, status = ? WHERE id = ?';
        return db.execute(sql, [image, priority, status, id]);
    }

    // 5. Delete
    static async delete(id) {
        const sql = 'DELETE FROM banners WHERE id = ?';
        return db.execute(sql, [id]);
    }
}

module.exports = Banner;