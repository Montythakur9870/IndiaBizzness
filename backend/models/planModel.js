const db = require('../config/db');

class Plan {
  // --- 1. Get All Active Plans (For Public/User) ---
  static async getAllActive() {
    const [rows] = await db.query('SELECT * FROM plans WHERE is_active = 1 ORDER BY price ASC');
    // Parse features JSON string back to object
    return rows.map(plan => ({
      ...plan,
      features: typeof plan.features === 'string' ? JSON.parse(plan.features) : plan.features
    }));
  }

  // --- 2. Get All Plans (For Admin) - Sorted by Tier & Duration ---
  static async getAllAdmin() {
    // Sort logic: Free first, then tiers, then duration
    const [rows] = await db.query(`
      SELECT * FROM plans 
      ORDER BY FIELD(tier, 'Free', 'Basic', 'Standard', 'Premium'), duration_days ASC
    `);
    // Parse features JSON string back to object
    return rows.map(plan => ({
      ...plan,
      features: typeof plan.features === 'string' ? JSON.parse(plan.features) : plan.features
    }));
  }

  // --- 3. Find Single Plan by ID ---
  static async findById(id) {
    const [rows] = await db.query('SELECT * FROM plans WHERE id = ?', [id]);
    if (!rows[0]) return null;
    
    const plan = rows[0];
    return {
      ...plan,
      features: typeof plan.features === 'string' ? JSON.parse(plan.features) : plan.features
    };
  }

  // --- 4. Create Plan (Admin) ---
  static async create(data) {
    const { tier, durationDays, price, productLimit, leadLimit, leadAccess, isActive, features } = data;
    
    // Stringify features array to store as JSON
    const featuresJson = JSON.stringify(features || []);

    return db.query(
      `INSERT INTO plans (tier, duration_days, price, product_limit, lead_limit, lead_access, is_active, features) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [tier, durationDays, price, productLimit, leadLimit, leadAccess, isActive ? 1 : 0, featuresJson]
    );
  }

  // --- 5. Update Plan (Admin) ---
  static async update(id, data) {
    const { tier, durationDays, price, productLimit, leadLimit, leadAccess, isActive, features } = data;
    
    // Stringify features array to store as JSON
    const featuresJson = JSON.stringify(features || []);

    return db.query(
      `UPDATE plans 
       SET tier=?, duration_days=?, price=?, product_limit=?, lead_limit=?, lead_access=?, is_active=?, features=? 
       WHERE id=?`,
      [tier, durationDays, price, productLimit, leadLimit, leadAccess, isActive ? 1 : 0, featuresJson, id]
    );
  }

  // --- 6. Delete Plan ---
  static async delete(id) {
    return db.query('DELETE FROM plans WHERE id = ?', [id]);
  }
}

module.exports = Plan;