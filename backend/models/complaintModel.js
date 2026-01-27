const db = require('../config/db');

class Complaint {
    static async create(data) {
        // फ्रंटएंड से 'companyName' आ रहा है, उसे 'company_name' कॉलम में मैप करें
        const { name, companyName, mobile, email, place, message } = data;
        const sql = `INSERT INTO complaints (name, company_name, mobile, email, place, message) VALUES (?, ?, ?, ?, ?, ?)`;
        return db.query(sql, [name, companyName, mobile, email, place, message]);
    }

    static async getAll() {
        const [rows] = await db.query(`SELECT * FROM complaints ORDER BY created_at DESC`);
        return rows;
    }

    static async delete(id) {
        return db.query(`DELETE FROM complaints WHERE id = ?`, [id]);
    }
}

module.exports = Complaint;