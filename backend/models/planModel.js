const db = require('../config/db');

class Plan {
  // 1. Get All Active Plans (For Users)
  static async getAllActive() {
    const [rows] = await db.query('SELECT * FROM plans WHERE is_active = 1');
    return rows;
  }

  // 2. Get All Plans (For Admin - even inactive ones)
  static async getAllAdmin() {
    const [rows] = await db.query('SELECT * FROM plans');
    return rows;
  }

  // 3. Find Plan By ID (Payment ke waqt detail nikalne ke liye)
  static async findById(id) {
    const [rows] = await db.query('SELECT * FROM plans WHERE id = ?', [id]);
    return rows[0];
  }

  // 4. Create Plan (Admin)
  static async create(data) {
    const { name, durationDays, price, productLimit } = data;
    return db.query(
      'INSERT INTO plans (name, duration_days, price, product_limit) VALUES (?, ?, ?, ?)',
      [name, durationDays, price, productLimit]
    );
  }

  // 5. Update Plan (Admin)
  static async update(id, data) {
    const { name, durationDays, price, productLimit, isActive } = data;
    return db.query(
      'UPDATE plans SET name=?, duration_days=?, price=?, product_limit=?, is_active=? WHERE id=?',
      [name, durationDays, price, productLimit, isActive, id]
    );
  }
  
  // 6. Delete Plan
  static async delete(id) {
      return db.query('DELETE FROM plans WHERE id = ?', [id]);
  }
}

module.exports = Plan;