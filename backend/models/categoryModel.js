const db = require('../config/db');

class Category {
  // 1. Get All Categories (Optional: Filter by Type)
  static async getAll(type) {
    let query = 'SELECT * FROM categories';
    let params = [];
    
    if (type) {
      query += ' WHERE type = ?';
      params.push(type);
    }
    
    query += ' ORDER BY id DESC';
    return db.query(query, params);
  }

  // 2. Get Single Category by ID
  static async getById(id) {
    const [rows] = await db.query('SELECT * FROM categories WHERE id = ?', [id]);
    return rows[0];
  }

  // 3. Create Category
  static async create(data) {
    const { name, slug, type, image } = data;
    return db.query(
      'INSERT INTO categories (name, slug, type, image) VALUES (?, ?, ?, ?)',
      [name, slug, type, image]
    );
  }

  // 4. Update Category
  static async update(id, data) {
    const { name, slug, type, image } = data;
    return db.query(
      'UPDATE categories SET name=?, slug=?, type=?, image=? WHERE id=?',
      [name, slug, type, image, id]
    );
  }

  // 5. Delete Category
  static async delete(id) {
    return db.query('DELETE FROM categories WHERE id = ?', [id]);
  }
}

module.exports = Category;