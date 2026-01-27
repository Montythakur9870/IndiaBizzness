const db = require('../config/db');

class Review {
    // 1. Create Review - Added city
    static async create(data) {
        const { name, rating, message, city, image } = data;
        const sql = `INSERT INTO reviews (name, rating, message, city, image) VALUES (?, ?, ?, ?, ?)`;
        return db.query(sql, [name, rating, message, city, image]);
    }

    // 2. Get Public Reviews (Only Approved)
    static async getPublic() {
        const sql = `SELECT * FROM reviews WHERE is_approved = 1 ORDER BY id DESC`;
        const [rows] = await db.query(sql);
        return rows;
    }

    // 3. Get All Reviews for Admin
    static async getAllAdmin() {
        const sql = `SELECT * FROM reviews ORDER BY id DESC`;
        const [rows] = await db.query(sql);
        return rows;
    }

    // 4. Get Review by ID
    static async getById(id) {
        const sql = `SELECT * FROM reviews WHERE id = ?`;
        const [rows] = await db.query(sql, [id]);
        return rows[0];
    }

    // 5. Toggle Approval Status
    static async toggleStatus(id, currentStatus) {
        const newStatus = currentStatus === 1 ? 0 : 1;
        const sql = `UPDATE reviews SET is_approved = ? WHERE id = ?`;
        return db.query(sql, [newStatus, id]);
    }

    // 6. Delete Review
    static async delete(id) {
        const sql = `DELETE FROM reviews WHERE id = ?`;
        return db.query(sql, [id]);
    }
}

module.exports = Review;