const db = require('../config/db');

class State {
    // Country ID ke basis par states layega
    static async getByCountry(countryId) {
        const sql = 'SELECT * FROM states WHERE country_id = ? ORDER BY name ASC';
        const [rows] = await db.query(sql, [countryId]);
        return rows;
    }

    static async findById(id) {
        const sql = 'SELECT * FROM states WHERE id = ?';
        const [rows] = await db.query(sql, [id]);
        return rows[0];
    }
}

module.exports = State;