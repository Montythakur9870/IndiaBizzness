const db = require('../config/db');

class Country {
    static async getAll() {
        const sql = 'SELECT * FROM countries ORDER BY name ASC';
        const [rows] = await db.query(sql);
        return rows;
    }

    static async findById(id) {
        const sql = 'SELECT * FROM countries WHERE id = ?';
        const [rows] = await db.query(sql, [id]);
        return rows[0];
    }
}

module.exports = Country;