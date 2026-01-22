const db = require('../config/db');

class User {
  // --- Find User Helpers ---
  static async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
    return rows[0];
  }

  // --- 1. CREATE USER (Unified / Simplified) ---
  static async create(userData) {
    const { name, email, phone, password, otp, otpExpires } = userData;

    // Default values: Verified=0, Ranking=0, Membership=Free
    return db.query(
      `INSERT INTO users 
      (name, email, phone, password, otp, otp_expires, is_verified, membership_type, ranking_score) 
      VALUES (?, ?, ?, ?, ?, ?, 0, 'free', 0)`,
      [name, email, phone, password, otp, otpExpires]
    );
  }

  // --- 2. UPDATE FOR RE-REGISTER (If user exists but not verified) ---
  static async updateForReRegister(email, userData) {
     const { name, phone, password, otp, otpExpires } = userData;
     return db.query(
      'UPDATE users SET name=?, phone=?, password=?, otp=?, otp_expires=? WHERE email=?',
      [name, phone, password, otp, otpExpires, email]
    );
  }

  // --- 3. UPDATE PROFILE (Dynamic - Handles Personal & Business Fields) ---
  static async updateProfile(id, data) {
    const fields = [];
    const values = [];

    // Allowed columns based on your new SQL schema
    const allowedColumns = [
      'name', 'phone', 'alt_phone', 'alt_email', 'user_image',
      'company_name', 'gst_number', 'business_category', 'other_business_type',
      'website', 'establishment_year',
      'country', 'state', 'city', 'pincode', 'street', // Personal Address
      'office_state', 'office_city', 'office_pincode', 'office_address', // Office Address
      'description', 'main_products', 'company_details'
    ];

    Object.keys(data).forEach(key => {
      // Only update if field is allowed and value is not undefined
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

  // --- 4. GET ALL USERS (Admin) ---
  static async getAllUsers(page = 1, limit = 10, search = '', role = '') {
    const offset = (page - 1) * limit;
    let query = 'SELECT * FROM users WHERE 1=1';
    let params = [];

    if (search) {
        query += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR company_name LIKE ?)';
        const term = `%${search}%`;
        params.push(term, term, term, term);
    }

    if (role) {
        query += ' AND role = ?';
        params.push(role);
    }

    query += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(Number(limit), Number(offset));

    const [users] = await db.query(query, params);
    
    let countQuery = 'SELECT COUNT(*) as total FROM users WHERE 1=1';
    let countParams = [];
    
    if (search) {
        countQuery += ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR company_name LIKE ?)';
        const term = `%${search}%`;
        countParams.push(term, term, term, term);
    }
    if (role) {
        countQuery += ' AND role = ?';
        countParams.push(role);
    }

    const [countResult] = await db.query(countQuery, countParams);
    return { users, total: countResult[0].total };
  }

  // --- 5. AUTH UTILS ---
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