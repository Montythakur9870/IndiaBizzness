const db = require('../config/db');

class User {
  
  // ==================================================
  //                FIND USER METHODS
  // ==================================================

  // 1. Find by Email (Used for Login/Register)
  static async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  }

  // 2. Find by ID (Used for Profile & Dashboard Context)
  static async findById(id) {
    // This query joins User table with Plans table to get current plan limits
    const query = `
      SELECT u.*, 
             p.tier as plan_name,          -- Mapping 'tier' to 'plan_name' for frontend
             p.duration_days as plan_duration,
             p.product_limit, 
             p.lead_limit,                 -- Lead Limit
             p.lead_access 
      FROM users u
      LEFT JOIN plans p ON u.plan_id = p.id
      WHERE u.id = ?
    `;
    const [rows] = await db.query(query, [id]);
    return rows[0];
  }

  // ==================================================
  //              USER CREATION & UPDATES
  // ==================================================

  // 3. Create User (Registration)
  static async create(userData) {
    const { name, email, phone, password, otp, otpExpires } = userData;

    // Default: 'Free' Plan assign (Assuming ID 1 is Free or handled by logic)
    return db.query(
      `INSERT INTO users 
      (name, email, phone, password, otp, otp_expires, is_verified, membership_type, ranking_score, plan_id, plan_start_date, plan_expiry_date) 
      VALUES (?, ?, ?, ?, ?, ?, 0, 'Free', 0, 1, NOW(), DATE_ADD(NOW(), INTERVAL 100 YEAR))`,
      [name, email, phone, password, otp, otpExpires]
    );
  }

  // 4. Update User Profile
  static async updateProfile(id, data) {
    const fields = [];
    const values = [];

    const allowedColumns = [
      'name', 'phone', 'alt_phone', 'alt_email', 'user_image',
      'company_name', 'gst_number', 'business_category', 'other_business_type',
      'website', 'establishment_year',
      'country', 'state', 'city', 'pincode', 'street', 
      'office_state', 'office_city', 'office_pincode', 'office_address', 
      'description', 'main_products', 'company_details'
    ];

    Object.keys(data).forEach(key => {
      if (allowedColumns.includes(key) && data[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(data[key]);
      }
    });

    if (fields.length === 0) return null;

    values.push(id);
    const query = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`;
    return db.query(query, values);
  }

  // ==================================================
  //              MEMBERSHIP LOGIC
  // ==================================================

  // 5. Assign Plan (Upgrade)
  static async assignPlan(userId, planId, durationDays) {
    return db.query(
      `UPDATE users 
       SET plan_id = ?, 
           plan_start_date = NOW(), 
           plan_expiry_date = DATE_ADD(NOW(), INTERVAL ? DAY) 
       WHERE id = ?`,
      [planId, durationDays, userId]
    );
  }

  // 6. Check Status (Helper)
  static async checkMembershipStatus(userId) {
    const [rows] = await db.query(
      `SELECT u.id, u.plan_expiry_date, p.tier, p.product_limit, p.lead_limit, p.lead_access
       FROM users u
       LEFT JOIN plans p ON u.plan_id = p.id
       WHERE u.id = ?`, 
      [userId]
    );
    return rows[0];
  }

  // ==================================================
  //              ADMIN FUNCTIONS
  // ==================================================

  // 7. Get All Users (Admin Panel)
  static async getAllUsers(page = 1, limit = 10, search = '', role = '') {
    const offset = (page - 1) * limit;
    
    let query = `
        SELECT u.*, p.tier as plan_name 
        FROM users u 
        LEFT JOIN plans p ON u.plan_id = p.id 
        WHERE 1=1`;
    
    let params = [];

    if (search) {
        query += ' AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ? OR u.company_name LIKE ?)';
        const term = `%${search}%`;
        params.push(term, term, term, term);
    }

    if (role) {
        query += ' AND u.role = ?';
        params.push(role);
    }

    query += ' ORDER BY u.id DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const [users] = await db.query(query, params);
    
    // Count Query
    let countQuery = 'SELECT COUNT(*) as total FROM users u WHERE 1=1';
    let countParams = [];
    
    if (search) {
        countQuery += ' AND (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ? OR u.company_name LIKE ?)';
        const term = `%${search}%`;
        countParams.push(term, term, term, term);
    }
    if (role) {
        countQuery += ' AND u.role = ?';
        countParams.push(role);
    }

    const [countResult] = await db.query(countQuery, countParams);
    return { users, total: countResult[0].total };
  }

  // ==================================================
  //              AUTH UTILITIES
  // ==================================================

  static async updateForReRegister(email, userData) {
     const { name, phone, password, otp, otpExpires } = userData;
     return db.query(
      'UPDATE users SET name=?, phone=?, password=?, otp=?, otp_expires=? WHERE email=?',
      [name, phone, password, otp, otpExpires, email]
    );
  }

  static async verifyUser(email) {
    return db.query('UPDATE users SET is_verified = 1, otp = NULL, otp_expires = NULL WHERE email = ?', [email]);
  }

  static async updateOtp(email, otp, expires) {
    return db.query('UPDATE users SET otp = ?, otp_expires = ? WHERE email = ?', [otp, expires, email]);
  }

  static async updatePassword(email, hashedPassword) {
    return db.query('UPDATE users SET password = ?, otp = NULL, otp_expires = NULL WHERE email = ?', [hashedPassword, email]);
  }

  static async delete(id) {
    return db.query('DELETE FROM users WHERE id = ?', [id]);
  }
}

module.exports = User;