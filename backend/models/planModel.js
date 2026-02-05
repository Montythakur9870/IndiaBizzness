const db = require('../config/db');

class Plan {
  // --- 1. Get All Active Plans (For Public/User) ---
  static async getAllActive() {
    // Column names database ke hi rakhein taki Frontend handle kar sake
    const [rows] = await db.query('SELECT * FROM plans WHERE is_active = 1 ORDER BY price ASC');
    
    return rows.map(plan => ({
      ...plan,
      // Sirf features ko safely parse karein
      features: typeof plan.features === 'string' ? JSON.parse(plan.features) : (plan.features || [])
    }));
  }

  // --- 2. Get All Plans (For Admin) ---
  static async getAllAdmin() {
    const [rows] = await db.query(`
      SELECT * FROM plans 
      ORDER BY FIELD(tier, 'Free Basic', 'Silver', 'Gold', 'Platinum'), price ASC
    `);

    return rows.map(plan => ({
      id: plan.id,
      tier: plan.tier,
      durationDays: plan.duration_days,
      price: plan.price,
      productLimit: plan.product_limit,
      leadLimit: plan.lead_limit,
      isActive: plan.is_active === 1,
      features: typeof plan.features === 'string' ? JSON.parse(plan.features) : (plan.features || [])
    }));
  }

  // --- 3. Find Single Plan by ID ---
 static async findById(id) {
    const [rows] = await db.query('SELECT * FROM plans WHERE id = ?', [id]);
    if (!rows[0]) return null;
    const plan = rows[0];
    return {
      ...plan,
      features: typeof plan.features === 'string' ? JSON.parse(plan.features) : (plan.features || [])
    };
  }
  // --- 4. Create Plan (Admin) ---
  static async create(data) {
    const { tier, durationDays, price, productLimit, leadLimit, isActive, features } = data;
    
    // Convert Array to JSON String
    const featuresJson = JSON.stringify(features || []);

    // Hum 'lead_access' column use nahi kar rahe, 'lead_limit' hi access decide karega
    return db.query(
      `INSERT INTO plans 
      (tier, duration_days, price, product_limit, lead_limit, is_active, features) 
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [tier, durationDays, price, productLimit, leadLimit, isActive ? 1 : 0, featuresJson]
    );
  }

  // --- 5. Update Plan (Admin) ---
  static async update(id, data) {
    const { tier, durationDays, price, productLimit, leadLimit, isActive, features } = data;
    
    const featuresJson = JSON.stringify(features || []);

    return db.query(
      `UPDATE plans 
       SET tier=?, duration_days=?, price=?, product_limit=?, lead_limit=?, is_active=?, features=? 
       WHERE id=?`,
      [tier, durationDays, price, productLimit, leadLimit, isActive ? 1 : 0, featuresJson, id]
    );
  }

  // --- 6. Delete Plan ---
  static async delete(id) {
    return db.query('DELETE FROM plans WHERE id = ?', [id]);
  }
}

module.exports = Plan;