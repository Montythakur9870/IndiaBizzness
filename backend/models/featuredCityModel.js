const db = require('../config/db'); // Apni MySQL connection file import karein

class FeaturedCity {
    // 1. Create (Add New City)
    static async create(cityData) {
        const { name, image, priority } = cityData;
        const sql = 'INSERT INTO featured_cities (name, image, priority) VALUES (?, ?, ?)';
        return db.execute(sql, [name, image, priority || 0]);
    }

    // 2. Get All Cities (Sorted by Priority)
    static async findAll() {
        const sql = 'SELECT * FROM featured_cities WHERE is_active = 1 ORDER BY priority DESC';
        return db.execute(sql);
    }

    // 3. Get City By ID
    static async findById(id) {
        const sql = 'SELECT * FROM featured_cities WHERE id = ?';
        return db.execute(sql, [id]);
    }

    // 4. Update City
    static async update(id, cityData) {
        // Dynamic query build karenge taaki jo field na bheja ho wo update na ho
        let fields = [];
        let values = [];

        if (cityData.name) {
            fields.push('name = ?');
            values.push(cityData.name);
        }
        if (cityData.image) {
            fields.push('image = ?');
            values.push(cityData.image);
        }
        if (cityData.priority !== undefined) {
            fields.push('priority = ?');
            values.push(cityData.priority);
        }
        if (cityData.is_active !== undefined) {
            fields.push('is_active = ?');
            values.push(cityData.is_active);
        }

        if (fields.length === 0) return null; // Update karne ke liye kuch nahi hai

        values.push(id); // Where clause ke liye ID

        const sql = `UPDATE featured_cities SET ${fields.join(', ')} WHERE id = ?`;
        return db.execute(sql, values);
    }

    // 5. Delete City
    static async delete(id) {
        const sql = 'DELETE FROM featured_cities WHERE id = ?';
        return db.execute(sql, [id]);
    }
}

module.exports = FeaturedCity;